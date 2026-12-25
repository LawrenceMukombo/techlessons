export interface ModuleHotspot {
  id: string;
  x: number;
  y: number;
  label: string;
  tip: string;
}

export interface ModuleGuide {
  level: 'Foundation' | 'Core Skills' | 'Intermediate' | 'Career & Creator' | 'Future Tech';
  whoIsItFor: string;
  outcomes: string[];
  realWorldUses: string[];
  keyTools: string[];
  hotspots: ModuleHotspot[];
}

export const MODULE_GUIDES: Record<string, ModuleGuide> = {
  'mod-computer-basics': {
    level: 'Foundation',
    whoIsItFor: 'First-time computer users, ages 8+, and adults building core confidence.',
    outcomes: [
      'Identify input, processing, storage, and output hardware parts on laptops, desktops, and tablets.',
      'Understand the IPO cycle and the difference between temporary RAM and long-term SSD/USB/Cloud storage.',
      'Power on, shut down safely, and master confident mouse, trackpad, and touchscreen gestures.',
    ],
    realWorldUses: [
      'Setting up a home or school study computer safely',
      'Preventing accidental data loss and overheating',
      'Explaining device specs (RAM vs. Storage) when buying a laptop',
    ],
    keyTools: ['CPU & RAM', 'SSD / USB / Cloud', 'Mouse & Trackpad', 'Safe Shutdown'],
    hotspots: [
      { id: 'h1', x: 24, y: 42, label: 'Monitor / Screen', tip: 'Output device that displays text, pictures, and videos.' },
      { id: 'h2', x: 52, y: 66, label: 'Keyboard', tip: 'Input device used to type letters, numbers, and shortcuts.' },
      { id: 'h3', x: 76, y: 72, label: 'Mouse / Pointer', tip: 'Input device for clicking, selecting, and opening menus.' },
      { id: 'h4', x: 82, y: 36, label: 'USB & Audio Ports', tip: 'Connect flash drives, headphones, and external accessories safely.' },
    ],
  },
  'mod-files-folders': {
    level: 'Foundation',
    whoIsItFor: 'Learners who want to stop losing documents, photos, and schoolwork.',
    outcomes: [
      'Organize files into clean folder trees using clear, date-sortable naming conventions.',
      'Recognize common file extensions (.pdf, .docx, .xlsx, .jpg, .mp4, .zip) and avoid unsafe .exe files.',
      'Back up critical documents safely across USB drives and cloud storage.',
    ],
    realWorldUses: [
      'Keeping school subjects and CVs easy to find in seconds',
      'Submitting clean PDFs to teachers or employers',
      'Recovering accidentally deleted files from Recycle Bin or backups',
    ],
    keyTools: ['File Explorer / Finder', 'File Extensions', 'ZIP Archives', '3-2-1 Backups'],
    hotspots: [
      { id: 'f1', x: 24, y: 55, label: 'Subject Folders', tip: 'Group essays, slides, and notes by subject or project year.' },
      { id: 'f2', x: 50, y: 48, label: 'File Extensions (.pdf / .docx)', tip: 'Extensions tell your device which app opens each file.' },
      { id: 'f3', x: 76, y: 55, label: 'Photos & Backups', tip: 'Store media separately and keep copies on cloud or external storage.' },
    ],
  },
  'mod-keyboard-typing': {
    level: 'Foundation',
    whoIsItFor: 'Anyone who wants faster, calmer, and more accurate typing with zero wrist strain.',
    outcomes: [
      'Place fingers accurately on the Home Row (A S D F – J K L ;) with healthy posture.',
      'Use essential productivity shortcuts (Ctrl+C, Ctrl+V, Ctrl+Z, Ctrl+S, Ctrl+F) effortlessly.',
      'Type clean, punctuated paragraphs accurately on both physical and mobile keyboards.',
    ],
    realWorldUses: [
      'Completing school essays and office reports twice as fast',
      'Editing documents without hunting for menu buttons',
      'Reducing typos in emails, applications, and code',
    ],
    keyTools: ['Home Row Keys', 'Shift & Punctuation', 'Ctrl+C / V / Z / S', 'Accuracy Drills'],
    hotspots: [
      { id: 'k1', x: 34, y: 52, label: 'Left Home Row (A S D F)', tip: 'Rest your left fingers here; feel the small raised bump on F!' },
      { id: 'k2', x: 64, y: 52, label: 'Right Home Row (J K L ;)', tip: 'Rest your right fingers here; feel the small raised bump on J!' },
      { id: 'k3', x: 50, y: 78, label: 'Spacebar & Shortcuts', tip: 'Tap spacebar lightly with your thumb; pair Ctrl with C, V, Z, and S.' },
    ],
  },
  'mod-internet-safety': {
    level: 'Core Skills',
    whoIsItFor: 'Every learner, parent, and citizen using browsers, social media, and passwords.',
    outcomes: [
      'Inspect URLs, domains, and HTTPS padlocks to spot spoofed phishing websites.',
      'Create strong, memorable 12+ character passphrases and turn on Multi-Factor Authentication (MFA).',
      'Practice respectful digital citizenship, privacy settings, and safe reporting of online harm.',
    ],
    realWorldUses: [
      'Protecting email, banking, and WhatsApp accounts from takeover',
      'Fact-checking viral news and suspicious links before clicking',
      'Keeping young learners safe on shared school and family devices',
    ],
    keyTools: ['HTTPS & URL Check', 'Passphrases & MFA', 'Privacy Controls', 'Phishing Defense'],
    hotspots: [
      { id: 's1', x: 30, y: 35, label: 'Address Bar (URL)', tip: 'Always verify the exact domain spelling before entering passwords.' },
      { id: 's2', x: 54, y: 48, label: 'HTTPS Padlock & Shield', tip: 'Encrypts traffic between your browser and the website.' },
      { id: 's3', x: 74, y: 62, label: 'Passphrase & MFA Key', tip: 'Combine a 12+ character passphrase with a second verification code.' },
    ],
  },
  'mod-docs-presentations': {
    level: 'Core Skills',
    whoIsItFor: 'Students, teachers, job seekers, and small-business owners creating reports and slides.',
    outcomes: [
      'Format clean, readable documents with heading hierarchy, bullet lists, tables, and locked PDF export.',
      'Design engaging, uncluttered slides following the 1-idea-per-slide and high-contrast rules.',
      'Add captions, alt text, and citations so documents are accessible and honest.',
    ],
    realWorldUses: [
      'Writing standout CVs, cover letters, and school reports',
      'Delivering clear classroom and community presentations',
      'Exporting print-ready PDFs that never shift layouts',
    ],
    keyTools: ['Word / Docs', 'PowerPoint / Slides', 'Heading Styles', 'Export to PDF'],
    hotspots: [
      { id: 'd1', x: 28, y: 45, label: 'Clean Document Layout', tip: 'Use consistent headings, bullet lists, and export final copies as PDF.' },
      { id: 'd2', x: 70, y: 42, label: 'Visual Slide Deck', tip: 'Keep 1 big idea per slide, 3–5 short bullets, and strong contrast.' },
      { id: 'd3', x: 72, y: 70, label: 'Charts & Alt Text', tip: 'Visuals with clear captions and alt text help every audience understand.' },
    ],
  },
  'mod-spreadsheets-data': {
    level: 'Core Skills',
    whoIsItFor: 'Learners managing budgets, shop inventory, grades, or community records.',
    outcomes: [
      'Navigate rows, columns, and cell references (like B2:B5) confidently.',
      'Write live formulas (=SUM, =AVERAGE, =MIN, =MAX) that recalculate automatically.',
      'Sort, filter, and chart everyday household, school, and business budgets.',
    ],
    realWorldUses: [
      'Tracking monthly household or school club budgets',
      'Calculating student averages and attendance totals in seconds',
      'Monitoring small-business daily sales and profit margins',
    ],
    keyTools: ['Excel / Sheets', '=SUM & =AVERAGE', 'Sorting & Filters', 'Budget Charts'],
    hotspots: [
      { id: 'sp1', x: 35, y: 42, label: 'Cells & Ranges (B2:B5)', tip: 'Every cell combines a column letter and row number.' },
      { id: 'sp2', x: 68, y: 45, label: 'Visual Bar Chart', tip: 'Charts turn rows of numbers into instant visual comparisons.' },
      { id: 'sp3', x: 74, y: 74, label: 'Live Formulas', tip: 'Use =SUM() and =AVERAGE() so totals update automatically.' },
    ],
  },
  'mod-email-etiquette': {
    level: 'Core Skills',
    whoIsItFor: 'Learners communicating with teachers, schools, clients, and employers.',
    outcomes: [
      'Write clear, polite professional emails with specific subject lines and structured sign-offs.',
      'Use To, CC, and BCC properly without accidentally leaking recipients’ email addresses.',
      'Inspect attachments and sender domains to block email phishing and malware.',
    ],
    realWorldUses: [
      'Applying for scholarships, internships, and jobs professionally',
      'Sending official school notices using BCC to protect parent emails',
      'Spotting fake invoice or parcel-delivery scam emails',
    ],
    keyTools: ['Subject Lines', 'To / CC / BCC', 'Safe PDF Attachments', 'Phishing Check'],
    hotspots: [
      { id: 'em1', x: 32, y: 46, label: 'Clear Envelope & Paperclip', tip: 'Attach safe .pdf files and write a clear, specific Subject line.' },
      { id: 'em2', x: 62, y: 42, label: 'Sender & Phishing Check', tip: 'Verify sender domains and never open unexpected .exe or .zip files.' },
      { id: 'em3', x: 74, y: 68, label: 'Respectful Tone', tip: 'Keep messages polite, concise, and clear for the human reader.' },
    ],
  },
  'mod-computational-mobile': {
    level: 'Intermediate',
    whoIsItFor: 'Curious problem-solvers learning step-by-step thinking, algorithms, and smart mobile habits.',
    outcomes: [
      'Break big problems into clear, ordered algorithms and debug faulty sequences calmly.',
      'Understand loops, patterns, and logical conditions used in everyday apps.',
      'Use QR codes, mobile data-savers, and offline study habits safely.',
    ],
    realWorldUses: [
      'Solving complex school and workplace tasks step by step',
      'Previewing QR code URLs safely before opening payment links',
      'Saving mobile data bundles while learning offline',
    ],
    keyTools: ['Algorithms', 'Loops & Debugging', 'QR Safety', 'Offline Sync'],
    hotspots: [
      { id: 'ct1', x: 26, y: 46, label: 'Ordered Logic Steps', tip: 'Algorithms run step by step in exact sequence.' },
      { id: 'ct2', x: 52, y: 55, label: 'Loop & Debug Bot', tip: 'Loops repeat patterns and debugging fixes mistakes calmly.' },
      { id: 'ct3', x: 76, y: 48, label: 'Mobile QR & Cloud', tip: 'Preview QR URLs and save lessons offline to protect mobile data.' },
    ],
  },
  'mod-gamified-missions': {
    level: 'Core Skills',
    whoIsItFor: 'All ages who learn best through escape rooms, detective challenges, and boss battles.',
    outcomes: [
      'Apply hardware, file safety, phishing defense, and budgeting skills under fun game challenges.',
      'Build calm decision-making habits through zero-shame retries and instant hints.',
      'Earn XP, mastery badges, and real confidence across core ICT domains.',
    ],
    realWorldUses: [
      'Practicing real-world cyber and scam reactions in a safe sandbox',
      'Building team problem-solving in classroom game sessions',
      'Reinforcing memory through active recall and play',
    ],
    keyTools: ['Escape Rooms', 'Boss Battles', 'Cyber Detective', 'XP & Mastery'],
    hotspots: [
      { id: 'gm1', x: 28, y: 50, label: 'Digital Lockbox', tip: 'Solve 3–4 ICT clues in Escape Room missions to unlock treasure!' },
      { id: 'gm2', x: 54, y: 45, label: 'Cyber Shield', tip: 'Use safe ICT habits to defeat friendly Boss Battles!' },
      { id: 'gm3', x: 76, y: 55, label: 'Mission Trophy', tip: 'Earn XP, badges, and mastery with zero-shame retries!' },
    ],
  },
  'mod-digital-technology': {
    level: 'Intermediate',
    whoIsItFor: 'Learners ready to understand the full modern digital world—from binary to cloud, AI, and green tech.',
    outcomes: [
      'Explain how binary data, Wi-Fi, 4G/5G, fiber cables, satellites, and cloud servers connect the planet.',
      'Recognize how AI, IoT, robotics, drones, and AR/VR are used in health, farming, and education.',
      'Navigate mobile money, digital rights, accessibility, and sustainable green technology responsibly.',
    ],
    realWorldUses: [
      'Understanding how everyday apps and cloud platforms actually run',
      'Making informed career choices in modern tech fields',
      'Using digital financial services and AI tools responsibly',
    ],
    keyTools: ['Binary & Networks', 'Cloud Computing', 'Emerging Tech', 'Digital Economy'],
    hotspots: [
      { id: 'dt1', x: 24, y: 42, label: 'Global Networks & Cloud', tip: 'Binary bits travel via Wi-Fi, 4G/5G, fiber cables, satellites, and cloud data centers.' },
      { id: 'dt2', x: 52, y: 50, label: 'Emerging Tech (IoT, Robotics, AI)', tip: 'Smart sensors, drones, AR/VR, and AI assist health, farming, and education.' },
      { id: 'dt3', x: 78, y: 58, label: 'Digital Economy & Green Tech', tip: 'Safe mobile money, inclusive accessibility, and e-waste care build a better future.' },
    ],
  },
  'mod-mobile-devices-az': {
    level: 'Core Skills',
    whoIsItFor: 'Every smartphone and tablet user—from first-time owners to power users.',
    outcomes: [
      'Master Android & iOS settings, storage cleanup, battery health, and offline data-saving controls.',
      'Lock down SIM PINs, screen locks, app permissions, and Find My Device theft recovery.',
      'Use WhatsApp, USSD, and Mobile Money safely while blocking SIM-swap and fake-agent scams.',
    ],
    realWorldUses: [
      'Extending smartphone battery lifespan and freeing storage without deleting photos',
      'Protecting Mobile Money wallets and WhatsApp with Two-Step PINs',
      'Troubleshooting slow phones, frozen apps, and mobile hotspot sharing',
    ],
    keyTools: ['Android & iOS', 'SIM PIN & Find My', 'Data Saver', 'Safe Mobile Money'],
    hotspots: [
      { id: 'mb1', x: 25, y: 44, label: 'Hardware & Battery Care', tip: 'Keep charge between 20–80% when possible and avoid overheating.' },
      { id: 'mb2', x: 52, y: 50, label: 'App Permissions & Privacy', tip: 'Grant Camera, Mic, and Location only to trusted apps that truly need them.' },
      { id: 'mb3', x: 78, y: 56, label: 'SIM PIN & Mobile Money Lock', tip: 'Enable SIM PIN and WhatsApp Two-Step Verification to stop SIM-swap theft.' },
    ],
  },
  'mod-eservices-careers': {
    level: 'Career & Creator',
    whoIsItFor: 'Youth, job seekers, entrepreneurs, and citizens using online government & business portals.',
    outcomes: [
      'Use official e-government portals (tax, civil registration, exam results) safely while spotting fake sites.',
      'Build an ATS-friendly digital CV, cover letter, and clean professional online profile.',
      'Manage small-business digital bookkeeping, mobile payments, and ethical online marketing.',
    ],
    realWorldUses: [
      'Applying for jobs, university admissions, and scholarships online',
      'Filing official e-services without paying middlemen or falling for clone portals',
      'Growing a local shop with honest WhatsApp Business catalogs and receipts',
    ],
    keyTools: ['e-Government Portals', 'Digital CV & LinkedIn', 'WhatsApp Business', 'Digital Receipts'],
    hotspots: [
      { id: 'es1', x: 26, y: 45, label: 'Official Portal Verification', tip: 'Verify official .gov / .org domains and HTTPS before submitting IDs or fees.' },
      { id: 'es2', x: 54, y: 50, label: 'Digital CV & Portfolio', tip: 'Save CVs as clean PDFs with measurable achievements and active contact info.' },
      { id: 'es3', x: 78, y: 55, label: 'Small-Business Digital Tools', tip: 'Track every sale, issue clear receipts, and verify Mobile Money SMS balances.' },
    ],
  },
  'mod-ai-prompting': {
    level: 'Future Tech',
    whoIsItFor: 'Students, teachers, and professionals who want to use AI wisely, safely, and ethically.',
    outcomes: [
      'Understand how Large Language Models (LLMs) predict patterns and why AI hallucinations happen.',
      'Write clear, structured prompts (Role + Goal + Context + Format) for study, planning, and work.',
      'Spot AI deepfakes and voice-clone scams, protect private data, and use AI without plagiarism.',
    ],
    realWorldUses: [
      'Using AI as a patient study tutor that explains tough topics step by step',
      'Drafting outlines, checklists, and translations while verifying every fact',
      'Protecting family members from AI voice-cloning emergency scams with a safe word',
    ],
    keyTools: ['Prompt Frameworks', 'Fact-Checking', 'Deepfake Defense', 'AI Ethics'],
    hotspots: [
      { id: 'ai1', x: 25, y: 45, label: 'Structured Prompting', tip: 'Give AI a clear Role, Task, Context, and Output Format for dramatically better answers.' },
      { id: 'ai2', x: 52, y: 50, label: 'Human Fact-Check Loop', tip: 'AI can hallucinate dates or sources—always verify critical facts yourself!' },
      { id: 'ai3', x: 77, y: 55, label: 'Deepfake & Privacy Shield', tip: 'Never paste passwords or national IDs into public AI chats; verify urgent voice calls.' },
    ],
  },
  'mod-cyber-networking': {
    level: 'Intermediate',
    whoIsItFor: 'Home users, teachers, lab coordinators, and aspiring IT defenders.',
    outcomes: [
      'Use password managers, passkeys, and TOTP authenticator apps to eliminate weak reused passwords.',
      'Secure home and school Wi-Fi routers (WPA2/WPA3, strong admin password, Guest Wi-Fi).',
      'Defend against ransomware with offline 3-2-1 backups and calm incident-response steps.',
    ],
    realWorldUses: [
      'Hardening a family or school router in under 5 minutes',
      'Stopping credential-stuffing attacks across email and banking accounts',
      'Recovering cleanly from malware or accidental deletion without paying ransoms',
    ],
    keyTools: ['Password Managers', 'Authenticator 2FA', 'WPA3 Router Setup', '3-2-1 Backups'],
    hotspots: [
      { id: 'cy1', x: 24, y: 44, label: 'Password Manager & Passkeys', tip: 'Store a unique strong password for every account and unlock with one master passphrase.' },
      { id: 'cy2', x: 52, y: 50, label: 'Secured Wi-Fi Router', tip: 'Change the default router admin login, enable WPA2/WPA3, and separate Guest Wi-Fi.' },
      { id: 'cy3', x: 78, y: 56, label: 'Offline 3-2-1 Backup Vault', tip: 'Keep 3 copies on 2 media types with 1 unplugged/off-site copy to beat ransomware.' },
    ],
  },
  'mod-digital-design': {
    level: 'Career & Creator',
    whoIsItFor: 'Students, community organizers, and small-business creators making posters, photos, and videos.',
    outcomes: [
      'Apply Contrast, Alignment, White Space, and a 2-font rule to create agency-clean graphics.',
      'Shoot crisp smartphone photos with natural window light, lens care, and the Rule of Thirds.',
      'Record steady short videos with clear audio, captions, and 100% legal royalty-free media.',
    ],
    realWorldUses: [
      'Designing WhatsApp flyers, event posters, and church/school notices',
      'Taking sharp product photos that build customer trust online',
      'Creating accessible educational short videos with captions',
    ],
    keyTools: ['Contrast & 2-Font Rule', '5Ws Flyer Design', 'Mobile Photo & Video', 'Creative Commons'],
    hotspots: [
      { id: 'ds1', x: 25, y: 45, label: 'Visual Hierarchy & Contrast', tip: 'Make the #1 headline bold and high-contrast, with generous white space.' },
      { id: 'ds2', x: 52, y: 50, label: 'Smartphone Lighting & Framing', tip: 'Wipe the lens, face soft window light, and use 3×3 gridlines.' },
      { id: 'ds3', x: 77, y: 56, label: 'Clear Audio, Captions & Rights', tip: 'Add readable captions and credit Creative Commons or original media.' },
    ],
  },
  'mod-web-coding': {
    level: 'Future Tech',
    whoIsItFor: 'Beginners curious about how websites work and ready to write their first HTML, CSS, and Python code.',
    outcomes: [
      'Explain how domains, DNS, web hosting servers, browsers, and HTTPS certificates work together.',
      'Structure accessible webpages with semantic HTML5 and style mobile-first responsive CSS layouts.',
      'Write and debug beginner Python logic using variables, if/else conditions, and loops.',
    ],
    realWorldUses: [
      'Building a personal portfolio, school club site, or local business webpage',
      'Practicing real coding logic directly in DigiSpark’s Project Sandbox Code Lab',
      'Launching safe web projects without exposing passwords or API keys',
    ],
    keyTools: ['Domains & HTTPS', 'HTML5 & CSS', 'Python Logic', 'Debugging'],
    hotspots: [
      { id: 'wb1', x: 25, y: 44, label: 'Domain, DNS & Hosting', tip: 'Domain is the address, DNS is the phonebook, and Hosting serves your files over HTTPS.' },
      { id: 'wb2', x: 52, y: 50, label: 'HTML Structure + CSS Style', tip: 'HTML builds the semantic skeleton; CSS adds colors, spacing, and mobile layouts.' },
      { id: 'wb3', x: 78, y: 56, label: 'Python Logic & Debugging', tip: 'Variables, conditions, and loops power programs—read error messages calmly to debug!' },
    ],
  },
  'mod-cloud-collab': {
    level: 'Core Skills',
    whoIsItFor: 'Teams, students, committees, and NGOs working together on shared docs, forms, and schedules.',
    outcomes: [
      'Co-edit live cloud documents using Suggesting mode, @comments, and Version History.',
      'Apply least-privilege sharing (Restricted vs. Public; Viewer, Commenter, Editor) to prevent leaks.',
      'Design clean structured online surveys and send calendar invites with clear agendas.',
    ],
    realWorldUses: [
      'Eliminating confusing "Final_v3_NEW.docx" email chains forever',
      'Collecting clean event registrations or community surveys via mobile links',
      'Running on-time online video meetings across time zones',
    ],
    keyTools: ['Cloud Docs & History', 'Access Permissions', 'Online Forms', 'Shared Calendars'],
    hotspots: [
      { id: 'cl1', x: 25, y: 45, label: 'Live Co-Editing & History', tip: 'One live cloud document with Version History prevents lost edits.' },
      { id: 'cl2', x: 52, y: 50, label: 'Least-Privilege Sharing', tip: 'Give Viewer to readers, Commenter for feedback, and Editor only to trusted co-authors.' },
      { id: 'cl3', x: 78, y: 56, label: 'Structured Forms & Calendars', tip: 'Dropdowns keep survey data clean; calendar invites include time zones and agendas.' },
    ],
  },
  'mod-data-analytics': {
    level: 'Intermediate',
    whoIsItFor: 'Students, small-business owners, and managers turning raw numbers into smart decisions.',
    outcomes: [
      'Clean messy raw tables by removing duplicates, separating text from numbers, and standardizing dates.',
      'Choose the right visual chart (Bar for categories, Line for time trends, Pie for 2–5 parts of 100%).',
      'Spot misleading graphs (truncated Y-axes, tiny samples) and build live formula KPI dashboards.',
    ],
    realWorldUses: [
      'Tracking shop revenue, clinic attendance, or class performance cleanly',
      'Verifying viral charts and investment claims before trusting or sharing them',
      'Presenting clear 3-second visual insights in reports and meetings',
    ],
    keyTools: ['Data Cleaning', 'Bar / Line / Pie Charts', 'Misleading-Graph Check', 'Live KPI Formulas'],
    hotspots: [
      { id: 'da1', x: 25, y: 45, label: 'Clean Tables First', tip: 'Keep numbers pure, dates ISO (YYYY-MM-DD), and remove duplicate rows.' },
      { id: 'da2', x: 52, y: 50, label: 'Honest Chart Selection', tip: 'Bar compares categories, Line tracks time, and bar axes must start at 0.' },
      { id: 'da3', x: 77, y: 56, label: 'Live Formula KPIs', tip: 'Use =SUM() and =AVERAGE() so headline KPIs recalculate automatically.' },
    ],
  },
  'mod-smart-tech-iot': {
    level: 'Future Tech',
    whoIsItFor: 'Learners interested in smart sensors, solar off-grid ICT, offline GPS/GIS, eHealth, and green tech.',
    outcomes: [
      'Explain the 3-layer IoT model (Sensor → Connectivity → Action) and secure smart devices.',
      'Protect laptops and Wi-Fi routers during load-shedding using surge protectors, UPS, and solar kits.',
      'Navigate 100% offline with GPS & saved maps, use trusted eHealth/Agri-Tech tools, and recycle e-waste safely.',
    ],
    realWorldUses: [
      'Keeping home or school Wi-Fi online during power cuts with a 12V Mini-UPS',
      'Downloading offline district maps before traveling with zero mobile data',
      'Safely wiping personal data before donating or recycling an old phone',
    ],
    keyTools: ['IoT Sensors', 'UPS & Solar ICT', 'Offline GPS & GIS', 'Green E-Waste'],
    hotspots: [
      { id: 'io1', x: 24, y: 45, label: 'Smart Sensors & IoT', tip: 'Sensors measure moisture, power, or motion—always change default factory passwords!' },
      { id: 'io2', x: 52, y: 50, label: 'Solar & Surge Protection', tip: 'Surge protectors, UPS backups, and DC solar kits keep ICT safe during outages.' },
      { id: 'io3', x: 78, y: 56, label: 'Offline GPS, Health & Green Tech', tip: 'GPS works without mobile data; wipe devices and recycle batteries responsibly.' },
    ],
  },
  'mod-pc-maintenance': {
    level: 'Career & Creator',
    whoIsItFor: 'Teachers, office staff, students, and everyday tech helpers who want calm troubleshooting mastery.',
    outcomes: [
      'Connect laptops to projectors/TVs via HDMI/USB-C and switch Duplicate vs. Extend with Win + P.',
      'Save paper & ink using Print Preview, PDF export, grayscale/duplex, and calm Print Queue fixes.',
      'Diagnose slow PCs with Task Manager, protect hardware from heat/dust, and run 5-step IT checks.',
    ],
    realWorldUses: [
      'Fixing a "No Signal" classroom projector in 15 seconds without panic',
      'Speeding up a sluggish laptop safely without shady cleaner pop-ups',
      'Preventing eye strain with the 20-20-20 rule and extending laptop lifespan',
    ],
    keyTools: ['HDMI & Win+P', 'Print-to-PDF', 'Task Manager', '5-Step IT Helpdesk'],
    hotspots: [
      { id: 'mn1', x: 25, y: 45, label: 'Projector & HDMI Setup', tip: 'Check cable fit, match projector Input Source, and press Win + P.' },
      { id: 'mn2', x: 52, y: 50, label: 'Task Manager & Cooling', tip: 'Trim heavy Startup apps, keep 20% disk free, and keep vents clear on hard desks.' },
      { id: 'mn3', x: 77, y: 56, label: 'Calm 5-Step Troubleshooting', tip: 'Read error → Check cables/power → Restart → Test one change → Document.' },
    ],
  },
};

export function getModuleGuide(moduleId: string): ModuleGuide {
  return (
    MODULE_GUIDES[moduleId] || {
      level: 'Core Skills',
      whoIsItFor: 'All learners building practical, everyday digital literacy skills.',
      outcomes: [
        'Understand core concepts through interactive walkthroughs and real-world examples.',
        'Practice hands-on skills safely inside interactive offline-ready labs.',
        'Verify mastery with instant feedback quizzes and progress tracking.',
      ],
      realWorldUses: ['School assignments and exams', 'Everyday digital productivity', 'Safe online habits'],
      keyTools: ['Interactive Labs', 'Guided Practice', 'Offline Ready'],
      hotspots: MODULE_GUIDES['mod-computer-basics'].hotspots,
    }
  );
}
