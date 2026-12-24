import type { LessonContent, LearningPathId } from '../shared/types.js';

export interface SeedModule {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  sortOrder: number;
  color: string;
}

export interface SeedLesson {
  id: string;
  moduleId: string;
  slug: string;
  title: string;
  summary: string;
  durationMinutes: number;
  sortOrder: number;
  recommendedPaths: LearningPathId[];
  skills: string[];
  content: LessonContent;
}

export const SEED_MODULE_MOBILE_AZ: SeedModule = {
  id: 'mod-mobile-devices-az',
  slug: 'mobile-devices-a-to-z',
  title: 'Mobile Devices A–Z',
  description:
    'Complete mastery of smartphones and tablets: hardware, gestures, data & storage, safe apps, cloud backup, mobile security, accessibility, and troubleshooting.',
  icon: 'smartphone',
  sortOrder: 11,
  color: 'teal',
};

export const SEED_LESSONS_MOBILE_AZ: SeedLesson[] = [
  {
    id: 'les-mob-1',
    moduleId: 'mod-mobile-devices-az',
    slug: 'mobile-hardware-buttons-ports-battery',
    title: 'Mobile Hardware A–Z: Screens, Buttons, Ports, SIM & Battery Care',
    summary: 'Identify every physical part of a smartphone or tablet and keep your battery healthy for years.',
    durationMinutes: 7,
    sortOrder: 1,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Smartphone Hardware', 'SIM & eSIM', 'Safe Charging', 'Battery Care'],
    content: {
      objective: 'Identify physical mobile hardware parts (ports, buttons, SIM/eSIM, sensors) and practice safe daily battery habits.',
      explanation: [
        'A smartphone or tablet packs a complete computer into your pocket! On the outside you have the **touchscreen** (both input and output), **Power button** (wake/sleep/restart), **Volume rocker**, **front & rear cameras**, **microphone**, and **speakers**.',
        'Along the edges you will find the **charging port** (modern Android & newer iPhones use reversible **USB-C**; older phones use **Micro-USB** or **Lightning**) and the **SIM tray** (which holds your mobile network **SIM card** and sometimes a **microSD** storage card). Newer phones also support digital **eSIMs** built right into the motherboard.',
        'To make your battery last years longer: avoid letting it drop to **0%** daily, aim to keep daily charge between **20% and 80%**, never leave your phone in direct hot sunlight or under a pillow while charging, and always use a genuine certified charger.',
      ],
      narrationScript:
        'Welcome to Mobile Devices A to Z! In this first lesson, you will explore every physical part of your smartphone or tablet—from the touchscreen, volume and power buttons, USB-C charging port, and SIM or eSIM slot, to simple daily battery habits that double your phone’s lifespan.',
      media: {
        imageUrl: '/media/mod-mobile-devices-az.jpg',
        imageAlt: 'Smartphone and tablet showing hardware ports, Wi-Fi, battery shield, and cloud backup icons',
        videoTitle: 'Mobile Hardware A–Z Walkthrough',
        captions: 'Learn every physical button, port, SIM tray, and safe battery charging habit for smartphones and tablets.',
      },
      pathExamples: {
        explore: 'Think of your phone like a mini backpack computer: the SIM card is its school ID badge, and the battery is its lunchbox of energy!',
        build: 'Knowing USB-C vs. Micro-USB and taking screenshots with Power + Volume Down helps you save class notes quickly.',
        apply: 'Understanding eSIMs, IP water-resistance ratings, and lithium-ion 20%–80% charge cycles protects your device investment.',
        beginner: 'Taking a calm tour of the physical buttons and charging port builds immediate confidence before touching any settings.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Smartphone Hardware A–Z Sorter',
        instructions: 'Sort each mobile hardware part into Input/Control, Connectivity & Storage, or Power & Output.',
        touchAlternativeNote: 'Tap a part card, then tap the matching category button.',
        data: {
          categories: ['Input / Control', 'Connectivity & Storage', 'Power & Output'],
          items: [
            { id: 'm1', label: 'Volume & Power Buttons', answer: 'Input / Control' },
            { id: 'm2', label: 'Microphone (Voice Notes)', answer: 'Input / Control' },
            { id: 'm3', label: 'SIM Card / eSIM Chip', answer: 'Connectivity & Storage' },
            { id: 'm4', label: 'microSD Memory Card', answer: 'Connectivity & Storage' },
            { id: 'm5', label: 'USB-C Charging Port & Battery', answer: 'Power & Output' },
            { id: 'm6', label: 'Loudspeaker & Screen Display', answer: 'Power & Output' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Locate the Power button, Volume Up/Down buttons, and charging port on your phone or tablet.',
          'Check your battery percentage in the top-right corner and confirm your charger cable is not frayed.',
          'Practice taking one screenshot (usually Power + Volume Down on Android, or Side + Volume Up on modern iPhones).',
        ],
        hints: [
          'Never force a charging plug upside down—USB-C fits either way, but older Micro-USB only fits one way!',
          'Avoid using cheap damaged cables that make the phone feel unusually hot.',
        ],
      },
      independentChallenge: {
        prompt: 'Inspect your own phone or a family member’s device (with permission) and list its port type, current battery health tip, and how to take a screenshot.',
        checklist: [
          'Identified the charging port type (USB-C, Micro-USB, or Lightning)',
          'Checked that the phone has a protective case or clean screen',
          'Confirmed the safe battery habit (avoid overheating & 0% daily drain)',
        ],
        sampleSolution: 'My phone uses USB-C, I charge it on a cool desk (never under a pillow), and I keep it between 20% and 80% when possible.',
      },
      quiz: [
        {
          id: 'q-mob-1-1',
          prompt: 'Which charging habit helps a smartphone lithium-ion battery last the longest?',
          options: [
            'Keep daily charge roughly between 20% and 80% and avoid heat',
            'Charge under your pillow overnight every night',
            'Always drain the phone completely to 0% before charging',
            'Use any frayed cable even if it sparks',
          ],
          correctIndex: 0,
          hint: 'Heat and deep 0% drains wear out lithium-ion batteries faster.',
          explanation: 'Keeping a battery cool and mostly between 20% and 80% significantly extends battery lifespan.',
        },
        {
          id: 'q-mob-1-2',
          prompt: 'What is the main purpose of a SIM card (or eSIM) inside a smartphone?',
          options: [
            'Connects your phone to your mobile network number, calls, SMS, and mobile data',
            'Increases the brightness of the screen',
            'Replaces the phone battery',
            'Cleans viruses automatically',
          ],
          correctIndex: 0,
          hint: 'Think of the SIM as your phone’s network identity card.',
          explanation: 'A SIM or eSIM identifies your subscriber line to your mobile network for calls, texts, and cellular data.',
        },
        {
          id: 'q-mob-1-3',
          prompt: 'Why is USB-C widely preferred on modern smartphones and tablets?',
          options: [
            'It is reversible (plugs in either way) and supports fast charging and data transfer',
            'It only works on desktop computers',
            'It requires no electricity',
            'It replaces Wi-Fi',
          ],
          correctIndex: 0,
          hint: 'Think about how easy it is to plug in without checking which side is up.',
          explanation: 'USB-C is symmetric/reversible and delivers fast, reliable charging and data transfer across phones, tablets, and laptops.',
        },
      ],
      recap: [
        'Smartphones combine input, output, storage, SIM/eSIM connectivity, and a rechargeable battery in one device.',
        'Protect your battery by avoiding heat, frayed cables, and daily 0% drain.',
      ],
      glossary: [
        { term: 'eSIM', definition: 'A built-in digital SIM chip programmed by your mobile carrier without needing a plastic card.' },
        { term: 'USB-C', definition: 'The modern reversible cable port used for fast charging and data on phones, tablets, and laptops.' },
      ],
    },
  },
  {
    id: 'les-mob-2',
    moduleId: 'mod-mobile-devices-az',
    slug: 'gestures-settings-wifi-data-storage',
    title: 'Mastering Gestures, Settings, Wi-Fi, Mobile Data & Storage Cleanup',
    summary: 'Navigate any phone effortlessly, save mobile data bundles, and free up storage safely without losing photos.',
    durationMinutes: 8,
    sortOrder: 2,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Touch Gestures', 'Wi-Fi & Mobile Data', 'Data Saver', 'Storage Management'],
    content: {
      objective: 'Use core touch gestures, manage Wi-Fi vs. Mobile Data bundles, and safely free up phone storage.',
      explanation: [
        'Every touchscreen speaks five universal gestures: **Tap** (open/select), **Long-Press** (open extra options or move an icon), **Swipe** (scroll or pull down the Quick Settings shade), **Pinch-Out** (zoom in on small text or maps), and **Swipe Up from Bottom** (return Home or switch apps).',
        'Pulling down from the top of your screen opens **Quick Settings**: toggle **Wi-Fi** (free/home/school internet), **Mobile Data** (uses your paid airtime/data bundle), **Airplane Mode** (turns off all radios on flights or to quickly reset signal), **Bluetooth** (wireless headphones), and **Flashlight**.',
        'Running out of data or storage? Turn on **Data Saver** and disable **Auto-Download Videos** in WhatsApp Settings -> Storage & Data. To free storage safely, go to **Settings -> Storage**, delete duplicate forwarded videos, and clear temporary **App Cache** (which removes junk files without deleting your personal photos!).',
      ],
      narrationScript:
        'Master the five universal touch gestures—tap, long-press, swipe, pinch-to-zoom, and app switching. Then learn how to control Wi-Fi versus Mobile Data bundles, stop apps from wasting airtime in the background, and safely clean up phone storage without losing precious photos.',
      media: {
        imageUrl: '/media/mod-mobile-devices-az.jpg',
        imageAlt: 'Mobile quick settings for Wi-Fi, Mobile Data, Data Saver, and Storage cleanup',
        videoTitle: 'Gestures, Data Saver & Storage Cleanup Walkthrough',
        captions: 'Learn touch gestures, Wi-Fi vs. Mobile Data control, and safe storage cleanup.',
      },
      pathExamples: {
        explore: 'Pinch-out with two fingers like opening a book to zoom in on pictures and maps!',
        build: 'Turning off WhatsApp auto-download on mobile data saves huge amounts of your family’s monthly data bundle.',
        apply: 'Understanding background data restrictions, hotspot security, and cache vs. app data keeps phones fast and affordable.',
        beginner: 'Pulling down the top Quick Settings bar gives you one-tap control over Wi-Fi, brightness, sound, and flashlight.',
      },
      simulation: {
        type: 'desktop-sandbox',
        title: 'Smartphone Quick Settings & Storage Mission',
        instructions: 'Follow the guided steps to turn on Wi-Fi, enable Data Saver, and clear temporary cache.',
        touchAlternativeNote: 'Tap each setting action button to complete the mission.',
        data: {
          steps: [
            { id: 's1', label: 'Connect to School Wi-Fi', action: 'wifi_on', hint: 'Use Wi-Fi whenever available to save mobile data.' },
            { id: 's2', label: 'Enable Data Saver Mode', action: 'data_saver', hint: 'Stops background apps from draining your bundle.' },
            { id: 's3', label: 'Clear Temporary App Cache', action: 'clear_cache', hint: 'Frees space safely without deleting personal files.' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Swipe down from the top edge of your phone to view Quick Settings.',
          'Open Settings -> Storage to see which category (Photos, Videos, Apps) uses the most space.',
          'Check WhatsApp Settings -> Storage & Data -> When using mobile data, and uncheck Videos to save bundles.',
        ],
        hints: [
          'Clearing "Cache" is safe; clicking "Clear Data" logs you out of an app—always check the difference!',
          'Turn off Personal Hotspot when finished so it does not drain your battery and data.',
        ],
      },
      independentChallenge: {
        prompt: 'Check your phone’s Storage & Data Saver settings and identify one setting that will save you mobile data this week.',
        checklist: [
          'Practiced Swipe Down for Quick Settings',
          'Checked Settings -> Storage breakdown',
          'Reviewed Data Saver or WhatsApp auto-download settings',
        ],
        sampleSolution: 'I turned off auto-download for videos on mobile data and cleared 400 MB of browser cache.',
      },
      quiz: [
        {
          id: 'q-mob-2-1',
          prompt: 'What is the safest way to stop WhatsApp group videos from draining your mobile data bundle?',
          options: [
            'Turn off Video auto-download on Mobile Data in WhatsApp Storage & Data settings',
            'Delete all your contacts',
            'Throw away your SIM card',
            'Turn screen brightness to maximum',
          ],
          correctIndex: 0,
          hint: 'Look inside WhatsApp Settings -> Storage & Data.',
          explanation: 'Disabling automatic video downloads on mobile data lets you choose which videos to download—or wait until you have Wi-Fi.',
        },
        {
          id: 'q-mob-2-2',
          prompt: 'Which touch gesture lets you zoom in closer on small text or a map?',
          options: ['Pinch-out (spread two fingers apart)', 'Triple-tap the power button', 'Shake the phone hard', 'Cover the speaker'],
          correctIndex: 0,
          hint: 'Use two fingers moving away from each other on the screen.',
          explanation: 'Pinching outward with two fingers zooms in smoothly on photos, web pages, and maps.',
        },
        {
          id: 'q-mob-2-3',
          prompt: 'What happens when you clear an app’s "Cache" in Settings -> Storage?',
          options: [
            'Temporary junk files are removed to free space while your personal account and photos stay safe',
            'Your entire phone is factory reset',
            'All your SIM contacts are erased',
            'Your phone stops connecting to Wi-Fi',
          ],
          correctIndex: 0,
          hint: 'Cache is only temporary helper files.',
          explanation: 'Clearing app cache safely frees storage without deleting your logins or personal files.',
        },
      ],
      recap: [
        'Use Quick Settings to manage Wi-Fi, Mobile Data, Airplane Mode, and Bluetooth in one tap.',
        'Enable Data Saver and clear app cache regularly to keep your phone fast and affordable.',
      ],
      glossary: [
        { term: 'App Cache', definition: 'Temporary files apps store to load faster—safe to clear when storage gets low.' },
        { term: 'Data Saver', definition: 'A phone setting that stops background apps from silently consuming your paid mobile data.' },
      ],
    },
  },
  {
    id: 'les-mob-3',
    moduleId: 'mod-mobile-devices-az',
    slug: 'apps-app-stores-permissions-updates',
    title: 'Apps, App Stores, Permissions & Safe Updates (Android & iOS)',
    summary: 'Install genuine apps safely, spot fake clone apps, control privacy permissions, and keep your phone updated.',
    durationMinutes: 7,
    sortOrder: 3,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['App Store Safety', 'App Permissions', 'OS Updates', 'Malware Avoidance'],
    content: {
      objective: 'Evaluate apps before installing, restrict unnecessary permissions, and explain why official app stores and updates keep devices safe.',
      explanation: [
        'Always install apps from your device’s **official store**: **Google Play Store** (Android) or **Apple App Store** (iPhone/iPad). Never install random `.apk` files sent via WhatsApp or pop-up ads—that is the #1 way banking trojans and spyware infect phones!',
        'Before tapping **Install**, check 3 things: (1) the **official developer/publisher name**, (2) **download count & authentic reviews**, and (3) whether the app asks for sensible **permissions**.',
        'A simple **Flashlight** or **Calculator** app has ZERO reason to ask for your **Contacts, SMS, Microphone, or Location**! Choose **"Only while using the app"** or **"Don’t allow"** for sensitive permissions, and install **System & App Updates** on Wi-Fi to patch security holes.',
      ],
      narrationScript:
        'Your phone is only as safe as the apps you install. Always use the official Google Play Store or Apple App Store, avoid unknown APK links sent on chat apps, review permissions carefully so a calculator never reads your SMS messages, and install security updates on Wi-Fi.',
      media: {
        imageUrl: '/media/mod-mobile-devices-az.jpg',
        imageAlt: 'Safe app store verification and smartphone privacy permission controls',
        videoTitle: 'App Stores, Permissions & Updates Walkthrough',
        captions: 'Learn how to spot fake apps, control camera/location/SMS permissions, and update safely.',
      },
      pathExamples: {
        explore: 'Before downloading a new game, ask a parent or check if it is from the official App Store with good reviews!',
        build: 'Check Settings -> Privacy -> Permission Manager to see which apps can access your camera or location.',
        apply: 'Understanding Android APK sideloading risks, Play Protect, and least-privilege permissions defends against mobile spyware.',
        beginner: 'You are always in charge: you can tap "Don’t Allow" whenever an app asks for permission it does not need.',
      },
      simulation: {
        type: 'browser-inspector',
        title: 'Official App Store vs. Fake Clone Inspector',
        instructions: 'Inspect each app download scenario and identify whether it is Safe to Install or Suspicious.',
        touchAlternativeNote: 'Tap Safe or Suspicious for each app listing.',
        data: {
          urls: [
            {
              id: 'app1',
              url: 'https://play.google.com/store/apps/details?id=org.mozilla.firefox',
              verdict: 'safe',
              reason: 'Official Google Play Store link from the verified developer (Mozilla).',
            },
            {
              id: 'app2',
              url: 'http://free-prize-winner.top/download/FreeWhatsAppGold.apk',
              verdict: 'suspicious',
              reason: 'Random .apk download from an unverified website—classic spyware trap!',
            },
            {
              id: 'app3',
              url: 'https://apps.apple.com/app/khan-academy/id469863705',
              verdict: 'safe',
              reason: 'Official Apple App Store page for a trusted educational app.',
            },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Open Settings -> Apps -> Permissions (or Privacy) on your phone.',
          'Check which apps have access to Location and switch unnecessary ones to "While using the app" or "Never".',
          'Open Google Play Store or App Store -> Updates and update outdated apps when connected to Wi-Fi.',
        ],
        hints: [
          'Uninstall old apps you no longer use—fewer apps mean better battery, more storage, and less tracking.',
        ],
      },
      independentChallenge: {
        prompt: 'Audit 3 apps installed on your phone and decide whether each permission they have (Camera, Mic, Location) is truly needed.',
        checklist: [
          'Verified all 3 apps came from the official store',
          'Checked Location & Microphone permissions',
          'Removed or updated at least one outdated app',
        ],
        sampleSolution: 'My map app needs Location "While using", my calculator needs zero permissions, and I uninstalled an old game I no longer play.',
      },
      quiz: [
        {
          id: 'q-mob-3-1',
          prompt: 'A free Flashlight app asks for permission to read your SMS messages and Contacts. What should you do?',
          options: [
            'Deny the permission and uninstall the suspicious app immediately',
            'Allow everything so it works faster',
            'Share your banking password with it',
            'Forward the app to all your friends',
          ],
          correctIndex: 0,
          hint: 'Does a flashlight ever need to read your private text messages?',
          explanation: 'Apps asking for unrelated sensitive permissions (like SMS or Contacts for a flashlight) are major spyware red flags.',
        },
        {
          id: 'q-mob-3-2',
          prompt: 'Why should you avoid installing random .apk files sent in WhatsApp groups?',
          options: [
            'They bypass official store security checks and often hide malware or banking trojans',
            'They make the screen crack',
            'They only work on laptops',
            'They cannot be uninstalled',
          ],
          correctIndex: 0,
          hint: 'Official stores scan apps for malware; random links do not.',
          explanation: 'Sideloaded .apk files from unknown links frequently contain malware that steals OTP codes and mobile money.',
        },
        {
          id: 'q-mob-3-3',
          prompt: 'Why are phone Operating System (Android/iOS) updates important?',
          options: [
            'They fix security vulnerabilities, bugs, and improve stability',
            'They delete all your family photos',
            'They cost extra airtime every day',
            'They lock your SIM card',
          ],
          correctIndex: 0,
          hint: 'Updates act like new locks against newly discovered digital threats.',
          explanation: 'OS and app updates patch security flaws so attackers cannot exploit known weaknesses.',
        },
      ],
      recap: [
        'Download apps only from official stores and verify the developer and reviews.',
        'Grant only necessary permissions ("While using the app") and keep your phone updated on Wi-Fi.',
      ],
      glossary: [
        { term: 'App Permission', definition: 'Your explicit approval allowing an app to use hardware or data like Camera, Mic, or Location.' },
        { term: 'Sideloading (.apk)', definition: 'Installing an app from outside the official app store—high security risk if the source is unknown.' },
      ],
    },
  },
  {
    id: 'les-mob-4',
    moduleId: 'mod-mobile-devices-az',
    slug: 'communication-camera-qr-cloud-backup',
    title: 'Communication, Camera, Document Scanning, QR Codes & Cloud Backup',
    summary: 'Turn your phone into a pocket scanner, scan QR codes safely, and back up contacts & photos to the cloud.',
    durationMinutes: 7,
    sortOrder: 4,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Document Scanning', 'Safe QR Scanning', 'Cloud Backup', 'Contact Sync'],
    content: {
      objective: 'Use mobile camera tools for document scanning and safe QR code reading, and configure automatic cloud backup for contacts and photos.',
      explanation: [
        'Your smartphone camera is more than selfies—it is a **pocket document scanner**! In Google Drive (tap `+ -> Scan`) or Apple Notes (tap Camera -> Scan Documents), you can turn homework, ID copies, or receipts into crisp, lightweight **PDF files**.',
        '**QR Codes** are square barcodes that open websites, menus, or Wi-Fi networks instantly when you point your camera at them. **Safety rule:** Always read the **preview web link** that pops up BEFORE tapping it—scammers sometimes paste fake QR stickers over real ones ("quishing")!',
        'What happens if your phone is lost or broken tomorrow? If you turn on **Google Contacts Sync / iCloud Contacts** and **Google Photos / iCloud Backup (on Wi-Fi only)**, every contact and cherished photo is safely restored the moment you sign into a new phone!',
      ],
      narrationScript:
        'Your smartphone camera can scan homework and documents into clean PDFs, read QR codes safely by checking the preview link first, and automatically back up your contacts and photos to the cloud on Wi-Fi so losing a phone never means losing your memories.',
      media: {
        imageUrl: '/media/mod-mobile-devices-az.jpg',
        imageAlt: 'Smartphone document scanning, QR code preview safety, and cloud contact backup',
        videoTitle: 'Camera, QR Safety & Cloud Backup Walkthrough',
        captions: 'Learn how to scan PDFs, verify QR code links, and back up contacts and photos automatically.',
      },
      pathExamples: {
        explore: 'Use your camera to scan a drawing or homework sheet so it looks neat and bright like a real book page!',
        build: 'Back up your school contacts and project PDFs to Google Drive so you can access them on a school computer too.',
        apply: 'Scanning receipts/CVs to clean PDFs and inspecting QR URLs before tapping are essential workplace mobile skills.',
        beginner: 'Saving contacts to your Google or Apple account (not just the phone memory) means you never lose phone numbers again.',
      },
      simulation: {
        type: 'file-organizer',
        title: 'Mobile Files & Cloud Backup Organizer',
        instructions: 'Sort each mobile item into the best folder or backup destination.',
        touchAlternativeNote: 'Tap an item, then tap the matching destination folder.',
        data: {
          folders: [
            { id: 'pdfs', label: 'Scanned PDFs (Drive)' },
            { id: 'photos', label: 'Cloud Photos Backup' },
            { id: 'contacts', label: 'Safe Contacts Sync' },
          ],
          files: [
            { id: 'f1', name: 'Science_Homework_Scan.pdf', correctFolder: 'pdfs' },
            { id: 'f2', name: 'Clinic_Receipt_2026.pdf', correctFolder: 'pdfs' },
            { id: 'f3', name: 'Graduation_Family_Photo.jpg', correctFolder: 'photos' },
            { id: 'f4', name: 'Aunt_Mary_Phone_Number.vcf', correctFolder: 'contacts' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Open Contacts -> Settings and verify new contacts save to your cloud account (Google or iCloud) rather than "Phone only".',
          'Open Google Photos or iCloud Photos and set Backup to "Wi-Fi only" so it never uses your mobile data bundle.',
          'Practice scanning a piece of paper using Google Drive Scan or Apple Notes Scan.',
        ],
        hints: [
          'Always place paper on a flat, well-lit table when scanning a document for the clearest text.',
        ],
      },
      independentChallenge: {
        prompt: 'Confirm where your contacts are saved and explain what you check before tapping a QR code link in public.',
        checklist: [
          'Checked Contact Sync destination (Google/iCloud)',
          'Set Photo Backup to Wi-Fi only',
          'Know how to inspect the URL preview on a QR code before tapping',
        ],
        sampleSolution: 'My contacts sync to my Google account, photos back up on Wi-Fi only, and I always check the website domain before tapping any QR link.',
      },
      quiz: [
        {
          id: 'q-mob-4-1',
          prompt: 'Before tapping the link that appears after scanning a public QR code, what should you always check?',
          options: [
            'The preview website domain name to make sure it is genuine and not a fake sticker link',
            'Your phone’s wallpaper color',
            'Whether Bluetooth is turned on',
            'The volume level',
          ],
          correctIndex: 0,
          hint: 'Scammers sometimes stick fake QR codes over real posters.',
          explanation: 'Always read the preview URL shown by your camera before tapping a QR link to avoid phishing ("quishing").',
        },
        {
          id: 'q-mob-4-2',
          prompt: 'Why is saving contacts to your Google or iCloud account better than saving to "Phone memory only"?',
          options: [
            'If your phone is lost or broken, all your numbers restore automatically on a new device',
            'It makes phone calls free',
            'It doubles battery size',
            'It hides your caller ID',
          ],
          correctIndex: 0,
          hint: 'Think about what happens when you switch phones.',
          explanation: 'Cloud-synced contacts survive lost, stolen, or broken devices and restore in seconds when you sign in.',
        },
        {
          id: 'q-mob-4-3',
          prompt: 'How can you back up photos automatically without draining your paid mobile data bundle?',
          options: [
            'Set Cloud Photo Backup to "Wi-Fi only"',
            'Turn off your phone permanently',
            'Delete your camera app',
            'Send every photo by SMS',
          ],
          correctIndex: 0,
          hint: 'Look in Google Photos / iCloud backup settings.',
          explanation: 'Setting cloud backup to Wi-Fi only ensures backups run automatically without touching your cellular bundle.',
        },
      ],
      recap: [
        'Use your phone camera to scan crisp PDFs and always inspect QR code URLs before tapping.',
        'Enable Cloud Contact Sync and Wi-Fi-only Photo Backup so losing a phone never erases your data.',
      ],
      glossary: [
        { term: 'QR Code', definition: 'A scannable square barcode that opens a web link, contact card, or Wi-Fi network.' },
        { term: 'Cloud Backup', definition: 'Automatically copying your contacts, photos, and documents to secure online storage.' },
      ],
    },
  },
  {
    id: 'les-mob-5',
    moduleId: 'mod-mobile-devices-az',
    slug: 'mobile-security-sim-pin-momo-find-my-device',
    title: 'Mobile Security, SIM PIN, Mobile Money Safety & Find My Device',
    summary: 'Lock down your smartphone against theft, SIM swaps, public Wi-Fi traps, and mobile money scammers.',
    durationMinutes: 8,
    sortOrder: 5,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Screen Lock & Biometrics', 'SIM PIN', 'Find My Device', 'Mobile Money Protection'],
    content: {
      objective: 'Configure essential smartphone security layers (Screen Lock, SIM PIN, Find My Device, WhatsApp 2-Step Verification) and defend against mobile fraud.',
      explanation: [
        'Every phone needs **3 strong shields**: (1) a **6-digit PIN/passcode + Fingerprint/Face ID** screen lock (never `1234` or your birth year!), (2) a **SIM Lock PIN** (Settings -> Security -> SIM Card Lock) so a thief cannot pull out your SIM and put it in another phone to steal OTP codes, and (3) **Find My Device (Android) / Find My iPhone** so you can locate, ring, lock, or remotely wipe a lost phone.',
        'For **Mobile Money (Airtel Money, MTN MoMo, Zamtel Money)** and **WhatsApp**: enable **WhatsApp Two-Step Verification** (6-digit PIN), NEVER share any SMS OTP code over a phone call, and always verify unexpected "wrong transfer" deposits using the official USSD menu.',
        'When charging in public places (airports, buses, cafes), use your **own wall plug adapter** instead of unknown public USB ports (avoiding "juice jacking"), and avoid logging into banking apps over open, password-free public Wi-Fi.',
      ],
      narrationScript:
        'Protect your smartphone with three powerful shields: a strong screen lock with fingerprint or face unlock, a SIM card PIN so thieves cannot steal your SMS codes, and Find My Device to track or lock a lost phone. Plus, keep Mobile Money and WhatsApp locked with Two-Step Verification.',
      media: {
        imageUrl: '/media/mod-mobile-devices-az.jpg',
        imageAlt: 'Smartphone security shield showing screen lock, SIM PIN, Find My Device, and Mobile Money safety',
        videoTitle: 'Mobile Security & Anti-Theft Walkthrough',
        captions: 'Set up Screen Lock, SIM PIN, Find My Device, WhatsApp 2FA, and safe public charging habits.',
      },
      pathExamples: {
        explore: 'Never use 1234 or an "L" pattern as your screen lock—make a secret code only you and your parents know!',
        build: 'Turn on Find My Device now so if your phone ever falls out of your bag at school, you can ring or lock it immediately.',
        apply: 'Setting a SIM PIN stops thieves from receiving your bank/WhatsApp OTP codes on another phone if your handset is stolen.',
        beginner: 'Enabling WhatsApp 2-Step Verification and refusing to read SMS OTP codes on calls stops 95% of mobile account takeovers.',
      },
      simulation: {
        type: 'phishing-inspector',
        title: 'Mobile Security & Fraud Defense Lab',
        instructions: 'Review each mobile message or prompt and decide whether it is Safe or a Scam/Risk.',
        touchAlternativeNote: 'Tap Safe or Scam for each mobile scenario.',
        data: {
          messages: [
            {
              id: 'ms1',
              sender: '+26097XXXX45',
              subject: '5G SIM Upgrade Code',
              body: 'Read me the 4-digit SMS code we just sent or your SIM will be deactivated tonight!',
              verdict: 'phishing',
              clue: 'Networks never ask for OTP codes on calls—this is a SIM-swap attack.',
            },
            {
              id: 'ms2',
              sender: 'Android / iOS Settings',
              subject: 'Turn on Find My Device',
              body: 'Enable Find My Device in official Settings so you can locate or lock your phone if lost.',
              verdict: 'safe',
              clue: 'Built-in official anti-theft feature inside your phone’s own Settings app.',
            },
            {
              id: 'ms3',
              sender: 'WhatsApp Unknown',
              subject: 'Vote for My Child',
              body: 'Click this link and type the 6-digit WhatsApp code sent to your phone to vote!',
              verdict: 'phishing',
              clue: 'Never type a 6-digit WhatsApp registration code into any website.',
            },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Check that your Screen Lock auto-locks after 30 seconds to 1 minute of inactivity.',
          'Open WhatsApp -> Settings -> Account -> Two-Step Verification and set a memorable 6-digit PIN.',
          'Confirm Find My Device (Android) or Find My iPhone (iOS) is switched ON in Settings.',
        ],
        hints: [
          'If you enable a SIM PIN, keep your SIM card’s original PUK code stored safely at home in case you mistype the PIN 3 times.',
        ],
      },
      independentChallenge: {
        prompt: 'Complete a 3-point Mobile Security Check on your device and note which shield you upgraded today.',
        checklist: [
          'Strong Screen Lock (6-digit PIN / biometrics) enabled',
          'WhatsApp Two-Step Verification checked',
          'Find My Device / Find My iPhone confirmed active',
        ],
        sampleSolution: 'I enabled WhatsApp Two-Step Verification, confirmed Find My Device is ON, and shortened auto-lock to 1 minute.',
      },
      quiz: [
        {
          id: 'q-mob-5-1',
          prompt: 'How does setting a SIM Card PIN protect you if your phone is stolen?',
          options: [
            'A thief cannot move your SIM into another phone to receive your banking or WhatsApp OTP codes',
            'It makes the phone waterproof',
            'It gives you free mobile data',
            'It increases camera zoom',
          ],
          correctIndex: 0,
          hint: 'Without a SIM PIN, anyone can insert your SIM into another phone and read incoming SMS codes.',
          explanation: 'A SIM PIN blocks unauthorized use of your SIM card in another handset, protecting OTP-based accounts.',
        },
        {
          id: 'q-mob-5-2',
          prompt: 'What can "Find My Device" (Android) or "Find My iPhone" (iOS) do if your phone goes missing?',
          options: [
            'Show its location on a map, play a loud ring, lock the screen, or remotely erase private data',
            'Physically fly the phone back to you',
            'Repair a cracked screen',
            'Increase your airtime balance',
          ],
          correctIndex: 0,
          hint: 'It is your remote anti-theft control panel.',
          explanation: 'Find My Device lets you locate, ring, lock, or wipe a lost/stolen phone remotely from another browser.',
        },
        {
          id: 'q-mob-5-3',
          prompt: 'What is the safest habit when banking on your phone outside the home?',
          options: [
            'Use your own mobile data (or trusted private Wi-Fi) rather than open password-free public Wi-Fi',
            'Connect to any free open Wi-Fi named "FreeAirportWiFi"',
            'Save your PIN in an unlocked note called "Bank PIN"',
            'Let a stranger hold your unlocked phone',
          ],
          correctIndex: 0,
          hint: 'Open public Wi-Fi networks can be monitored by attackers.',
          explanation: 'Your own encrypted cellular mobile data is much safer for banking and mobile money than unsecured public Wi-Fi.',
        },
      ],
      recap: [
        'Combine Screen Lock + SIM PIN + Find My Device + WhatsApp 2-Step Verification for rock-solid mobile security.',
        'Avoid open public Wi-Fi for banking and never share SMS OTP codes with any caller.',
      ],
      glossary: [
        { term: 'SIM PIN', definition: 'A security code required whenever a phone restarts or the SIM card is moved to another device.' },
        { term: 'Find My Device', definition: 'Built-in Android/iOS service to locate, ring, lock, or wipe a lost or stolen device remotely.' },
      ],
    },
  },
  {
    id: 'les-mob-6',
    moduleId: 'mod-mobile-devices-az',
    slug: 'accessibility-wellbeing-offline-troubleshooting',
    title: 'Accessibility, Digital Wellbeing, Offline Mastery & A–Z Troubleshooting',
    summary: 'Customize phones for every ability, build healthy screen habits, work 100% offline, and fix common phone problems calmly.',
    durationMinutes: 8,
    sortOrder: 6,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Mobile Accessibility', 'Digital Wellbeing', 'Offline Tools', 'Phone Troubleshooting'],
    content: {
      objective: 'Use built-in mobile accessibility and digital wellbeing tools, prepare phones for offline use, and troubleshoot frozen screens, weak signal, and battery drain.',
      explanation: [
        'Modern smartphones include powerful **Accessibility** tools for everyone: **Text Size & Bold Text**, **Magnification**, **Live Captions** for videos, **High Contrast**, and screen readers (**TalkBack** on Android, **VoiceOver** on iPhone).',
        'Protect your eyes and sleep with **Digital Wellbeing / Screen Time**: turn on **Night Light / Blue Light Filter** in the evening, set **Bedtime / Do Not Disturb** so notifications stay quiet while you sleep, and use **App Timers** to keep social media balanced.',
        'When your phone misbehaves, stay calm and follow the **A–Z Troubleshooting Ladder**: (1) **Frozen app?** Swipe it closed and reopen. (2) **Phone frozen?** Hold Power (or Power + Volume Down) for 10 seconds to force-restart (your files stay safe!). (3) **No signal?** Toggle **Airplane Mode ON for 10 seconds, then OFF** to reconnect cleanly. (4) **Always back up** before ever considering a Factory Reset!',
      ],
      narrationScript:
        'In this final lesson of Mobile Devices A to Z, discover built-in accessibility tools like larger text, captions, and screen readers, set healthy Digital Wellbeing and Bedtime schedules, use offline apps like DigiSpark and Offline Maps, and solve frozen screens or weak signal calmly.',
      media: {
        imageUrl: '/media/mod-mobile-devices-az.jpg',
        imageAlt: 'Smartphone accessibility settings, Digital Wellbeing bedtime mode, and troubleshooting checklist',
        videoTitle: 'Accessibility, Wellbeing & Troubleshooting Walkthrough',
        captions: 'Master mobile accessibility, Digital Wellbeing, offline apps, and calm A–Z troubleshooting.',
      },
      pathExamples: {
        explore: 'Setting a Bedtime timer helps your brain rest so you wake up energized for school!',
        build: 'Downloading Offline Maps and DigiSpark lessons on Wi-Fi lets you study and navigate even with zero airtime.',
        apply: 'Knowing how to force-restart a frozen phone, diagnose battery-draining apps, and toggle Airplane Mode fixes 80% of daily phone issues.',
        beginner: 'Increasing Font Size and Display Size in Settings -> Accessibility makes every message and button effortless to read.',
      },
      simulation: {
        type: 'boss-battle',
        title: 'Mobile Devices A–Z Mastery Boss Challenge',
        instructions: 'Defeat the 4 classic mobile device headaches using calm, smart A–Z troubleshooting!',
        touchAlternativeNote: 'Tap the best fix for each mobile challenge.',
        data: {
          bossName: 'Dr. Glitch (The Mobile Freeze Bug)',
          rounds: [
            {
              prompt: 'Your phone screen is completely frozen and will not respond to taps. What is the safest fix?',
              options: [
                'Hold Power (or Power + Volume Down) for 10 seconds to force-restart safely',
                'Hit the phone against a table',
                'Immediately factory-reset and lose all photos',
              ],
              correctIndex: 0,
              damageText: 'Clean force-restart! Your phone boots smoothly with all files intact.',
            },
            {
              prompt: 'Your mobile signal bars suddenly disappeared even though others nearby have signal. What quick trick reconnects your radio?',
              options: [
                'Toggle Airplane Mode ON for 10 seconds, then OFF',
                'Delete all your photos',
                'Install 5 flashlight apps',
              ],
              correctIndex: 0,
              damageText: 'Signal restored! Toggling Airplane Mode refreshes your connection to the nearest cell tower.',
            },
            {
              prompt: 'A grandparent says the text on their phone is too tiny to read comfortably. Where do you fix this?',
              options: [
                'Settings -> Accessibility -> Font Size & Display Size',
                'Turn off Wi-Fi',
                'Erase the SIM card',
              ],
              correctIndex: 0,
              damageText: 'Crystal clear text! Accessibility settings make phones welcoming for every age.',
            },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Open Settings -> Accessibility and test increasing Text Size or enabling Bold Text.',
          'Open Digital Wellbeing / Screen Time and schedule a calm Bedtime / Do Not Disturb window.',
          'Practice the Airplane Mode 10-second signal refresh trick.',
        ],
        hints: [
          'Restarting your phone once a week keeps memory fresh and prevents slowdowns!',
        ],
      },
      independentChallenge: {
        prompt: 'Write down your 3-step Mobile Rescue Plan for when a phone freezes, runs low on storage, or loses signal.',
        checklist: [
          'Included safe Force-Restart for frozen screens',
          'Included Cache Cleanup / Video review for low storage',
          'Included Airplane Mode toggle for signal refresh',
        ],
        sampleSolution: '1. Frozen screen -> 10-sec restart. 2. Low storage -> clear app cache & move photos to Wi-Fi cloud backup. 3. No signal -> Airplane Mode on 10s, then off.',
      },
      quiz: [
        {
          id: 'q-mob-6-1',
          prompt: 'Your phone suddenly loses network signal even though you are in a good coverage area. What is the fastest first troubleshooting step?',
          options: [
            'Turn Airplane Mode ON for 10 seconds, then OFF to reconnect to the cell tower',
            'Buy a brand-new phone immediately',
            'Factory reset the device',
            'Remove the screen protector',
          ],
          correctIndex: 0,
          hint: 'Refreshing the cellular radio takes just 10 seconds.',
          explanation: 'Toggling Airplane Mode ON and OFF forces your phone to cleanly re-register with the strongest nearby cell tower.',
        },
        {
          id: 'q-mob-6-2',
          prompt: 'Before ever performing a "Factory Reset" on a smartphone, what MUST you do first?',
          options: [
            'Back up all important contacts, photos, and documents to the cloud or a computer',
            'Delete your email account',
            'Drain the battery to 0%',
            'Remove the protective case',
          ],
          correctIndex: 0,
          hint: 'A factory reset erases everything stored only on the phone.',
          explanation: 'Factory reset wipes local storage back to day one—always back up photos, contacts, and files first.',
        },
        {
          id: 'q-mob-6-3',
          prompt: 'Which built-in feature helps protect your eyes and sleep at night?',
          options: [
            'Digital Wellbeing Bedtime Mode / Night Light & Do Not Disturb',
            'Maximum screen brightness at midnight',
            'Turning on Personal Hotspot all night',
            'Disabling Screen Lock',
          ],
          correctIndex: 0,
          hint: 'Look in Digital Wellbeing or Display settings.',
          explanation: 'Night Light reduces blue glare and Bedtime / Do Not Disturb silences late-night pings for healthy rest.',
        },
      ],
      recap: [
        'Use Accessibility and Digital Wellbeing to tailor any phone to your eyes, ears, and healthy daily schedule.',
        'Calmly solve most phone issues using force-restart, cache cleanup, and the 10-second Airplane Mode refresh.',
      ],
      glossary: [
        { term: 'TalkBack / VoiceOver', definition: 'Built-in Android and iOS screen readers that speak everything on screen for low-vision users.' },
        { term: 'Digital Wellbeing', definition: 'Built-in settings to track screen time, set app limits, and silence late-night notifications.' },
      ],
    },
  },
];
