import zlib from 'node:zlib';

export interface ZipEntry {
  name: string;
  data: Buffer;
}

const MAX_ZIP_ENTRIES = 600;
const MAX_TOTAL_UNCOMPRESSED_BYTES = 120 * 1024 * 1024; // 120 MB zip-bomb guard

/**
 * Safely parses a standard ZIP archive (Store method 0 & Deflate method 8)
 * using Node's built-in zlib — zero external dependencies, with Zip-Slip and zip-bomb guards.
 */
export function parseZipBuffer(buf: Buffer): ZipEntry[] {
  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  const minOffset = Math.max(0, buf.length - 65557);
  for (let i = buf.length - 22; i >= minOffset; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Invalid ZIP file: End of Central Directory header not found.');
  }

  const totalEntries = buf.readUInt16LE(eocdOffset + 10);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);
  if (totalEntries > MAX_ZIP_ENTRIES) {
    throw new Error(`SCORM package contains too many files (max ${MAX_ZIP_ENTRIES}).`);
  }

  const entries: ZipEntry[] = [];
  let cursor = cdOffset;
  let totalUncompressed = 0;

  for (let i = 0; i < totalEntries; i++) {
    if (cursor + 46 > buf.length || buf.readUInt32LE(cursor) !== 0x02014b50) {
      throw new Error('Corrupted ZIP Central Directory header.');
    }
    const compressionMethod = buf.readUInt16LE(cursor + 10);
    const compressedSize = buf.readUInt32LE(cursor + 20);
    const uncompressedSize = buf.readUInt32LE(cursor + 24);
    const nameLen = buf.readUInt16LE(cursor + 28);
    const extraLen = buf.readUInt16LE(cursor + 30);
    const commentLen = buf.readUInt16LE(cursor + 32);
    const localHeaderOffset = buf.readUInt32LE(cursor + 42);

    const rawName = buf.subarray(cursor + 46, cursor + 46 + nameLen).toString('utf8');
    cursor += 46 + nameLen + extraLen + commentLen;

    // Skip directories
    if (rawName.endsWith('/')) continue;

    // Zip-Slip path sanitization
    const normalized = rawName.replace(/\\/g, '/').replace(/^\.\//, '');
    if (
      !normalized ||
      normalized.includes('\0') ||
      normalized.startsWith('/') ||
      /^[a-zA-Z]:/.test(normalized) ||
      normalized.split('/').some((seg) => seg === '..')
    ) {
      throw new Error(`Unsafe file path detected inside ZIP: "${rawName}"`);
    }

    totalUncompressed += uncompressedSize;
    if (totalUncompressed > MAX_TOTAL_UNCOMPRESSED_BYTES) {
      throw new Error('SCORM package exceeds maximum allowed uncompressed size (120 MB).');
    }

    if (localHeaderOffset + 30 > buf.length || buf.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
      throw new Error(`Corrupted local file header for "${normalized}".`);
    }
    const localNameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const compressedSlice = buf.subarray(dataStart, dataStart + compressedSize);

    let data: Buffer;
    if (compressionMethod === 0) {
      data = Buffer.from(compressedSlice);
    } else if (compressionMethod === 8) {
      data = zlib.inflateRawSync(compressedSlice);
    } else {
      throw new Error(`Unsupported ZIP compression method (${compressionMethod}) for "${normalized}".`);
    }
    entries.push({ name: normalized, data });
  }

  return entries;
}

export interface ParsedScormManifest {
  title: string;
  scormVersion: '1.2' | '2004';
  launchHref: string;
  identifier: string;
}

/**
 * Parses SCORM 1.2 or SCORM 2004 imsmanifest.xml to extract title, version, and launch HTML href.
 */
