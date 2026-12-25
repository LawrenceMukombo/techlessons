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

export const SEED_MODULES_TIER2: SeedModule[] = [
  {
    id: 'mod-cloud-collab',
    slug: 'cloud-collaboration-and-surveys',
    title: 'Cloud Collaboration, Shared Docs & Surveys',
    description:
      'Co-edit documents in real time, manage View/Comment/Edit permissions, build online forms & surveys, and coordinate shared calendars.',
    icon: 'cloud',
    sortOrder: 17,
    color: 'sky',
  },
  {
    id: 'mod-data-analytics',
    slug: 'data-literacy-and-analytics',
    title: 'Data Literacy, Dashboards & Everyday Analytics',
    description:
      'Turn raw numbers into clean tables, choose the right charts (bar, line, pie), spot misleading graphs, and make evidence-based decisions.',
    icon: 'bar-chart',
    sortOrder: 18,
    color: 'violet',
  },
  {
    id: 'mod-smart-tech-iot',
    slug: 'smart-tech-iot-solar-gis',
    title: 'Smart Tech, IoT, Solar ICT & Mapping',
    description:
      'Explore smart sensors and IoT, solar/off-grid power safety, offline GPS & GIS mapping, digital health & agriculture apps, and green e-waste.',
    icon: 'sun',
    sortOrder: 19,
    color: 'amber',
  },
  {
    id: 'mod-pc-maintenance',
    slug: 'pc-maintenance-and-troubleshooting',
    title: 'PC Maintenance, Projectors & Troubleshooting',
    description:
      'Connect projectors & HDMI displays, fix printer and PDF issues, speed up slow computers, care for hardware, and run IT helpdesk checks.',
    icon: 'wrench',
    sortOrder: 20,
    color: 'slate',
  },
];

function mkQuickQuiz(
  prefix: string,
  q1: [string, string[], number, string, string],
  q2: [string, string[], number, string, string]
) {
  return [
    { id: `${prefix}-1`, prompt: q1[0], options: q1[1], correctIndex: q1[2], hint: q1[3], explanation: q1[4] },
    { id: `${prefix}-2`, prompt: q2[0], options: q2[1], correctIndex: q2[2], hint: q2[3], explanation: q2[4] },
  ];
}

