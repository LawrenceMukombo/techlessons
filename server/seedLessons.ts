import type { LessonContent, LearningPathId, ModuleItem } from '../shared/types.js';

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

export const SEED_MODULES: SeedModule[] = [
  {
    id: 'mod-computer-basics',
    slug: 'computer-basics',
    title: 'Computer Basics',
    description: 'Hardware parts, input/output, storage, safe device care, and confident pointer or touch control.',
    icon: 'Monitor',
    sortOrder: 1,
    color: 'teal',
  },
  {
    id: 'mod-files-folders',
    slug: 'files-and-folders',
    title: 'Files and Folders',
    description: 'Operating systems, desktops, file types, folder organization, renaming, searching, and safe backups.',
    icon: 'FolderOpen',
    sortOrder: 2,
    color: 'amber',
  },
  {
    id: 'mod-keyboard-typing',
    slug: 'keyboard-and-typing',
    title: 'Keyboard and Typing',
    description: 'Comfortable posture, home row keys, punctuation, editing keys, everyday shortcuts, and calm accuracy.',
    icon: 'Keyboard',
    sortOrder: 3,
    color: 'indigo',
  },
  {
    id: 'mod-internet-safety',
    slug: 'internet-basics-safety',
    title: 'Internet Basics & Safety',
    description: 'Browsers, URLs, smart searching, reliable sources, copyright, strong passwords, MFA, phishing, and reporting.',
    icon: 'ShieldCheck',
    sortOrder: 4,
    color: 'emerald',
  },
  {
    id: 'mod-docs-presentations',
    slug: 'documents-and-presentations',
    title: 'Documents & Presentations',
    description: 'Formatting documents, lists, headings, images, exporting PDFs, clear slides, and presenting with confidence.',
    icon: 'FileText',
    sortOrder: 5,
    color: 'rose',
  },
];

const ALL_PATHS: LearningPathId[] = ['explore', 'build', 'apply', 'beginner'];

