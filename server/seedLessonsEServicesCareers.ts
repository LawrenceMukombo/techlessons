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

export const SEED_MODULE_ESERVICES_CAREERS: SeedModule = {
  id: 'mod-eservices-careers',
  slug: 'eservices-digital-finance-careers',
  title: 'E-Services, Digital Finance & Careers',
  description:
    'Capstone real-world digital skills: safe online banking & bills, e-government portals, digital CVs, remote work & entrepreneurship, and career scam defense.',
  icon: 'briefcase',
  sortOrder: 12,
  color: 'indigo',
};

export const SEED_LESSONS_ESERVICES_CAREERS: SeedLesson[] = [
  {
    id: 'les-es-1',
    moduleId: 'mod-eservices-careers',
    slug: 'digital-finance-banking-bills-records',
    title: 'Everyday Digital Finance: Safe Banking, Utility Bills & Receipts',
    summary: 'Pay electricity, water, and school fees digitally while keeping clean receipts and protecting your money.',
    durationMinutes: 7,
    sortOrder: 1,
    recommendedPaths: ['build', 'apply', 'beginner', 'explore'],
    skills: ['Digital Payments', 'Utility Bill Verification', 'Receipt Keeping', 'PIN Hygiene'],
    content: {
      objective: 'Complete everyday digital payments safely, verify merchant codes before confirming, and organize digital receipts.',
      explanation: [
        'Digital finance lets you pay **electricity (ZESCO)**, **water bills**, **school fees**, and **merchant purchases** in seconds without carrying risky cash or standing in long queues.',
        'Before pressing **Confirm** on any mobile money or bank transfer, follow the **3-Check Rule**: (1) Confirm the **exact recipient name** displayed on screen before entering your PIN, (2) verify the **amount** (watch for extra zeros!), and (3) save the **official confirmation SMS / transaction reference**.',
        'Keep a simple monthly record (in a spreadsheet or notebook) of your digital income, utility payments, and fees—this builds strong personal budgeting and helps immediately if you ever need to dispute a duplicate charge.',
      ],
      narrationScript:
        'Welcome to your Capstone Module on E-Services, Digital Finance, and Digital Careers! In this lesson, you will learn how to pay utility bills and school fees safely, follow the 3-Check Rule before entering your PIN, and keep clean digital receipts.',
      media: {
        imageUrl: '/media/mod-eservices-careers.jpg',
        imageAlt: 'Digital finance, e-government portal, digital CV, and online career shield illustration',
        videoTitle: 'Safe Digital Finance & Bill Payments Walkthrough',
        captions: 'Master the 3-Check Rule for mobile money, bank transfers, and digital utility payments.',
      },
      pathExamples: {
        explore: 'Watching how families pay electricity and water bills safely teaches smart money habits early!',
        build: 'Checking the recipient name before confirming prevents sending school-trip money to the wrong number.',
        apply: 'Maintaining clean digital receipts and monthly expense sheets prepares you for university and business finance.',
        beginner: 'Taking 5 calm seconds to verify the displayed name and amount eliminates almost all accidental transfers.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Safe Digital Finance Habits Sorter',
        instructions: 'Sort each financial action into Safe Digital Habit or Risky Mistake.',
        touchAlternativeNote: 'Tap an action card, then tap Safe Digital Habit or Risky Mistake.',
        data: {
          categories: ['Safe Digital Habit', 'Risky Mistake'],
          items: [
            { id: 'df1', label: 'Verify the recipient name on screen before typing your PIN', answer: 'Safe Digital Habit' },
            { id: 'df2', label: 'Save the official transaction reference SMS for school fees', answer: 'Safe Digital Habit' },
            { id: 'df3', label: 'Use your birth year (e.g. 1995) as your mobile money PIN', answer: 'Risky Mistake' },
            { id: 'df4', label: 'Share your bank OTP code with someone promising a refund', answer: 'Risky Mistake' },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Review your last utility or airtime payment SMS and locate the Transaction ID / Reference Number.',
          'Practice checking the recipient’s registered name before confirming any transfer.',
          'Ensure your mobile money PIN is different from your phone screen lock PIN.',
        ],
        hints: [
          'If a bill payment fails but money was deducted, wait 15 minutes and call the official provider line with your Transaction ID.',
        ],
      },
      independentChallenge: {
        prompt: 'Write down your personal 3-Check Rule before confirming any digital payment.',
        checklist: [
          'Check 1: Exact registered recipient name matches',
          'Check 2: Amount has no extra or missing zeros',
          'Check 3: Save confirmation SMS / receipt reference',
        ],
        sampleSolution: 'Before typing my PIN I always check the registered name, double-check the zeros in the amount, and keep the reference SMS.',
      },
      quiz: [
        {
          id: 'q-es-1-1',
          prompt: 'Before typing your PIN to send money or pay a bill, what is the most important thing to verify on screen?',
          options: [
            'The registered recipient/merchant name and the exact amount',
            'Your phone’s battery color',
            'The time of day',
            'Whether Bluetooth is turned on',
          ],
          correctIndex: 0,
          hint: 'One wrong digit in a phone number or meter number sends money to someone else.',
          explanation: 'Always check the displayed registered name and exact amount before confirming with your PIN.',
        },
        {
          id: 'q-es-1-2',
          prompt: 'Why should you keep the official confirmation SMS or PDF receipt after paying school fees or utility bills?',
          options: [
            'It provides the Transaction ID needed to prove payment or resolve any billing dispute',
            'It doubles your airtime',
            'It unlocks free Wi-Fi',
            'It automatically pays next month’s bill',
          ],
          correctIndex: 0,
          hint: 'Think about what you show if a school or utility asks for proof of payment.',
          explanation: 'Your Transaction ID / receipt is official proof of payment if a system delay or dispute ever occurs.',
        },
        {
          id: 'q-es-1-3',
          prompt: 'Should your Mobile Money PIN be the exact same number as your phone’s screen unlock PIN?',
          options: [
            'No — use two different PINs so someone who sees your screen unlock cannot empty your wallet',
            'Yes — using 1234 everywhere is easiest',
            'It does not matter as long as you write it on the back of your phone',
            'Only if you share it with friends',
          ],
          correctIndex: 0,
          hint: 'Separate locks keep your money safe even if someone borrows your unlocked phone.',
          explanation: 'Using a separate Mobile Money PIN adds a vital second layer of financial protection.',
        },
      ],
      recap: [
        'Use the 3-Check Rule (Name, Amount, Receipt) on every digital payment.',
        'Keep separate PINs for your phone screen and your mobile money/banking apps.',
      ],
      glossary: [
        { term: 'Transaction Reference ID', definition: 'A unique code on your payment receipt used to track or verify a digital payment.' },
      ],
    },
  },
  {
    id: 'les-es-2',
    moduleId: 'mod-eservices-careers',
    slug: 'egovernment-civic-portals-safely',
    title: 'Navigating E-Government & Civic Portals Safely',
    summary: 'Verify genuine .gov.zm / .gov portals for tax, exams, passports, and health services without falling for clone sites.',
    durationMinutes: 7,
    sortOrder: 2,
    recommendedPaths: ['apply', 'beginner', 'build', 'explore'],
    skills: ['E-Government Portals', 'Domain Verification', 'Digital Forms', 'Document Uploads'],
    content: {
      objective: 'Identify official government and educational portals by domain name and complete online public-service forms safely.',
      explanation: [
        'More public services than ever are online: **exam results & university admissions**, **tax portals (ZRA)**, **passport & civic services (ZamPortal)**, and **business registration (PACRA)**.',
        'Scammers sometimes build lookalike websites (e.g., `zamportal-fast-pay.xyz`) to steal fees and personal IDs! Always verify the **official domain ending**: in Zambia, genuine government websites end in **`.gov.zm`** (and official universities/schools in **`.edu.zm`** or **`.ac.zm`**) with **HTTPS** (`https://`).',
        'Before starting an online application, prepare clear scanned PDFs of required documents (NRC/ID, certificates) under the maximum file size (usually 2 MB), fill every required `*` field carefully, and download your **Submission Reference PDF**!',
      ],
      narrationScript:
        'Public services like exam portals, tax filing, business registration, and passport applications are moving online. Learn how to verify genuine dot-gov domains, prepare clean PDF attachments, and save your official submission reference.',
      media: {
        imageUrl: '/media/mod-eservices-careers.jpg',
        imageAlt: 'Verifying official .gov.zm e-government portals and uploading documents safely',
        videoTitle: 'Navigating E-Government Portals Safely',
        captions: 'Spot genuine .gov.zm portals vs. fake clone websites and complete online civic forms cleanly.',
      },
      pathExamples: {
        explore: 'Official government websites end in .gov (like .gov.zm)—just like a real school badge!',
        build: 'Checking official exam results and school bursary portals requires verifying the exact web address first.',
        apply: 'Preparing clean PDF scans and verifying .gov.zm / .ac.zm domains makes university and business applications smooth.',
        beginner: 'Always type official portal addresses directly into your browser rather than trusting paid ads or forwarded links.',
      },
      simulation: {
        type: 'browser-inspector',
        title: 'Official E-Government Portal vs. Clone Inspector',
        instructions: 'Inspect each web address and choose whether it is a genuine official portal or a suspicious clone.',
        touchAlternativeNote: 'Tap Safe or Suspicious for each portal URL.',
        data: {
          urls: [
            {
              id: 'gov1',
              url: 'https://eservices.gov.zm/portal/home',
              verdict: 'safe',
              reason: 'Uses HTTPS and the official .gov.zm government domain.',
            },
            {
              id: 'gov2',
              url: 'http://zambia-passport-express-fee.top/pay',
              verdict: 'suspicious',
              reason: 'Unencrypted http:// and unofficial ".top" domain—classic fake fee trap!',
            },
            {
              id: 'gov3',
              url: 'https://www.zra.org.zm/',
              verdict: 'safe',
              reason: 'Official HTTPS portal domain for revenue services.',
            },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Inspect the address bar to confirm https:// and the exact official domain before entering any NRC or ID number.',
          'Check file size and format rules (PDF/JPG) before uploading documents.',
          'Save or screenshot the confirmation receipt number after submitting any government form.',
        ],
        hints: [
          'Never pay a random stranger on Facebook to "speed up" an official government portal application.',
        ],
      },
      independentChallenge: {
        prompt: 'List 2 visual checks you perform before typing your ID number into an online public-service website.',
        checklist: [
          'Checked https:// secure connection',
          'Verified the exact official domain (.gov.zm / .ac.zm / official org)',
          'Confirmed payment uses an official portal reference, not a personal wallet',
        ],
        sampleSolution: 'I check for https:// and the official .gov.zm domain, and I never send portal fees to a personal mobile number.',
      },
      quiz: [
        {
          id: 'q-es-2-1',
          prompt: 'Which web address is most likely a genuine Zambia e-government portal?',
          options: [
            'https://eservices.gov.zm',
            'http://gov-zm-fast-passport.xyz',
            'http://free-zra-refund.top',
            'https://facebook.com/pay-my-tax-agent',
          ],
          correctIndex: 0,
          hint: 'Look for https:// and the official .gov.zm ending.',
          explanation: 'Genuine Zambian government portals use HTTPS on official .gov.zm domains.',
        },
        {
          id: 'q-es-2-2',
          prompt: 'What should you always do immediately after submitting an online government or university application?',
          options: [
            'Download or screenshot the official Confirmation / Reference Number',
            'Delete your email account',
            'Post your ID number publicly on social media',
            'Forget the password you created',
          ],
          correctIndex: 0,
          hint: 'How will you track your application status later?',
          explanation: 'Saving your Reference Number lets you track progress and prove timely submission.',
        },
        {
          id: 'q-es-2-3',
          prompt: 'An unofficial "agent" on WhatsApp asks you to send passport fees to their personal mobile money number. What should you do?',
          options: [
            'Refuse — use only the official government portal payment reference',
            'Send double so it goes faster',
            'Send them your bank card photo',
            'Share your email password with them',
          ],
          correctIndex: 0,
          hint: 'Government fees use official reference numbers, never personal wallets.',
          explanation: 'Official civic fees are paid through official portal references/banks—never to a stranger’s personal wallet.',
        },
      ],
      recap: [
        'Always verify HTTPS and official .gov.zm / .edu.zm domains before entering personal IDs.',
        'Save your confirmation receipt and never pay official fees to personal mobile money accounts.',
      ],
      glossary: [
        { term: 'E-Government Portal', definition: 'An official government website where citizens access public services online.' },
      ],
    },
  },
  {
    id: 'les-es-3',
    moduleId: 'mod-eservices-careers',
    slug: 'digital-cv-cover-letter-online-profile',
    title: 'Building a Standout Digital CV, Cover Letter & Professional Profile',
    summary: 'Create a clean, ATS-friendly PDF CV, write a clear job application email, and keep your digital footprint career-ready.',
    durationMinutes: 8,
    sortOrder: 3,
    recommendedPaths: ['apply', 'beginner', 'build', 'explore'],
    skills: ['Digital CV Writing', 'PDF Export', 'Professional Email', 'Digital Footprint'],
    content: {
      objective: 'Structure a clear 1–2 page digital CV exported as PDF and compose a professional job-application email.',
      explanation: [
        'Employers often review a CV in **15 seconds**. A standout digital CV is **1–2 pages**, uses clean headings (**Contact Info, Professional Summary, Skills, Experience/Projects, Education, Referees**), bullet points starting with action verbs (*Organized, Built, Managed, Assisted*), and zero spelling errors.',
        'Always save and send your CV as a **PDF** with a professional filename like **`Chanda_Mwansa_CV.pdf`** (NOT `Document1_final_final.docx`!). PDFs keep your layout neat on every computer and phone.',
        'When emailing your application: use a clear **Subject Line** (`Application for ICT Intern — Chanda Mwansa`), attach your PDF CV, write a polite 4-line cover note in the email body, and audit your public social media profiles because employers frequently search applicants online.',
      ],
      narrationScript:
        'A clean, well-structured digital CV opens doors to internships, jobs, and scholarships. Keep it to one or two pages, export it as a neatly named PDF, write a polite application email with a clear subject line, and keep your public online footprint professional.',
      media: {
        imageUrl: '/media/mod-eservices-careers.jpg',
        imageAlt: 'Clean digital CV PDF layout and professional job application email',
        videoTitle: 'Building a Standout Digital CV Walkthrough',
        captions: 'Structure a crisp PDF CV, name your file professionally, and send a strong application email.',
      },
      pathExamples: {
        explore: 'Even young learners can build a mini "Project Portfolio" listing drawings, coding projects, and school clubs!',
        build: 'Naming files cleanly like FirstName_LastName_CV.pdf shows attention to detail right away.',
        apply: 'Adding measurable results (e.g., "Created a school budget spreadsheet tracking 120 items") makes your CV stand out.',
        beginner: 'You do not need fancy graphics—a clean, readable black-and-white PDF CV is what employers prefer.',
      },
      simulation: {
        type: 'email-composer',
        title: 'Job Application Email Composer',
        instructions: 'Compose a clean application email with a clear subject, polite greeting, and attach only the safe PDF CV.',
        touchAlternativeNote: 'Select the best subject, polite body, and safe PDF attachment.',
        data: {
          defaultTo: 'careers@lusakatech.org.zm',
          attachments: [
            { id: 'att1', name: 'Chanda_Mwansa_CV.pdf', safe: true },
            { id: 'att2', name: 'Resume_Viewer.exe', safe: false },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Open the DigiSpark Project Sandbox (Document studio) and draft your Contact Info, Summary, and top 5 Digital Skills.',
          'Check that your email address sounds professional (e.g., firstname.lastname@email.com).',
          'Practice naming your CV file cleanly: FirstName_LastName_CV.pdf.',
        ],
        hints: [
          'Include practical DigiSpark skills on your CV: Spreadsheets, Document Formatting, Email Etiquette, Online Safety, and Troubleshooting!',
        ],
      },
      independentChallenge: {
        prompt: 'Draft a 3-bullet "Digital Skills" section for your CV based on what you mastered in DigiSpark.',
        checklist: [
          'Listed at least 3 concrete ICT skills',
          'Used clear, error-free wording',
          'Chose a professional PDF filename',
        ],
        sampleSolution: 'Digital Skills: Spreadsheet budgeting (=SUM, =AVERAGE, charts); Professional Word/PDF documentation; Cyber hygiene & mobile security.',
      },
      quiz: [
        {
          id: 'q-es-3-1',
          prompt: 'Which file format and filename is best when emailing your CV to an employer?',
          options: [
            'Thandiwe_Banda_CV.pdf',
            'doc1_final_v3.docx',
            'photo_of_paper_blurry.jpg',
            'MyCV_Installer.exe',
          ],
          correctIndex: 0,
          hint: 'PDF keeps formatting neat and your full name helps HR find your file instantly.',
          explanation: 'A cleanly named PDF with your name preserves formatting on every device and looks professional.',
        },
        {
          id: 'q-es-3-2',
          prompt: 'Which email subject line is strongest when applying for an Administrative Assistant role?',
          options: [
            'Application for Administrative Assistant — Kelvin Phiri',
            'HI',
            'Please open urgently!!!',
            '(No Subject)',
          ],
          correctIndex: 0,
          hint: 'Recruiters receive hundreds of emails—tell them the exact role and your name immediately.',
          explanation: 'A specific subject line stating the role and your name helps recruiters locate and shortlist your application.',
        },
        {
          id: 'q-es-3-3',
          prompt: 'Why should job seekers review their public social media posts before applying?',
          options: [
            'Many employers check applicants’ public online footprint for professionalism',
            'Social media deletes your CV automatically',
            'It increases your internet speed',
            'It is required to send an email',
          ],
          correctIndex: 0,
          hint: 'Your public posts are part of your digital first impression.',
          explanation: 'Keeping public profiles respectful and private settings tight protects your professional reputation.',
        },
      ],
      recap: [
        'Keep CVs crisp (1–2 pages), proofread carefully, and export as a cleanly named PDF.',
        'Use a clear subject line and polite message when emailing applications.',
      ],
      glossary: [
        { term: 'Digital Footprint', definition: 'The trail of public posts, profiles, and content connected to your name online.' },
      ],
    },
  },
  {
    id: 'les-es-4',
    moduleId: 'mod-eservices-careers',
    slug: 'remote-work-freelancing-digital-entrepreneurship',
    title: 'Remote Work, Online Freelancing & Digital Entrepreneurship Basics',
    summary: 'Learn how digital skills power remote jobs, small-business marketing, online invoicing, and video meetings.',
    durationMinutes: 8,
    sortOrder: 4,
    recommendedPaths: ['apply', 'beginner', 'build', 'explore'],
    skills: ['Video Meetings', 'Small Business Digital Tools', 'Freelance Safety', 'Online Invoicing'],
    content: {
      objective: 'Use everyday digital tools (video calls, spreadsheets, WhatsApp Business, clean invoices) to work remotely or grow a small business.',
      explanation: [
        'Practical ICT skills unlock real income opportunities: **remote virtual assistance**, **data entry & spreadsheet bookkeeping**, **graphic design**, **social-media management**, and **online tutoring**.',
        'For **video interviews & remote meetings** (Zoom, Google Meet, Microsoft Teams): test your microphone 5 minutes early, face a window or light source so your face is clear, mute your mic when not speaking, and keep a tidy background.',
        'If you run a small business, tools like **WhatsApp Business** (product catalog & quick replies), **simple spreadsheet bookkeeping** (tracking sales vs. expenses), and **clear PDF invoices** make your business look trustworthy and help you measure real profit!',
      ],
      narrationScript:
        'Digital skills are not just for exams—they power remote jobs and thriving small businesses. Learn professional video-meeting etiquette, simple spreadsheet bookkeeping, and how to use WhatsApp Business catalogs and clear PDF invoices to earn trust.',
      media: {
        imageUrl: '/media/mod-eservices-careers.jpg',
        imageAlt: 'Remote work video call, small business spreadsheet bookkeeping, and digital entrepreneurship',
        videoTitle: 'Remote Work & Digital Entrepreneurship Walkthrough',
        captions: 'Master video meetings, simple digital bookkeeping, and trustworthy small-business tools.',
      },
      pathExamples: {
        explore: 'Even a school bake sale or club fundraiser is easier when you track sales in a simple spreadsheet!',
        build: 'Learning to mute your mic when listening and share your screen calmly makes online study groups shine.',
        apply: 'Combining spreadsheets, clean documents, and polite email turns DigiSpark skills into real freelance services.',
        beginner: 'WhatsApp Business catalogs and simple daily sales spreadsheets help small shop owners grow with zero extra cost.',
      },
      simulation: {
        type: 'spreadsheet-lab',
        title: 'Small Business Weekly Profit Tracker',
        instructions: 'Use =SUM(B2:B5) to calculate the total weekly sales for a small digital print & design shop.',
        touchAlternativeNote: 'Tap the formula helper or type =SUM(B2:B5) to verify total revenue.',
        data: {
          title: 'Weekly Small Business Sales (ZMW)',
          targetFormula: '=SUM(B2:B5)',
          expectedValue: 1150,
          rows: [
            { label: 'CV Typing & PDF Design', value: 350 },
            { label: 'Document Scanning & Printing', value: 250 },
            { label: 'Poster & Flyer Design', value: 400 },
            { label: 'Laminating & Binding', value: 150 },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Practice muting and unmuting your microphone during a test video call.',
          'List 2 digital services you could offer your community (e.g., CV formatting, spreadsheet budgeting, poster design).',
          'Write down the 3 items every clear invoice needs: Date, Itemized Services + Amount, and Official Payment Details.',
        ],
        hints: [
          'Always agree on scope and price in writing before starting freelance work!',
        ],
      },
      independentChallenge: {
        prompt: 'Design a simple 1-paragraph pitch for a digital service or small business you could run using your phone or laptop.',
        checklist: [
          'Named the problem your service solves',
          'Listed the digital tools you will use',
          'Included a clear, honest way customers can contact and pay you',
        ],
        sampleSolution: 'I help students and job seekers turn handwritten CVs into clean, proofread PDFs using structured templates, delivered via email or WhatsApp.',
      },
      quiz: [
        {
          id: 'q-es-4-1',
          prompt: 'During a group video interview or remote meeting, what is good microphone etiquette?',
          options: [
            'Mute your microphone when listening and unmute when it is your turn to speak',
            'Leave loud TV or traffic noise playing on your open mic',
            'Shout as loudly as possible',
            'Turn off your speakers so you cannot hear questions',
          ],
          correctIndex: 0,
          hint: 'Background noise distracts everyone on the call.',
          explanation: 'Muting when listening keeps the meeting crisp and professional for everyone.',
        },
        {
          id: 'q-es-4-2',
          prompt: 'How does a simple weekly spreadsheet help a small-business owner?',
          options: [
            'It tracks sales vs. expenses clearly so you know your real profit and avoid running out of stock',
            'It automatically manufactures products',
            'It replaces customer service',
            'It hides your prices',
          ],
          correctIndex: 0,
          hint: 'Guessing profit in your head often hides small losses.',
          explanation: 'Recording income and expenses in a spreadsheet reveals true profit and guides smarter business decisions.',
        },
        {
          id: 'q-es-4-3',
          prompt: 'Before starting a paid freelance project for a new online client, what is the smartest first step?',
          options: [
            'Agree clearly on the deliverables, deadline, and payment terms in writing',
            'Send them your bank login password',
            'Pay them an upfront "registration fee" to work for them',
            'Work for months with zero written agreement',
          ],
          correctIndex: 0,
          hint: 'Clear written agreements protect both client and freelancer.',
          explanation: 'Written scope and payment terms prevent misunderstandings—and real clients never charge you to work for them.',
        },
      ],
      recap: [
        'Digital skills like spreadsheets, clean documents, and professional communication unlock real remote and small-business income.',
        'Good video-call etiquette and written agreements build lasting client trust.',
      ],
      glossary: [
        { term: 'Freelancing', definition: 'Offering your skills (design, typing, spreadsheets, coding) independently to clients for project fees.' },
      ],
    },
  },
  {
    id: 'les-es-5',
    moduleId: 'mod-eservices-careers',
    slug: 'career-loan-scam-defense-capstone',
    title: 'Capstone Challenge: Defending Against Job, Loan & Advance-Fee Scams',
    summary: 'Put all 12 modules together to defeat fake job offers, predatory loan apps, and advance-fee traps.',
    durationMinutes: 8,
    sortOrder: 5,
    recommendedPaths: ['apply', 'beginner', 'build', 'explore'],
    skills: ['Advance-Fee Defense', 'Safe Lending Checks', 'Career Scam Spotting', 'Full ICT Mastery'],
    content: {
      objective: 'Identify and defeat advance-fee job, scholarship, and loan scams using everything mastered across DigiSpark.',
      explanation: [
        'As you use digital tools for banking, e-government, and careers, remember the **Golden Rule of Advance-Fee Scams**: **You should NEVER have to pay money upfront to receive a job, a scholarship, a prize, or a legitimate loan!**',
        'Watch out for **predatory fake loan apps** advertised on social media that demand access to your **Contacts & Photo Gallery**—some unethical apps threaten to message your family contacts if you are even one day late! Always check if a lender is licensed by the **Bank of Zambia** or your national central bank.',
        'Congratulations on reaching the final capstone lesson of DigiSpark! You now have the full toolkit—from computer & mobile hardware, files, typing, spreadsheets, and coding logic to online safety, scam busting, and digital careers!',
      ],
      narrationScript:
        'Congratulations on reaching the final capstone lesson of DigiSpark! Put everything you have learned together to defeat fake job fees, predatory loan apps, and advance-fee scams—and step confidently into the digital world!',
      media: {
        imageUrl: '/media/mod-eservices-careers.jpg',
        imageAlt: 'DigiSpark Capstone Challenge shield defending against fake job and loan scams',
        videoTitle: 'DigiSpark Capstone Defense Walkthrough',
        captions: 'Defeat advance-fee job, scholarship, and predatory loan scams to complete DigiSpark!',
      },
      pathExamples: {
        explore: 'Remember: real prizes and real jobs NEVER ask you to send money first!',
        build: 'Share the Golden Rule of Advance-Fee Scams with your parents, siblings, and classmates.',
        apply: 'Verifying licensed lenders, checking app permissions, and refusing upfront job fees protects your entire career.',
        beginner: 'You have completed the full DigiSpark journey—use these practical checks with calm confidence every day!',
      },
      simulation: {
        type: 'boss-battle',
        title: 'DigiSpark Grand Capstone Boss Challenge',
        instructions: 'Defeat all 3 real-world career & finance scam traps to complete Module 12!',
        touchAlternativeNote: 'Tap the safest response in each round.',
        data: {
          bossName: 'The Advance-Fee Trickster',
          rounds: [
            {
              prompt: 'A WhatsApp message offers you a high-paying job with no interview—just send ZMW 350 for "medical clearance" to a personal number.',
              options: [
                'Refuse to pay, verify on the organization’s official website, and warn others in How I Was Scammed',
                'Send ZMW 350 quickly before the slot fills',
                'Send your bank card photo instead',
              ],
              correctIndex: 0,
              damageText: 'Direct hit! Real employers never charge upfront onboarding fees.',
            },
            {
              prompt: 'An unverified social-media "Instant Loan" app asks for permission to read ALL your Contacts and Photo Gallery before showing terms.',
              options: [
                'Deny permissions, uninstall it, and check only officially licensed banks or financial institutions',
                'Allow all permissions so the loan approves faster',
                'Send your mobile money PIN to their WhatsApp',
              ],
              correctIndex: 0,
              damageText: 'Predatory loan trap blocked! Protect your contacts and privacy.',
            },
            {
              prompt: 'A "government grant" SMS asks you to click http://zm-grant-claim.top and enter your bank OTP to receive ZMW 10,000.',
              options: [
                'Do not click — report the scam number to ZICTA (7070 / *707#) and delete it',
                'Click and type your bank OTP immediately',
                'Forward the link to your family group',
              ],
              correctIndex: 0,
              damageText: 'GRAND VICTORY! You mastered DigiSpark from A to Z!',
            },
          ],
        },
      },
      guidedPractice: {
        steps: [
          'Review the official Anti-Fraud Helplines (ZICTA 7070, Police 991, Mobile Money official care lines).',
          'Visit Achievements & Certificates to check your badges, mastery progress, and printable Digital Skills Portfolio!',
        ],
        hints: [
          'If an offer sounds too urgent or too good to be true, pause for 2 minutes and verify independently.',
        ],
      },
      independentChallenge: {
        prompt: 'Write one piece of digital-safety advice you will share with a family member or friend this week.',
        checklist: [
          'Clear, practical advice anyone can remember',
          'Zero-shame, encouraging tone',
        ],
        sampleSolution: 'Never pay upfront fees for a job or loan, never share an SMS OTP code, and if a scammer ever targets you, speak up so we protect each other!',
      },
      quiz: [
        {
          id: 'q-es-5-1',
          prompt: 'What is the Golden Rule for spotting advance-fee job, scholarship, or loan scams?',
          options: [
            'Legitimate employers, scholarships, and lenders never ask you to pay upfront fees to personal wallets to unlock an offer',
            'Always pay fast before the deadline expires',
            'If they send a PDF logo, it is 100% real',
            'Send half the fee first to test them',
          ],
          correctIndex: 0,
          hint: 'Real opportunities pay YOU or use transparent official institutions—never secret upfront mobile transfers.',
          explanation: 'Upfront "processing", "uniform", or "release" fees sent to personal accounts are the hallmark of advance-fee fraud.',
        },
        {
          id: 'q-es-5-2',
          prompt: 'Why are unverified "instant loan" apps that demand access to your Contacts and Photos dangerous?',
          options: [
            'They can harvest your private contacts and photos for harassment or identity theft',
            'They make your phone screen brighter',
            'They give you free electricity',
            'They automatically back up your homework',
          ],
          correctIndex: 0,
          hint: 'Why would a legitimate bank ever need to read your private photo gallery?',
          explanation: 'Predatory unlicensed loan apps abuse Contacts and Photo permissions to intimidate borrowers.',
        },
        {
          id: 'q-es-5-3',
          prompt: 'If you or someone you know is targeted by a scammer, what is the best next step?',
          options: [
            'Freeze compromised accounts, report to official Anti-Fraud lines (ZICTA 7070 / Police 991), and share the warning without shame',
            'Stay completely silent out of embarrassment',
            'Pay the scammer more money to get the first payment back',
            'Delete all evidence immediately',
          ],
          correctIndex: 0,
          hint: 'Speaking up breaks the scammer’s power and protects your community.',
          explanation: 'Acting quickly, reporting officially, and sharing warnings without stigma protects everyone.',
        },
      ],
      recap: [
        'Never pay upfront fees to receive a job, scholarship, prize, or loan.',
        'Verify lenders and official portals, protect your permissions, and share scam warnings proudly to keep your community safe!',
      ],
      glossary: [
        { term: 'Advance-Fee Scam', definition: 'A fraud tricking victims into paying an upfront "processing", "uniform", or "unlock" fee for a fake job, prize, or loan.' },
      ],
    },
  },
];