export const SEED_LESSONS_TIER2: SeedLesson[] = [
  // ================= MODULE 17: CLOUD COLLABORATION, SHARED DOCS & SURVEYS =================
  {
    id: 'les-cld-1',
    moduleId: 'mod-cloud-collab',
    slug: 'cloud-docs-and-version-history',
    title: 'Cloud Docs, Live Co-Editing & Version History',
    summary: 'Collaborate on one live document without sending ten confusing email attachments, and restore past edits safely.',
    durationMinutes: 8,
    sortOrder: 1,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Cloud Collaboration', 'Version History'],
    content: {
      media: { imageUrl: '/media/mod-cloud-collab.jpg', imageAlt: 'Cloud documents let teams co-edit one single source of truth with automatic saving and full version history.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Cloud documents let teams co-edit one single source of truth with automatic saving and full version history.' },
      objective: 'Explain how cloud documents replace duplicate file versions and use version history to recover deleted text.',
      explanation: [
        'When people email files back and forth—like `Report_Final.docx`, `Report_Final_v2.docx`, and `Report_REALLY_FINAL.docx`—changes get lost and nobody knows which copy is latest. **Cloud documents** (like Google Docs, Microsoft 365 Online, or Nextcloud) keep **one live file** that everyone edits together.',
        'Every few seconds, the cloud saves your work automatically and records **Version History**—a timeline showing *who* changed *what* and *when*. If someone accidentally deletes a whole page, you can restore the previous version in two clicks!',
        'Instead of erasing a teammate’s words without asking, use **Suggesting / Track Changes** mode and **Comments** (`@Name`) so teammates can review and approve edits respectfully.',
      ],
      narrationScript:
        'Tired of files named Final, Final Two, and Really Final? Cloud documents keep one live copy for the whole team, auto-save every few seconds, and let you rewind mistakes with Version History.',
      pathExamples: {
        explore: 'Write a group story with three classmates where each person types in a different colored cursor at the same time.',
        build: 'Use Comments and Suggesting mode to proofread a friend’s science lab report without overwriting their original words.',
        apply: 'Maintain one shared project proposal with named Version History milestones (Draft 1, Reviewed, Final Approved).',
        beginner: 'Edit a community committee minutes document from your phone or laptop without worrying about losing the file if power cuts.',
      },
      guidedPractice: {
        steps: [
          'Read each teamwork action carefully.',
          'Sort it into Good Cloud Habit or Risky Old Habit.',
          'Think about how each habit protects team time and prevents lost work.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'device-sorter',
        title: 'Cloud Teamwork Habits Sorter',
        instructions: 'Sort each document habit into Smart Cloud Collaboration or Version-Chaos Mistake.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          categories: ['Smart Cloud Collaboration', 'Version-Chaos Mistake'],
          items: [
            { id: 'c1', label: 'Sharing one live cloud link so everyone edits the same file', answer: 'Smart Cloud Collaboration' },
            { id: 'c2', label: 'Emailing 6 copies named Report_Final_v3_NEW.docx', answer: 'Version-Chaos Mistake' },
            { id: 'c3', label: 'Using Suggesting mode & @mentions for feedback', answer: 'Smart Cloud Collaboration' },
            { id: 'c4', label: 'Deleting a teammate’s section without checking Version History', answer: 'Version-Chaos Mistake' },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Clean Up a Group Document Workflow: Next time you work on a group document, open Version History and name a milestone before making big edits.',
        checklist: [
          'Use one shared cloud document instead of emailing attachments back and forth',
          'Add at least one polite @comment instead of silently deleting a teammate’s work',
          'Check Version History to see how past versions can be restored',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-cld-1',
        [
          'A teammate accidentally deleted two paragraphs from your shared cloud report. What is the fastest safe fix?',
          ['Retype everything from memory', 'Open Version History and restore the earlier snapshot', 'Delete the whole document', 'Buy a new laptop'],
          1,
          'Cloud docs keep a timestamped history of earlier saves.',
          'Version History lets you inspect and restore earlier versions without losing work.',
        ],
        [
          'Which mode lets you propose edits to a teammate’s text so they can accept or reject them?',
          ['Incognito mode', 'Suggesting / Track Changes mode', 'Airplane mode', 'Full-screen mode'],
          1,
          'It marks your edits as proposals rather than permanent overwrites.',
          'Suggesting mode (Track Changes) keeps teamwork transparent and polite.',
        ]
      ),
      recap: [
        'One live cloud link prevents confusing duplicate attachments.',
        'Version History lets you safely rewind accidental deletions.',
        'Use Comments and Suggesting mode to collaborate respectfully.',
      ],
    },
  },
  {
    id: 'les-cld-2',
    moduleId: 'mod-cloud-collab',
    slug: 'cloud-sharing-permissions-and-links',
    title: 'Cloud Permissions: Viewer, Commenter & Editor',
    summary: 'Share files safely without accidentally exposing private documents to "Anyone with the link".',
    durationMinutes: 7,
    sortOrder: 2,
    recommendedPaths: ['build', 'apply', 'beginner'],
    skills: ['Access Control', 'Cloud Privacy'],
    content: {
      media: { imageUrl: '/media/mod-cloud-collab.jpg', imageAlt: 'Least-privilege sharing gives each person only the access they need: Viewer, Commenter, or Editor.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Least-privilege sharing gives each person only the access they need: Viewer, Commenter, or Editor.' },
      objective: 'Choose the safest sharing permission level (Restricted vs. Anyone with link; Viewer, Commenter, or Editor) for any file.',
      explanation: [
        'Every cloud file has two permission doors: **Who can open it** (*Restricted to specific emails* vs. *Anyone with the link*), and **What they can do** (*Viewer*, *Commenter*, or *Editor*).',
        'Follow the **Principle of Least Privilege**: give people the *minimum* access they need. If someone only needs to read a notice, make them a **Viewer**. If a teacher is giving feedback, make them a **Commenter**. Only trusted co-authors should be **Editors**.',
        'Never set sensitive files—like exam papers, payroll sheets, student lists, or ID scans—to **"Anyone with the link can Edit"**. Anyone who forwards that URL could read, alter, or leak the data!',
      ],
      narrationScript:
        'Before clicking Share, always check two things: Who can open the link, and what can they do? Give people only the permission they need—Viewer to read, Commenter for feedback, and Editor only for trusted co-authors.',
      pathExamples: {
        explore: 'Share your class poster with your teacher as a Commenter so they can leave tips without moving your pictures.',
        build: 'Keep your group’s science folder Restricted to your 4 team emails instead of open to the whole internet.',
        apply: 'Audit a shared club drive each term and remove old members or change public links back to Restricted.',
        beginner: 'Send a church or community budget as View-Only (or PDF) so recipients cannot accidentally overwrite numbers.',
      },
      guidedPractice: {
        steps: [
          'Check each cloud link scenario and its permission setting.',
          'Flag links that expose private data or allow unwanted edits as Suspicious.',
          'Approve links that follow least-privilege safety as Safe.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'browser-inspector',
        title: 'Cloud Share Link Safety Inspector',
        instructions: 'Decide whether each cloud sharing setup is Safe or Suspicious (over-shared).',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          urls: [
            {
              id: 'u-cld-1',
              url: 'drive.school.org/share?file=Exam_Answers&access=anyone_can_edit',
              verdict: 'suspicious',
              reason: 'Setting private exam answers to "Anyone can Edit" risks leaks and tampering.',
            },
            {
              id: 'u-cld-2',
              url: 'drive.school.org/share?file=Term_Calendar.pdf&access=anyone_view_only',
              verdict: 'safe',
              reason: 'A public school calendar shared as View-Only is safe and prevents edits.',
            },
            {
              id: 'u-cld-3',
              url: 'docs.team.org/share?file=Club_Minutes&access=restricted_4_members_edit',
              verdict: 'safe',
              reason: 'Restricted to specific team members who are authorized to co-edit.',
            },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Audit One Shared Folder: Review the sharing settings of one folder in your cloud drive.',
        checklist: [
          'Confirm private files are set to Restricted, not Anyone with the link',
          'Downgrade read-only recipients from Editor to Viewer',
          'Remove people who are no longer part of the project',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-cld-2',
        [
          'You want your supervisor to read and suggest improvements on your draft without directly changing sentences. Which role should you assign?',
          ['Editor', 'Commenter', 'Public Owner', 'Administrator'],
          1,
          'This role allows notes and suggestions without direct overwrites.',
          'Commenter lets reviewers add notes and suggestions safely.',
        ],
        [
          'Why is "Anyone with the link can Edit" dangerous for a student contact list?',
          ['It makes the file load slower', 'Anyone who receives the forwarded link can read, copy, or alter private contact details', 'It deletes the file after 5 minutes', 'It turns off spellcheck'],
          1,
          'Links can be forwarded beyond the people you intended.',
          'Private lists must always be Restricted to authorized accounts only.',
        ]
      ),
      recap: [
        'Use Viewer for reading, Commenter for feedback, and Editor only for active co-authors.',
        'Keep sensitive files Restricted to specific named accounts.',
        'Review shared folders periodically to revoke old access.',
      ],
    },
  },
  {
    id: 'les-cld-3',
    moduleId: 'mod-cloud-collab',
    slug: 'online-forms-and-surveys',
    title: 'Online Forms, Surveys & Clean Data Collection',
    summary: 'Design clear digital forms (Google Forms, Microsoft Forms, KoboToolbox) that collect accurate, privacy-safe answers.',
    durationMinutes: 8,
    sortOrder: 3,
    recommendedPaths: ['build', 'apply', 'beginner'],
    skills: ['Survey Design', 'Data Collection'],
    content: {
      media: { imageUrl: '/media/mod-cloud-collab.jpg', imageAlt: 'Well-designed digital forms use dropdowns and validation rules to prevent messy typos before data reaches your spreadsheet.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Well-designed digital forms use dropdowns and validation rules to prevent messy typos before data reaches your spreadsheet.' },
      objective: 'Choose the right form question types (multiple choice, dropdown, checkbox, short text) and minimize unnecessary personal data.',
      explanation: [
        'Paper surveys take hours to type into a computer and often have unreadable handwriting. **Online forms** (Google Forms, Microsoft Forms, or offline-capable KoboToolbox) collect responses directly into a neat spreadsheet.',
        'The secret to clean data is **choosing structured question types**: use **Multiple Choice** (pick one), **Checkboxes** (pick several), or **Dropdowns** (for long lists like districts or classes) instead of open text boxes. Open text boxes cause messy variations like `Lusaka`, `lusaka `, and `LSK`!',
        'Always practice **Data Minimization**: only ask for personal details you truly need. Never ask for passwords, bank PINs, or full national ID numbers in a casual survey, and tell respondents *why* you are collecting the data.',
      ],
      narrationScript:
        'Good online forms save hours of cleanup. Use dropdowns and multiple choice instead of free typing whenever possible so answers stay clean, and never ask for sensitive information your survey does not truly need.',
      pathExamples: {
        explore: 'Create a 3-question class poll to vote on the next Friday sports activity.',
        build: 'Use Multiple Choice for Grade Level and Checkboxes for preferred clubs so results chart automatically.',
        apply: 'Add response validation (numbers only, required fields) and a short privacy notice at the top of an event registration form.',
        beginner: 'Collect community workshop RSVPs with one simple mobile-friendly link shared over WhatsApp.',
      },
      guidedPractice: {
        steps: [
          'Read each survey question goal.',
          'Sort it into Structured Choice (Dropdown/Radio/Checkbox) or Short Text / Number.',
          'Notice how structured choices prevent spelling variations.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'device-sorter',
        title: 'Smart Form Field Sorter',
        instructions: 'Sort each survey field into Structured Choice (Cleaner Data) or Open Text / Number.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          categories: ['Structured Choice (Cleaner Data)', 'Open Text / Number'],
          items: [
            { id: 'f1', label: 'Select your province from 10 options', answer: 'Structured Choice (Cleaner Data)' },
            { id: 'f2', label: 'Select all ICT topics you want to learn', answer: 'Structured Choice (Cleaner Data)' },
            { id: 'f3', label: 'Enter your full name for a certificate', answer: 'Open Text / Number' },
            { id: 'f4', label: 'Share one suggestion to improve the workshop', answer: 'Open Text / Number' },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Design a 4-Question Mini Survey: Sketch or build a 4-question registration form for a school club or community event.',
        checklist: [
          'Include a clear title explaining why data is collected',
          'Use at least 2 structured choice questions (dropdown or multiple choice)',
          'Avoid asking for unnecessary sensitive data like ID numbers or PINs',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-cld-3',
        [
          'Why is a Dropdown better than a Free Text box for asking which district someone lives in?',
          ['Dropdowns use more internet data', 'Dropdowns prevent spelling typos like "Lsk" vs "Lusaka" so charts and counts work accurately', 'Free text boxes cannot save letters', 'Dropdowns automatically encrypt passwords'],
          1,
          'Consistent spelling makes counting and charting effortless.',
          'Structured dropdowns eliminate inconsistent spellings before data enters your sheet.',
        ],
        [
          'What does "Data Minimization" mean when building an online form?',
          ['Using the smallest font size', 'Only collecting the personal fields strictly needed for the purpose of the form', 'Deleting all answers immediately', 'Limiting the form to 1 question'],
          1,
          'Collect only what you genuinely need and protect respondents’ privacy.',
          'Data minimization reduces privacy risk by avoiding unnecessary personal questions.',
        ]
      ),
      recap: [
        'Use Dropdowns, Multiple Choice, and Checkboxes to keep responses clean and chart-ready.',
        'Test your form on a mobile phone before sharing the link.',
        'Practice data minimization—never collect sensitive data you do not need.',
      ],
    },
  },
  {
    id: 'les-cld-4',
    moduleId: 'mod-cloud-collab',
    slug: 'shared-calendars-and-meetings',
    title: 'Shared Calendars, Invites & Online Meetings',
    summary: 'Schedule clear calendar invites with agendas, manage time zones, and run smooth online video calls.',
    durationMinutes: 7,
    sortOrder: 4,
    recommendedPaths: ['build', 'apply', 'beginner'],
    skills: ['Scheduling', 'Online Meetings'],
    content: {
      media: { imageUrl: '/media/mod-cloud-collab.jpg', imageAlt: 'A complete calendar invite includes a clear title, time zone, meeting link, and 3-bullet agenda.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'A complete calendar invite includes a clear title, time zone, meeting link, and 3-bullet agenda.' },
      objective: 'Send a clear calendar invitation with an agenda and follow respectful online meeting etiquette.',
      explanation: [
        'Relying on scattered chat messages like *"Let’s meet Thursday afternoon"* leads to missed meetings. A **Calendar Invite** (Google Calendar, Outlook, or Apple Calendar) automatically blocks the time, adjusts for **time zones** (such as CAT UTC+2 vs. GMT), and sends a 10-minute reminder.',
        'Every great meeting invite includes four things: a **descriptive title** (*"Science Fair Budget Review"*), **start & end times**, the **location or video link**, and a short **3-point agenda** so everyone comes prepared.',
        'During online video calls (Zoom, Google Meet, Microsoft Teams), mute your microphone when not speaking to block background noise, test your audio 2 minutes early, and post key decisions in the chat or shared notes afterward.',
      ],
      narrationScript:
        'Stop chasing meeting times in chat threads. A good calendar invite handles time zones automatically, reminds everyone ten minutes before, and includes a clear agenda so the call finishes on time.',
      pathExamples: {
        explore: 'Add your homework due dates and exam days to a family calendar with a 1-day reminder.',
        build: 'Schedule a 30-minute study group call with a shared doc link in the description.',
        apply: 'Coordinate an international mentor call using UTC/CAT time zones and send a 3-bullet summary email afterward.',
        beginner: 'Set recurring monthly reminders for bill payments, clinic checkups, or community meetings.',
      },
      guidedPractice: {
        steps: [
          'Write a clear subject line and concise meeting recap.',
          'Attach the clean PDF agenda/minutes—never an unsafe executable.',
          'Send the email to confirm action items.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'email-composer',
        title: 'Meeting Agenda & Follow-Up Composer',
        instructions: 'Compose a clear meeting invite/follow-up email and attach the safe PDF agenda.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          defaultTo: 'team@school.edu',
          defaultSubject: 'Agenda: Thursday ICT Club Planning (15:00 CAT)',
          prompt: 'Write a polite message with the meeting time (15:00 CAT), 2 agenda items, and attach the safe PDF.',
          attachments: [
            { id: 'att-cld-1', name: 'ICT_Club_Agenda.pdf', safe: true },
            { id: 'att-cld-2', name: 'Meeting_Plugin_Installer.exe', safe: false },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Create One Structured Calendar Event: Add an upcoming study session or work meeting to your phone or computer calendar.',
        checklist: [
          'Write a specific title with the topic',
          'Set a 15-minute reminder notification',
          'Include a 2-3 bullet agenda in the event notes',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-cld-4',
        [
          'Why is muting your microphone when you are not speaking important on group video calls?',
          ['It saves battery on other people’s phones', 'It prevents echo and background noise from distracting the speaker', 'It hides your camera automatically', 'It records the call faster'],
          1,
          'Background sounds get amplified to everyone on the call.',
          'Muting when listening keeps audio crisp and respectful for everyone.',
        ],
        [
          'What should every well-prepared calendar invite include?',
          ['Only a smiley emoji', 'Clear title, exact time/zone, location or video link, and a short agenda', 'A 20-page attachment', 'Your personal password'],
          1,
          'Invitees need to know what, when, where, and why.',
          'Including the topic, time, link, and agenda ensures productive, on-time meetings.',
        ]
      ),
      recap: [
        'Calendar invites prevent missed meetings and convert time zones automatically.',
        'Include a clear title, link/location, and brief agenda in every invite.',
        'Mute when listening and summarize key action items after the call.',
      ],
    },
  },
  {
    id: 'les-cld-5',
    moduleId: 'mod-cloud-collab',
    slug: 'cloud-collaboration-boss-challenge',
    title: 'Team Collaboration Boss Challenge',
    summary: 'Lead a virtual team launch by solving version conflicts, link leaks, survey flaws, and meeting mix-ups.',
    durationMinutes: 8,
    sortOrder: 5,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Cloud Leadership', 'Workflow Hygiene'],
    content: {
      media: { imageUrl: '/media/mod-cloud-collab.jpg', imageAlt: 'Defeat the Version-Chaos Monster by applying clean cloud habits, safe permissions, and clear agendas.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Defeat the Version-Chaos Monster by applying clean cloud habits, safe permissions, and clear agendas.' },
      objective: 'Solve real-world team collaboration emergencies using cloud docs, least-privilege permissions, and structured forms.',
      explanation: [
        'Great teams are not just good at individual tasks—they keep their shared workspace organized, secure, and stress-free. One bad link permission or messy survey can derail an entire week of work.',
        'In this **Boss Battle**, you are the **Cloud Collaboration Lead** for a community tech fair. Defeat the **Version-Chaos Monster** across 3 fast-paced scenarios!',
      ],
      narrationScript:
        'Time for your Cloud Collaboration Boss Challenge! Lead your team through a deleted document emergency, a leaked sharing link, and a messy registration form to win the badge.',
      pathExamples: {
        explore: 'Guide your school team to finish a poster together without losing anyone’s work.',
        build: 'Keep a 5-person student committee organized with one shared drive and clear folders.',
        apply: 'Run an office or NGO project workspace with zero permission leaks and clean survey exports.',
        beginner: 'Confidently manage shared family or community planning documents online.',
      },
      guidedPractice: {
        steps: [
          'Read each teamwork emergency.',
          'Select the smartest cloud collaboration solution.',
          'Complete all 3 rounds to earn mastery.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'boss-battle',
        title: 'Boss Battle: Defeat Version-Chaos!',
        instructions: 'Choose the best cloud collaboration move in each round to defeat Version-Chaos.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          bossName: 'Version-Chaos Monster',
          rounds: [
            {
              prompt: 'Round 1: Someone accidentally erased the whole budget table in your shared cloud document 10 minutes before the meeting!',
              options: [
                'Panic and cancel the meeting',
                'Open Version History and restore the snapshot from 15 minutes ago',
                'Email everyone asking who did it',
              ],
              correctIndex: 1,
              damageText: 'Version History restored the budget in 10 seconds!',
            },
            {
              prompt: 'Round 2: A volunteer shared the private attendee phone-number sheet as "Anyone with the link can Edit".',
              options: [
                'Leave it open so it is convenient',
                'Immediately switch access to Restricted and grant Viewer/Editor only to authorized organizers',
                'Post the link on social media to warn people',
              ],
              correctIndex: 1,
              damageText: 'Least-privilege lock engaged! Attendee privacy is protected.',
            },
            {
              prompt: 'Round 3: Your event registration form needs to count how many attendees come from each town accurately.',
              options: [
                'Use a Dropdown list of towns so every entry is spelled identically',
                'Let everyone type their town freely with abbreviations',
                'Collect towns on scrap paper only',
              ],
              correctIndex: 0,
              damageText: 'Clean structured data collected! Version-Chaos is defeated!',
            },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Set Up a Mini Team Hub: Organize one shared folder for a real school, work, or family project.',
        checklist: [
          'Create clear subfolders (01_Drafts, 02_Final, 03_Forms)',
          'Verify sharing permissions are Restricted to actual team members',
          'Schedule one calendar reminder for the next review',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-cld-5',
        [
          'Which combination keeps a remote team project both productive and secure?',
          ['Sending 12 email attachments and public edit links', 'One live cloud doc, Restricted permissions, structured forms, and calendar invites with agendas', 'Sharing one password among 10 people', 'Saving everything only on one USB stick'],
          1,
          'Think about version control, privacy, and clear scheduling.',
          'Combining live cloud docs, least-privilege access, structured forms, and clear calendars creates a reliable team workflow.',
        ],
        [
          'Before ending an online team meeting, what is the best closing habit?',
          ['Hang up immediately without saying goodbye', 'Confirm who owns each next action and by what date in the shared notes', 'Delete the calendar invite', 'Turn off version history'],
          1,
          'Clear ownership prevents tasks from falling through the cracks.',
          'Writing down action owners and deadlines turns talk into results.',
        ]
      ),
      recap: [
        'Use Version History to recover from mistakes calmly.',
        'Lock down private files with Restricted permissions.',
        'Structured forms and clear agendas save teams hours every week.',
      ],
    },
  },

  // ================= MODULE 18: DATA LITERACY, DASHBOARDS & EVERYDAY ANALYTICS =================
  {
    id: 'les-dat-1',
    moduleId: 'mod-data-analytics',
    slug: 'raw-data-cleaning-and-insights',
    title: 'From Raw Data to Clean Insights',
    summary: 'Learn why "garbage in = garbage out" and how to clean duplicates, blanks, and mixed formats before analyzing.',
    durationMinutes: 8,
    sortOrder: 1,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Data Literacy', 'Data Cleaning'],
    content: {
      media: { imageUrl: '/media/mod-data-analytics.jpg', imageAlt: 'Data analysis starts by cleaning messy raw entries into consistent columns before calculating totals or charts.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Data analysis starts by cleaning messy raw entries into consistent columns before calculating totals or charts.' },
      objective: 'Distinguish raw data from actionable insights and identify common data-cleaning fixes (duplicates, units, dates).',
      explanation: [
        'Every day we swim in **raw data**—attendance registers, shop sales receipts, rainfall readings, or test scores. Raw numbers alone are hard to act on. **Data literacy** is the skill of turning raw numbers into clear **insights** that answer real questions like *"Which product sold best this month?"* or *"Which topic needs extra revision?"*',
        'Before calculating averages or building charts, analysts always **clean the data**. Common messy data traps include **duplicate rows** (counting the same sale twice), **mixed formats** (writing `100` in one row and `K100` as text in another), and **inconsistent dates** (`03/04/2026` vs. `4 Mar 2026`).',
        'Remember the golden rule of analytics: **Garbage In, Garbage Out**. Five minutes of cleaning your table guarantees that every formula and chart you build afterward is trustworthy.',
      ],
      narrationScript:
        'Raw numbers by themselves rarely tell a story. Before you build any chart, clean your table—remove duplicates, keep numbers free of text symbols, and standardize dates. Remember: garbage in means garbage out.',
      pathExamples: {
        explore: 'Clean a class tally of favorite fruits so "Apple" and "apples" are counted together.',
        build: 'Standardize a science experiment table so all measurements use centimeters instead of mixing cm and mm.',
        apply: 'Deduplicate a 500-row community survey CSV and format dates as YYYY-MM-DD before summarizing.',
        beginner: 'Keep a small shop’s daily sales sheet clean by putting numbers only in the Amount column so SUM works automatically.',
      },
      guidedPractice: {
        steps: [
          'Inspect each data entry carefully.',
          'Sort it into Clean Analysis-Ready Data or Needs Cleaning First.',
          'Notice why computers need consistent numbers and dates.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'device-sorter',
        title: 'Data Cleaning Quality Sorter',
        instructions: 'Sort each spreadsheet entry into Clean & Ready or Needs Cleaning First.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          categories: ['Clean & Ready', 'Needs Cleaning First'],
          items: [
            { id: 'd1', label: 'Column of pure numbers: 120, 250, 180', answer: 'Clean & Ready' },
            { id: 'd2', label: 'Mixed text & numbers: "approx 120", "K250", "two hundred"', answer: 'Needs Cleaning First' },
            { id: 'd3', label: 'Consistent ISO dates: 2026-04-01, 2026-04-02', answer: 'Clean & Ready' },
            { id: 'd4', label: 'Same customer receipt entered twice by mistake', answer: 'Needs Cleaning First' },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Spot 3 Data Hygiene Wins: Open any table or spreadsheet you use and check its columns.',
        checklist: [
          'Ensure each column holds one clear type of data (number, date, or category)',
          'Remove any duplicate rows or stray spaces',
          'Use ISO dates (YYYY-MM-DD) so sorting works chronologically',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-dat-1',
        [
          'What happens if you type "K150" (with the letter K) into a spreadsheet cell and try to SUM it?',
          ['The spreadsheet doubles the value', 'The spreadsheet may treat it as text and skip it in the total', 'It deletes the column', 'It converts it to a pie chart'],
          1,
          'Formulas expect pure numeric values; currency symbols should be applied via number formatting.',
          'Typing letters inside number cells turns them into text, breaking SUM and AVERAGE formulas.',
        ],
        [
          'Why should you check for duplicate rows before reporting total sales or attendance?',
          ['Duplicates make the font ugly', 'Duplicates artificially inflate your totals and lead to wrong decisions', 'Spreadsheets forbid more than 10 rows', 'Duplicates erase column headers'],
          1,
          'Counting the same record twice distorts your real numbers.',
          'Removing duplicates ensures your counts and totals reflect reality.',
        ]
      ),
      recap: [
        'Raw data becomes an insight when cleaned, summarized, and linked to a real question.',
        'Keep numbers pure (use cell formatting for currency) and dates consistent (YYYY-MM-DD).',
        'Always check for duplicates and blank cells before charting.',
      ],
    },
  },
  {
    id: 'les-dat-2',
    moduleId: 'mod-data-analytics',
    slug: 'choosing-the-right-chart',
    title: 'Choosing the Right Chart: Bar, Line & Pie',
    summary: 'Match every data question to the clearest visual chart so readers understand your message in 3 seconds.',
    durationMinutes: 8,
    sortOrder: 2,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Data Visualization', 'Chart Selection'],
    content: {
      media: { imageUrl: '/media/mod-data-analytics.jpg', imageAlt: 'Bar charts compare categories, line charts show trends over time, and pie charts show simple parts of a 100% whole.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Bar charts compare categories, line charts show trends over time, and pie charts show simple parts of a 100% whole.' },
      objective: 'Select the most effective chart type (Bar, Line, or Pie) for comparing categories, tracking trends over time, or showing proportions.',
      explanation: [
        'A great chart explains a pattern in **three seconds**. A poor chart confuses the audience. Knowing which chart fits your data is one of the most valuable digital skills in school and work.',
        'Use a **Bar / Column Chart** to **compare categories** side by side (e.g. test scores by subject, or sales by product). Use a **Line Chart** to show **change over time** (e.g. monthly rainfall, weekly savings, or daily website visits).',
        'Use a **Pie Chart** sparingly—only when showing **parts of a single 100% whole** with **5 or fewer slices** (e.g. budget split into Food, Rent, Transport, Savings). Never put 15 tiny slices into a pie chart; use a sorted horizontal bar chart instead!',
      ],
      narrationScript:
        'Pick the right chart and your audience understands in three seconds. Use bar charts to compare categories, line charts to track trends over time, and pie charts only for five or fewer slices of a single whole.',
      pathExamples: {
        explore: 'Use a bar chart to compare how many books each grade read this month.',
        build: 'Use a line chart to plot how your plant grew each day over 14 days in science class.',
        apply: 'Replace a cluttered 12-slice pie chart in a report with a clean sorted horizontal bar chart.',
        beginner: 'Track your monthly electricity or data-bundle spend with a simple 6-month line chart.',
      },
      guidedPractice: {
        steps: [
          'Read each real-world data question.',
          'Sort it into Bar Chart (Compare Categories), Line Chart (Trend Over Time), or Pie Chart (Simple Parts of 100%).',
          'Check how each chart makes the answer immediately visible.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'device-sorter',
        title: 'Best Chart Matchmaker',
        instructions: 'Sort each data question into the clearest chart type.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          categories: ['Bar Chart', 'Line Chart', 'Pie Chart'],
          items: [
            { id: 'ch1', label: 'Compare sales across 6 different shop products', answer: 'Bar Chart' },
            { id: 'ch2', label: 'Track monthly rainfall from January to December', answer: 'Line Chart' },
            { id: 'ch3', label: 'Show 3-way budget split (Food 50%, Rent 30%, Savings 20%)', answer: 'Pie Chart' },
            { id: 'ch4', label: 'Track daily learner quiz scores over 4 weeks', answer: 'Line Chart' },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Build One Clear Chart: Take a small 4-row table in a spreadsheet and insert the matching chart.',
        checklist: [
          'Give the chart a descriptive title that states the insight',
          'Label both X and Y axes with units (e.g. Months, ZMW, %)',
          'Check that it is easy to read even in black-and-white print',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-dat-2',
        [
          'Which chart is best for showing how monthly clinic visits changed over 12 months?',
          ['A 12-slice Pie Chart', 'A Line Chart', 'A Word Cloud', 'A single giant number'],
          1,
          'Trends across time are easiest to read as a connected slope.',
          'Line charts clearly reveal upward, downward, and seasonal trends over time.',
        ],
        [
          'When should you avoid using a Pie Chart?',
          ['When you have 3 parts that add up to 100%', 'When you have 12+ tiny categories or values that do not sum to 100%', 'When printing on white paper', 'When showing percentages'],
          1,
          'Human eyes struggle to compare many narrow pie slices accurately.',
          'With many categories, a sorted bar chart is far clearer than a crowded pie chart.',
        ]
      ),
      recap: [
        'Bar Chart = compare categories side by side.',
        'Line Chart = show trends and changes over time.',
        'Pie Chart = show 2–5 simple parts of a 100% whole.',
      ],
    },
  },
  {
    id: 'les-dat-3',
    moduleId: 'mod-data-analytics',
    slug: 'spotting-misleading-graphs-and-stats',
    title: 'Spotting Misleading Graphs & Fake Statistics',
    summary: 'Protect yourself from chart tricks like cut-off Y-axes, cherry-picked dates, and missing sample sizes.',
    durationMinutes: 8,
    sortOrder: 3,
    recommendedPaths: ['build', 'apply', 'beginner'],
    skills: ['Critical Thinking', 'Media Literacy'],
    content: {
      media: { imageUrl: '/media/mod-data-analytics.jpg', imageAlt: 'Always check the Y-axis baseline, sample size, and source before trusting a viral chart on social media.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Always check the Y-axis baseline, sample size, and source before trusting a viral chart on social media.' },
      objective: 'Detect common ways graphs and statistics can mislead viewers—including truncated axes, tiny samples, and missing sources.',
      explanation: [
        'Charts look scientific, so people often trust them without checking. Unfortunately, misleading charts are used in bad ads, scams, and viral social media posts to exaggerate tiny differences.',
        'Watch for **3 classic chart tricks**: 1) **Truncated Y-axis**—starting a bar chart at 95% instead of 0% so a 2% difference looks 5 times bigger! 2) **Tiny or biased sample size**—claiming *"9 out of 10 users love it!"* when they only asked 10 friends. 3) **Cherry-picked timeframes**—showing only 2 good days while hiding a 6-month drop.',
        'Before sharing any statistic or chart, run the **3-Second Chart Check**: *Does the bar axis start at zero? How many people were surveyed? Who published and funded the data?*',
      ],
      narrationScript:
        'Numbers can look official even when a chart is designed to trick you. Always check three things: Does the bar chart start at zero? How big was the sample size? And who published the data?',
      pathExamples: {
        explore: 'Spot why a snack ad bar chart starting at 90% makes a tiny difference look gigantic.',
        build: 'Check sample sizes when reading online polls before quoting them in a school debate.',
        apply: 'Critique news and marketing infographics by verifying baseline scales, sources, and correlation vs. causation.',
        beginner: 'Avoid investment scams that show "guaranteed 300% returns" with cropped, sourceless charts.',
      },
      guidedPractice: {
        steps: [
          'Inspect each statistic or chart claim.',
          'Sort trustworthy, transparent reporting as Safe and manipulative tricks as Suspicious.',
          'Read the clue to see why each claim passes or fails.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'phishing-inspector',
        title: 'Misleading Stats & Chart Inspector',
        instructions: 'Flag each chart/stat claim as Safe (Transparent) or Phishing/Misleading (Manipulative).',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          messages: [
            {
              id: 'm-dat-1',
              sender: 'QuickRich Crypto Promo',
              subject: 'GUARANTEED 400% PROFIT — See our chart!',
              body: 'Bar chart shows Coin A at 102 and Coin B at 100, but Y-axis starts at 99 so Coin A looks 3x taller! No source listed.',
              verdict: 'phishing',
              clue: 'Truncated Y-axis (starts at 99 instead of 0) plus missing source exaggerates a tiny 2% gap.',
            },
            {
              id: 'm-dat-2',
              sender: 'Ministry of Health Bulletin',
              subject: 'Q1 Immunization Coverage Report (n = 14,200 clinics)',
              body: 'Bar chart starts at 0%, lists exact sample size (n=14,200), dates Jan–Mar 2026, and links to public dataset.',
              verdict: 'safe',
              clue: 'Transparent baseline (0%), large sample size, clear timeframe, and verifiable official source.',
            },
            {
              id: 'm-dat-3',
              sender: 'Miracle Tea Ad',
              subject: '100% of doctors recommend our tea!',
              body: 'Fine print at bottom: Survey of 2 employees who work for the tea company.',
              verdict: 'phishing',
              clue: 'Tiny, biased sample size (only 2 company employees) makes the 100% claim misleading.',
            },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Run the 3-Second Chart Check: Find one chart in a newspaper, textbook, or social post and inspect it.',
        checklist: [
          'Check whether the vertical axis starts at 0 (for bar charts)',
          'Look for the sample size (n) and date range',
          'Verify whether an independent source is cited',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-dat-3',
        [
          'What happens when a bar chart starts its Y-axis at 90 instead of 0?',
          ['It becomes easier to print', 'Small differences look dramatically exaggerated and misleading', 'It automatically calculates averages', 'It fixes duplicate rows'],
          1,
          'Bar lengths are supposed to be proportional to their true values.',
          'Truncating a bar chart Y-axis distorts visual proportions and misleads readers.',
        ],
        [
          'An ad says "90% of people prefer Brand X!" What is the smartest follow-up question to ask?',
          ['What color was the logo?', 'How many people were surveyed, and who funded the survey?', 'Was it posted on a Monday?', 'How many emojis did it use?'],
          1,
          'Sample size and potential bias reveal whether a percentage is trustworthy.',
          'Always check sample size, methodology, and source independence.',
        ]
      ),
      recap: [
        'Bar charts should start at 0 so lengths stay honest.',
        'Watch out for tiny sample sizes and cherry-picked dates.',
        'Always verify who published the data before sharing.',
      ],
    },
  },
  {
    id: 'les-dat-4',
    moduleId: 'mod-data-analytics',
    slug: 'spreadsheet-dashboards-and-kpis',
    title: 'Everyday KPIs & Mini Spreadsheet Dashboards',
    summary: 'Compute totals, averages, and KPI summaries using live formulas so your dashboard updates automatically.',
    durationMinutes: 9,
    sortOrder: 4,
    recommendedPaths: ['build', 'apply', 'beginner'],
    skills: ['KPIs', 'Spreadsheet Analytics'],
    content: {
      media: { imageUrl: '/media/mod-data-analytics.jpg', imageAlt: 'A mini dashboard uses live formulas (=SUM, =AVERAGE) at the top of a clean table to show instant KPIs.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'A mini dashboard uses live formulas (=SUM, =AVERAGE) at the top of a clean table to show instant KPIs.' },
      objective: 'Define a Key Performance Indicator (KPI) and use live spreadsheet formulas to compute automatic totals and averages.',
      explanation: [
        'A **KPI (Key Performance Indicator)** is a single, clear number that tells you how well something is going—like **Total Weekly Sales**, **Average Quiz Score**, or **Monthly Attendance Rate**.',
        'Instead of adding numbers on a handheld calculator and typing the answer by hand (which breaks the moment one number changes!), put live formulas like `=SUM(B2:B5)` or `=AVERAGE(B2:B5)` in a **Summary KPI Box**.',
        'When your formulas reference cell ranges (`B2:B5`), updating any single row instantly recalculates your entire mini dashboard with zero human math errors.',
      ],
      narrationScript:
        'A KPI is a single headline number that shows how you are doing—like total sales or average score. Always compute KPIs with live formulas like equals AVERAGE or equals SUM so your dashboard updates automatically.',
      pathExamples: {
        explore: 'Calculate your average score across 4 weekly spelling quizzes.',
        build: 'Build a class attendance KPI box showing total students present and average daily attendance.',
        apply: 'Design a one-page KPI dashboard for a youth business tracking revenue, expenses, and net profit.',
        beginner: 'Track weekly household groceries and compute the monthly average spend automatically.',
      },
      guidedPractice: {
        steps: [
          'Review the 4 weekly learner attendance figures in cells B2 through B5.',
          'Enter the live formula `=AVERAGE(B2:B5)` to compute the automatic KPI.',
          'Verify how the formula computes the exact average.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'spreadsheet-lab',
        title: 'Live KPI Dashboard Formula Lab',
        instructions: 'Type the formula =AVERAGE(B2:B5) to compute the automatic Weekly Attendance KPI.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          targetFormula: '=AVERAGE(B2:B5)',
          rows: [
            { label: 'Week 1 Attendance', value: 42 },
            { label: 'Week 2 Attendance', value: 46 },
            { label: 'Week 3 Attendance', value: 44 },
            { label: 'Week 4 Attendance', value: 48 },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Add a 3-KPI Summary Strip: At the top of any spreadsheet you use, add three formula-driven KPIs.',
        checklist: [
          'Total using =SUM(...)',
          'Average using =AVERAGE(...)',
          'Highest value using =MAX(...)',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-dat-4',
        [
          'Why is `=AVERAGE(B2:B5)` better than typing `45` manually into a dashboard?',
          ['It uses prettier colors', 'If any week’s number changes, the KPI updates automatically without manual recalculation', 'Manual numbers cannot be saved', 'Formulas hide errors'],
          1,
          'Live formulas stay accurate as data changes.',
          'Formula-driven KPIs recalculate automatically whenever underlying rows change.',
        ],
        [
          'What does KPI stand for?',
          ['Keyboard Print Index', 'Key Performance Indicator', 'Known Public Internet', 'Kernel Program Interface'],
          1,
          'It is a headline metric showing performance against a goal.',
          'KPI stands for Key Performance Indicator.',
        ]
      ),
      recap: [
        'KPIs turn a table of rows into 2–4 clear headline metrics.',
        'Always use live formulas (=SUM, =AVERAGE, =MAX) instead of hand-typed totals.',
        'Place your KPI summary box clearly at the top of the sheet.',
      ],
    },
  },
  {
    id: 'les-dat-5',
    moduleId: 'mod-data-analytics',
    slug: 'evidence-based-decisions-boss',
    title: 'Data Detective Boss Challenge',
    summary: 'Use clean data, honest charts, and live KPIs to make smart, evidence-based decisions under pressure.',
    durationMinutes: 8,
    sortOrder: 5,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Evidence-Based Decisions', 'Analytics'],
    content: {
      media: { imageUrl: '/media/mod-data-analytics.jpg', imageAlt: 'Defeat the Guesswork Goblin by backing every decision with clean data and honest visuals.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Defeat the Guesswork Goblin by backing every decision with clean data and honest visuals.' },
      objective: 'Apply data cleaning, chart selection, and bias checking together to solve real-world decision scenarios.',
      explanation: [
        'Data literacy is not just for scientists—it helps shop owners avoid stockouts, teachers spot students who need extra help early, and citizens verify public claims.',
        'Step into the **Data Detective Boss Battle** and defeat the **Guesswork Goblin** using clean data, honest charts, and sharp critical thinking!',
      ],
      narrationScript:
        'Welcome to the Data Detective Boss Challenge! Combine data cleaning, smart chart selection, and misleading-graph defense to defeat the Guesswork Goblin.',
      pathExamples: {
        explore: 'Use real tally counts instead of guessing to pick the most popular school club.',
        build: 'Back up a science fair conclusion with clean measurements and an honest line chart.',
        apply: 'Present an executive summary with 3 clean KPIs and zero misleading axes.',
        beginner: 'Make smarter household and small-business budget decisions based on real numbers.',
      },
      guidedPractice: {
        steps: [
          'Analyze each data challenge carefully.',
          'Choose the most accurate, honest analytical action.',
          'Complete all 3 rounds to earn your Data Literacy badge.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'boss-battle',
        title: 'Boss Battle: Defeat the Guesswork Goblin!',
        instructions: 'Choose the smartest data-literate action in each round.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          bossName: 'Guesswork Goblin',
          rounds: [
            {
              prompt: 'Round 1: Your shop sales sheet has "K50" typed as text in 10 rows, so =SUM() is missing K500!',
              options: [
                'Ignore the missing K500',
                'Clean the column to pure numbers (50) and apply Currency formatting so =SUM() counts every row',
                'Delete the whole spreadsheet',
              ],
              correctIndex: 1,
              damageText: 'Clean numbers restored! =SUM() is 100% accurate!',
            },
            {
              prompt: 'Round 2: The school wants to see how electricity usage changed each month from Jan to Dec.',
              options: [
                'Use a 12-slice 3D Pie Chart',
                'Use a clean Line Chart with Months on the X-axis and kWh on the Y-axis',
                'Paste raw unformatted text only',
              ],
              correctIndex: 1,
              damageText: 'Crystal-clear Line Chart reveals the peak season instantly!',
            },
            {
              prompt: 'Round 3: A viral ad shows a bar chart starting at 98% to claim its app is "10x faster".',
              options: [
                'Share it immediately with everyone',
                'Flag it as a truncated-axis trick and check the real numbers from 0%',
                'Buy the app before reading the numbers',
              ],
              correctIndex: 1,
              damageText: 'Misleading chart exposed! Guesswork Goblin defeated!',
            },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Make One Data-Backed Decision This Week: Track one real number for 5 days (study minutes, daily expenses, or steps) and review the average.',
        checklist: [
          'Record clean daily values without mixing text and numbers',
          'Calculate the 5-day total and average',
          'Write one 1-sentence action you will take based on what the data shows',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-dat-5',
        [
          'What is the correct order of steps in everyday data analytics?',
          ['Build chart → Guess conclusion → Clean data', 'Clean data → Summarize with live formulas → Choose the right honest chart → Decide', 'Share on social media → Check if numbers are true later', 'Delete duplicates after printing'],
          1,
          'Clean inputs always come before calculations and visuals.',
          'Cleaning first ensures every formula, chart, and decision is built on solid ground.',
        ],
        [
          'Why is correlation (two things happening together) NOT always causation?',
          ['Because charts cannot show two lines', 'Two trends can rise together by coincidence or a third hidden factor without one causing the other', 'Because averages are always wrong', 'Because pie charts only show one variable'],
          1,
          'Example: ice cream sales and sunburns both rise in summer, but ice cream does not cause sunburns!',
          'Always look for real evidence of cause rather than assuming two matching trends cause each other.',
        ]
      ),
      recap: [
        'Clean data first, calculate with live formulas, then visualize honestly.',
        'Match every question to the right chart and check Y-axes & sample sizes.',
        'Great decisions combine clear data with real-world context.',
      ],
    },
  },

  // ================= MODULE 19: SMART TECH, IoT, SOLAR ICT & MAPPING =================
  {
    id: 'les-iot-1',
    moduleId: 'mod-smart-tech-iot',
    slug: 'smart-devices-and-iot-basics',
    title: 'Smart Tech & the Internet of Things (IoT)',
    summary: 'Understand how everyday objects—smart meters, sensors, wearables, and cameras—sense, connect, and automate tasks.',
    durationMinutes: 8,
    sortOrder: 1,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['IoT Basics', 'Smart Devices'],
    content: {
      media: { imageUrl: '/media/mod-smart-tech-iot.jpg', imageAlt: 'IoT devices combine sensors, internet connectivity, and smart apps to monitor and automate the physical world.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'IoT devices combine sensors, internet connectivity, and smart apps to monitor and automate the physical world.' },
      objective: 'Explain the three building blocks of an IoT device (Sensor, Connectivity, Action/App) and practice smart-device privacy.',
      explanation: [
        'The **Internet of Things (IoT)** means connecting everyday physical objects—not just phones and laptops—to the internet so they can measure, share data, and act automatically. Examples include **prepaid smart electricity meters**, **fitness watches**, **soil moisture sensors**, **GPS fleet trackers**, and **smart security cameras**.',
        'Every IoT device works in 3 simple steps: 1) **Sensor** measures something (temperature, motion, water level, heart rate). 2) **Connectivity** (Wi-Fi, Bluetooth, 4G, or LoRa) sends that reading to an app or cloud. 3) **Action** alerts a human or triggers a switch (like turning on a water pump automatically).',
        'Because IoT cameras, speakers, and locks sit inside homes and workplaces, **security matters**: always change the default factory password (`admin/1234`), keep firmware updated, and disable microphones or cameras you do not use.',
      ],
      narrationScript:
        'The Internet of Things connects everyday objects like smart electricity meters, farm moisture sensors, and fitness watches. Each one senses the world, sends data over a network, and triggers a helpful action—just remember to change default passwords!',
      pathExamples: {
        explore: 'Spot 3 smart sensors around you—like automatic doors, streetlights with light sensors, or a step-counting watch.',
        build: 'Trace how a school weather station uses temperature and rain sensors to log daily climate data.',
        apply: 'Design a simple IoT security checklist before connecting a smart camera or smart plug to a Wi-Fi network.',
        beginner: 'Use a prepaid smart electricity meter or mobile health band safely while protecting your home Wi-Fi.',
      },
      guidedPractice: {
        steps: [
          'Read each smart-tech part or example.',
          'Sort it into Sensor (Measures World), Connectivity (Sends Data), or Action / App (Responds).',
          'See how all 3 layers work together in every smart device.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'device-sorter',
        title: 'IoT 3-Layer Sorter',
        instructions: 'Sort each IoT component into Sensor, Connectivity, or Action / App.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          categories: ['Sensor', 'Connectivity', 'Action / App'],
          items: [
            { id: 'i1', label: 'Soil moisture probe in a vegetable garden', answer: 'Sensor' },
            { id: 'i2', label: 'Wi-Fi / 4G SIM sending readings to the cloud', answer: 'Connectivity' },
            { id: 'i3', label: 'Automatic water pump turning on when soil is dry', answer: 'Action / App' },
            { id: 'i4', label: 'Motion detector at a classroom doorway', answer: 'Sensor' },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Spot IoT Around Your Community: Identify 2 smart/IoT devices used in your home, school, or neighborhood.',
        checklist: [
          'Name what each device senses (electricity, motion, GPS, temperature)',
          'Identify how it connects (SIM card, Wi-Fi, Bluetooth)',
          'Check one privacy or password precaution it needs',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-iot-1',
        [
          'What is the FIRST security step when setting up a new smart camera or Wi-Fi smart plug?',
          ['Leave the factory password as "admin"', 'Change the default password to a strong unique password and update firmware', 'Post the camera IP address online', 'Turn off Wi-Fi encryption'],
          1,
          'Hackers scan the internet for devices still using default factory passwords.',
          'Changing default passwords and updating firmware closes the biggest IoT security hole.',
        ],
        [
          'In an automated farm irrigation system, what role does the soil moisture probe play?',
          ['Action / Pump', 'Sensor', 'Printer', 'Battery charger'],
          1,
          'It measures physical moisture in the ground.',
          'Sensors measure physical conditions like moisture, temperature, light, or motion.',
        ]
      ),
      recap: [
        'IoT = Sensor + Connectivity + Action/App.',
        'IoT powers smart meters, wearables, weather stations, and automated farming.',
        'Always change default factory passwords on smart devices.',
      ],
    },
  },
  {
    id: 'les-iot-2',
    moduleId: 'mod-smart-tech-iot',
    slug: 'solar-offgrid-power-and-surge-safety',
    title: 'Solar ICT, Power Banks & Surge Protection',
    summary: 'Keep phones, laptops, and routers running safely during load-shedding with surge protectors, UPS units, and solar kits.',
    durationMinutes: 8,
    sortOrder: 2,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Power Safety', 'Off-Grid ICT'],
    content: {
      media: { imageUrl: '/media/mod-smart-tech-iot.jpg', imageAlt: 'Surge protectors, UPS backups, and DC solar kits keep ICT equipment safe and online during power cuts.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Surge protectors, UPS backups, and DC solar kits keep ICT equipment safe and online during power cuts.' },
      objective: 'Protect computers and routers from power surges, explain the role of a UPS, and size basic solar/power-bank backup safely.',
      explanation: [
        'In many communities, power cuts (load-shedding) and sudden voltage spikes when electricity returns are the #1 cause of dead laptops, fried routers, and corrupted files. A simple **Surge Protector** absorbs dangerous voltage spikes before they reach your electronics.',
        'A **UPS (Uninterruptible Power Supply)** has a built-in battery that gives desktop computers and Wi-Fi routers instant backup power when the grid drops—preventing sudden shutdowns so you can save work and shut down safely. For Wi-Fi routers, a compact **12V Mini-UPS** can keep internet running for 4–8 hours!',
        '**Solar ICT kits** (solar panel + charge controller + battery/inverter) let rural schools, clinics, and entrepreneurs power tablets, phones, and routers cleanly off-grid. Always keep batteries in a cool, dry, ventilated space and use the **correct voltage charger** (matching Volts and Amps) so devices do not overheat.',
      ],
      narrationScript:
        'Power surges when electricity returns can destroy laptops and routers in one second. Always plug ICT gear into a surge protector, use a mini-UPS for your router during load-shedding, and keep solar batteries cool and ventilated.',
      pathExamples: {
        explore: 'Save your work often and plug family chargers into a surge-protected extension strip.',
        build: 'Learn why a 12V Mini-UPS keeps a home Wi-Fi router online even when the lights go out.',
        apply: 'Calculate how many hours a 20,000 mAh power bank or 100W solar kit can power a laptop and router.',
        beginner: 'Protect your small shop’s POS tablet and printer with a surge protector and backup power bank.',
      },
      guidedPractice: {
        steps: [
          'Read each power-handling habit.',
          'Sort it into Safe Power Practice or Equipment-Damage Risk.',
          'Learn how to prevent fried chargers and battery fires.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'device-sorter',
        title: 'Surge & Solar Safety Sorter',
        instructions: 'Sort each habit into Safe Power Practice or Equipment-Damage Risk.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          categories: ['Safe Power Practice', 'Equipment-Damage Risk'],
          items: [
            { id: 'p1', label: 'Plugging desktop PC & router into a surge protector / UPS', answer: 'Safe Power Practice' },
            { id: 'p2', label: 'Leaving electronics plugged straight into a wall socket during lightning storms', answer: 'Equipment-Damage Risk' },
            { id: 'p3', label: 'Using a 12V Mini-UPS to keep Wi-Fi running during load-shedding', answer: 'Safe Power Practice' },
            { id: 'p4', label: 'Charging a phone under a pillow with a frayed, cheap cable', answer: 'Equipment-Damage Risk' },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Check Your Workspace Power Setup: Inspect where your phone, laptop, or router plugs in at home or school.',
        checklist: [
          'Verify cables have no exposed wires or bent pins',
          'Use a surge-protected multi-plug rather than an unprotected adapter',
          'Keep chargers and power banks on hard, ventilated surfaces away from bedding',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-iot-2',
        [
          'What is the main job of a UPS (Uninterruptible Power Supply) for a desktop computer?',
          ['To speed up Wi-Fi downloads', 'To provide instant battery backup during a power cut so you can save files and shut down safely', 'To cool down the monitor', 'To clean viruses'],
          1,
          'It bridges the gap when grid power suddenly disappears.',
          'A UPS prevents sudden power loss, protecting both hardware and unsaved data.',
        ],
        [
          'Why should you never charge a phone or power bank under a pillow or blanket?',
          ['It weakens the Wi-Fi signal', 'Trapped heat can damage the lithium battery or cause a fire hazard', 'It erases your contacts', 'It makes the screen darker'],
          1,
          'Batteries generate heat while charging and need airflow.',
          'Always charge electronics on a flat, open, ventilated surface.',
        ]
      ),
      recap: [
        'Use surge protectors to guard against post-outage voltage spikes.',
        'A UPS (or 12V Mini-UPS for routers) keeps critical ICT running through power cuts.',
        'Solar ICT kits and power banks enable reliable off-grid learning and work.',
      ],
    },
  },
  {
    id: 'les-iot-3',
    moduleId: 'mod-smart-tech-iot',
    slug: 'gps-offline-maps-and-gis',
    title: 'GPS, Offline Maps & Everyday GIS',
    summary: 'Navigate accurately without mobile data using offline maps, GPS coordinates, and community GIS mapping.',
    durationMinutes: 8,
    sortOrder: 3,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['GPS & Navigation', 'Offline Maps & GIS'],
    content: {
      media: { imageUrl: '/media/mod-smart-tech-iot.jpg', imageAlt: 'GPS satellites work without internet! Downloading offline map areas lets you navigate anywhere with zero data.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'GPS satellites work without internet! Downloading offline map areas lets you navigate anywhere with zero data.' },
      objective: 'Explain how GPS works without mobile data, save offline map areas, and share accurate location pins safely.',
      explanation: [
        'Many people think GPS requires mobile data—it does **not**! Your phone’s **GPS chip** listens directly to satellites overhead for free. You only need internet to download the visual street map tiles—and if you **download an Offline Map** (in Google Maps, Organic Maps, or OsmAnd) while on Wi-Fi, turn-by-turn navigation works **100% offline**!',
        'Every place on Earth has a unique **Latitude and Longitude** (for example, Lusaka is around `-15.4167, 28.2833`). Sharing a **Location Pin** helps ambulances, delivery drivers, technicians, or family members find you even where streets have no house numbers.',
        '**GIS (Geographic Information Systems)** layers map data—such as clinics, boreholes, schools, roads, and flood zones—so communities and planners can see *where* services are needed most. Always remember **location privacy**: only share your live location with people you trust.',
      ],
      narrationScript:
        'Here is a great secret: GPS satellites work without internet! If you download an offline map on Wi-Fi before traveling, your phone can guide you anywhere using zero mobile data.',
      pathExamples: {
        explore: 'Find your school or town on a map and read its Latitude and Longitude coordinates.',
        build: 'Download your home district in Offline Maps so you can explore roads and landmarks without data.',
        apply: 'Understand how GIS layers (clinics, water points, population) help public health and community planning.',
        beginner: 'Drop and share a clean WhatsApp Location Pin for a delivery or visitor when there is no street number.',
      },
      guidedPractice: {
        steps: [
          'Read each mapping statement.',
          'Sort it into Works 100% Offline (GPS + Saved Map) or Needs Internet Connection.',
          'Discover how much navigation power works with zero mobile data.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'device-sorter',
        title: 'Offline GPS vs. Online Maps Sorter',
        instructions: 'Sort each map action into Works 100% Offline or Needs Internet.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          categories: ['Works 100% Offline', 'Needs Internet'],
          items: [
            { id: 'g1', label: 'Finding your exact GPS Latitude & Longitude from satellites', answer: 'Works 100% Offline' },
            { id: 'g2', label: 'Navigating a pre-downloaded offline district map', answer: 'Works 100% Offline' },
            { id: 'g3', label: 'Viewing live traffic jams and accident alerts', answer: 'Needs Internet' },
            { id: 'g4', label: 'Sending your live moving location to a friend via WhatsApp', answer: 'Needs Internet' },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Save Your Home Area Offline: Open Google Maps or Organic Maps on a phone while on Wi-Fi.',
        checklist: [
          'Open Offline Maps → Select your home city/district → Download',
          'Turn on Airplane Mode briefly and confirm the map still zooms and shows roads',
          'Check your app permissions so location is "Only while using the app" for non-essential apps',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-iot-3',
        [
          'Does your phone’s GPS receiver need mobile data bundles to detect your coordinates from satellites?',
          ['Yes, it uses 1GB per hour', 'No—GPS listens directly to satellites for free; only map tiles and live traffic need internet', 'Only on weekends', 'Only if Bluetooth is on'],
          1,
          'GPS is a free one-way satellite signal.',
          'GPS chips work completely offline; pre-downloading map tiles gives full offline navigation.',
        ],
        [
          'What is a GIS (Geographic Information System) used for?',
          ['Editing music tracks', 'Layering map data like clinics, roads, schools, and water points for smarter planning', 'Speeding up keyboards', 'Charging solar panels'],
          1,
          'GIS connects data tables to real map locations.',
          'GIS helps communities, health teams, and planners visualize spatial data on maps.',
        ]
      ),
      recap: [
        'GPS satellites work without internet; download offline maps before traveling.',
        'Location pins solve navigation even where street addresses do not exist.',
        'Keep live location sharing private and restricted to trusted people.',
      ],
    },
  },
  {
    id: 'les-iot-4',
    moduleId: 'mod-smart-tech-iot',
    slug: 'digital-health-and-smart-agriculture',
    title: 'Digital Health & Smart Agriculture Tech',
    summary: 'See how mobile apps, telemedicine, weather forecasts, and market-price SMS tools transform health and farming.',
    durationMinutes: 7,
    sortOrder: 4,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Digital Health', 'Agri-Tech'],
    content: {
      media: { imageUrl: '/media/mod-smart-tech-iot.jpg', imageAlt: 'Technology saves lives and boosts harvests through telemedicine, vaccination reminders, weather apps, and market prices.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Technology saves lives and boosts harvests through telemedicine, vaccination reminders, weather apps, and market prices.' },
      objective: 'Identify practical digital tools in healthcare and agriculture and verify trustworthy health/farming sources.',
      explanation: [
        'Digital technology is not just for offices—it is transforming **healthcare** and **agriculture** across Africa and the world. In **Digital Health (eHealth)**, clinics use digital patient records, SMS immunization reminders, and **telemedicine** video calls so rural patients can consult specialists without traveling hundreds of kilometers.',
        'In **Smart Agriculture (Agri-Tech)**, farmers check hyper-local **weather radar apps** before planting or spraying, receive **crop market prices via SMS/USSD** so middlemen cannot underpay them, and use smartphone camera apps to spot plant pests early.',
        'Be careful with **medical misinformation online**: never replace a qualified doctor’s advice with an unverified social media "miracle cure." Always rely on Ministry of Health, WHO, or licensed clinic channels for health decisions.',
      ],
      narrationScript:
        'Technology is transforming farms and clinics every day—from SMS vaccination reminders and telemedicine calls to local weather forecasts and crop market prices. Just remember to trust licensed health professionals, never viral miracle cures.',
      pathExamples: {
        explore: 'Discover how weather apps help farmers choose the best week to plant maize.',
        build: 'Compare reliable health websites (WHO, Ministry of Health) against unverified social media rumors.',
        apply: 'Explore how electronic health records and mobile supply-chain tracking prevent clinic medicine stockouts.',
        beginner: 'Use trusted weather, farming-price, and clinic appointment SMS services safely on any phone.',
      },
      guidedPractice: {
        steps: [
          'Read each digital tool example.',
          'Sort it into Digital Health (eHealth), Smart Agriculture (Agri-Tech), or Unsafe Misinformation.',
          'See how real tech empowers communities while spotting harmful myths.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'device-sorter',
        title: 'eHealth vs. Agri-Tech vs. Myth Sorter',
        instructions: 'Sort each item into Digital Health, Smart Agriculture, or Unsafe Misinformation.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          categories: ['Digital Health', 'Smart Agriculture', 'Unsafe Misinformation'],
          items: [
            { id: 'h1', label: 'SMS reminder for a child’s scheduled clinic vaccination', answer: 'Digital Health' },
            { id: 'h2', label: 'Checking 7-day rainfall forecast & maize market prices by phone', answer: 'Smart Agriculture' },
            { id: 'h3', label: 'Forwarded WhatsApp voice note claiming a secret potion cures all diseases overnight', answer: 'Unsafe Misinformation' },
            { id: 'h4', label: 'Telemedicine video consultation with a licensed specialist', answer: 'Digital Health' },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Verify One Health or Weather App: Check the source of one weather or health information service you use.',
        checklist: [
          'Confirm it comes from an official meteorological, agricultural, or health authority',
          'Check that it does not ask for unnecessary permissions like your contacts',
          'Share one helpful tip with a family member about avoiding viral health rumors',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-iot-4',
        [
          'How do mobile crop market-price services help smallholder farmers?',
          ['They make phones waterproof', 'They let farmers compare fair market prices before selling so they are not underpaid', 'They replace rainwater', 'They delete old SMS messages'],
          1,
          'Information transparency gives farmers fair bargaining power.',
          'Knowing real market prices helps farmers sell at fair rates and plan transport.',
        ],
        [
          'You receive a forwarded WhatsApp message claiming a homemade mixture cures a serious illness and says "don’t go to the clinic." What should you do?',
          ['Forward it to 10 groups immediately', 'Do not forward it; rely on licensed health professionals and official Ministry of Health / WHO guidance', 'Try it right away', 'Delete your phone contacts'],
          1,
          'Unverified medical rumors can put lives in danger.',
          'Always verify health advice with qualified clinicians and official health authorities.',
        ]
      ),
      recap: [
        'eHealth uses telemedicine, SMS reminders, and digital records to improve care.',
        'Agri-Tech gives farmers weather forecasts, pest alerts, and fair market prices.',
        'Never forward unverified medical rumors—trust official health sources.',
      ],
    },
  },
  {
    id: 'les-iot-5',
    moduleId: 'mod-smart-tech-iot',
    slug: 'responsible-ewaste-and-green-tech',
    title: 'Responsible E-Waste, Repair & Green Tech',
    summary: 'Extend device lifespan through repair, wipe personal data before recycling, and dispose of toxic e-waste safely.',
    durationMinutes: 7,
    sortOrder: 5,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Green ICT', 'E-Waste Safety'],
    content: {
      media: { imageUrl: '/media/mod-smart-tech-iot.jpg', imageAlt: 'Repair first, wipe your data before donating, and never burn or dump old batteries and circuit boards.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Repair first, wipe your data before donating, and never burn or dump old batteries and circuit boards.' },
      objective: 'Apply the Repair-Reuse-Recycle hierarchy to electronics and safely wipe personal data before donating or recycling.',
      explanation: [
        'Old phones, broken chargers, swollen batteries, and dead computers are called **E-Waste (Electronic Waste)**. They contain toxic metals like **lead, mercury, and lithium**—if burned or thrown in normal trash, those toxins poison soil, air, and groundwater.',
        'At the same time, electronics contain valuable reusable materials like copper and gold. Follow the **Green Tech 3-Step Rule**: 1) **Repair & Upgrade** first (a new battery or SSD can add 4 years to an old laptop!). 2) **Donate or Reuse** working devices after wiping them. 3) **Recycle** broken devices at certified e-waste drop-off points—never burn them.',
        'Before selling, donating, or recycling *any* phone or computer, **back up your files, sign out of cloud accounts (Google/Apple/Microsoft), remove SIM & SD cards, and run a full Factory Reset** so strangers cannot recover your photos or bank apps.',
      ],
      narrationScript:
        'Never throw old batteries or broken phones into regular trash or burn them—they leak toxic chemicals. Repair first, wipe your personal data with a factory reset before donating, and take dead electronics to proper e-waste recyclers.',
      pathExamples: {
        explore: 'Collect dead AA batteries and old broken chargers in a safe box for proper recycling instead of the regular bin.',
        build: 'Learn how upgrading an older laptop’s hard drive to an SSD saves money and keeps e-waste out of landfills.',
        apply: 'Follow a complete 4-step data-wiping checklist before reselling or donating a smartphone or PC.',
        beginner: 'Turn off unused chargers, use sleep mode to save power, and recycle swollen batteries safely.',
      },
      guidedPractice: {
        steps: [
          'Put the 4 steps for safely preparing an old phone for donation or recycling in the exact right order.',
          'Make sure you back up BEFORE wiping!',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'code-debugger',
        title: 'Safe Phone Wipe & Donate Sequence',
        instructions: 'Arrange the 4 steps in the safest order before donating or recycling an old phone.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          initialOrder: [
            { id: 'ew-3', text: '3. Remove SIM card and microSD memory card' },
            { id: 'ew-1', text: '1. Back up important photos, contacts, and chats' },
            { id: 'ew-4', text: '4. Run Factory Data Reset to wipe all personal data' },
            { id: 'ew-2', text: '2. Sign out of Google / Apple / banking accounts' },
          ],
          correctOrderIds: ['ew-1', 'ew-2', 'ew-3', 'ew-4'],
        },
      },
      independentChallenge: {
        prompt: 'Green Tech Audit at Home: Check your drawer for unused electronics and plan one green action.',
        checklist: [
          'Check for any swollen lithium batteries and store them safely away from heat',
          'Identify one working old device that could be wiped and donated',
          'Enable automatic Sleep / Power-Saving mode on your computer',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-iot-5',
        [
          'Why should old electronics and lithium batteries NEVER be burned or dumped in ordinary household trash?',
          ['They take up too much space only', 'They release toxic chemicals (lead, mercury, lithium fumes) that harm human health and pollute water and soil', 'They turn into gold', 'They erase nearby Wi-Fi signals'],
          1,
          'Electronics contain hazardous heavy metals and reactive battery chemicals.',
          'Proper e-waste recycling prevents toxic pollution and recovers valuable materials safely.',
        ],
        [
          'What MUST you do BEFORE running a Factory Reset on a phone you plan to sell or donate?',
          ['Throw away the charger', 'Back up your important data, sign out of cloud accounts, and remove your SIM & SD cards', 'Turn up the screen brightness', 'Install 10 new games'],
          1,
          'Factory Reset permanently erases everything on the phone.',
          'Backing up and signing out first ensures you keep your memories and avoid Activation Lock issues.',
        ]
      ),
      recap: [
        'Repair and upgrade devices first to save money and reduce e-waste.',
        'Back up, sign out, remove SIM/SD, and Factory Reset before donating any device.',
        'Never burn or dump old batteries—use certified e-waste collection points.',
      ],
    },
  },

  // ================= MODULE 20: PC MAINTENANCE, PROJECTORS & TROUBLESHOOTING =================
  {
    id: 'les-mnt-1',
    moduleId: 'mod-pc-maintenance',
    slug: 'projectors-hdmi-and-display-modes',
    title: 'Projectors, HDMI Cables & Display Modes',
    summary: 'Connect any laptop to a projector or TV calmly using HDMI/USB-C and master Duplicate vs. Extend screen modes.',
    durationMinutes: 7,
    sortOrder: 1,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['AV Setup', 'Display Modes'],
    content: {
      media: { imageUrl: '/media/mod-pc-maintenance.jpg', imageAlt: 'Press Win + P on Windows (or Display Settings on Mac) to switch instantly between Duplicate and Extend.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Press Win + P on Windows (or Display Settings on Mac) to switch instantly between Duplicate and Extend.' },
      objective: 'Identify common display cables (HDMI, USB-C, VGA) and choose the right projection mode (Duplicate, Extend, Second Screen Only).',
      explanation: [
        'Connecting a laptop to a classroom projector or conference TV makes many people nervous—but it follows a simple 3-step formula! First, match the cable: **HDMI** (carries both sharp HD video AND sound), **USB-C** (modern slim laptops, often via an HDMI adapter), or older **VGA** (blue plug with 15 pins, video only—no audio).',
        'Second, select the right **Input Source** on the projector or TV remote (e.g. `HDMI 1` or `HDMI 2`). If the projector says *"No Signal"*, 90% of the time either the cable is loose or the projector is on the wrong input source.',
        'Third, press **`Win + P`** on Windows to pick your display mode: **Duplicate** (audience sees the exact same screen as your laptop—best for demos) or **Extend** (the projector acts as a second screen—best for PowerPoint Presenter View so only you see your speaker notes!).',
      ],
      narrationScript:
        'Never panic in front of a projector again! Connect HDMI, choose the matching HDMI input on the projector remote, and press Windows plus P to pick Duplicate for demos or Extend for private speaker notes.',
      pathExamples: {
        explore: 'Learn how HDMI sends both picture and sound through one single cable.',
        build: 'Practice using Duplicate mode for a live coding demo and Extend mode for a class presentation.',
        apply: 'Set up Presenter View on a conference projector and switch audio output to the room speakers.',
        beginner: 'Connect your laptop to a home TV to watch educational videos or show family photos clearly.',
      },
      guidedPractice: {
        steps: [
          'Read each presentation need or cable fact.',
          'Sort it into HDMI / USB-C, Duplicate Mode, or Extend Mode.',
          'Remember `Win + P` for instant switching!',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'device-sorter',
        title: 'Projector & Display Mode Sorter',
        instructions: 'Sort each scenario into the matching display cable or Windows projection mode.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          categories: ['HDMI / USB-C', 'Duplicate Mode', 'Extend Mode'],
          items: [
            { id: 'av1', label: 'Single cable carrying both HD video and audio to a TV/projector', answer: 'HDMI / USB-C' },
            { id: 'av2', label: 'Show the exact same desktop on both laptop and projector for a live software demo', answer: 'Duplicate Mode' },
            { id: 'av3', label: 'Show slides to the audience while keeping private speaker notes on your laptop', answer: 'Extend Mode' },
            { id: 'av4', label: 'Drag a video onto the big screen while checking your checklist on the laptop', answer: 'Extend Mode' },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Practice the Win + P Shortcut: Try opening the Display Projection menu on a Windows laptop (or Displays in macOS Settings).',
        checklist: [
          'Press Win + P and read all 4 options (PC screen only, Duplicate, Extend, Second screen only)',
          'Inspect your laptop’s ports to see if it has HDMI, USB-C, or needs an adapter',
          'Check where Audio Output selection lives in your taskbar',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-mnt-1',
        [
          'A classroom projector is plugged in via HDMI, powered on, and shows "No Signal." What should you check FIRST?',
          ['Reinstall Windows', 'Check that the HDMI cable is firmly seated and press Source/Input on the projector to select the right HDMI port', 'Buy a new laptop', 'Unplug the Wi-Fi router'],
          1,
          'Most "No Signal" messages are simply a loose plug or the wrong input channel.',
          'Checking the cable connection and matching the projector’s HDMI input solves most display issues immediately.',
        ],
        [
          'Which projection mode lets your audience see only your slides while you read private speaker notes on your laptop?',
          ['PC Screen Only', 'Extend Mode (with Presenter View)', 'Airplane Mode', 'Safe Mode'],
          1,
          'It treats the projector as a separate second monitor.',
          'Extend mode separates your laptop screen from the projector screen.',
        ]
      ),
      recap: [
        'HDMI carries both video and sound; older blue VGA carries video only.',
        'If you see "No Signal", check the cable and the projector’s Input/Source button.',
        'Use Win + P to choose Duplicate (same view) or Extend (Presenter View).',
      ],
    },
  },
  {
    id: 'les-mnt-2',
    moduleId: 'mod-pc-maintenance',
    slug: 'printers-scanners-and-pdfs',
    title: 'Printers, Scanners & Print-Ready PDFs',
    summary: 'Save paper and ink with Print-to-PDF, double-sided printing, page ranges, and calm paper-jam troubleshooting.',
    durationMinutes: 7,
    sortOrder: 2,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Printing & Scanning', 'PDF Workflows'],
    content: {
      media: { imageUrl: '/media/mod-pc-maintenance.jpg', imageAlt: 'Always check Print Preview and export to PDF before printing so layouts never shift on another computer.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Always check Print Preview and export to PDF before printing so layouts never shift on another computer.' },
      objective: 'Configure smart print settings (page range, duplex, grayscale), export locked PDFs, and clear stuck print queues.',
      explanation: [
        'Nothing wastes paper faster than hitting **Print** on a 40-page webpage when you only needed page 2! Always check **Print Preview** first, choose **Pages: Custom (e.g. `1-3`)**, pick **Black & White / Grayscale** for drafts, and select **Print on Both Sides (Duplex)** when available.',
        'If you take a Word document to a print shop on a USB drive, fonts and tables often shift on their computer. Fix that forever by clicking **Save As → PDF** (or **Print → Save as PDF**). A **PDF** locks your exact layout so it prints identically on every machine.',
        'When a printer refuses to print, check 4 basics in order: 1) Is it powered on and connected (USB or same Wi-Fi)? 2) Does it have paper and ink/toner? 3) Is there a stuck job blocking the **Print Queue**? 4) If paper jams, power off first and pull gently in the direction of paper travel—never yank sideways!',
      ],
      narrationScript:
        'Save paper and avoid layout disasters: always export to PDF before visiting a print shop, check Print Preview for page ranges and grayscale, and clear stuck print queues calmly.',
      pathExamples: {
        explore: 'Use Print Preview to check how many pages your school poster will use before printing.',
        build: 'Export your assignment as a PDF so your charts and headings never shift on the school printer.',
        apply: 'Scan multi-page signed forms into one single PDF using a mobile scanner app or office multifunction printer.',
        beginner: 'Print only pages 1–2 of a long document in Black & White to save ink and money.',
      },
      guidedPractice: {
        steps: [
          'Evaluate each printing and scanning habit.',
          'Sort it into Smart Print Habit or Wasteful / Risky Habit.',
          'Learn how PDFs and Print Preview save time and ink.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'device-sorter',
        title: 'Smart Printer & PDF Sorter',
        instructions: 'Sort each printing habit into Smart Print Habit or Wasteful / Risky Habit.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          categories: ['Smart Print Habit', 'Wasteful / Risky Habit'],
          items: [
            { id: 'pr1', label: 'Exporting to PDF before taking a document to a print shop', answer: 'Smart Print Habit' },
            { id: 'pr2', label: 'Clicking Print 6 times rapidly when the printer is slow', answer: 'Wasteful / Risky Habit' },
            { id: 'pr3', label: 'Using Print Preview, Grayscale, and Page Range (e.g. 1-2)', answer: 'Smart Print Habit' },
            { id: 'pr4', label: 'Yanking jammed paper hard sideways while printer is still running', answer: 'Wasteful / Risky Habit' },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Practice Save as PDF: Open any document or webpage and press Ctrl + P (Cmd + P on Mac).',
        checklist: [
          'Change Destination to "Save as PDF"',
          'Check the page count in Print Preview',
          'Practice selecting a Custom page range (e.g. Page 1 only)',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-mnt-2',
        [
          'Why should you export a Word document to PDF before printing it on a different computer?',
          ['PDF files use less ink automatically', 'PDF locks your fonts, margins, and layout so it prints identically everywhere', 'Printers cannot read Word files', 'PDFs delete spelling mistakes'],
          1,
          'Different computers often have different fonts installed.',
          'PDF preserves your exact visual layout across every computer and printer.',
        ],
        [
          'A printer did not start printing after 5 seconds. Why is clicking "Print" 5 more times a bad idea?',
          ['It breaks the keyboard', 'It stacks 6 duplicate copies in the Print Queue, wasting paper once the printer wakes up', 'It turns color into black and white', 'It erases the file'],
          1,
          'Each click adds another job to the queue.',
          'Always check the Print Queue and printer connection instead of clicking Print repeatedly.',
        ]
      ),
      recap: [
        'Export to PDF before sharing or visiting a print shop so layouts never shift.',
        'Use Print Preview, Page Ranges, Grayscale, and Duplex to save ink and paper.',
        'Check power, Wi-Fi/USB, paper/ink, and the Print Queue when troubleshooting.',
      ],
    },
  },
  {
    id: 'les-mnt-3',
    moduleId: 'mod-pc-maintenance',
    slug: 'speeding-up-slow-pcs-ram-and-ssd',
    title: 'Speeding Up Slow PCs: Storage, RAM & Startup Apps',
    summary: 'Diagnose why a computer feels sluggish using Task Manager, free up disk space, and disable heavy startup apps.',
    durationMinutes: 8,
    sortOrder: 3,
    recommendedPaths: ['build', 'apply', 'beginner'],
    skills: ['PC Optimization', 'Task Manager'],
    content: {
      media: { imageUrl: '/media/mod-pc-maintenance.jpg', imageAlt: 'Opening Task Manager (Ctrl + Shift + Esc) shows instantly whether CPU, RAM, or Disk is slowing down your PC.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Opening Task Manager (Ctrl + Shift + Esc) shows instantly whether CPU, RAM, or Disk is slowing down your PC.' },
      objective: 'Use Task Manager to spot resource bottlenecks, disable unnecessary Startup apps, and understand how RAM vs. SSD affects speed.',
      explanation: [
        'When a computer becomes slow, people often think they have a virus or need a brand-new PC. Usually, the culprit is one of **3 everyday bottlenecks**: 1) **Too many Startup Apps** launching automatically at boot, 2) **Full Storage Drive** (keep at least **15–20% free space** so the OS can breathe!), or 3) **Too many browser tabs** filling up **RAM (Memory)**.',
        'Press **`Ctrl + Shift + Esc`** on Windows (or open **Activity Monitor** on Mac) to see live **CPU, Memory (RAM), and Disk** usage. Click the **Startup Apps** tab and disable heavy apps you do not need every single morning (like chat apps or game launchers—you can still open them manually whenever you want!).',
        'Avoid fake *"PC Booster / Speed Cleaner"* pop-up ads—they often install adware! Stick to built-in tools like **Storage Sense / Disk Cleanup**, regular **restarts** (not just closing the lid for 3 weeks!), and upgrading an old spinning **HDD** to a solid-state **SSD** if you want a dramatic speed boost.',
      ],
      narrationScript:
        'Before buying a new computer, check three simple speed killers: heavy Startup apps, a nearly full hard drive, and dozens of open browser tabs. Press Control, Shift, and Escape to open Task Manager and see what is really slowing your PC down.',
      pathExamples: {
        explore: 'Close extra browser tabs and restart your computer once a week to keep it snappy.',
        build: 'Open Task Manager to see how much RAM a web browser uses compared to Notepad.',
        apply: 'Audit Startup Apps and free up at least 20% disk space using built-in Storage Sense—never shady cleaner apps.',
        beginner: 'Learn why restarting your laptop clears stuck temporary memory and fixes minor freezes.',
      },
      guidedPractice: {
        steps: [
          'Read each computer speed tip.',
          'Sort it into Real Speed Fix or Myth / Unsafe Trick.',
          'Focus on built-in OS tools and clean habits.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'device-sorter',
        title: 'PC Performance Fix Sorter',
        instructions: 'Sort each action into Real Speed Fix or Myth / Unsafe Trick.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          categories: ['Real Speed Fix', 'Myth / Unsafe Trick'],
          items: [
            { id: 'sp1', label: 'Disabling unnecessary Startup apps in Task Manager', answer: 'Real Speed Fix' },
            { id: 'sp2', label: 'Downloading a flashing "SUPER PC BOOSTER FREE!" ad pop-up', answer: 'Myth / Unsafe Trick' },
            { id: 'sp3', label: 'Keeping 15-20% free disk space and restarting weekly', answer: 'Real Speed Fix' },
            { id: 'sp4', label: 'Deleting random files inside the C:\\Windows system folder', answer: 'Myth / Unsafe Trick' },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Run a 2-Minute PC Health Check: Check your computer’s free disk space and startup apps safely.',
        checklist: [
          'Check that your main drive (C:) has at least 15% free space',
          'Open Task Manager → Startup Apps and review what launches automatically',
          'Empty the Recycle Bin after checking you no longer need those files',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-mnt-3',
        [
          'Which Windows shortcut opens Task Manager directly so you can check CPU, RAM, and Startup apps?',
          ['Ctrl + B', 'Ctrl + Shift + Esc', 'Alt + F1', 'Win + L'],
          1,
          'It uses Control, Shift, and Escape together.',
          'Ctrl + Shift + Esc opens Task Manager directly without extra menus.',
        ],
        [
          'Why should you avoid installing random "Free PC Speed Booster" pop-up tools?',
          ['They make the mouse move too fast', 'Many are adware or malware that actually slow your PC down or steal data; built-in OS tools are safer', 'They delete your Wi-Fi router', 'They only work on printers'],
          1,
          'Your operating system already includes safe cleanup and startup tools.',
          'Built-in Task Manager and Storage Sense clean your PC safely without risking adware.',
        ]
      ),
      recap: [
        'Use Task Manager (Ctrl + Shift + Esc) to check CPU, RAM, Disk, and Startup apps.',
        'Keep at least 15–20% of your storage drive free and restart regularly.',
        'Never install shady "PC Booster" pop-up ads—use built-in OS tools.',
      ],
    },
  },
  {
    id: 'les-mnt-4',
    moduleId: 'mod-pc-maintenance',
    slug: 'hardware-care-dust-and-ergonomics',
    title: 'Hardware Care, Cooling, Cleaning & Ergonomics',
    summary: 'Prevent overheating, cracked screens, liquid spills, and neck/eye strain with simple daily care habits.',
    durationMinutes: 7,
    sortOrder: 4,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Hardware Care', 'Ergonomics'],
    content: {
      media: { imageUrl: '/media/mod-pc-maintenance.jpg', imageAlt: 'Keep vents clear on hard surfaces, clean screens with microfiber cloths, and follow the 20-20-20 eye rule.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Keep vents clear on hard surfaces, clean screens with microfiber cloths, and follow the 20-20-20 eye rule.' },
      objective: 'Protect laptops and desktops from heat, dust, and spills while setting up an ergonomic, eye-safe workspace.',
      explanation: [
        'Heat and dust are silent killers of computers. Never rest a laptop on a **soft bed, pillow, or blanket** while working—fabric blocks the cooling air vents underneath and cooks the battery and CPU. Always use a **hard, flat surface** and gently blow dust out of vents periodically.',
        'Clean screens only with a **soft microfiber cloth** (slightly dampened with water if needed, never spraying liquid directly onto the screen or keyboard!). Carry laptops in a **padded sleeve** with the lid closed, and never pick up a laptop by its thin screen.',
        'Care for **yourself** too! Set the top of your screen near eye level so you do not hunch your neck, keep wrists straight, and follow the **20-20-20 Eye Rule**: every **20 minutes**, look at something **20 feet (6 meters) away** for **20 seconds** to relax your eyes.',
      ],
      narrationScript:
        'Take care of both your machine and your body. Always place laptops on a hard surface so air vents stay open, clean screens with a microfiber cloth, and follow the 20-20-20 rule to rest your eyes every twenty minutes.',
      pathExamples: {
        explore: 'Carry your tablet or laptop with two hands and keep drinks at least an arm’s length away.',
        build: 'Practice the 20-20-20 eye break during long homework or coding sessions.',
        apply: 'Raise your laptop on a simple stand or stack of books with an external keyboard for healthy posture.',
        beginner: 'Keep a microfiber cloth near your desk and power down before wiping your screen or keyboard.',
      },
      guidedPractice: {
        steps: [
          'Read each daily computer habit.',
          'Sort it into Healthy Care Habit or Damage / Strain Risk.',
          'Apply at least 2 of these habits at your desk today.',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'device-sorter',
        title: 'Device Care & Ergonomics Sorter',
        instructions: 'Sort each habit into Healthy Care Habit or Damage / Strain Risk.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          categories: ['Healthy Care Habit', 'Damage / Strain Risk'],
          items: [
            { id: 'hc1', label: 'Using a laptop on a hard desk so cooling vents stay unobstructed', answer: 'Healthy Care Habit' },
            { id: 'hc2', label: 'Running a hot laptop on a thick blanket or pillow', answer: 'Damage / Strain Risk' },
            { id: 'hc3', label: 'Taking a 20-second look 6 meters away every 20 minutes (20-20-20 rule)', answer: 'Healthy Care Habit' },
            { id: 'hc4', label: 'Spraying glass cleaner directly onto a powered-on laptop keyboard', answer: 'Damage / Strain Risk' },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Upgrade Your Desk Posture: Spend 2 minutes adjusting your chair, screen height, and lighting.',
        checklist: [
          'Place your laptop on a hard, ventilated surface',
          'Move drinks away from the keyboard spill zone',
          'Set a 20-minute reminder to test the 20-20-20 eye break',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-mnt-4',
        [
          'Why is using a laptop on a soft bed or pillow harmful to the hardware?',
          ['It slows down typing', 'Soft fabric blocks bottom cooling vents, causing overheating that shortens battery and CPU life', 'It scratches the Wi-Fi antenna', 'It erases files'],
          1,
          'Laptops pull cool air through vents on the underside.',
          'Blocking vents traps heat inside the laptop and damages internal components.',
        ],
        [
          'What is the 20-20-20 rule for healthy screen use?',
          ['Charge 20 minutes, use 20 minutes, sleep 20 minutes', 'Every 20 minutes, look at something 20 feet (6m) away for 20 seconds', 'Type 20 words every 20 seconds', 'Use 20% brightness for 20 hours'],
          1,
          'It relaxes your eye focusing muscles during screen work.',
          'The 20-20-20 rule prevents digital eye strain and headaches.',
        ]
      ),
      recap: [
        'Use laptops on hard, flat surfaces so cooling vents stay clear.',
        'Clean screens gently with a microfiber cloth—never spray liquid onto electronics.',
        'Use the 20-20-20 rule and good posture to protect your eyes and neck.',
      ],
    },
  },
  {
    id: 'les-mnt-5',
    moduleId: 'mod-pc-maintenance',
    slug: 'it-helpdesk-troubleshooting-boss',
    title: 'IT Helpdesk Troubleshooting Boss Challenge',
    summary: 'Master the systematic 5-step IT troubleshooting method and solve real classroom and office tech emergencies.',
    durationMinutes: 9,
    sortOrder: 5,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Systematic Troubleshooting', 'IT Support'],
    content: {
      media: { imageUrl: '/media/mod-pc-maintenance.jpg', imageAlt: 'Great IT troubleshooters stay calm and check simple causes first: Power, Cables, Restart, Isolate, Verify.', videoTitle: 'Interactive Lesson Walkthrough', captions: 'Great IT troubleshooters stay calm and check simple causes first: Power, Cables, Restart, Isolate, Verify.' },
      objective: 'Apply a calm, step-by-step troubleshooting checklist to resolve common hardware, display, printer, and software glitches.',
      explanation: [
        'Even experienced IT engineers face mystery tech glitches every week. What makes them effective is not magic—it is a **calm, systematic troubleshooting method**: 1) **Read the exact error message**, 2) **Check physical basics** (power, cables, Wi-Fi switch, mute button), 3) **Restart** the app or device, 4) **Isolate the cause** (test another cable, port, or browser), and 5) **Document what fixed it**.',
        'Welcome to the final **DigiSpark IT Helpdesk Boss Battle**! Defeat the **Glitch Gremlin** across 3 realistic support tickets to earn your Troubleshooting Master badge.',
      ],
      narrationScript:
        'Ready for the IT Helpdesk Boss Challenge? Remember the golden rule of troubleshooting: stay calm, check simple physical basics like cables and power first, read the error message, and test one change at a time.',
      pathExamples: {
        explore: 'Become the calm "tech helper" in your family by checking cables, volume, and restarts first.',
        build: 'Help a teacher fix a silent classroom video or "No Signal" projector in under 60 seconds.',
        apply: 'Write clear IT support tickets with exact error text, screenshots, and steps already tried.',
        beginner: 'Solve everyday Wi-Fi, printer, and slow-PC hiccups confidently without panic.',
      },
      guidedPractice: {
        steps: [
          'Read each helpdesk ticket carefully.',
          'Pick the smartest first troubleshooting step.',
          'Complete all 3 rounds to conquer Module 20!',
        ],
        hints: ['Read each prompt carefully and think about the safest, clearest real-world choice.'],
      },
      simulation: {
        type: 'boss-battle',
        title: 'Boss Battle: Defeat the Glitch Gremlin!',
        instructions: 'Solve all 3 IT Helpdesk emergencies calmly to defeat the Glitch Gremlin.',
        touchAlternativeNote: 'Works smoothly with keyboard, mouse, or tap on any phone or tablet.',
        data: {
          bossName: 'Glitch Gremlin',
          rounds: [
            {
              prompt: 'Round 1: A teacher says "The classroom projector shows No Signal!" right before assembly.',
              options: [
                'Factory reset the teacher’s laptop immediately',
                'Check the HDMI cable, match the projector’s HDMI Input source, and press Win + P',
                'Delete PowerPoint and reinstall it',
              ],
              correctIndex: 1,
              damageText: 'Display locked on in 15 seconds! Assembly starts on time!',
            },
            {
              prompt: 'Round 2: A student’s laptop takes 4 minutes to start and freezes when opening the browser.',
              options: [
                'Install 3 random "Free Speed Booster" ads',
                'Open Task Manager (Ctrl+Shift+Esc), disable heavy Startup apps, and free up 20% disk space',
                'Put the laptop on a soft pillow to warm it up',
              ],
              correctIndex: 1,
              damageText: 'Startup trimmed and storage freed! Laptop runs smoothly again!',
            },
            {
              prompt: 'Round 3: A printer refuses to print a 2-page report and 8 old failed jobs are stuck in its queue.',
              options: [
                'Click Print 5 more times to push it through',
                'Check paper/power, clear the stuck Print Queue, and send 1 clean PDF print job',
                'Shake the printer vigorously',
              ],
              correctIndex: 1,
              damageText: 'Queue cleared and crisp PDF printed! Glitch Gremlin defeated!',
            },
          ],
        },
      },
      independentChallenge: {
        prompt: 'Write Your 5-Step Troubleshooting Card: Keep this 5-step card handy whenever any device misbehaves.',
        checklist: [
          '1. Read the exact error message',
          '2. Check power, cables, volume, and Wi-Fi',
          '3. Restart the app or device',
          '4. Test one thing at a time (another port, cable, or browser)',
          '5. Ask for help with clear details if still stuck',
        ],
        sampleSolution: 'Completed all checklist steps cleanly and verified the result.',
      },
      quiz: mkQuickQuiz(
        'q-mnt-5',
        [
          'Why should you test ONE change at a time when troubleshooting a computer problem?',
          ['Because computers only allow one click per minute', 'So you know which exact fix solved the issue and do not accidentally create new problems', 'To save electricity', 'Because restarting is illegal'],
          1,
          'Changing 5 things at once makes it impossible to know what actually worked.',
          'Isolating one variable at a time is the core of calm, effective IT troubleshooting.',
        ],
        [
          'If you need to ask an IT technician for help, what information helps them solve your problem fastest?',
          ['Just saying "It is broken!"', 'The exact error message, what you were doing, and the steps you already tried', 'Your account password', 'The color of your desk'],
          1,
          'Clear context saves back-and-forth questions (and never share your password!).',
          'Sharing the exact error message and steps already tried lets support diagnose the issue rapidly.',
        ]
      ),
      recap: [
        'Stay calm and check simple physical basics (power, cables, input source) first.',
        'Read exact error messages and test one change at a time.',
        'Never share your password when asking IT support for help.',
      ],
    },
  },
];
