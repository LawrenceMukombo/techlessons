export interface GlossaryTerm {
  term: string;
  meaning: string;
}

export interface MistakeFix {
  mistake: string;
  fix: string;
}

export interface ModuleDeepDive {
  howItWorks: string[];
  keyTerms: GlossaryTerm[];
  commonMistakes: MistakeFix[];
  caseStudy: string;
}

export const MODULE_DEEP_DIVES: Record<string, ModuleDeepDive> = {
  'mod-computer-basics': {
    howItWorks: [
      'Every digital device—whether a desktop PC, laptop, tablet, or smartphone—follows the exact same **IPO (Input → Processing → Output)** loop. When you press a key or tap an icon (**Input**), electrical signals race to the **CPU (Central Processing Unit)**, which runs billions of tiny instructions per second (**Processing**), then updates pixels on your screen or plays sound through speakers (**Output**).',
      'While you are actively working, your device keeps open apps and files in **RAM (Random Access Memory)**—think of RAM like your study desk: fast to reach, but cleared the moment power switches off. Long-term **Storage (SSD, HDD, USB, or Cloud)** is like your filing cabinet: it keeps your documents, photos, and apps safely saved even after you shut down.',
    ],
    keyTerms: [
      { term: 'CPU (Processor)', meaning: 'The brain of the computer that executes instructions and calculations.' },
      { term: 'RAM (Memory)', meaning: 'Fast, temporary workspace for open apps; clears when power turns off.' },
      { term: 'SSD / Storage', meaning: 'Permanent solid-state storage that keeps your OS, apps, and files safe.' },
      { term: 'Operating System (OS)', meaning: 'Core software (Windows, macOS, Linux, Android, iOS) that manages hardware and apps.' },
    ],
    commonMistakes: [
      { mistake: 'Holding the power button to force-off a working computer', fix: 'Use Start → Shut Down so open files finish saving and the OS closes cleanly.' },
      { mistake: 'Confusing RAM (e.g. 8 GB) with Storage (e.g. 256 GB)', fix: 'RAM affects how many apps run smoothly at once; Storage is how many files you can keep.' },
      { mistake: 'Pulling out a USB flash drive while files are still copying', fix: 'Click "Safely Remove Hardware / Eject" first so files are never corrupted.' },
    ],
    caseStudy:
      'A student typing a 5-page report experiences a sudden power cut. Because they saved to SSD/Cloud (long-term storage) rather than leaving unsaved changes only in RAM, all 5 pages survive safely!',
  },
  'mod-files-folders': {
    howItWorks: [
      'Think of your computer’s storage like a well-organized library: **Folders (Directories)** are the shelves and drawers, while **Files** are the individual books and pages inside them. Every file has a **File Path** (such as `Documents/2026/Science/Lab1.pdf`) that tells the operating system its exact address.',
      'The letters after the dot—called the **File Extension** (`.pdf`, `.docx`, `.xlsx`, `.jpg`, `.mp4`, `.zip`, `.exe`)—tell your computer *which app* should open the file. Renaming a file’s extension randomly can stop it from opening, and clicking an unexpected `.exe` or `.bat` program file from a stranger can install malware.',
    ],
    keyTerms: [
      { term: 'Folder Tree', meaning: 'Nested folders (Main → Subfolder) that keep hundreds of files easy to find.' },
      { term: 'File Extension', meaning: 'The suffix after the dot (.pdf, .jpg, .docx) identifying the file type.' },
      { term: 'ZIP Archive', meaning: 'A single compressed folder bundling multiple files for easy sharing.' },
      { term: '3-2-1 Backup', meaning: '3 copies of vital files, on 2 different media, with 1 copy off-site or in the cloud.' },
    ],
    commonMistakes: [
      { mistake: 'Saving every file onto the Desktop named "Document1" or "New File"', fix: 'Use clear, date-sortable names like `2026-04-12_Maths_Homework.pdf` inside subject folders.' },
      { mistake: 'Keeping the only copy of a CV or project on one USB flash drive', fix: 'USB sticks get lost or fail—always keep a second copy on your computer or cloud drive.' },
      { mistake: 'Opening unknown `.exe` attachments disguised as invoices', fix: 'Stick to safe document formats like `.pdf` and verify unexpected senders first.' },
    ],
    caseStudy:
      'A community youth coordinator organizes 400 workshop files into `2026_Workshops / 01_Budgets`, `02_Attendance`, and `03_Photos`. When an auditor asks for March receipts, she finds the exact PDF in 4 seconds.',
  },
  'mod-keyboard-typing': {
    howItWorks: [
      'Touch typing trains **muscle memory** so your fingers know where every key lives without staring down at the keyboard. The two tiny raised bumps on **`F`** and **`J`** are tactile anchors—place your left index finger on `F` and right index finger on `J`, and the rest of your fingers naturally rest on the **Home Row (`A S D F` and `J K L ;`)**.',
      'Combining modifier keys (**`Ctrl`** on Windows/Linux or **`Cmd`** on Mac) with letter keys unlocks instant **Keyboard Shortcuts**: `Ctrl+C` (Copy), `Ctrl+V` (Paste), `Ctrl+Z` (Undo), `Ctrl+S` (Save), and `Ctrl+F` (Find). Mastering just those five shortcuts saves hours every single week.',
    ],
    keyTerms: [
      { term: 'Home Row', meaning: 'The middle letter row (A S D F – J K L ;) where fingers rest between keystrokes.' },
      { term: 'WPM & Accuracy', meaning: 'Words Per Minute (speed) and percentage of error-free keys; accuracy always comes first.' },
      { term: 'Modifier Keys', meaning: 'Shift, Ctrl, Alt, and Cmd keys held together with other keys to run commands.' },
      { term: 'Ctrl+Z (Undo)', meaning: 'Your digital safety net—instantly reverses your last accidental edit or deletion.' },
    ],
    commonMistakes: [
      { mistake: 'Trying to type super fast while making constant errors', fix: 'Slow down to achieve 95%+ accuracy first; speed rises naturally once finger positions stick.' },
      { mistake: 'Pressing Caps Lock on and off just to capitalize one letter', fix: 'Hold `Shift` with the opposite pinky while tapping the letter—much faster and cleaner.' },
      { mistake: 'Resting wrists bent sharply on a hard desk edge', fix: 'Keep wrists straight and relaxed, elbows near 90 degrees, and take brief stretch breaks.' },
    ],
    caseStudy:
      'A secondary student practices 5 minutes of Home Row drills daily for 3 weeks. Her typing accuracy jumps from 74% to 96%, and she finishes timed computer-based exams with 15 minutes to spare.',
  },
  'mod-internet-safety': {
    howItWorks: [
      'When you visit a website, your browser reads the **URL (Uniform Resource Locator)** from left to right: `https://` means traffic is encrypted in transit, and the **root domain** immediately before the first single `/` (for example `zra.org.zm` in `https://portal.zra.org.zm/login`) tells you who *actually* owns the page. Scammers try to trick you with look-alike domains like `zra-login-verify.xyz`.',
      'Passwords alone are no longer enough because leaked password lists are traded online. Combining a **unique 12+ character passphrase** (like `Zambezi!Mango74Cloud`) with **Multi-Factor Authentication (MFA / 2FA)** means even if a thief steals your password, they still cannot enter your account without your second verification factor.',
    ],
    keyTerms: [
      { term: 'HTTPS Padlock', meaning: 'Encrypts data sent between your browser and server—though scam sites can also use HTTPS, so still check the domain!' },
      { term: 'Phishing', meaning: 'Deceptive emails, SMS, or fake login pages pretending to be trusted banks or schools to steal credentials.' },
      { term: 'Passphrase', meaning: 'A long, memorable combination of 3–4 unrelated words plus numbers/symbols—far stronger than short passwords.' },
      { term: 'MFA / 2FA', meaning: 'A second login proof (authenticator app code or passkey) beyond just your password.' },
    ],
    commonMistakes: [
      { mistake: 'Reusing the exact same password on email, Facebook, and banking', fix: 'Use a unique password for every vital account, especially your main email.' },
      { mistake: 'Trusting any link just because it has a green/grey padlock', fix: 'HTTPS only proves encryption, NOT honesty—always read the exact domain name.' },
      { mistake: 'Sharing OTP verification codes with someone who calls claiming to be support', fix: 'Real bank, mobile money, or school staff will NEVER ask you to read back an OTP code.' },
    ],
    caseStudy:
      'A learner receives an urgent SMS saying "Your account closes in 2 hours—click `bank-verify-now.top`." By inspecting the fake `.top` domain instead of clicking, she deletes the scam and protects her family’s savings.',
  },
  'mod-docs-presentations': {
    howItWorks: [
      'Good documents are designed to be **scanned effortlessly**—not read as giant walls of text. Using built-in **Heading Styles (`Heading 1`, `Heading 2`)** creates clear visual hierarchy, lets word processors generate an automatic Table of Contents, and allows screen readers to jump cleanly between sections.',
      'Presentations follow a different rule than documents: your slides are a **visual backdrop**, not your full speech script! Aim for **1 main idea per slide**, **3–5 short bullet points**, high color contrast, and large readable fonts (24pt+) so people in the back row can read every word effortlessly.',
    ],
    keyTerms: [
      { term: 'Heading Hierarchy', meaning: 'Using H1 for titles and H2/H3 for sections so readers and screen readers navigate cleanly.' },
      { term: 'PDF Export', meaning: 'Freezes your exact fonts, tables, and margins so a document prints identically on any computer.' },
      { term: 'Alt Text', meaning: 'Short written description attached to an image for accessibility and slow connections.' },
      { term: 'White Space', meaning: 'Intentional breathing room around text and images that makes pages look clean and modern.' },
    ],
    commonMistakes: [
      { mistake: 'Pasting 12-line paragraphs onto a presentation slide and reading them word-for-word', fix: 'Put 3–4 concise keywords on the slide and speak the fuller story to your audience.' },
      { mistake: 'Pressing the Spacebar 30 times to center a title', fix: 'Use the Center Align tool or Tab stops so formatting never breaks on another screen.' },
      { mistake: 'Sending an editable `.docx` CV to employers where fonts shift', fix: 'Always export final CVs, letters, and posters as clean `.pdf` files.' },
    ],
    caseStudy:
      'A graduate redesigns her crowded 3-page CV into a crisp 1-page PDF with clean Heading 2 sections and bullet achievements. Recruiters can read her top skills in 8 seconds and invite her to interview.',
  },
  'mod-spreadsheets-data': {
    howItWorks: [
      'A spreadsheet is a grid of **Columns (`A, B, C...`)** and **Rows (`1, 2, 3...`)**. Where a column meets a row is a **Cell** with a unique address like **`B2`**. A group of connected cells is a **Range**, written with a colon like **`B2:B5`** (meaning B2, B3, B4, and B5 together).',
      'The true magic of spreadsheets is **Formulas**, which ALWAYS start with an equals sign (`=`). When you write `=SUM(B2:B5)` or `=AVERAGE(B2:B5)`, the spreadsheet references the *cells*, not hardcoded numbers—so if you change one price in `B3`, your total, average, and linked bar chart all update instantaneously!',
    ],
    keyTerms: [
      { term: 'Cell Reference (B2)', meaning: 'The exact column + row coordinate of a cell used inside formulas.' },
      { term: 'Range (B2:B5)', meaning: 'A continuous block of cells from the first cell to the last cell.' },
      { term: '=SUM() & =AVERAGE()', meaning: 'Core functions that add up values or calculate the mean across a range.' },
      { term: 'Number Formatting', meaning: 'Displaying currency (ZMW, $) or % visually while keeping the stored cell value a pure number.' },
    ],
    commonMistakes: [
      { mistake: 'Forgetting the `=` sign at the start of a formula', fix: 'Without `=`, the spreadsheet treats `SUM(B2:B5)` as plain text instead of calculating.' },
      { mistake: 'Typing currency letters like `K250` manually inside a number cell', fix: 'Type pure `250` and apply Currency formatting so formulas never skip the cell.' },
      { mistake: 'Adding numbers on a phone calculator and typing the total by hand', fix: 'Always use `=SUM(...)` so totals stay accurate whenever any item changes.' },
    ],
    caseStudy:
      'A market vendor tracks daily tomato, onion, and transport costs in a simple 4-column spreadsheet using `=SUM()` for total sales and `=B2-C2` for daily profit—spotting immediately which days earn the highest margin.',
  },
  'mod-email-etiquette': {
    howItWorks: [
      'Email remains the official digital handshake of schools, universities, NGOs, and workplaces. Every email has 4 key parts: **Recipients (`To`, `CC`, `BCC`)**, a **Specific Subject Line** (so the recipient knows the topic before opening), a **Clear Body** (greeting, concise purpose, action requested), and a **Polite Sign-Off**.',
      'Understanding **`CC` vs. `BCC`** protects privacy: `CC` (Carbon Copy) shares everyone’s email addresses visibly with the whole group, while **`BCC` (Blind Carbon Copy)** hides recipients’ addresses from each other—essential when emailing parents, clients, or large mailing lists.',
    ],
    keyTerms: [
      { term: 'Subject Line', meaning: 'Short 5–8 word summary of the email’s exact purpose (never leave blank!).' },
      { term: 'CC (Carbon Copy)', meaning: 'Keeps relevant colleagues informed; all recipients can see CC’d addresses.' },
      { term: 'BCC (Blind Copy)', meaning: 'Sends to multiple people while keeping their email addresses private from one another.' },
      { term: 'Reply vs. Reply All', meaning: 'Reply answers only the sender; Reply All sends to everyone on the thread—use carefully!' },
    ],
    commonMistakes: [
      { mistake: 'Writing the entire message inside the Subject line or leaving it blank', fix: 'Keep Subject short (e.g. `Application: Junior ICT Intern – Chanda Phiri`) and write details in the body.' },
      { mistake: 'Hitting "Reply All" on a 200-person school announcement just to say "Thanks"', fix: 'Use single "Reply" unless every single recipient genuinely needs your answer.' },
      { mistake: 'Forgetting to attach the CV or PDF mentioned in the email', fix: 'Attach the file FIRST, verify its filename, then proofread before clicking Send.' },
    ],
    caseStudy:
      'A school administrator sends term dates to 150 parents using `BCC` so no parent’s private email address is exposed—preventing spam and respecting family privacy.',
  },
  'mod-computational-mobile': {
    howItWorks: [
      '**Computational Thinking** is a universal problem-solving superpower with 4 steps: **Decomposition** (breaking a big task into small pieces), **Pattern Recognition** (spotting what repeats), **Abstraction** (focusing on essential details), and **Algorithms** (writing clear, ordered step-by-step instructions).',
      'Those exact ideas power every smartphone app you use—from QR code scanners to offline sync queues. When an algorithm produces an unexpected result, **debugging** means tracing one step at a time to locate the exact line where logic diverged.',
    ],
    keyTerms: [
      { term: 'Algorithm', meaning: 'A finite, step-by-step sequence of clear instructions that solves a problem.' },
      { term: 'Decomposition', meaning: 'Splitting a large, intimidating task into smaller, manageable steps.' },
      { term: 'Loop / Repetition', meaning: 'Repeating a pattern automatically until a clear stopping condition is reached.' },
      { term: 'Debugging', meaning: 'Calmly finding and fixing errors in logic or sequence one step at a time.' },
    ],
    commonMistakes: [
      { mistake: 'Assuming computers "guess what you meant" if steps are out of order', fix: 'Computers follow instructions literally—verify exact step order from start to finish.' },
      { mistake: 'Scanning random public QR stickers without previewing the URL', fix: 'Always inspect the destination domain before tapping through a QR link.' },
      { mistake: 'Streaming HD videos over mobile data instead of saving offline on Wi-Fi', fix: 'Download lessons and maps on Wi-Fi to save bundles and study anywhere.' },
    ],
    caseStudy:
      'Planning a school sports day feels overwhelming until students decompose it into 4 smaller checklists (Teams, Schedule, First Aid, Refreshments)—turning chaos into a smooth event.',
  },
  'mod-gamified-missions': {
    howItWorks: [
      'Research in cognitive science shows we remember up to **75% more** when we actively apply knowledge in interactive challenges compared to passively reading. Gamified Escape Rooms and Boss Battles turn abstract ICT rules into fast, memorable real-world reflexes.',
      'Every mission in this module uses **Zero-Shame Mastery**: if a lock or boss round trips you up, instant explanatory feedback shows *why* the safer choice works so you can retry immediately and build permanent muscle memory.',
    ],
    keyTerms: [
      { term: 'Active Recall', meaning: 'Testing yourself through scenarios and puzzles to lock knowledge into long-term memory.' },
      { term: 'Zero-Shame Retry', meaning: 'Treating mistakes as helpful clues rather than failures—retry until you master it!' },
      { term: 'Mastery Rule (80%+)', meaning: 'Completing the hands-on simulation AND scoring 80% or higher on the quiz.' },
      { term: 'XP & Badges', meaning: 'Personal progress milestones tracking your own growth (no stressful public leaderboards).' },
    ],
    commonMistakes: [
      { mistake: 'Guessing quickly without reading the feedback clue when wrong', fix: 'Read the 1-sentence explanation—it reveals the exact real-world pattern to remember.' },
      { mistake: 'Skipping the hands-on lab and jumping straight to the quiz', fix: 'Completing the lab first builds practical intuition AND counts toward full Mastery.' },
      { mistake: 'Stopping after one attempt at 60%', fix: 'Review the hint, retry calmly, and push your score to 80%+ for full mastery.' },
    ],
    caseStudy:
      'After playing the Phishing Boss Battle twice in class, a Grade 8 learner immediately spots a fake "Free Gaming Gems" link at home and warns his younger brother not to enter their parent’s password.',
  },
  'mod-digital-technology': {
    howItWorks: [
      'Every photo, voice note, spreadsheet, and video in the modern world is encoded into **Binary (`0`s and `1`s)**—billions of microscopic electronic switches called **bits** (8 bits = 1 **byte**). Those bits zip across **local Wi-Fi**, **4G/5G cell towers**, **undersea fiber-optic light cables**, and **satellites** to reach **Cloud Data Centers** in milliseconds.',
      'Layered on top of that global network is the modern **Digital Ecosystem**: **Cloud Computing** (renting storage and apps on demand), **AI & Machine Learning** (pattern recognition), **IoT & Robotics** (smart physical sensors), **Digital Finance** (mobile money & instant payments), and **Green ICT** (energy efficiency and safe e-waste recycling).',
    ],
    keyTerms: [
      { term: 'Bit & Byte', meaning: 'A bit is a single 0 or 1; 8 bits make 1 byte (roughly one text character).' },
      { term: 'Cloud Computing', meaning: 'Running apps and storing data on secure remote servers accessed over the internet.' },
      { term: 'Fiber-Optic Cable', meaning: 'Hair-thin glass strands carrying internet data across cities and oceans as pulses of light.' },
      { term: 'Digital Inclusion', meaning: 'Ensuring technology works for all ages, languages, abilities, and low-bandwidth areas.' },
    ],
    commonMistakes: [
      { mistake: 'Thinking "the Cloud" floats in the sky with no physical location', fix: 'The Cloud is real physical servers in climate-controlled data centers connected by cables.' },
      { mistake: 'Assuming new tech like AI or mobile money is automatically error-free', fix: 'Every digital tool still needs human verification, privacy controls, and offline fallbacks.' },
      { mistake: 'Ignoring e-waste when upgrading old gadgets', fix: 'Repair, donate wiped devices, or recycle batteries safely to protect local soil and water.' },
    ],
    caseStudy:
      'A rural clinic logs vaccine stock offline on a tablet. When the nurse reaches 4G coverage, compressed binary packets sync to a regional cloud dashboard in 2 seconds—preventing medicine stockouts.',
  },
  'mod-mobile-devices-az': {
    howItWorks: [
      'A modern smartphone packs a full computer, camera, GPS receiver, cellular modem, and wallet into your pocket. Understanding **Settings** puts you in complete control: **Storage** shows which apps/WhatsApp videos fill your space, **Battery** reveals power-hungry background apps, and **App Permissions** lets you block torches or games from accessing your Contacts, Mic, or Location.',
      'Because phones hold **Mobile Money wallets, banking apps, and WhatsApp**, physical and SIM security are vital: set a strong **Screen Lock (PIN/Biometric)**, turn on a **SIM PIN** (so a thief cannot move your SIM into another phone to receive bank OTPs!), enable **WhatsApp Two-Step Verification**, and activate **Find My Device**.',
    ],
    keyTerms: [
      { term: 'SIM PIN', meaning: 'A 4-digit lock on your SIM card itself so thieves cannot use your number in another phone.' },
      { term: 'App Permissions', meaning: 'Controls deciding whether an app may access Camera, Microphone, Contacts, or Location.' },
      { term: 'Cache vs. Data', meaning: 'Clearing app Cache frees temporary clutter safely without deleting your account or photos.' },
      { term: 'Find My Device', meaning: 'Built-in Android/iOS service to locate, lock, or remotely erase a lost or stolen phone.' },
    ],
    commonMistakes: [
      { mistake: 'Leaving WhatsApp Auto-Download turned on for all group videos on mobile data', fix: 'Set Media Auto-Download to Wi-Fi only—saves both mobile bundles and phone storage.' },
      { mistake: 'Installing random `.apk` apps sent in WhatsApp groups instead of Play Store / App Store', fix: 'Sideloaded `.apk` files are a top source of mobile-money stealing spyware.' },
      { mistake: 'Clicking "Allow All" blindly on every app permission pop-up', fix: 'Ask: "Why does a calculator need my Contacts?" Choose "Only while using" or "Deny".' },
    ],
    caseStudy:
      'A commuter’s phone is stolen on a bus. Because she had a screen PIN, a SIM PIN, and Find My Device enabled, the thief cannot access her Mobile Money or SIM OTPs, and she locks the phone remotely from home.',
  },
  'mod-eservices-careers': {
    howItWorks: [
      'Public agencies, universities, and banks increasingly operate through **e-Service Portals** (tax filing, exam results, national registrations, utility payments). Always navigate by typing the **official domain directly** (e.g. `.gov`, `.org.zm`) rather than clicking paid search ads or forwarded WhatsApp links, and save **PDF receipts / reference numbers** for every transaction.',
      'For careers and small businesses, your **Digital Footprint** acts as your 24/7 storefront. A clean, keyword-clear **PDF CV**, a respectful professional profile, and transparent digital bookkeeping (recording every sale, expense, and Mobile Money transaction reference) build immediate trust with employers and customers.',
    ],
    keyTerms: [
      { term: 'e-Government Portal', meaning: 'Official online platform for public services, licenses, tax returns, and certificates.' },
      { term: 'ATS-Friendly CV', meaning: 'A clean, single-column PDF resume with clear headings that both recruiters and hiring software read easily.' },
      { term: 'Transaction Reference', meaning: 'The unique receipt ID proving a digital payment or application was officially received.' },
      { term: 'Digital Footprint', meaning: 'The public trail of posts, profiles, and comments employers or clients see when searching your name.' },
    ],
    commonMistakes: [
      { mistake: 'Paying a "middleman" via personal Mobile Money to process a free government portal form', fix: 'Use official portals directly and verify official biller codes before paying any fee.' },
      { mistake: 'Using an unprofessional email like `coolboy999@email.com` on job applications', fix: 'Create a clean career email such as `chanda.phiri@email.com`.' },
      { mistake: 'Trusting a screenshot of a Mobile Money transfer without checking your real wallet balance', fix: 'Fake transfer screenshots are common—always verify funds inside your official balance/SMS.' },
    ],
    caseStudy:
      'A tailor creates a free WhatsApp Business catalog with crisp window-lit photos, clear prices, and PDF receipts. Within two months, repeat referrals double because customers trust her professionalism.',
  },
  'mod-ai-prompting': {
    howItWorks: [
      'Modern **Generative AI (Large Language Models)** works by predicting the most probable next words based on patterns learned from massive text collections. It does **not** "know" truth the way a human does—which is why it can write fluent, confident sentences that contain completely invented dates, laws, or citations (**AI Hallucinations**).',
      'You get 10× better results using the **R-T-C-F Prompt Formula**: **Role** (*"Act as a patient Grade 10 biology tutor"*), **Task** (*"Explain photosynthesis in 5 simple steps"*), **Context** (*"Using everyday farm examples"*), and **Format** (*"As a short bullet list + 3 practice questions"*). Always verify facts and never paste passwords, bank details, or private IDs into public AI chats.',
    ],
    keyTerms: [
      { term: 'LLM (Large Language Model)', meaning: 'AI trained on vast text to predict, summarize, translate, and brainstorm language.' },
      { term: 'AI Hallucination', meaning: 'When AI confidently invents false facts, fake quotes, or non-existent web links.' },
      { term: 'Prompt Engineering', meaning: 'Writing clear, structured instructions (Role + Task + Context + Format) to guide AI accurately.' },
      { term: 'Deepfake / Voice Clone', meaning: 'AI-generated fake video or voice imitating a real person—often used in urgent family scams.' },
    ],
    commonMistakes: [
      { mistake: 'Copying AI essays word-for-word and submitting them as your own work', fix: 'Use AI to brainstorm, outline, and quiz yourself—write and verify your final work in your own voice.' },
      { mistake: 'Pasting confidential patient, student, or bank data into a free public chatbot', fix: 'Remove all personal names, IDs, and secrets before asking AI to help polish text.' },
      { mistake: 'Trusting an urgent phone call that "sounds like" a distressed relative asking for instant money', fix: 'Hang up and call your relative back directly on their real number or ask a family safe word.' },
    ],
    caseStudy:
      'A teacher uses R-T-C-F prompting to generate 3 reading-level versions of a water-conservation story in 30 seconds, then reviews and adapts every fact to local Zambian rivers before printing for class.',
  },
  'mod-cyber-networking': {
    howItWorks: [
      'Home and school networks center on the **Wi-Fi Router**, which connects local devices (LAN) to the wider internet (WAN). Two separate passwords protect your router: the **Wi-Fi Password** (for connecting phones/laptops using **WPA2/WPA3** encryption) and the **Router Admin Password** (which controls router settings—always change this from the factory sticker!).',
      'Defense-in-depth protects you even if one layer fails: **Password Managers + Passkeys** stop reused passwords, **Authenticator App 2FA** stops stolen passwords, **Software Updates** patch known security holes, and **Offline 3-2-1 Backups** make **Ransomware** powerless because you can wipe and restore cleanly without paying a single cent.',
    ],
    keyTerms: [
      { term: 'WPA2 / WPA3', meaning: 'Modern Wi-Fi encryption standards that scramble wireless traffic from nearby snoops.' },
      { term: 'Password Manager', meaning: 'Encrypted vault that remembers unique strong passwords for every site automatically.' },
      { term: 'TOTP Authenticator', meaning: 'App generating 6-digit rotating codes offline—safer than SMS against SIM-swap attacks.' },
      { term: 'Ransomware', meaning: 'Malware that encrypts your files and demands payment; defeated by unplugged offline backups.' },
    ],
    commonMistakes: [
      { mistake: 'Leaving the router admin login as `admin / admin` or `1234`', fix: 'Log into router settings once and set a unique admin passphrase plus a Guest Wi-Fi network.' },
      { mistake: 'Keeping your backup external hard drive permanently plugged into your PC', fix: 'Ransomware encrypts connected drives too—unplug your backup drive after syncing!' },
      { mistake: 'Ignoring Windows, Android, or browser security updates for months', fix: 'Enable automatic updates so newly discovered security flaws are patched quickly.' },
    ],
    caseStudy:
      'A school computer lab sets up a separate Guest Wi-Fi for visitors, enables automatic browser updates, and backs up admin records weekly to an unplugged external drive—running all year with zero security incidents.',
  },
  'mod-digital-design': {
    howItWorks: [
      'Visual communication works because the human eye follows **Visual Hierarchy** automatically: biggest and highest-contrast elements get read first, supporting details second, and contact/action details third. Sticking to **max 2 fonts**, **2–3 cohesive colors**, **aligned edges**, and **generous white space** instantly makes any design look professional.',
      'For smartphone photography and short video, **light and audio beat expensive gear every time**. Soft front/side window light reveals sharp detail without harsh shadows, wiping the lens eliminates haze, and recording voice in a quiet room with captions ensures viewers on mute or with hearing differences stay engaged.',
    ],
    keyTerms: [
      { term: 'Visual Hierarchy', meaning: 'Arranging size, weight, and contrast so the #1 message grabs attention in 2 seconds.' },
      { term: 'Rule of Thirds', meaning: 'Placing key subjects along the intersecting lines of a 3×3 camera grid for balanced framing.' },
      { term: 'Aspect Ratio', meaning: 'Width-to-height shape: 1:1 square (posts), 9:16 vertical (Stories/Reels), 16:9 landscape (slides/YouTube).' },
      { term: 'Creative Commons (CC)', meaning: 'Public licenses allowing legal reuse of photos/music when you follow attribution rules.' },
    ],
    commonMistakes: [
      { mistake: 'Cramming 6 decorative fonts and clashing neon colors onto one flyer', fix: 'Pick 1 bold heading font, 1 clean body font, and high contrast (dark on light or white on deep color).' },
      { mistake: 'Shooting portraits with a bright window or sun directly behind the subject', fix: 'Turn around so soft light falls ON the subject’s face instead of turning them into a dark shadow.' },
      { mistake: 'Grabbing watermarked stock photos or copyrighted hit songs for business ads', fix: 'Shoot your own crisp photos or use legal Creative Commons / royalty-free libraries with credit.' },
    ],
    caseStudy:
      'A community clinic replaces a cluttered text-only notice with a clean high-contrast square WhatsApp flyer showing the 5Ws (What, When, Where, Who, Contact). Attendance at the Saturday health camp triples.',
  },
  'mod-web-coding': {
    howItWorks: [
      'Every webpage you visit is built from three cooperating languages inside your browser: **HTML** provides the semantic structure (`<h1>`, `<p>`, `<a>`, `<img>`), **CSS** controls visual presentation and mobile-first responsive grids, and **JavaScript** adds live interactivity (buttons, forms, quizzes, animations).',
      'Behind the scenes, programming languages like **Python** and **TypeScript** run on servers or scripts using three core concepts: **Variables** (labeled data containers), **Conditionals** (`if / else` decision branches), and **Loops** (`for / while` repetition). Reading error messages calmly and testing one small change at a time is how professional engineers debug code.',
    ],
    keyTerms: [
      { term: 'DNS & Hosting', meaning: 'DNS maps a domain name to an IP address; Hosting is the server delivering your site files.' },
      { term: 'Semantic HTML', meaning: 'Using meaningful tags (<header>, <main>, <button>, <img alt="...">) for clarity and accessibility.' },
      { term: 'Responsive CSS', meaning: 'Flexible layouts that adapt cleanly from 360px smartphones to wide desktop monitors.' },
      { term: 'Variable & Loop', meaning: 'A variable stores a value; a loop repeats instructions cleanly across many items.' },
    ],
    commonMistakes: [
      { mistake: 'Forgetting closing tags (`</h1>`) or matching quotes (`"..."`)', fix: 'Check the exact line number in the error message and pair every opening tag, bracket, and quote.' },
      { mistake: 'Hardcoding secret API keys or passwords inside public frontend HTML/JS', fix: 'Keep all secrets strictly on the backend server environment—never in client code or public Git.' },
      { mistake: 'Designing a webpage only on a wide laptop without checking a mobile screen', fix: 'Always test narrow mobile widths so buttons stay tap-friendly with zero horizontal overflow.' },
    ],
    caseStudy:
      'A teen builds a clean 1-page HTML/CSS site for her aunt’s bakery and tests it on a phone screen. Customers can view the menu, hours, and WhatsApp order link in seconds—even on slow 3G.',
  },
  'mod-cloud-collab': {
    howItWorks: [
      'Cloud collaboration replaces scattered email attachments with a **Single Source of Truth**: one live file stored in the cloud where teammates co-edit simultaneously, leave `@mention` comments, propose non-destructive edits via **Suggesting / Track Changes**, and rewind mistakes via **Version History**.',
      'Safe cloud teamwork pairs convenience with **Least-Privilege Access Control** (*Restricted* for private files; *Viewer* for readers, *Commenter* for reviewers, *Editor* only for co-authors) and **Structured Online Forms** (using dropdowns and multiple choice so collected answers land clean and chart-ready).',
    ],
    keyTerms: [
      { term: 'Version History', meaning: 'Automatic timeline of past cloud document snapshots allowing instant recovery.' },
      { term: 'Least Privilege', meaning: 'Granting each person only the minimum access level (Viewer/Commenter/Editor) they truly need.' },
      { term: 'Data Minimization', meaning: 'Collecting only the personal fields genuinely required by a form or survey.' },
      { term: 'Time Zone Awareness', meaning: 'Using calendar invites (e.g. CAT UTC+2) so remote participants join at the exact right hour.' },
    ],
    commonMistakes: [
      { mistake: 'Setting a private student or staff list to "Anyone with the link can Edit"', fix: 'Keep sensitive spreadsheets Restricted to named authorized emails only.' },
      { mistake: 'Using free-text boxes for provinces or departments in surveys', fix: 'Use Dropdowns or Multiple Choice so spellings stay 100% consistent for counting and charts.' },
      { mistake: 'Leaving your microphone unmuted during a noisy group video call', fix: 'Mute when listening, unmute when speaking, and post action items in shared notes.' },
    ],
    caseStudy:
      'A 6-person NGO committee switches from emailing `Budget_v7_FINAL.xlsx` to one Restricted cloud workbook with Version History. Meeting prep time drops by half with zero lost edits.',
  },
  'mod-data-analytics': {
    howItWorks: [
      'Everyday data analysis follows a reliable 4-stage pipeline: **1) Clean** (remove duplicate rows, keep pure numbers separate from text, use consistent `YYYY-MM-DD` dates), **2) Summarize** (compute live formula **KPIs** like `=SUM()`, `=AVERAGE()`, `=MAX()`), **3) Visualize Honestly** (Bar for categories, Line for time trends, Pie for 2–5 slices of 100%), and **4) Decide**.',
      'Data literacy is also your **shield against manipulation**. Before trusting a viral graph or sales claim, run the **3-Second Chart Check**: Does the bar chart Y-axis start at **0**? How large and unbiased was the **sample size (`n`)**? And remember: **correlation** (two lines rising together) does not automatically prove **causation**!',
    ],
    keyTerms: [
      { term: 'Garbage In, Garbage Out', meaning: 'Dirty inputs (duplicates, text in number cells) always produce wrong totals and charts.' },
      { term: 'KPI (Key Performance Indicator)', meaning: 'A clear headline number (e.g. Monthly Revenue, Pass Rate) measuring progress toward a goal.' },
      { term: 'Truncated Y-Axis', meaning: 'Starting a bar chart above zero (e.g. at 95%) to make a tiny difference look huge and misleading.' },
      { term: 'Correlation vs. Causation', meaning: 'Two trends moving together do not prove one caused the other without deeper evidence.' },
    ],
    commonMistakes: [
      { mistake: 'Building a 14-slice 3D Pie Chart where tiny slivers are unreadable', fix: 'Switch to a clean sorted horizontal Bar Chart whenever you have more than 5 categories.' },
      { mistake: 'Comparing two bars visually without noticing the Y-axis starts at 80%', fix: 'Always inspect axis baselines and units before drawing conclusions.' },
      { mistake: 'Forgetting to check for duplicate rows before reporting totals', fix: 'Deduplicate first so every customer, learner, or receipt is counted exactly once.' },
    ],
    caseStudy:
      'A school head reviews a 6-month attendance line chart and spots a sharp dip every rainy Friday. By shifting key lab sessions to Tuesdays and Wednesdays, average lab completion rises from 71% to 92%.',
  },
  'mod-smart-tech-iot': {
    howItWorks: [
      'The **Internet of Things (IoT)** connects physical devices—like prepaid electricity meters, soil moisture probes, GPS trackers, and health wearables—through a 3-part loop: a **Sensor** measures the physical world, **Connectivity** (Wi-Fi, Bluetooth, 4G, LoRa) transmits readings, and an **App / Actuator** alerts humans or triggers an automated action.',
      'In regions with intermittent grid power or mobile coverage, resilient ICT combines **Surge Protectors + UPS / 12V Mini-UPS + Solar DC Kits** to prevent voltage damage, **Offline GPS Maps** (remember: GPS satellites work 100% free with zero mobile data!), trusted **eHealth & Agri-Tech** services, and **Responsible E-Waste** recycling after full Factory Resets.',
    ],
    keyTerms: [
      { term: 'IoT Sensor & Actuator', meaning: 'A sensor measures conditions (moisture, heat); an actuator performs an action (opens a valve).' },
      { term: 'UPS / 12V Mini-UPS', meaning: 'Battery backup preventing sudden shutdowns and keeping Wi-Fi routers online during load-shedding.' },
      { term: 'Offline GPS & GIS', meaning: 'Free satellite positioning paired with pre-downloaded maps and layered community data.' },
      { term: 'E-Waste Safety', meaning: 'Repairing first, wiping data before donating, and recycling toxic batteries/circuits properly.' },
    ],
    commonMistakes: [
      { mistake: 'Plugging routers and PCs straight into wall sockets with no surge protection', fix: 'Voltage spikes when power returns fry electronics—always use a surge protector or UPS.' },
      { mistake: 'Assuming GPS navigation requires expensive mobile data bundles', fix: 'Download your region in Offline Maps on Wi-Fi; GPS satellites guide you completely offline!' },
      { mistake: 'Selling or recycling an old phone without signing out and running Factory Reset', fix: 'Back up → Sign out of accounts → Remove SIM/SD → Factory Reset before handover.' },
    ],
    caseStudy:
      'A small vegetable farm pairs a modest solar panel with a 12V router UPS and offline weather/market-price apps—cutting crop loss and negotiating 18% better wholesale prices.',
  },
  'mod-pc-maintenance': {
    howItWorks: [
      'Most everyday computer "emergencies" have surprisingly simple physical or software causes! For **Projectors & TVs**, check the cable (**HDMI** carries video + audio; **VGA** carries video only), match the projector’s **Input Source**, and press **`Win + P`** to pick **Duplicate** (same screen) or **Extend** (private Presenter View notes).',
      'For **Slow PCs & Printers**, use built-in OS tools instead of shady pop-up cleaners: open **Task Manager (`Ctrl+Shift+Esc`)** to disable heavy Startup apps, keep **15–20% disk space free**, export print jobs to **PDF** so layouts never shift, and follow the **5-Step IT Helpdesk Method** (*Read exact error → Check physical basics → Restart → Test one change at a time → Document fix*).',
    ],
    keyTerms: [
      { term: 'Duplicate vs. Extend', meaning: 'Duplicate mirrors your screen for demos; Extend gives you a second screen for speaker notes.' },
      { term: 'Print Queue & PDF', meaning: 'The Print Queue holds pending print jobs; PDF locks exact page layout across every printer.' },
      { term: 'Task Manager (Ctrl+Shift+Esc)', meaning: 'Built-in Windows monitor showing live CPU, RAM, Disk, and Startup apps.' },
      { term: '20-20-20 Eye Rule', meaning: 'Every 20 minutes, look 20 feet (6m) away for 20 seconds to prevent digital eye strain.' },
    ],
    commonMistakes: [
      { mistake: 'Using a laptop on a soft bed or blanket that blocks underside cooling vents', fix: 'Always place laptops on hard, flat surfaces so cooling fans can breathe freely.' },
      { mistake: 'Installing flashing "FREE SUPER PC SPEED BOOSTER" pop-up ads', fix: 'Many are adware—use built-in Task Manager, Storage Sense, and weekly restarts instead.' },
      { mistake: 'Clicking Print 6 times when a printer pauses', fix: 'Check paper, power, and the Print Queue once instead of stacking duplicate jobs.' },
    ],
    caseStudy:
      'Right before a community presentation, the projector reads "No Signal." Instead of panicking, the presenter checks the HDMI plug, presses Source → HDMI 2 on the remote, hits `Win + P` → Extend, and starts on time.',
  },
};

export function getModuleDeepDive(moduleId: string): ModuleDeepDive {
  return (
    MODULE_DEEP_DIVES[moduleId] ||
    MODULE_DEEP_DIVES['mod-computer-basics']
  );
}