export function parseImsManifest(xml: string): ParsedScormManifest {
  const versionMatch = xml.match(/<schemaversion>([^<]+)<\/schemaversion>/i);
  const schemaVerText = versionMatch ? versionMatch[1].trim() : '';
  const scormVersion: '1.2' | '2004' =
    schemaVerText.includes('2004') || xml.includes('adlcp_v1p3') || xml.includes('imsss') ? '2004' : '1.2';

  const idMatch = xml.match(/<manifest[^>]+identifier=["']([^"']+)["']/i);
  const identifier = idMatch ? idMatch[1].trim() : 'scorm-pkg';

  const titleMatch = xml.match(/<title>([^<]+)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : 'Imported SCORM Course';

  // Prefer <resource ... href="..."> with adlcp:scormtype="sco" or type="webcontent"
  const scoMatch = xml.match(/<resource[^>]+scorm(?:type|Type)=["']sco["'][^>]+href=["']([^"']+)["']/i)
    || xml.match(/<resource[^>]+href=["']([^"']+)["'][^>]+scorm(?:type|Type)=["']sco["']/i)
    || xml.match(/<resource[^>]+href=["']([^"']+)["']/i);

  const launchHref = scoMatch ? scoMatch[1].trim().replace(/^\.\//, '') : 'index.html';
  return { title, scormVersion, launchHref, identifier };
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

/**
 * Builds a minimal, valid standard ZIP archive buffer (Store method 0).
 */
export function createZipBuffer(files: Array<{ name: string; content: string | Buffer }>): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const f of files) {
    const nameBuf = Buffer.from(f.name, 'utf8');
    const dataBuf = Buffer.isBuffer(f.content) ? f.content : Buffer.from(f.content, 'utf8');
    const crc = crc32(dataBuf);

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4); // version needed
    local.writeUInt16LE(0, 6); // flags
    local.writeUInt16LE(0, 8); // store
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(dataBuf.length, 18);
    local.writeUInt32LE(dataBuf.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    nameBuf.copy(local, 30);

    localParts.push(local, dataBuf);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(dataBuf.length, 20);
    central.writeUInt32LE(dataBuf.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);
    centralParts.push(central);

    offset += local.length + dataBuf.length;
  }

  const cdSize = centralParts.reduce((a, b) => a + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(cdSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

/**
 * Generates a compliant, interactive SCORM 1.2 sample .zip package so Teachers/Admins
 * can test uploading and playing a real SCORM package immediately.
 */
export function buildSampleScormZip(): Buffer {
  const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="digispark-scorm-cyber-101" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="org1">
    <organization identifier="org1">
      <title>SCORM 1.2 Sample: Smart Email & Phishing Check</title>
      <item identifier="item1" identifierref="res1">
        <title>Smart Email & Phishing Check</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="res1" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html" />
    </resource>
  </resources>
</manifest>`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>SCORM 1.2 Sample Module</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 0; padding: 24px; background: #f8fafc; color: #0f172a; }
  .card { max-width: 640px; margin: 0 auto; background: #fff; border: 1px solid #cbd5e1; border-radius: 16px; padding: 24px; box-shadow: 0 4px 16px rgba(15,23,42,.06); }
  .badge { display: inline-block; background: #ccfbf1; color: #115e59; font-weight: 700; font-size: 12px; padding: 4px 10px; border-radius: 999px; }
  button { background: #0f766e; color: #fff; border: 0; border-radius: 10px; padding: 10px 16px; font-weight: 700; cursor: pointer; margin: 6px 6px 0 0; }
  button.alt { background: #e2e8f0; color: #0f172a; }
  #status { margin-top: 14px; font-size: 13px; font-weight: 600; color: #0f766e; }
</style>
</head>
<body>
  <div class="card">
    <span class="badge">SCORM 1.2 Interactive SCO</span>
    <h1>Smart Email &amp; Phishing Check</h1>
    <p>You receive an email saying: <em>"URGENT: Your school account closes in 10 minutes! Reply with your password now."</em></p>
    <p><strong>What is the safest action?</strong></p>
    <div>
      <button onclick="answer(100, true)">Do not reply — report it as phishing to your teacher</button>
      <button class="alt" onclick="answer(40, false)">Reply quickly with your password so it stays open</button>
    </div>
    <div id="status">Connecting to DigiSpark SCORM 1.2 API...</div>
  </div>
  <script>
    function findAPI(win) {
      var tries = 0;
      while (!win.API && win.parent && win.parent !== win && tries < 10) {
        tries++; win = win.parent;
      }
      return win.API || null;
    }
    var api = findAPI(window);
    if (api) {
      api.LMSInitialize('');
      var prev = api.LMSGetValue('cmi.core.lesson_status');
      document.getElementById('status').textContent = 'Connected to DigiSpark SCORM API! Current status: ' + (prev || 'not attempted');
    } else {
      document.getElementById('status').textContent = 'Running in standalone preview mode.';
    }
    function answer(score, passed) {
      if (api) {
        api.LMSSetValue('cmi.core.score.raw', String(score));
        api.LMSSetValue('cmi.core.score.max', '100');
        api.LMSSetValue('cmi.core.lesson_status', passed ? 'passed' : 'completed');
        api.LMSSetValue('cmi.core.lesson_location', 'slide-final');
        api.LMSCommit('');
      }
      document.getElementById('status').textContent = passed
        ? 'Correct! Score ' + score + '% saved to DigiSpark SCORM CMI.'
        : 'Be careful! Never share passwords by email. Score ' + score + '% recorded — try the safer option!';
    }
  </script>
</body>
</html>`;

  return createZipBuffer([
    { name: 'imsmanifest.xml', content: manifest },
    { name: 'index.html', content: html },
  ]);
}