export const SEED_LESSONS_PART_1: SeedLesson[] = [
  // MODULE 1: COMPUTER BASICS (5 lessons)
  {
    id: 'les-cb-1',
    moduleId: 'mod-computer-basics',
    slug: 'meet-your-device',
    title: 'Meet Your Device: Hardware Parts & What They Do',
    summary: 'Identify the main physical parts of a computer, laptop, tablet, or smartphone and how each part helps you.',
    durationMinutes: 6,
    sortOrder: 1,
    recommendedPaths: ALL_PATHS,
    skills: ['Hardware Identification', 'Device Literacy'],
    content: {
      objective: 'Name the main physical parts (hardware) of everyday digital devices and explain what each part does.',
      explanation: [
        'Hardware means the physical parts of a computer or mobile device that you can see and touch. Software means the programs and apps that run inside it.',
        'Every computing device—whether a desktop in a school lab in Lusaka, a laptop, a tablet, or a smartphone—has four essential jobs: taking input, processing information, showing output, and storing your work.',
        'Common hardware parts include the screen (monitor), keyboard, mouse or touchpad, speakers, camera, microphone, power button, and charging or USB ports.',
      ],
      narrationScript: 'Hardware means the physical parts of a computer or phone you can touch, like the screen, keyboard, and speakers. Software is the set of apps inside that tells the hardware what to do.',
      pathExamples: {
        explore: 'Think of a computer like a school desk: the screen is your whiteboard, the keyboard is your pencil, and the CPU is the brain solving puzzles.',
        build: 'In your school ICT lab, a desktop separates the monitor, system unit, keyboard, and mouse, while a laptop combines them into one portable body.',
        apply: 'Understanding hardware ports (USB-C, HDMI, audio jack) helps you connect projectors, flash drives, and printers reliably for school or community projects.',
        beginner: 'Your smartphone is a complete computer in your pocket: its touchscreen acts as both the display and the keyboard.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Hardware vs. Software Sorter',
        instructions: 'Sort each item into Hardware (physical part) or Software (app/program). Use click/tap or keyboard buttons.',
        touchAlternativeNote: 'Tap an item and choose its category button—no dragging required.',
        data: {
          categories: ['Hardware', 'Software'],
          items: [
            { id: 'i1', label: 'Keyboard', answer: 'Hardware', feedback: 'A keyboard is a physical part you can touch.' },
            { id: 'i2', label: 'Web Browser (Chrome/Firefox)', answer: 'Software', feedback: 'A web browser is a program that runs on your device.' },
            { id: 'i3', label: 'Monitor / Screen', answer: 'Hardware', feedback: 'A screen is a physical display component.' },
            { id: 'i4', label: 'Word Processor', answer: 'Software', feedback: 'A word processor is an app for writing documents.' },
            { id: 'i5', label: 'USB Flash Drive', answer: 'Hardware', feedback: 'A flash drive is a physical storage device.' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Look at the device you are using right now and locate its power button and charging port.',
          'Find two parts that let you give instructions to the device (like a keyboard, mouse, or touchscreen).',
          'Find one part that shows or plays information back to you (like the screen or speakers).',
        ],
        hints: [
          'Hint 1: If you can hold it or tap it physically, it is hardware.',
          'Hint 2: Apps like Calculator, Notes, or a Web Browser are software.',
        ],
      },
      independentChallenge: {
        prompt: 'Inspect the device in front of you (or imagine a school desktop) and verify you can identify 3 hardware parts and 2 software apps you use.',
        checklist: [
          'I can explain the difference between hardware and software in one sentence.',
          'I can point to at least 3 hardware parts on my device.',
          'I can name 2 software apps installed on a computer or phone.',
        ],
        sampleSolution: 'Hardware: screen, keyboard, speakers. Software: web browser, document editor.',
      },
      quiz: [
        {
          id: 'q-cb1-1',
          prompt: 'Which of the following is an example of hardware?',
          options: ['A web browser', 'A computer mouse', 'A typing game', 'An email message'],
          correctIndex: 1,
          hint: 'Think of the item you can physically hold in your hand.',
          explanation: 'A computer mouse is physical equipment (hardware). Browsers, games, and emails are software or digital data.',
        },
        {
          id: 'q-cb1-2',
          prompt: 'What is software?',
          options: [
            'The plastic case around a laptop',
            'The programs and apps that tell hardware what to do',
            'A soft cloth used to clean screens',
            'The power cable plugged into the wall',
          ],
          correctIndex: 1,
          hint: 'Software runs inside the device and cannot be physically touched.',
          explanation: 'Software consists of programs and apps—such as operating systems, browsers, and document editors.',
        },
        {
          id: 'q-cb1-3',
          prompt: 'Which statement is true about a smartphone?',
          options: [
            'It has no hardware',
            'It is a compact computer with hardware and software',
            'It only works when plugged into a desktop',
            'It cannot store files',
          ],
          correctIndex: 1,
          hint: 'Does a smartphone have a processor, memory, screen, and apps?',
          explanation: 'A smartphone is a full computer containing hardware (screen, battery, processor) and software (operating system and apps).',
        },
      ],
      recap: [
        'Hardware is physical equipment you can touch; software is the apps and programs running on it.',
        'Desktops, laptops, tablets, and phones all share core computing parts.',
      ],
    },
  },
  {
    id: 'les-cb-2',
    moduleId: 'mod-computer-basics',
    slug: 'input-processing-output',
    title: 'Input, Processing & Output: How Computers Work',
    summary: 'Understand the IPO cycle—how devices receive commands, process them, and display results.',
    durationMinutes: 6,
    sortOrder: 2,
    recommendedPaths: ALL_PATHS,
    skills: ['IPO Cycle', 'Input & Output Devices'],
    content: {
      objective: 'Classify common devices as Input, Output, or Both, and trace a simple Input → Processing → Output cycle.',
      explanation: [
        'Every time you use a computer, it follows a three-step cycle: Input, Processing, and Output.',
        'Input devices send information INTO the computer (keyboard, mouse, microphone, scanner, camera).',
        'Processing happens in the CPU (Central Processing Unit), which calculates and follows instructions.',
        'Output devices send results OUT to you (screen, speakers, headphones, printer). A touchscreen is BOTH input and output!',
      ],
      narrationScript: 'Computers work in three steps: Input sends your instructions in, Processing works out the answer in the CPU, and Output shows or plays the result back to you.',
      pathExamples: {
        explore: 'When you tap a letter on a tablet (Input), the tablet looks up the letter (Processing) and draws it on screen (Output).',
        build: 'Recording a voice note for a Geography project uses a microphone (Input), saves the audio (Processing), and plays it on speakers (Output).',
        apply: 'Scanning a printed receipt with a phone camera (Input), reading the text (Processing), and exporting a PDF summary (Output) saves hours of manual entry.',
        beginner: 'Using a calculator app: typing 25 + 15 is Input, adding them is Processing, and seeing 40 on the screen is Output.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Input vs. Output Device Sorter',
        instructions: 'Classify each peripheral as an Input Device or an Output Device.',
        touchAlternativeNote: 'Select each item and tap the matching button.',
        data: {
          categories: ['Input Device', 'Output Device'],
          items: [
            { id: 'io1', label: 'Microphone', answer: 'Input Device', feedback: 'A microphone captures your voice and sends it into the device.' },
            { id: 'io2', label: 'Printer', answer: 'Output Device', feedback: 'A printer produces physical pages from digital files.' },
            { id: 'io3', label: 'Headphones', answer: 'Output Device', feedback: 'Headphones deliver sound from the computer to your ears.' },
            { id: 'io4', label: 'Webcam', answer: 'Input Device', feedback: 'A webcam captures video and sends it into the computer.' },
            { id: 'io5', label: 'Keyboard', answer: 'Input Device', feedback: 'A keyboard sends typed letters and commands into the computer.' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Trace pressing the letter "A": Keyboard (Input) → CPU (Processing) → Screen (Output).',
          'Think about a touchscreen: you tap it (Input) and read from it (Output).',
          'Notice how speakers only send sound OUT, while microphones only bring sound IN.',
        ],
        hints: [
          'Ask yourself: Is information going INTO the computer, or coming OUT to the human?',
        ],
      },
      independentChallenge: {
        prompt: 'Pick one everyday task (printing a school report, listening to a song, or taking a photo) and trace its Input, Processing, and Output.',
        checklist: [
          'I identified the Input device used.',
          'I described what the device processed.',
          'I identified the Output device that showed or played the result.',
        ],
        sampleSolution: 'Taking a photo: Camera (Input) → Phone adjusts light and saves JPEG (Processing) → Screen shows the photo (Output).',
      },
      quiz: [
        {
          id: 'q-cb2-1',
          prompt: 'Which device is an OUTPUT device?',
          options: ['Microphone', 'Speakers', 'Mouse', 'Barcode scanner'],
          correctIndex: 1,
          hint: 'Which device sends sound out to you?',
          explanation: 'Speakers send audio out from the computer to the user, making them an output device.',
        },
        {
          id: 'q-cb2-2',
          prompt: 'What part of a computer acts as the main processor?',
          options: ['CPU', 'Printer', 'Power cord', 'Mouse pad'],
          correctIndex: 0,
          hint: 'It stands for Central Processing Unit.',
          explanation: 'The CPU (Central Processing Unit) carries out instructions and processes data.',
        },
        {
          id: 'q-cb2-3',
          prompt: 'Why is a smartphone touchscreen considered both input and output?',
          options: [
            'It uses electricity',
            'You tap it to give commands and look at it to see results',
            'It is made of glass',
            'It connects to Wi-Fi',
          ],
          correctIndex: 1,
          hint: 'Think about what you do with your fingers vs. your eyes.',
          explanation: 'A touchscreen receives touch input and displays visual output at the same time.',
        },
      ],
      recap: [
        'Input sends data in; the CPU processes it; Output presents the result.',
        'Some devices, like touchscreens, act as both input and output.',
      ],
    },
  },
  {
    id: 'les-cb-3',
    moduleId: 'mod-computer-basics',
    slug: 'storage-and-memory',
    title: 'Storage & Memory: Where Your Work Lives',
    summary: 'Learn the difference between temporary memory (RAM) and long-term storage (SSD, USB, cloud).',
    durationMinutes: 7,
    sortOrder: 3,
    recommendedPaths: ALL_PATHS,
    skills: ['RAM vs Storage', 'Data Preservation'],
    content: {
      objective: 'Distinguish temporary memory (RAM) from permanent storage and understand why saving work matters.',
      explanation: [
        'Memory (RAM) is like your desk surface: it holds the apps and files you are actively working on right now. When power goes off, RAM is cleared!',
        'Storage (SSD, hard drive, SD card, USB flash drive, or cloud storage) is like a filing cabinet: it keeps your files safe even when the device is turned off.',
        'Because power cuts can happen unexpectedly, saving your work regularly moves it from temporary memory into safe storage.',
      ],
      narrationScript: 'RAM is temporary workspace that clears when power turns off. Storage like an SSD, flash drive, or cloud keeps your files safe long term.',
      pathExamples: {
        explore: 'RAM is like writing on a chalkboard that gets erased at the end of class; Storage is your exercise book you take home.',
        build: 'Saving your Science essay every few minutes protects you if a classroom computer loses power during load-shedding.',
        apply: 'Understanding file sizes (KB, MB, GB) helps you manage limited phone storage and low-bandwidth mobile data.',
        beginner: 'If your phone says "Storage almost full", deleting duplicate videos or backing up photos frees long-term storage.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Temporary Memory vs. Long-Term Storage',
        instructions: 'Sort each scenario or item into Temporary Memory (RAM) or Long-Term Storage.',
        touchAlternativeNote: 'Tap each card and choose the right category.',
        data: {
          categories: ['Temporary Memory (RAM)', 'Long-Term Storage'],
          items: [
            { id: 'st1', label: 'Unsaved document open on screen', answer: 'Temporary Memory (RAM)', feedback: 'Unsaved work lives in RAM and is lost if power cuts out.' },
            { id: 'st2', label: 'Saved essay on an SSD', answer: 'Long-Term Storage', feedback: 'An SSD keeps saved files even when the device is shut down.' },
            { id: 'st3', label: 'Photos on a microSD card', answer: 'Long-Term Storage', feedback: 'SD cards store files permanently until deleted.' },
            { id: 'st4', label: 'Open tabs currently running in memory', answer: 'Temporary Memory (RAM)', feedback: 'Active open programs use RAM while running.' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Compare KB (kilobyte, tiny text file), MB (megabyte, photo or song), and GB (gigabyte, video or full app).',
          'Practice clicking Save early and often whenever you create a document.',
        ],
        hints: ['1 GB is about 1,000 MB, and 1 MB is about 1,000 KB.'],
      },
      independentChallenge: {
        prompt: 'Check how much free storage is left on your current device or explain how you would protect an important school project from power loss.',
        checklist: [
          'I know why unsaved work disappears during a power cut.',
          'I can order KB, MB, and GB from smallest to largest.',
          'I can name two long-term storage options.',
        ],
        sampleSolution: 'Order: KB < MB < GB. Long-term storage: internal SSD, USB flash drive, or cloud storage.',
      },
      quiz: [
        {
          id: 'q-cb3-1',
          prompt: 'What happens to unsaved work in RAM if the computer suddenly loses power?',
          options: ['It is automatically emailed', 'It is lost', 'It moves to the printer', 'It doubles in size'],
          correctIndex: 1,
          hint: 'RAM is temporary working memory.',
          explanation: 'RAM requires power to hold data, so unsaved work in RAM is lost when power is interrupted.',
        },
        {
          id: 'q-cb3-2',
          prompt: 'Which unit of digital storage is the LARGEST?',
          options: ['Kilobyte (KB)', 'Megabyte (MB)', 'Gigabyte (GB)', 'Byte (B)'],
          correctIndex: 2,
          hint: 'Phones and laptops usually measure total storage in this unit.',
          explanation: 'From smallest to largest: Byte < KB < MB < GB.',
        },
        {
          id: 'q-cb3-3',
          prompt: 'Which is an example of portable long-term storage?',
          options: ['USB flash drive', 'CPU', 'Monitor', 'Mouse'],
          correctIndex: 0,
          hint: 'You plug it into a USB port to carry files between computers.',
          explanation: 'A USB flash drive stores files long term and can be carried safely between devices.',
        },
      ],
      recap: [
        'RAM is fast temporary workspace; Storage keeps files after shutdown.',
        'Save early and often, especially where power interruptions occur.',
      ],
    },
  },
  {
    id: 'les-cb-4',
    moduleId: 'mod-computer-basics',
    slug: 'safe-device-care',
    title: 'Turning On, Shutting Down & Safe Device Care',
    summary: 'Protect devices from damage, overheating, dust, and data loss with safe daily habits.',
    durationMinutes: 6,
    sortOrder: 4,
    recommendedPaths: ALL_PATHS,
    skills: ['Safe Shutdown', 'Hardware Care'],
    content: {
      objective: 'Follow safe startup, proper shutdown, and physical care practices to keep shared and personal devices working longer.',
      explanation: [
        'Always shut down a computer using the Start/Power menu instead of pulling out the wall plug. Proper shutdown lets the device close files safely.',
        'Keep liquids, food crumbs, and heavy books away from keyboards and screens. Clean screens gently with a dry soft microfiber cloth.',
        'Never block cooling vents on laptops or desktops—place them on flat, hard surfaces rather than beds or cushions so they do not overheat.',
        'On shared school devices, always sign out of your account when finished.',
      ],
      narrationScript: 'Use the proper Shut Down menu instead of pulling the plug, keep food and liquids away, keep vents clear, and always sign out on shared devices.',
      pathExamples: {
        explore: 'Treat the school tablet like a library book—clean hands, two hands when carrying it, and place it gently on the desk.',
        build: 'Before leaving the ICT lab, save your file, sign out of your profile, and tuck in the mouse and chair neatly.',
        apply: 'Using surge protectors and proper shutdown procedures prevents file corruption and extends hardware lifespan in community centers.',
        beginner: 'Avoid charging a phone under a pillow—heat shortens battery life and can be a safety hazard.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Safe Habit vs. Risky Habit',
        instructions: 'Sort each daily action into Safe Habit or Risky Habit.',
        touchAlternativeNote: 'Tap each card to classify it.',
        data: {
          categories: ['Safe Habit', 'Risky Habit'],
          items: [
            { id: 'sc1', label: 'Use the Shut Down button in the menu', answer: 'Safe Habit', feedback: 'Proper shutdown saves system state and protects files.' },
            { id: 'sc2', label: 'Place a cup of water beside the keyboard', answer: 'Risky Habit', feedback: 'Spills can permanently damage internal electronics.' },
            { id: 'sc3', label: 'Sign out of a shared school computer', answer: 'Safe Habit', feedback: 'Signing out protects your privacy and work on shared devices.' },
            { id: 'sc4', label: 'Pull the power cable while saving a file', answer: 'Risky Habit', feedback: 'Sudden power loss while writing can corrupt files.' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Check that your device sits on a flat surface with clear air vents.',
          'Locate the Sign Out option in this app so you know how to leave a shared device safely.',
        ],
        hints: ['Look at the top right or sidebar footer for the Sign Out button.'],
      },
      independentChallenge: {
        prompt: 'Create a 3-point "Shared Lab Care Rule" you would teach a classmate.',
        checklist: [
          'Includes keeping food and liquids away.',
          'Includes proper shutdown or sign-out.',
          'Includes gentle handling of cables and screens.',
        ],
        sampleSolution: '1. Clean dry hands and no drinks near devices. 2. Save work and sign out before leaving. 3. Use Shut Down cleanly instead of pulling plugs.',
      },
      quiz: [
        {
          id: 'q-cb4-1',
          prompt: 'Why should you use the operating system Shut Down command instead of pulling the power plug?',
          options: [
            'It makes the screen brighter',
            'It closes apps and saves system files cleanly to prevent corruption',
            'It deletes all your files',
            'It installs new hardware',
          ],
          correctIndex: 1,
          hint: 'Think about what happens to open files during a sudden cut.',
          explanation: 'Using Shut Down allows the operating system to finish saving data and close programs safely.',
        },
        {
          id: 'q-cb4-2',
          prompt: 'What is the safest way to clean a dusty screen?',
          options: ['Spray soapy water directly onto it', 'Wipe gently with a dry soft microfiber cloth', 'Use a rough scouring pad', 'Scrape it with a ruler'],
          correctIndex: 1,
          hint: 'Avoid liquids and rough surfaces.',
          explanation: 'A dry, soft lint-free microfiber cloth removes dust without scratching or causing liquid damage.',
        },
        {
          id: 'q-cb4-3',
          prompt: 'What should you ALWAYS do before leaving a shared school or library computer?',
          options: ['Leave your account logged in', 'Sign out of your account', 'Unplug the monitor', 'Change the screen brightness to zero'],
          correctIndex: 1,
          hint: 'Protect your personal work and account.',
          explanation: 'Signing out ensures the next learner cannot accidentally see or alter your account.',
        },
      ],
      recap: [
        'Shut down properly, keep liquids away, and keep air vents unblocked.',
        'Always sign out on shared devices.',
      ],
    },
  },
  {
    id: 'les-cb-5',
    moduleId: 'mod-computer-basics',
    slug: 'mouse-touch-navigation',
    title: 'Touchscreen, Mouse & Trackpad Mastery',
    summary: 'Master clicking, double-clicking, right-clicking, scrolling, tapping, and keyboard navigation.',
    durationMinutes: 6,
    sortOrder: 5,
    recommendedPaths: ALL_PATHS,
    skills: ['Pointer Control', 'Touch & Keyboard Navigation'],
    content: {
      objective: 'Use primary click/tap, context menu (right-click or long-press), scrolling, and Tab-key navigation confidently.',
      explanation: [
        'Primary Click (left mouse button or single tap) selects an item or opens a button/link.',
        'Context Menu (right-click on a mouse, two-finger tap on a trackpad, or press-and-hold on a touchscreen) reveals extra options like Rename, Copy, or Delete.',
        'Scrolling moves smoothly up and down a page using the mouse wheel, two-finger swipe, or keyboard Page Up / Page Down / Arrow keys.',
        'Keyboard alternative: You can navigate almost any app using the Tab key to move forward, Shift+Tab to move back, and Enter or Space to activate buttons!',
      ],
      narrationScript: 'A single click or tap opens buttons, a right-click or long press shows extra options, and the Tab key lets you move around without a mouse.',
      pathExamples: {
        explore: 'Try pressing the Tab key on your keyboard right now—watch the bright focus ring jump from button to button!',
        build: 'Right-clicking a file in a folder lets you rename it quickly without opening it first.',
        apply: 'Combining scroll wheel and keyboard navigation speeds up reading long research articles and forms.',
        beginner: 'If double-clicking feels tricky at first, remember you can also click once to select an icon and press Enter on the keyboard.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Match the Gesture to the Action',
        instructions: 'Match each mouse, touch, or keyboard action to what it does.',
        touchAlternativeNote: 'Select each item and tap the correct category.',
        data: {
          categories: ['Open / Activate', 'Extra Options Menu', 'Move Between Controls'],
          items: [
            { id: 'mt1', label: 'Left-click or single tap on a button', answer: 'Open / Activate', feedback: 'Primary click/tap activates buttons and links.' },
            { id: 'mt2', label: 'Right-click or long-press on a file', answer: 'Extra Options Menu', feedback: 'Context menus show Rename, Copy, and Properties.' },
            { id: 'mt3', label: 'Press Tab on the keyboard', answer: 'Move Between Controls', feedback: 'Tab moves keyboard focus cleanly to the next interactive element.' },
            { id: 'mt4', label: 'Press Enter on a focused button', answer: 'Open / Activate', feedback: 'Enter activates the currently focused button.' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Press Tab three times and observe the visible focus outline.',
          'Practice scrolling down to the quiz and back up smoothly.',
        ],
        hints: ['Shift + Tab moves focus backward to the previous button.'],
      },
      independentChallenge: {
        prompt: 'Navigate the quiz below using ONLY your keyboard (Tab, Shift+Tab, Enter/Space) or smooth single taps.',
        checklist: [
          'I know how to open a context menu on my device.',
          'I can scroll comfortably without losing my place.',
          'I tested Tab and Enter navigation.',
        ],
        sampleSolution: 'Use Tab to reach an answer option, Space/Enter to select it, and Tab to reach Submit.',
      },
      quiz: [
        {
          id: 'q-cb5-1',
          prompt: 'Which action opens a context menu with extra options like Rename or Copy?',
          options: ['Right-click or long-press', 'Turning off the screen', 'Pressing Caps Lock', 'Unplugging the mouse'],
          correctIndex: 0,
          hint: 'Think of the secondary button on a mouse or pressing and holding on a tablet.',
          explanation: 'Right-clicking (or long-pressing on touchscreens) opens the context menu.',
        },
        {
          id: 'q-cb5-2',
          prompt: 'Which keyboard key moves focus to the next button or input field?',
          options: ['Escape', 'Tab', 'Caps Lock', 'Backspace'],
          correctIndex: 1,
          hint: 'It is located on the left side of the keyboard above Caps Lock.',
          explanation: 'The Tab key moves keyboard focus forward through interactive controls.',
        },
        {
          id: 'q-cb5-3',
          prompt: 'If double-clicking a desktop icon is difficult, what is an easy alternative?',
          options: [
            'Hit the mouse harder',
            'Click once to select it and press Enter',
            'Restart the computer',
            'Delete the icon',
          ],
          correctIndex: 1,
          hint: 'Your keyboard can open any selected item.',
          explanation: 'Selecting an item with one click and pressing Enter opens it reliably.',
        },
      ],
      recap: [
        'Primary click/tap activates; right-click/long-press opens extra options.',
        'Tab, Shift+Tab, and Enter provide a reliable mouse-free way to navigate.',
      ],
    },
  },

  // MODULE 2: FILES AND FOLDERS (5 lessons)
  {
    id: 'les-ff-1',
    moduleId: 'mod-files-folders',
    slug: 'operating-systems-desktop',
    title: 'What Is an Operating System & Desktop?',
    summary: 'Meet Windows, Android, macOS, Linux, and iOS—and learn how the desktop, taskbar, and windows work.',
    durationMinutes: 6,
    sortOrder: 1,
    recommendedPaths: ALL_PATHS,
    skills: ['Operating Systems', 'Window Management'],
    content: {
      objective: 'Explain what an operating system does and identify the desktop, taskbar/dock, and window controls.',
      explanation: [
        'An Operating System (OS) is the main manager of your device. Examples include Windows, Android, macOS, ChromeOS, Linux, and iOS.',
        'The OS manages your screen, keyboard, files, Wi-Fi, and lets you open multiple apps in windows.',
        'Every desktop window usually has three helpful controls in the corner: Minimize (hide to taskbar), Maximize/Restore (fill screen or shrink), and Close (exit the app).',
      ],
      narrationScript: 'The operating system is the manager of your device—like Windows, Android, or Linux. It organizes your desktop, taskbar, and app windows.',
      pathExamples: {
        explore: 'The operating system is like a friendly school headteacher who makes sure every class (app) has a room and time to work.',
        build: 'Minimize lets you tuck your notes app onto the taskbar while you check a chart, without losing your place.',
        apply: 'Knowing how to arrange two windows side by side makes taking research notes much faster.',
        beginner: 'On a phone, the home screen works like a desktop, and the app switcher lets you jump between open apps.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Operating System vs. Regular App',
        instructions: 'Sort each item into Operating System or Regular App.',
        touchAlternativeNote: 'Tap each item and pick the matching category.',
        data: {
          categories: ['Operating System', 'Regular App'],
          items: [
            { id: 'os1', label: 'Windows 11', answer: 'Operating System', feedback: 'Windows is an operating system for PCs.' },
            { id: 'os2', label: 'Android', answer: 'Operating System', feedback: 'Android is an operating system for phones and tablets.' },
            { id: 'os3', label: 'Calculator', answer: 'Regular App', feedback: 'Calculator is an application that runs on top of an OS.' },
            { id: 'os4', label: 'Ubuntu Linux', answer: 'Operating System', feedback: 'Linux is an open-source operating system.' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Identify which operating system your current device runs.',
          'Practice the difference between Minimize (keeps app open) and Close (exits app).',
        ],
        hints: ['Minimize usually looks like a flat dash (—); Close looks like an X.'],
      },
      independentChallenge: {
        prompt: 'Explain to a friend when you would use Minimize instead of Close.',
        checklist: [
          'I know Minimize keeps my app running in the background.',
          'I know Close exits the app (and asks to save unsaved changes).',
        ],
        sampleSolution: 'Use Minimize when you want to switch to another window temporarily without closing your current work.',
      },
      quiz: [
        {
          id: 'q-ff1-1',
          prompt: 'Which of these is an Operating System?',
          options: ['Android', 'A PDF document', 'A USB cable', 'A spreadsheet chart'],
          correctIndex: 0,
          hint: 'It manages the whole phone or tablet.',
          explanation: 'Android is an operating system that manages hardware and runs apps.',
        },
        {
          id: 'q-ff1-2',
          prompt: 'What does the Minimize button (—) on a window do?',
          options: [
            'Deletes the file',
            'Hides the window to the taskbar while keeping it open',
            'Turns off the computer',
            'Prints the page',
          ],
          correctIndex: 1,
          hint: 'Your work stays open so you can bring it back with one click.',
          explanation: 'Minimize hides the window temporarily without closing your app.',
        },
        {
          id: 'q-ff1-3',
          prompt: 'What is the main job of an Operating System?',
          options: [
            'Manage hardware, files, and running applications',
            'Replace the physical keyboard',
            'Charge the battery faster',
            'Write essays for you automatically',
          ],
          correctIndex: 0,
          hint: 'Think of the OS as the coordinator of the entire device.',
          explanation: 'The OS coordinates hardware resources, file storage, security, and all installed apps.',
        },
      ],
      recap: [
        'Operating systems (Windows, Android, macOS, Linux, iOS) manage your device.',
        'Minimize hides a window without closing it; Close exits the app.',
      ],
    },
  },
  {
    id: 'les-ff-2',
    moduleId: 'mod-files-folders',
    slug: 'files-extensions-icons',
    title: 'Files, Extensions & Icons Explained',
    summary: 'Read file extensions like .pdf, .docx, .jpg, and .mp3 so you always know what a file contains.',
    durationMinutes: 6,
    sortOrder: 2,
    recommendedPaths: ALL_PATHS,
    skills: ['File Types', 'File Extensions'],
    content: {
      objective: 'Recognize common file extensions and understand why you should not randomly change a file extension.',
      explanation: [
        'A file is a single digital item—like a letter, a photo, a song, or a spreadsheet.',
        'Most filenames end with a dot and 3–4 letters called a file extension (for example: `essay.docx`, `timetable.pdf`, `garden.jpg`, `song.mp3`).',
        'The extension tells your device which app should open the file. Changing `.jpg` to `.pdf` does not convert the image—it can stop it from opening!',
      ],
      narrationScript: 'File extensions are the short letters after the dot, like dot PDF for documents or dot JPG for photos. They tell your computer which app opens the file.',
      pathExamples: {
        explore: 'An extension is like a label on a jar: `.jpg` says "picture inside", `.mp3` says "sound inside".',
        build: 'When submitting homework, teachers often ask for `.pdf` because it looks identical on every computer and phone.',
        apply: 'Beware of unexpected `.exe` or `.bat` files from strangers—those are executable programs, not safe documents.',
        beginner: 'Photos from your phone are usually `.jpg` or `.png`, while official forms are usually `.pdf`.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'File Extension Match',
        instructions: 'Sort each filename into Document, Image, or Audio/Video.',
        touchAlternativeNote: 'Tap a filename, then choose its file category.',
        data: {
          categories: ['Document', 'Image', 'Audio/Video'],
          items: [
            { id: 'fe1', label: 'term_report.pdf', answer: 'Document', feedback: '.pdf is Portable Document Format.' },
            { id: 'fe2', label: 'class_photo.jpg', answer: 'Image', feedback: '.jpg is a standard photo image format.' },
            { id: 'fe3', label: 'science_notes.docx', answer: 'Document', feedback: '.docx is a word-processing document.' },
            { id: 'fe4', label: 'welcome_audio.mp3', answer: 'Audio/Video', feedback: '.mp3 is an audio recording format.' },
            { id: 'fe5', label: 'school_logo.png', answer: 'Image', feedback: '.png is an image format great for logos.' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Notice the dot separating the name from the extension: `budget_2026` + `.xlsx`.',
          'Remember: to convert a `.docx` to a `.pdf`, use Export or Save As—do not just type `.pdf` over the name.',
        ],
        hints: ['Look at the last 3 or 4 letters after the final dot.'],
      },
      independentChallenge: {
        prompt: 'Identify the file type of: ` Lusaka_Map.png `, ` Civic_Ed_Essay.docx `, and ` Health_Guide.pdf `.',
        checklist: [
          'I matched .png to Image.',
          'I matched .docx and .pdf to Document.',
          'I know why .exe files from unknown senders are risky.',
        ],
        sampleSolution: 'Lusaka_Map.png = Image; Civic_Ed_Essay.docx = Editable Document; Health_Guide.pdf = Fixed-layout Document.',
      },
      quiz: [
        {
          id: 'q-ff2-1',
          prompt: 'Which file is most likely a photo or picture?',
          options: ['homework.docx', 'victoria_falls.jpg', 'budget.xlsx', 'notes.txt'],
          correctIndex: 1,
          hint: 'Look for the common photo extension.',
          explanation: '.jpg (JPEG) is one of the most common image file extensions.',
        },
        {
          id: 'q-ff2-2',
          prompt: 'Why is `.pdf` popular for sharing final forms and school timetables?',
          options: [
            'It keeps the layout consistent across different devices',
            'It can only be read on one brand of phone',
            'It automatically plays music',
            'It deletes itself after one minute',
          ],
          correctIndex: 0,
          hint: 'PDF stands for Portable Document Format.',
          explanation: 'PDFs preserve fonts, spacing, and layout consistently on phones, tablets, and computers.',
        },
        {
          id: 'q-ff2-3',
          prompt: 'What happens if you simply rename `photo.jpg` to `photo.pdf`?',
          options: [
            'It magically becomes a Word document',
            'It does not truly convert the file and may fail to open',
            'It shrinks the file to zero bytes',
            'It prints automatically',
          ],
          correctIndex: 1,
          hint: 'Changing a label on a jar does not change what is inside.',
          explanation: 'Renaming an extension does not convert file contents; use Export or Save As instead.',
        },
      ],
      recap: [
        'Extensions like `.docx`, `.pdf`, `.jpg`, and `.mp3` tell your device what kind of file it is.',
        'Use Save As or Export to convert formats rather than typing a different extension.',
      ],
    },
  },
  {
    id: 'les-ff-3',
    moduleId: 'mod-files-folders',
    slug: 'creating-organizing-folders',
    title: 'Creating & Organizing Folders',
    summary: 'Keep your digital workspace tidy by grouping related files into clearly named folders and subfolders.',
    durationMinutes: 8,
    sortOrder: 3,
    recommendedPaths: ALL_PATHS,
    skills: ['Folder Hierarchy', 'Digital Organization'],
    content: {
      objective: 'Organize messy files into logical folders so you can find any document in seconds.',
      explanation: [
        'A folder (also called a directory) is a container that holds files and even smaller folders inside it (subfolders).',
        'Dumping every file onto the Desktop or Downloads folder makes finding your work stressful and slow.',
        'A clean folder tree groups files by subject, project, or year—for example: `School > Grade_7 > Science` or `Personal > Receipts > 2026`.',
      ],
      narrationScript: 'Folders work like labeled binders. Put schoolwork in School folders, photos in Photos, and finance records in Finance so you can find anything fast.',
      pathExamples: {
        explore: 'Imagine putting your shoes, textbooks, and lunchbox into one giant pile—folders give each group its own neat shelf!',
        build: 'Create one folder per school subject (`Maths`, `English`, `ICT`) so assignments never get mixed up.',
        apply: 'Use a consistent project structure (`01_Research`, `02_Drafts`, `03_Final`) for group coursework.',
        beginner: 'Keep a dedicated `Important_Documents` folder for CVs, certificates, and receipts.',
      },
      simulation: {
        type: 'file-organizer',
        title: 'Interactive Folder Organizer',
        instructions: 'Move each messy file from the Desktop into the best matching folder. Click/tap a file, then click/tap the target folder.',
        touchAlternativeNote: 'Tap a file to select it, then tap the destination folder button.',
        data: {
          folders: [
            { id: 'school', name: 'School Work' },
            { id: 'photos', name: 'Photos' },
            { id: 'finance', name: 'Receipts & Budgets' },
          ],
          files: [
            { id: 'f1', name: 'Grade8_Science_Report.docx', correctFolder: 'school' },
            { id: 'f2', name: 'Family_Picnic.jpg', correctFolder: 'photos' },
            { id: 'f3', name: 'Market_Budget_May.xlsx', correctFolder: 'finance' },
            { id: 'f4', name: 'ICT_Homework_Slides.pptx', correctFolder: 'school' },
            { id: 'f5', name: 'Electricity_Receipt.pdf', correctFolder: 'finance' },
            { id: 'f6', name: 'Sports_Day_Team.png', correctFolder: 'photos' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Select one file in the organizer above and read its name and extension.',
          'Place it into the folder where you would look for it next month.',
          'Check that every file is neatly filed before taking the quiz.',
        ],
        hints: ['Reports and homework go in School Work; `.jpg`/`.png` pictures go in Photos; budgets and receipts go in Receipts & Budgets.'],
      },
      independentChallenge: {
        prompt: 'Design a 3-folder structure for your own device (either for school subjects or personal life).',
        checklist: [
          'Each folder has a clear, short name.',
          'I included at least one subfolder idea.',
          'I know where new downloads should be moved.',
        ],
        sampleSolution: 'Documents > School > (English, Maths, ICT) and Documents > Personal > (CV, Certificates).',
      },
      quiz: [
        {
          id: 'q-ff3-1',
          prompt: 'What is a subfolder?',
          options: [
            'A deleted file',
            'A folder stored inside another folder',
            'A broken web link',
            'A type of keyboard',
          ],
          correctIndex: 1,
          hint: 'Think of a smaller folder nested inside a larger binder.',
          explanation: 'A subfolder is a folder placed inside another folder to keep related items organized.',
        },
        {
          id: 'q-ff3-2',
          prompt: 'Where is the WORST place to store 200 unrelated files?',
          options: [
            'In subject-named folders',
            'Scattered loosely all over the Desktop with names like "New1"',
            'Grouped by year and project',
            'Backed up in clearly labeled folders',
          ],
          correctIndex: 1,
          hint: 'Cluttered desktops make files hard to locate.',
          explanation: 'Scattering unnamed files on the Desktop slows you down and makes important files easy to lose.',
        },
        {
          id: 'q-ff3-3',
          prompt: 'Which folder path is easiest for someone else (or future you) to understand?',
          options: [
            'Desktop/aaa/bbb/stuff',
            'Documents/School_2026/ICT/Lesson_Notes',
            'Downloads/temp/123',
            'NewFolder/NewFolder2',
          ],
          correctIndex: 1,
          hint: 'Look for descriptive names that show year, category, and topic.',
          explanation: 'Descriptive folder hierarchies make locating files fast and effortless.',
        },
      ],
      recap: [
        'Folders and subfolders keep your work structured and easy to find.',
        'Move important files out of Downloads into named folders regularly.',
      ],
    },
  },
  {
    id: 'les-ff-4',
    moduleId: 'mod-files-folders',
    slug: 'saving-renaming-finding',
    title: 'Saving, Renaming & Finding Your Work',
    summary: 'Use clear file naming habits, Save vs. Save As, and built-in search to never lose a file again.',
    durationMinutes: 6,
    sortOrder: 4,
    recommendedPaths: ALL_PATHS,
    skills: ['File Naming', 'Search & Retrieval'],
    content: {
      objective: 'Name files clearly, distinguish Save from Save As, and locate files quickly with search.',
      explanation: [
        'Good filenames tell you WHAT the file is and WHEN or WHICH version it is—for example: `Chanda_ICT_Essay_v2.docx` instead of `Document1.docx`.',
        'Avoid special characters like `/ \\ : * ? " < > |` in filenames; letters, numbers, underscores (`_`), and hyphens (`-`) work everywhere.',
        'Save updates your current file in place. Save As creates a NEW copy with a new name or location (great for keeping versions!).',
      ],
      narrationScript: 'Give files clear names with topic and version, avoid symbols like slashes or question marks, and use Save As when you want to keep an older copy.',
      pathExamples: {
        explore: 'Instead of `drawing1`, name your picture `Mubanga_Lion_Drawing.png` so you recognize it immediately.',
        build: 'Use `Save As` to create `Science_Project_v2.docx` before making big edits, so you still have `v1` safe.',
        apply: 'Starting filenames with `YYYY-MM-DD` (like `2026-05-14_Minutes.pdf`) makes folders sort automatically in date order.',
        beginner: 'If you forget where you saved a file, open the file manager search box and type part of its name.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Good Filename vs. Poor Filename',
        instructions: 'Sort each filename into Clear & Safe or Confusing / Risky.',
        touchAlternativeNote: 'Tap each filename and select the right group.',
        data: {
          categories: ['Clear & Safe', 'Confusing / Risky'],
          items: [
            { id: 'fn1', label: '2026-06_School_Timetable.pdf', answer: 'Clear & Safe', feedback: 'Clear date, topic, and safe characters.' },
            { id: 'fn2', label: 'final_final_FINAL2??.docx', answer: 'Confusing / Risky', feedback: 'Question marks are invalid in filenames and "final2" is ambiguous.' },
            { id: 'fn3', label: 'Bwalya_Maths_Homework_v1.docx', answer: 'Clear & Safe', feedback: 'Shows owner, subject, and version clearly.' },
            { id: 'fn4', label: 'Untitled (9).pdf', answer: 'Confusing / Risky', feedback: 'Gives no clue what is inside the file.' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Compare `Save` (updates current file) with `Save As` (creates a new copy).',
          'Check why underscores `_` or hyphens `-` are safer than slashes `/` in filenames.',
        ],
        hints: ['Slashes are used by operating systems to separate folders!'],
      },
      independentChallenge: {
        prompt: 'Rewrite the bad filename `stuff/new?.docx` into a clean, clear filename for a Term 2 English essay.',
        checklist: [
          'Removed invalid symbols `/` and `?`.',
          'Included subject or topic.',
          'Kept the `.docx` extension.',
        ],
        sampleSolution: 'Term2_English_Essay_v1.docx',
      },
      quiz: [
        {
          id: 'q-ff4-1',
          prompt: 'When should you use "Save As" instead of "Save"?',
          options: [
            'When you want to save a new copy under a different name or folder',
            'When you want to delete the file',
            'When you want to turn off Wi-Fi',
            'Never—they are identical',
          ],
          correctIndex: 0,
          hint: 'Think about creating v2 while keeping v1.',
          explanation: 'Save As lets you pick a new name, folder, or format without overwriting the original file.',
        },
        {
          id: 'q-ff4-2',
          prompt: 'Which character should you AVOID inside a filename?',
          options: ['Hyphen (-)', 'Underscore (_)', 'Question mark (?)', 'Numbers (0-9)'],
          correctIndex: 2,
          hint: 'Operating systems reserve certain punctuation marks.',
          explanation: 'Characters like `?`, `/`, `\\`, `*`, and `:` are disallowed in filenames on most systems.',
        },
        {
          id: 'q-ff4-3',
          prompt: 'What is the fastest way to find a misplaced file named `Lusaka_Budget.xlsx`?',
          options: [
            'Reinstall the operating system',
            'Type "Lusaka" or "Budget" into the File Explorer / Finder search bar',
            'Buy a new USB drive',
            'Create 10 new folders',
          ],
          correctIndex: 1,
          hint: 'Every operating system includes a built-in search bar.',
          explanation: 'Searching by part of the filename locates files across folders in seconds.',
        },
      ],
      recap: [
        'Use clear, descriptive filenames with version numbers and safe characters.',
        'Save updates the existing file; Save As creates a new copy.',
      ],
    },
  },
  {
    id: 'les-ff-5',
    moduleId: 'mod-files-folders',
    slug: 'backups-trash-shared-devices',
    title: 'Backups, Trash & Sharing Devices Safely',
    summary: 'Recover accidentally deleted files, back up important work, and protect your files on shared computers.',
    durationMinutes: 6,
    sortOrder: 5,
    recommendedPaths: ALL_PATHS,
    skills: ['Backup Habits', 'Trash Recovery', 'Shared Device Safety'],
    content: {
      objective: 'Explain how the Recycle Bin/Trash works, how to make a simple backup, and how to handle USB drives safely.',
      explanation: [
        'When you delete a file on a computer, it usually goes to the Recycle Bin or Trash first—giving you a chance to Restore it if it was a mistake.',
        'A backup is an extra copy of your important files kept in a second place (such as a USB flash drive or cloud storage) in case a device breaks or is lost.',
        'Always use "Eject" / "Safely Remove Hardware" before pulling out a USB flash drive so you do not damage files.',
      ],
      narrationScript: 'Deleted files usually wait in the Recycle Bin or Trash so you can restore them. Keep backups of important work in a second place, and always eject USB drives safely.',
      pathExamples: {
        explore: 'The Recycle Bin is like a classroom wastebasket—you can still fish your drawing back out until the bin is emptied!',
        build: 'Before handing in a major project, save one copy on the computer and one copy on your flash drive or school account.',
        apply: 'Following the 3-2-1 backup idea (extra copy on another medium) prevents losing months of coursework if a laptop fails.',
        beginner: 'Always sign out and close private tabs after using a cybercafé or community library computer.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Backup & Shared Device Decisions',
        instructions: 'Classify each action as Safe Data Practice or Risky Data Practice.',
        touchAlternativeNote: 'Tap each card to choose its category.',
        data: {
          categories: ['Safe Data Practice', 'Risky Data Practice'],
          items: [
            { id: 'bk1', label: 'Restore an accidentally deleted file from Recycle Bin', answer: 'Safe Data Practice', feedback: 'Checking Trash/Recycle Bin first often saves lost work.' },
            { id: 'bk2', label: 'Pull out a USB drive while a file is copying', answer: 'Risky Data Practice', feedback: 'Always wait for copying to finish and click Eject.' },
            { id: 'bk3', label: 'Keep a backup copy of your CV in a second location', answer: 'Safe Data Practice', feedback: 'A second copy protects you if one device fails.' },
            { id: 'bk4', label: 'Save your password in a public café browser', answer: 'Risky Data Practice', feedback: 'Never save passwords on shared or public computers.' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Remember: Emptying the Recycle Bin / Trash permanently removes files.',
          'Practice checking that a USB transfer says 100% complete before ejecting.',
        ],
        hints: ['Look for the Eject icon in the taskbar or file manager.'],
      },
      independentChallenge: {
        prompt: 'Plan a simple backup routine for your most important school or personal files.',
        checklist: [
          'Identified which files matter most.',
          'Chose a second storage location.',
          'Noted when to safely eject removable drives.',
        ],
        sampleSolution: 'Every Friday, copy finished schoolwork from Documents to my labeled USB drive and safely eject it.',
      },
      quiz: [
        {
          id: 'q-ff5-1',
          prompt: 'You accidentally deleted your essay. What should you check FIRST?',
          options: ['The Recycle Bin or Trash', 'The monitor power cable', 'The printer tray', 'The keyboard Caps Lock'],
          correctIndex: 0,
          hint: 'Deleted files usually wait here before permanent removal.',
          explanation: 'Files deleted normally move to the Recycle Bin/Trash and can be restored with one click.',
        },
        {
          id: 'q-ff5-2',
          prompt: 'Why should you click "Eject" before unplugging a USB flash drive?',
          options: [
            'To make the USB physically pop out',
            'To ensure all file writes finish so data is not corrupted',
            'To delete all files on the drive',
            'To increase screen resolution',
          ],
          correctIndex: 1,
          hint: 'Computers sometimes finish writing in the background.',
          explanation: 'Safely ejecting flushes pending writes so your files stay intact.',
        },
        {
          id: 'q-ff5-3',
          prompt: 'What is a backup?',
          options: [
            'An extra copy of important files stored in another place',
            'Moving your chair backward',
            'Closing all windows',
            'Deleting old folders',
          ],
          correctIndex: 0,
          hint: 'It protects you if your main device is lost or damaged.',
          explanation: 'A backup is a separate copy of important data used to recover from loss or hardware failure.',
        },
      ],
      recap: [
        'Check the Recycle Bin/Trash to recover accidentally deleted files.',
        'Back up important files to a second place and always eject USB drives safely.',
      ],
    },
  },

  // MODULE 3: KEYBOARD AND TYPING (5 lessons)
  {
    id: 'les-kt-1',
    moduleId: 'mod-keyboard-typing',
    slug: 'home-row-posture',
    title: 'Home Row & Comfortable Posture',
    summary: 'Sit comfortably, find the F and J bumps, and practice smooth home-row typing with zero stress.',
    durationMinutes: 7,
    sortOrder: 1,
    recommendedPaths: ALL_PATHS,
    skills: ['Home Row Typing', 'Ergonomic Posture'],
    content: {
      objective: 'Position hands comfortably on the home row (A S D F — J K L ;) and type simple home-row words accurately.',
      explanation: [
        'Good typing starts with comfort: sit upright with relaxed shoulders, elbows gently bent, and wrists hovering lightly rather than pressed hard against the desk.',
        'Feel the small raised bumps on the F and J keys—they let you place your left and right index fingers on the Home Row without looking down.',
        'Accuracy always comes before speed! Speed grows naturally when you type calmly and evenly.',
      ],
      narrationScript: 'Rest your left fingers on A S D F and your right fingers on J K L semicolon. Feel the tiny bumps on F and J, and focus on steady accuracy before speed.',
      pathExamples: {
        explore: 'Find the two secret bumps on F and J with your pointer fingers—they are your home base!',
        build: 'Practicing 5 minutes a day makes writing school reports twice as fast by the end of term.',
        apply: 'Touch typing lets you keep your eyes on your ideas and source notes instead of hunting for keys.',
        beginner: 'Using a phone or tablet? Use the interactive on-screen keys below—every key position still builds keyboard familiarity.',
      },
      simulation: {
        type: 'typing-practice',
        title: 'Home Row Typing Practice',
        instructions: 'Type the short home-row phrase calmly. Accuracy matters more than speed! Tablet/phone users can tap the on-screen keys or use their device keyboard.',
        touchAlternativeNote: 'Includes clickable/tappable on-screen keys if you do not have a physical keyboard.',
        data: {
          promptText: 'sad lad ask dad fall all',
          targetAccuracy: 80,
          showOnScreenKeys: true,
        },
      },
      guidedPractice: {
        steps: [
          'Place left fingers on A S D F and right fingers on J K L ;.',
          'Use your thumb for the Spacebar.',
          'Type the practice line above slowly, focusing on hitting the right key.',
        ],
        hints: ['Do not rush! Backspace is always allowed without penalty.'],
      },
      independentChallenge: {
        prompt: 'Complete the home-row typing drill above with at least 80% accuracy.',
        checklist: [
          'My shoulders and wrists feel relaxed.',
          'I located the F and J guide bumps (or home row positions).',
          'I completed the typing prompt.',
        ],
        sampleSolution: 'Completed "sad lad ask dad fall all" accurately.',
      },
      quiz: [
        {
          id: 'q-kt1-1',
          prompt: 'Which two keys have small raised bumps to help you find the Home Row?',
          options: ['A and Z', 'F and J', 'Q and P', '1 and 0'],
          correctIndex: 1,
          hint: 'Your left and right index fingers rest on these two keys.',
          explanation: 'F and J have tactile bumps so you can position your hands without looking down.',
        },
        {
          id: 'q-kt1-2',
          prompt: 'Which finger is normally used to press the Spacebar?',
          options: ['Little finger', 'Thumb', 'Elbow', 'Ring finger'],
          correctIndex: 1,
          hint: 'It rests naturally along the bottom edge of the keyboard.',
          explanation: 'Your thumb presses the Spacebar comfortably while other fingers stay on the home row.',
        },
        {
          id: 'q-kt1-3',
          prompt: 'When learning to type, what should you focus on FIRST?',
          options: ['Typing as fast as possible with many mistakes', 'Steady accuracy and comfortable posture', 'Pressing keys as hard as possible', 'Never using the spacebar'],
          correctIndex: 1,
          hint: 'Speed follows naturally once your fingers learn the right spots.',
          explanation: 'Accuracy and relaxed posture build strong habits; speed improves automatically with practice.',
        },
      ],
      recap: [
        'F and J have bumps that mark the Home Row.',
        'Prioritize comfort and accuracy—speed comes naturally with practice.',
      ],
    },
  },
  {
    id: 'les-kt-2',
    moduleId: 'mod-keyboard-typing',
    slug: 'capitals-punctuation-numbers',
    title: 'Capital Letters, Punctuation & Numbers',
    summary: 'Use Shift vs. Caps Lock properly and type clean sentences with periods, commas, and question marks.',
    durationMinutes: 7,
    sortOrder: 2,
    recommendedPaths: ALL_PATHS,
    skills: ['Shift Key', 'Punctuation & Numbers'],
    content: {
      objective: 'Use Shift for single capital letters and top-row symbols, and format sentences with clean punctuation spacing.',
      explanation: [
        'Hold Shift + a letter to type ONE capital letter (like the start of a sentence or a name such as "Zambia").',
        'Caps Lock turns ALL letters uppercase until you press it again—avoid leaving it on for whole messages, as ALL CAPS can look like shouting.',
        'Put punctuation (., ?, !) right after the last word with NO space before it, and ONE space after it.',
      ],
      narrationScript: 'Hold Shift for a single capital letter or symbol like a question mark. Place one space after a period or comma, never before it.',
      pathExamples: {
        explore: 'Hold Shift + Z to start "Zambia" with a big Z!',
        build: 'Holding Shift + 2 or Shift + / gives you symbols like `@` and `?` needed for emails and questions.',
        apply: 'Clean punctuation spacing makes essays, cover letters, and emails look polished and professional.',
        beginner: 'On a phone keyboard, tap the Up-Arrow (Shift) once for one capital letter, or tap `?123` for numbers and symbols.',
      },
      simulation: {
        type: 'typing-practice',
        title: 'Capitals & Punctuation Drill',
        instructions: 'Type this sentence exactly, including capital letters and the question mark.',
        touchAlternativeNote: 'Use your device keyboard or the on-screen keys.',
        data: {
          promptText: 'Hello Zambia! How are you?',
          targetAccuracy: 80,
          showOnScreenKeys: false,
        },
      },
      guidedPractice: {
        steps: [
          'Hold Shift while pressing H for "Hello", then release Shift.',
          'Type `!` right after "Zambia", then add one space before "How".',
        ],
        hints: ['Check that there is no space before `!` or `?`.'],
      },
      independentChallenge: {
        prompt: 'Complete the sentence drill above with proper capitalization and punctuation.',
        checklist: [
          'Used Shift for H and Z.',
          'Placed one space after `!`.',
          'Ended cleanly with `?`.',
        ],
        sampleSolution: 'Hello Zambia! How are you?',
      },
      quiz: [
        {
          id: 'q-kt2-1',
          prompt: 'Which sentence has correct punctuation spacing?',
          options: [
            'Welcome , friend !',
            'Welcome, friend!',
            'Welcome,friend!',
            'Welcome ,friend !',
          ],
          correctIndex: 1,
          hint: 'No space before punctuation; one space after a comma.',
          explanation: 'In standard typing, punctuation attaches directly to the previous word with one space after it.',
        },
        {
          id: 'q-kt2-2',
          prompt: 'Which key should you hold to type a single capital letter?',
          options: ['Shift', 'Escape', 'Tab', 'Delete'],
          correctIndex: 0,
          hint: 'You release it right after typing the letter.',
          explanation: 'Holding Shift capitalizes a single letter or selects the upper symbol on a key.',
        },
        {
          id: 'q-kt2-3',
          prompt: 'Why should you avoid typing an entire email in ALL CAPS?',
          options: [
            'Computers cannot send capital letters',
            'It is harder to read and feels like shouting',
            'It uses 100 times more data',
            'It deletes punctuation',
          ],
          correctIndex: 1,
          hint: 'Think about tone and readability.',
          explanation: 'ALL CAPS reduces readability and is widely interpreted as shouting online.',
        },
      ],
      recap: [
        'Use Shift for single capitals and top-key symbols; reserve Caps Lock for short headings or codes.',
        'Put no space before punctuation and one space after.',
      ],
    },
  },
  {
    id: 'les-kt-3',
    moduleId: 'mod-keyboard-typing',
    slug: 'essential-editing-keys',
    title: 'Essential Editing Keys: Backspace, Delete, Enter & Arrows',
    summary: 'Fix typos quickly without retyping whole sentences using cursor arrows, Backspace, and Delete.',
    durationMinutes: 6,
    sortOrder: 3,
    recommendedPaths: ALL_PATHS,
    skills: ['Text Editing', 'Cursor Control'],
    content: {
      objective: 'Use Arrow keys, Backspace, Delete, and Enter to edit text accurately without starting over.',
      explanation: [
        'The blinking vertical line in a text box is called the cursor—it shows where new letters will appear.',
        'Backspace erases the character to the LEFT of the cursor. Delete erases the character to the RIGHT of the cursor.',
        'Arrow keys (← → ↑ ↓) move your cursor to a mistake so you can fix one letter instead of erasing an entire line!',
        'Enter starts a new paragraph or confirms a button.',
      ],
      narrationScript: 'Backspace erases to the left of the blinking cursor, Delete erases to the right, and Arrow keys move your cursor straight to any typo.',
      pathExamples: {
        explore: 'If you typed "compuuter", just tap the Left Arrow to reach the extra "u" and press Backspace once!',
        build: 'Moving the cursor with arrow keys saves minutes when editing long paragraphs for school.',
        apply: 'Combining Home/End keys with arrows lets you jump to the start or end of any line instantly.',
        beginner: 'On touchscreens, tap directly where you want to fix a word, then tap the Backspace icon.',
      },
      simulation: {
        type: 'typing-practice',
        title: 'Clean Sentence Editing Practice',
        instructions: 'Type the corrected sentence cleanly using Backspace if you make any typo.',
        touchAlternativeNote: 'Type using your physical or on-screen keyboard.',
        data: {
          promptText: 'Computers help us learn and create.',
          targetAccuracy: 85,
          showOnScreenKeys: false,
        },
      },
      guidedPractice: {
        steps: [
          'Remember: Backspace = erase LEFT; Delete = erase RIGHT.',
          'Practice clicking or using arrows to move inside a word rather than erasing everything.',
        ],
        hints: ['Look at the arrow pointing left on the Backspace key!'],
      },
      independentChallenge: {
        prompt: 'Type the target sentence above and fix any mistake using Backspace or arrow keys.',
        checklist: [
          'I know the difference between Backspace and Delete.',
          'I know Enter starts a new line.',
        ],
        sampleSolution: 'Computers help us learn and create.',
      },
      quiz: [
        {
          id: 'q-kt3-1',
          prompt: 'Which key erases the character to the LEFT of the blinking cursor?',
          options: ['Backspace', 'Enter', 'Shift', 'Tab'],
          correctIndex: 0,
          hint: 'It moves backward as it erases.',
          explanation: 'Backspace deletes the character immediately to the left of the cursor.',
        },
        {
          id: 'q-kt3-2',
          prompt: 'You spot a typo in the first word of a 20-word sentence. What is the smartest way to fix it?',
          options: [
            'Erase all 20 words and retype them',
            'Move the cursor to the typo with clicks or arrow keys and fix only that letter',
            'Close the document without saving',
            'Restart the computer',
          ],
          correctIndex: 1,
          hint: 'You can place the cursor anywhere in your text.',
          explanation: 'Moving the cursor directly to the mistake lets you fix it in one second.',
        },
        {
          id: 'q-kt3-3',
          prompt: 'What does the Enter (Return) key do in a document?',
          options: ['Starts a new paragraph/line', 'Erases the whole page', 'Turns off sound', 'Locks the keyboard'],
          correctIndex: 0,
          hint: 'You press it at the end of a paragraph.',
          explanation: 'Enter creates a new line or paragraph in text editors.',
        },
      ],
      recap: [
        'Backspace erases left; Delete erases right; Arrow keys position the cursor.',
        'Never erase a whole sentence just to fix one letter.',
      ],
    },
  },
  {
    id: 'les-kt-4',
    moduleId: 'mod-keyboard-typing',
    slug: 'everyday-keyboard-shortcuts',
    title: 'Everyday Keyboard Shortcuts (Copy, Paste, Undo, Save)',
    summary: 'Save time and recover instantly from mistakes with Ctrl+C, Ctrl+V, Ctrl+Z, and Ctrl+S.',
    durationMinutes: 6,
    sortOrder: 4,
    recommendedPaths: ALL_PATHS,
    skills: ['Keyboard Shortcuts', 'Undo & Productivity'],
    content: {
      objective: 'Match and use the five essential shortcuts: Copy, Cut, Paste, Undo, and Save (plus touch menu alternatives).',
      explanation: [
        'Keyboard shortcuts combine Ctrl (or Command ⌘ on Mac) with one letter to run actions instantly.',
        'The "Big Five" every learner should know: Ctrl+C (Copy), Ctrl+X (Cut), Ctrl+V (Paste), Ctrl+Z (Undo), and Ctrl+S (Save).',
        'Ctrl+Z (Undo) is your best friend! If you accidentally delete a paragraph, pressing Ctrl+Z brings it right back.',
        'On phones and tablets, long-press text to see the same Copy, Cut, and Paste buttons.',
      ],
      narrationScript: 'Learn five superpowers: Control C copies, Control X cuts, Control V pastes, Control Z undoes a mistake, and Control S saves your work.',
      pathExamples: {
        explore: 'Think of Ctrl+Z as a magic time-machine button that undoes your last oops!',
        build: 'Pressing Ctrl+S every few minutes while typing homework protects your work from sudden power cuts.',
        apply: 'Ctrl+A selects all text in a document, and Ctrl+F finds any word on a long webpage.',
        beginner: 'You do not have to memorize 50 shortcuts—just Copy, Paste, Undo, and Save already transform how fast you work.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Shortcut Superpower Match',
        instructions: 'Match each shortcut to its action.',
        touchAlternativeNote: 'Tap each shortcut card and select what it does.',
        data: {
          categories: ['Copy / Paste', 'Undo Mistake', 'Save Work'],
          items: [
            { id: 'ks1', label: 'Ctrl + C', answer: 'Copy / Paste', feedback: 'Ctrl + C copies the selected item.' },
            { id: 'ks2', label: 'Ctrl + V', answer: 'Copy / Paste', feedback: 'Ctrl + V pastes what you copied.' },
            { id: 'ks3', label: 'Ctrl + Z', answer: 'Undo Mistake', feedback: 'Ctrl + Z reverses your last action.' },
            { id: 'ks4', label: 'Ctrl + S', answer: 'Save Work', feedback: 'Ctrl + S saves your current file immediately.' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Remember: C = Copy, S = Save, Z = Undo (right at the bottom-left corner), V = Paste (right next to C).',
          'Note that on touchscreens, press-and-hold reveals Copy and Paste menus.',
        ],
        hints: ['Hold Ctrl first, tap the letter once, then let go of both.'],
      },
      independentChallenge: {
        prompt: 'Explain how you would recover a paragraph you accidentally deleted while editing a document.',
        checklist: [
          'Named Ctrl+Z (or Cmd+Z / Undo button).',
          'Know that Undo works immediately before closing.',
        ],
        sampleSolution: 'Press Ctrl+Z (or tap the Undo arrow) immediately to restore the deleted paragraph.',
      },
      quiz: [
        {
          id: 'q-kt4-1',
          prompt: 'Which shortcut immediately undoes your last mistake?',
          options: ['Ctrl + Z', 'Ctrl + P', 'Ctrl + Q', 'Ctrl + M'],
          correctIndex: 0,
          hint: 'It is the "time machine" shortcut at the bottom-left of the keyboard.',
          explanation: 'Ctrl + Z (or Cmd + Z on Mac) undoes your most recent edit.',
        },
        {
          id: 'q-kt4-2',
          prompt: 'Which shortcut saves your current document?',
          options: ['Ctrl + C', 'Ctrl + S', 'Ctrl + V', 'Ctrl + X'],
          correctIndex: 1,
          hint: 'S stands for Save.',
          explanation: 'Ctrl + S saves your work quickly without reaching for the menu.',
        },
        {
          id: 'q-kt4-3',
          prompt: 'What is the difference between Copy (Ctrl+C) and Cut (Ctrl+X)?',
          options: [
            'Copy leaves the original in place; Cut removes the original to move it elsewhere',
            'Cut deletes the entire computer',
            'Copy only works on numbers',
            'There is no difference',
          ],
          correctIndex: 0,
          hint: 'Think of scissors (Cut) vs. a photocopier (Copy).',
          explanation: 'Copy duplicates the selection while keeping the original; Cut moves it when you Paste.',
        },
      ],
      recap: [
        'Ctrl+C (Copy), Ctrl+X (Cut), Ctrl+V (Paste), Ctrl+Z (Undo), and Ctrl+S (Save) are the core everyday shortcuts.',
        'Long-press menus provide the same tools on tablets and smartphones.',
      ],
    },
  },
  {
    id: 'les-kt-5',
    moduleId: 'mod-keyboard-typing',
    slug: 'speed-and-accuracy',
    title: 'Building Speed & Accuracy Without Stress',
    summary: 'Practice rhythmic, accurate typing of a real-world sentence and track your accuracy and words per minute.',
    durationMinutes: 7,
    sortOrder: 5,
    recommendedPaths: ALL_PATHS,
    skills: ['Typing Fluency', 'Accuracy Tracking'],
    content: {
      objective: 'Type a complete practical sentence smoothly with at least 85% accuracy while keeping calm posture.',
      explanation: [
        'Typing speed is measured in WPM (Words Per Minute), and accuracy is the percentage of characters typed correctly.',
        'A calm 20 WPM at 95% accuracy finishes work faster than a frantic 40 WPM with constant mistakes!',
        'Short 5-minute practice sessions a few times a week beat exhausting 1-hour marathons.',
      ],
      narrationScript: 'Steady, accurate typing beats rushing every time. Practice a few minutes regularly and watch your confidence grow.',
      pathExamples: {
        explore: 'Take a deep breath, keep your eyes on the words, and tap smoothly like playing a simple rhythm.',
        build: 'Use the Practice Zone anytime to warm up before typing a school assignment.',
        apply: 'Aim for 90%+ accuracy first; speed will climb naturally as muscle memory strengthens.',
        beginner: 'Every professional typist started slowly—celebrate every improvement in comfort and accuracy!',
      },
      simulation: {
        type: 'typing-practice',
        title: 'Fluency & Accuracy Check',
        instructions: 'Type the full sentence smoothly. You can retry as many times as you like with zero penalty.',
        touchAlternativeNote: 'Works with physical keyboards or touch keyboards.',
        data: {
          promptText: 'Digital skills open doors to learning and opportunity.',
          targetAccuracy: 85,
          showOnScreenKeys: false,
        },
      },
      guidedPractice: {
        steps: [
          'Read the entire sentence once before you start typing.',
          'Keep an even pace—do not race the clock.',
          'Check your accuracy score and retry if you want to beat your personal best.',
        ],
        hints: ['Remember the capital D at the start and the period at the end.'],
      },
      independentChallenge: {
        prompt: 'Complete the fluency drill above with at least 85% accuracy.',
        checklist: [
          'Read the sentence before typing.',
          'Kept accuracy above 85%.',
          'Maintained relaxed posture.',
        ],
        sampleSolution: 'Digital skills open doors to learning and opportunity.',
      },
      quiz: [
        {
          id: 'q-kt5-1',
          prompt: 'What does WPM stand for in typing?',
          options: ['Windows Per Monitor', 'Words Per Minute', 'Websites Per Month', 'Writes Per Mouse'],
          correctIndex: 1,
          hint: 'It measures how many words you type in 60 seconds.',
          explanation: 'WPM stands for Words Per Minute.',
        },
        {
          id: 'q-kt5-2',
          prompt: 'Which practice habit builds the best long-term typing skill?',
          options: [
            'Short, regular 5–10 minute accurate sessions',
            'Typing once a year for 3 hours straight',
            'Ignoring every mistake',
            'Never using punctuation',
          ],
          correctIndex: 0,
          hint: 'Consistency builds muscle memory.',
          explanation: 'Short, frequent, accurate practice sessions build lasting fluency without fatigue.',
        },
        {
          id: 'q-kt5-3',
          prompt: 'Why is 95% accuracy at 20 WPM often better than 60% accuracy at 35 WPM?',
          options: [
            'Because fixing constant errors wastes more time than typing cleanly',
            'Because keyboards break at 35 WPM',
            'Because 20 is larger than 35',
            'Because accuracy does not matter',
          ],
          correctIndex: 0,
          hint: 'Think about how long it takes to correct mistakes.',
          explanation: 'High accuracy avoids constant backspacing and produces clean work faster.',
        },
      ],
      recap: [
        'WPM measures speed; Accuracy measures correctness—always prioritize accuracy first.',
        'Short, regular practice builds effortless typing confidence.',
      ],
    },
  },
];
