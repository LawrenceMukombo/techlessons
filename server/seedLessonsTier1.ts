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

export const SEED_MODULES_TIER1: SeedModule[] = [
  {
    id: 'mod-ai-prompting',
    slug: 'ai-and-prompting',
    title: 'AI & Prompting for Everyday Life',
    description:
      'Understand how AI works, write clear prompts for study & work, spot deepfakes and AI voice clones, and use AI ethically.',
    icon: 'sparkles',
    sortOrder: 13,
    color: 'indigo',
  },
  {
    id: 'mod-cyber-networking',
    slug: 'cybersecurity-and-wifi',
    title: 'Practical Cybersecurity & Wi-Fi',
    description:
      'Master password managers, passkeys, 2FA authenticator apps, home/school Wi-Fi router security, and ransomware 3-2-1 backups.',
    icon: 'shield',
    sortOrder: 14,
    color: 'emerald',
  },
  {
    id: 'mod-digital-design',
    slug: 'digital-design-photo-video',
    title: 'Digital Design, Photo & Short-Video',
    description:
      'Design crisp flyers and posters, shoot sharp smartphone photos and short videos, and respect copyright & royalty-free media.',
    icon: 'palette',
    sortOrder: 15,
    color: 'rose',
  },
  {
    id: 'mod-web-coding',
    slug: 'web-building-and-coding',
    title: 'Web Building & Beginner Coding',
    description:
      'Learn how websites work (HTML, CSS, domains & hosting) and practice real beginner Python logic, conditions, loops, and debugging.',
    icon: 'code',
    sortOrder: 16,
    color: 'teal',
  },
];

function mkQuickQuiz(prefix: string, q1: [string, string[], number, string, string], q2: [string, string[], number, string, string]) {
  return [
    { id: `${prefix}-1`, prompt: q1[0], options: q1[1], correctIndex: q1[2], hint: q1[3], explanation: q1[4] },
    { id: `${prefix}-2`, prompt: q2[0], options: q2[1], correctIndex: q2[2], hint: q2[3], explanation: q2[4] },
  ];
}

export const SEED_LESSONS_TIER1: SeedLesson[] = [
  // ================= MODULE 13: AI & PROMPTING =================
  {
    id: 'les-ai-1',
    moduleId: 'mod-ai-prompting',
    slug: 'how-ai-llms-work-hallucinations',
    title: 'How AI Works — And Why AI Sometimes Makes Things Up',
    summary: 'Demystify Artificial Intelligence, pattern prediction, and why you must always verify AI answers.',
    durationMinutes: 7,
    sortOrder: 1,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['AI Literacy', 'Hallucination Detection', 'Fact-Checking'],
    content: {
      objective: 'Explain how modern AI predicts patterns and identify when an AI answer needs human fact-checking.',
      explanation: [
        '**Artificial Intelligence (AI)** systems like chatbots do not "think" like humans—they predict the most likely next words based on huge collections of text they learned from.',
        'Because AI predicts likely-sounding words, it can occasionally invent fake dates, wrong statistics, or non-existent citations—this is called an **AI hallucination**. Always fact-check medical, legal, financial, and exam facts with trusted official sources!',
      ],
      narrationScript:
        'Welcome to AI and Prompting for Everyday Life! Modern AI predicts language patterns rather than thinking like a human. Because it can confidently invent wrong details called hallucinations, always verify important facts with trusted sources.',
      media: { imageUrl: '/media/mod-ai-prompting.jpg', imageAlt: 'AI & Prompting module cover', videoTitle: 'How AI Works Walkthrough', captions: 'Understand AI pattern prediction and hallucination checks.' },
      pathExamples: {
        explore: 'AI is like a super-fast autocomplete helper—awesome for ideas, but you are always the captain who checks the facts!',
        build: 'Never copy AI homework answers blindly; verify dates, formulas, and facts against your textbook.',
        apply: 'Evaluating AI outputs critically is now a core university and workplace skill.',
        beginner: 'Think of AI as a helpful brainstorming assistant whose work you review before trusting.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'AI Strengths vs. Must-Verify Tasks',
        instructions: 'Sort each task into Great for AI Brainstorming or Always Verify with Official Human Sources.',
        touchAlternativeNote: 'Tap each card and choose the matching category.',
        data: {
          categories: ['Great for AI Brainstorming', 'Always Verify Officially'],
          items: [
            { id: 'ai1', label: 'Drafting practice quiz questions for revision', answer: 'Great for AI Brainstorming' },
            { id: 'ai2', label: 'Summarizing your own messy study notes', answer: 'Great for AI Brainstorming' },
            { id: 'ai3', label: 'Diagnosing a serious medical symptom or dosage', answer: 'Always Verify Officially' },
            { id: 'ai4', label: 'Checking official tax deadlines or legal laws', answer: 'Always Verify Officially' },
          ],
        },
      },
      guidedPractice: { steps: ['Ask an AI to explain a topic you already know well and check if every detail is accurate.', 'Practice cross-checking one statistic against an official website.'], hints: ['Confidence in tone does not guarantee accuracy in AI!'] },
      independentChallenge: { prompt: 'List 2 everyday tasks where AI saves time and 2 high-stakes areas where you must verify with a human expert.', checklist: ['Named 2 safe brainstorming tasks', 'Named 2 high-stakes verification areas'], sampleSolution: 'Safe: outlining an email, practicing vocabulary. Verify: medical advice, financial/legal rules.' },
      quiz: mkQuickQuiz(
        'q-ai-1',
        ['What is an "AI hallucination"?', ['When an AI confidently generates false or invented information', 'When a screen goes dark', 'A virus in a USB drive', 'A slow Wi-Fi signal'], 0, 'Think about AI predicting likely-sounding words that are not true.', 'AI hallucinations occur when a model invents plausible-sounding but incorrect facts or citations.'],
        ['Which task ALWAYS requires verification from a qualified human or official source?', ['Medical diagnosis or legal/tax rules', 'Brainstorming 5 birthday card ideas', 'Practicing spelling words', 'Suggesting a study schedule'], 0, 'High-stakes health and legal decisions need real experts.', 'Always consult qualified professionals or official portals for health, legal, and financial decisions.']
      ),
      recap: ['AI predicts patterns—it does not truly understand truth.', 'Always fact-check important facts, numbers, and medical/legal guidance.'],
    },
  },
  {
    id: 'les-ai-2',
    moduleId: 'mod-ai-prompting',
    slug: 'writing-clear-ai-prompts',
    title: 'Prompt Engineering: Role, Task, Context & Format (RTCF)',
    summary: 'Turn vague AI questions into crystal-clear prompts that deliver useful results on the first try.',
    durationMinutes: 7,
    sortOrder: 2,
    recommendedPaths: ['build', 'apply', 'beginner', 'explore'],
    skills: ['Prompt Engineering', 'Clear Communication', 'Iterative Refinement'],
    content: {
      objective: 'Write structured prompts using Role, Task, Context, and Format while protecting private personal data.',
      explanation: [
        'Vague prompts like *"Help me with business"* give generic answers. Use the **RTCF Formula**: **Role** (*"Act as a friendly small-business coach"*), **Task** (*"create a 5-step budget checklist"*), **Context** (*"for a small bakery in Lusaka using mobile money"*), and **Format** (*"in 5 short bullet points"*).',
        '**Privacy Rule:** NEVER paste your real passwords, NRC/ID numbers, bank PINs, or private student records into a public AI chat!',
      ],
      narrationScript:
        'Great AI results start with clear prompts! Use the RTCF formula: Role, Task, Context, and Format—and never type private passwords, ID numbers, or bank details into a public AI chat.',
      media: { imageUrl: '/media/mod-ai-prompting.jpg', imageAlt: 'RTCF Prompt Formula', videoTitle: 'Prompt Engineering Walkthrough', captions: 'Use Role, Task, Context, and Format for clear AI prompts.' },
      pathExamples: {
        explore: 'Tell AI: "Explain volcanoes to a 9-year-old using a fizzy soda bottle example in 4 short sentences!"',
        build: 'Ask AI to quiz you step-by-step on science terms instead of just giving away the answer.',
        apply: 'Use RTCF to draft structured project plans, CV bullet points, and interview practice questions.',
        beginner: 'Adding "explain in simple, plain English with everyday examples" transforms confusing answers into clear guides.',
      },
      simulation: {
        type: 'document-editor',
        title: 'Build a Strong RTCF Prompt',
        instructions: 'Practice structuring a clear prompt with Role, Task, Context, and Format.',
        touchAlternativeNote: 'Tap the formatting helpers to structure your prompt clearly.',
        data: { promptText: 'Act as a friendly ICT tutor. Explain cloud backups for a beginner in 3 short bullet points.' },
      },
      guidedPractice: { steps: ['Rewrite "help with CV" using Role, Task, Context, and Format.', 'Check that your prompt contains zero private IDs or passwords.'], hints: ['Specifying your audience ("for a Grade 7 learner" or "for a shop owner") makes answers 10x clearer.'] },
      independentChallenge: { prompt: 'Write one RTCF prompt to help you study a topic or plan a community project.', checklist: ['Included Role & Task', 'Included Context & Format', 'No personal secrets included'], sampleSolution: 'Act as a friendly coach. Give me 5 practice interview questions for a junior admin role in a short numbered list.' },
      quiz: mkQuickQuiz(
        'q-ai-2',
        ['Which prompt will produce the clearest, most helpful AI answer?', ['Act as a friendly tutor. Explain Wi-Fi vs. Mobile Data for a beginner in 4 short bullet points.', 'Tell me about internet', 'WiFi???', 'Write everything about technology'], 0, 'Look for Role, Task, Context, and Format.', 'Specific Role, Task, Context, and Format produce concise, directly useful results.'],
        ['What should you NEVER paste into a public AI chatbot?', ['Your real passwords, NRC/ID numbers, or bank PINs', 'A practice math word problem', 'A request for study flashcards', 'A draft flyer headline'], 0, 'Keep personal secrets out of public AI tools.', 'Never share passwords, IDs, or financial credentials in public AI chats.']
      ),
      recap: ['Use RTCF (Role, Task, Context, Format) for clear prompts.', 'Never share private IDs, passwords, or PINs with public AI tools.'],
    },
  },
  {
    id: 'les-ai-3',
    moduleId: 'mod-ai-prompting',
    slug: 'ai-for-study-cv-small-business',
    title: 'AI as a Study Coach, Career Helper & Small-Business Assistant',
    summary: 'Use AI to practice interviews, simplify tough lessons, and draft business flyers—while keeping your own voice.',
    durationMinutes: 7,
    sortOrder: 3,
    recommendedPaths: ['apply', 'beginner', 'build', 'explore'],
    skills: ['Study Workflows', 'Career Prep', 'Small Business Marketing'],
    content: {
      objective: 'Apply AI responsibly to summarize notes, rehearse job interviews, and brainstorm small-business ideas.',
      explanation: [
        'Used wisely, AI is a **24/7 personal tutor**: paste your own study notes and ask *"Quiz me with 5 multiple-choice questions and give me hints when I miss one"*—just like Sparky inside DigiSpark!',
        'For careers and small businesses, ask AI to **proofread your CV**, run a **mock job interview**, or draft **polite customer WhatsApp messages**—then always edit the output into your own genuine voice.',
      ],
      narrationScript:
        'Use AI as a personal coach to quiz you on your notes, rehearse job interviews, and polish small-business messages—always editing the final draft so it sounds genuinely like you.',
      media: { imageUrl: '/media/mod-ai-prompting.jpg', imageAlt: 'AI Study and Business Assistant', videoTitle: 'AI for Study & Careers', captions: 'Practical AI workflows for learning, CVs, and small businesses.' },
      pathExamples: {
        explore: 'Ask AI to turn your vocabulary list into a fun story or matching game!',
        build: 'Use AI to check your grammar and explain why a math step works.',
        apply: 'Run a 5-question mock job interview with AI before a real interview.',
        beginner: 'Ask AI to polish a polite customer announcement for your shop or community group.',
      },
      simulation: {
        type: 'email-composer',
        title: 'Polish an AI-Assisted Customer Email',
        instructions: 'Review the draft, make sure it sounds human and polite, and attach only the safe PDF catalog.',
        touchAlternativeNote: 'Select the clearest subject, polite body, and safe PDF.',
        data: { defaultTo: 'customers@localbakery.zm', attachments: [{ id: 'a1', name: 'Bakery_Price_List.pdf', safe: true }, { id: 'a2', name: 'Order_Form.exe', safe: false }] },
      },
      guidedPractice: { steps: ['Take a short paragraph you wrote and ask AI to suggest clearer wording.', 'Compare the AI edit with your own voice and keep only what feels authentic.'], hints: ['Your own real experiences and voice are what teachers and employers value most!'] },
      independentChallenge: { prompt: 'List one way AI can help you learn faster without doing the thinking for you.', checklist: ['Chose an active learning use (quizzing, feedback, analogies)'], sampleSolution: 'I paste my revision notes and ask AI to test me with hints rather than writing my essay for me.' },
      quiz: mkQuickQuiz(
        'q-ai-3',
        ['What is the smartest way to use AI for school or college studying?', ['Ask it to explain confusing concepts simply and quiz you on your own notes', 'Copy and paste its essay word-for-word without reading it', 'Let it take exams for you', 'Never check its math'], 0, 'Active learning builds real skills.', 'Using AI for explanations, analogies, and self-quizzing accelerates real understanding.'],
        ['After AI drafts a business message or cover letter, what should you always do?', ['Review it for accuracy and edit it into your own authentic voice', 'Send it immediately without reading', 'Leave placeholder brackets like [INSERT NAME]', 'Add fake qualifications'], 0, 'Always review and personalize.', 'Editing ensures accuracy, removes placeholders, and keeps your genuine voice.']
      ),
      recap: ['Use AI for active quizzing, feedback, and brainstorming—never blind copy-pasting.', 'Always personalize and fact-check AI drafts before sharing.'],
    },
  },
  {
    id: 'les-ai-4',
    moduleId: 'mod-ai-prompting',
    slug: 'spotting-ai-deepfakes-voice-clones',
    title: 'Spotting AI Deepfakes, Fake Images & Voice-Cloning Scams',
    summary: 'Protect yourself and your family from realistic AI-generated voices, fake celebrity ads, and synthetic photos.',
    durationMinutes: 8,
    sortOrder: 4,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Deepfake Detection', 'AI Voice Defense', 'Media Literacy'],
    content: {
      objective: 'Recognize visual and audio clues of AI deepfakes and apply the Family Safe Word defense against AI voice-cloning scams.',
      explanation: [
        'Modern AI can generate realistic **fake photos**, **deepfake videos** of famous leaders promoting fake investments, and **cloned voices** of loved ones using just 10 seconds of audio from TikTok or Facebook!',
        'Spot visual AI clues: strange **fingers/hands**, garbled **background text**, unnatural **lip-sync**, or overly glossy skin. And to beat AI voice-cloning phone scams, agree on a secret **Family Safe Word** and always hang up and call your loved one back on their saved number!',
      ],
      narrationScript:
        'AI can now clone a human voice from just ten seconds of public video. Learn the visual clues of AI deepfakes and set up a secret Family Safe Word so no AI voice scam can ever trick your household.',
      media: { imageUrl: '/media/mod-ai-prompting.jpg', imageAlt: 'Spotting AI Deepfakes and Voice Clones', videoTitle: 'Deepfake & AI Voice Defense', captions: 'Spot fake AI videos and defend with a Family Safe Word.' },
      pathExamples: {
        explore: 'Look closely at hands, teeth, and signs in strange viral videos—AI often makes silly mistakes there!',
        build: 'Never trust a viral video of a famous person promising "free double money"—it is almost always a deepfake.',
        apply: 'Set a secret Family Safe Word today to defeat emergency AI voice-cloning calls.',
        beginner: 'If a panicked voice asks for urgent mobile money, hang up and call your relative’s normal number to verify.',
      },
      simulation: {
        type: 'phishing-inspector',
        title: 'AI Deepfake & Voice Scam Inspector',
        instructions: 'Evaluate each viral post or call scenario and mark whether it is Safe or an AI Scam/Phishing trap.',
        touchAlternativeNote: 'Tap Safe or Phishing for each scenario.',
        data: {
          messages: [
            { id: 'dfk1', sender: 'Sponsored Video Ad', subject: 'Celebrity Promises 500% Profit', body: 'A slightly robotic video of a famous news anchor tells you to deposit ZMW 1,000 into a secret crypto link today.', verdict: 'phishing', clue: 'Deepfake celebrity investment ads are a massive global scam.' },
            { id: 'dfk2', sender: 'Official School Portal', subject: 'Term Calendar PDF', body: 'Download the official term calendar directly from our verified school website.', verdict: 'safe', clue: 'Official verified channel with no urgency or money demand.' },
          ],
        },
      },
      guidedPractice: { steps: ['Choose a memorable Family Safe Word with your household.', 'Check 2 visual details (lip-sync, hands, background text) before sharing shocking viral videos.'], hints: ['Pause before forwarding shocking videos—checking first stops misinformation!'] },
      independentChallenge: { prompt: 'Explain to a family member how a 10-second social media video could be used in an AI voice scam and how your Safe Word stops it.', checklist: ['Explained voice cloning calmly', 'Agreed on a Family Safe Word'], sampleSolution: 'We agreed on a secret family word—if anyone calls crying for urgent money, we ask the word and call back on their real number.' },
      quiz: mkQuickQuiz(
        'q-ai-4',
        ['What is the strongest defense against an AI voice-cloning call sounding like a relative in an emergency?', ['Ask for your secret Family Safe Word, hang up, and call their real saved number', 'Send mobile money immediately before they hang up', 'Share your bank PIN to prove you care', 'Trust the voice because it sounds 100% real'], 0, 'An AI clone cannot know a private family code word.', 'Asking a secret safe word and calling back on their real number defeats AI voice cloning instantly.'],
        ['Which visual clue often exposes an AI-generated image or deepfake video?', ['Garbled background text, unnatural lip-sync, or extra/distorted fingers', 'Clear natural daylight', 'An official school logo on a real website', 'A normal PDF receipt'], 0, 'Look closely at text, hands, and mouth movement.', 'Distorted hands, gibberish background signs, and slightly off lip-sync are classic AI generation clues.']
      ),
      recap: ['Check hands, text, and lip-sync to spot AI deepfakes.', 'Use a secret Family Safe Word and callback check to beat AI voice scams.'],
    },
  },
  {
    id: 'les-ai-5',
    moduleId: 'mod-ai-prompting',
    slug: 'ethical-ai-boss-challenge',
    title: 'Ethical AI, Integrity & Fact-Checking Boss Challenge',
    summary: 'Put your AI literacy and prompt skills to the test in the AI Mastery Boss Battle.',
    durationMinutes: 7,
    sortOrder: 5,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Ethical AI', 'Academic Integrity', 'Critical Thinking'],
    content: {
      objective: 'Demonstrate ethical AI use, privacy hygiene, and deepfake defense across real-world scenarios.',
      explanation: [
        '**Ethical AI** means being honest about when you used AI as a helper, respecting copyright and privacy, never creating harmful deepfakes of others, and always keeping human judgment in charge.',
        'Ready to prove your AI Mastery? Defeat **Bot-007 (The Hallucination Trickster)** in the Boss Challenge below!',
      ],
      narrationScript:
        'Ethical AI puts honesty, privacy, and human judgment first. Put everything you learned in Module 13 together to defeat the Hallucination Trickster!',
      media: { imageUrl: '/media/mod-ai-prompting.jpg', imageAlt: 'Ethical AI Boss Challenge', videoTitle: 'Ethical AI Mastery', captions: 'Prove your AI literacy, privacy, and fact-checking mastery.' },
      pathExamples: {
        explore: 'Be honest and kind with technology—never make fake embarrassing pictures of classmates!',
        build: 'Cite your real sources and use AI to learn, not to cheat.',
        apply: 'Ethical AI habits protect your reputation in university and the workplace.',
        beginner: 'Combine AI speed with human wisdom and verification for the best results.',
      },
      simulation: {
        type: 'boss-battle',
        title: 'AI Literacy & Ethics Boss Challenge',
        instructions: 'Defeat all 3 AI traps using smart prompting, privacy, and verification!',
        touchAlternativeNote: 'Tap the wisest answer in each round.',
        data: {
          bossName: 'Bot-007 (The Hallucination Trickster)',
          rounds: [
            { prompt: 'AI cites a 2024 law you have never heard of for a school report. What do you do?', options: ['Verify the law on an official government/legal website before using it', 'Copy it blindly because AI sounds confident', 'Invent another law to match it'], correctIndex: 0, damageText: 'Hallucination caught! Fact-checking always wins.' },
            { prompt: 'You want AI to help organize your family budget. What should you enter?', options: ['Use sample/rounded numbers with NO real bank account numbers or PINs', 'Paste your full bank login and NRC number', 'Upload photos of your debit card'], correctIndex: 0, damageText: 'Privacy protected! Never share real credentials with AI.' },
            { prompt: 'A viral video shows a famous figure offering ZMW 10,000 if you click a link and pay ZMW 100. What is it?', options: ['An AI deepfake scam—do not click or pay, and warn others!', 'A guaranteed real giveaway', 'An official bank update'], correctIndex: 0, damageText: 'AI Boss defeated! You are an Ethical AI Champion!' },
          ],
        },
      },
      guidedPractice: { steps: ['Review the 3 pillars of Ethical AI: Honesty, Privacy, Verification.'], hints: ['Human judgment is always the final decision-maker!'] },
      independentChallenge: { prompt: 'Write your personal 1-sentence Ethical AI Pledge.', checklist: ['Mentioned honesty or fact-checking'], sampleSolution: 'I will use AI to learn and create faster while always verifying facts and protecting privacy.' },
      quiz: mkQuickQuiz(
        'q-ai-5',
        ['Which behavior demonstrates ethical AI use?', ['Using AI to brainstorm and check grammar while verifying facts and writing in your own words', 'Creating fake humiliating videos of someone else', 'Submitting unverified AI text as original research', 'Pasting someone else’s private medical file into a public chatbot'], 0, 'Honesty, respect, and verification define ethical AI.', 'Ethical AI respects privacy, dignity, honesty, and fact-checking.'],
        ['Who is responsible for errors in a document drafted with AI help?', ['The human who reviewed and published it', 'Nobody', 'The internet router', 'The keyboard'], 0, 'Humans remain accountable for what they publish.', 'You are always responsible for checking and standing behind anything you send or publish.']
      ),
      recap: ['Ethical AI = Honesty + Privacy + Human Verification.', 'You mastered Module 13: AI & Prompting!'],
    },
  },

  // ================= MODULE 14: PRACTICAL CYBERSECURITY & WI-FI =================
  {
    id: 'les-cyb-1',
    moduleId: 'mod-cyber-networking',
    slug: 'password-managers-and-passkeys',
    title: 'Password Managers & Passkeys: Ending Weak Passwords Forever',
    summary: 'Stop reusing the same password everywhere by using passphrases, password managers, and modern Passkeys.',
    durationMinutes: 7,
    sortOrder: 1,
    recommendedPaths: ['build', 'apply', 'beginner', 'explore'],
    skills: ['Password Managers', 'Passkeys', 'Credential Security'],
    content: {
      objective: 'Explain why password reuse is dangerous and how Password Managers and Passkeys secure every account effortlessly.',
      explanation: [
        'If you use the same password on 10 websites and just ONE small site gets hacked, criminals use automated tools ("credential stuffing") to break into your email and bank with that exact password!',
        'A **Password Manager** (like Bitwarden, Google Password Manager, or Apple Passwords) remembers a unique, super-strong password for every site behind ONE memorable master passphrase. Even better, **Passkeys** let you sign in using your phone’s Fingerprint or Face ID—impossible for phishing websites to steal!',
      ],
      narrationScript:
        'Reusing the same password across websites is one of the biggest cyber risks. Discover how Password Managers remember unique strong passwords for you, and how modern Passkeys make phishing nearly impossible.',
      media: { imageUrl: '/media/mod-cyber-networking.jpg', imageAlt: 'Password Managers and Passkeys', videoTitle: 'Passwords & Passkeys Walkthrough', captions: 'End password reuse with Password Managers and Passkeys.' },
      pathExamples: {
        explore: 'Never use the same house key for every lock—give important accounts their own strong passphrase!',
        build: 'Enable your browser or phone’s built-in password manager so every school and personal account is unique.',
        apply: 'Passkeys use cryptographic keys bound to real domains, stopping fake login pages cold.',
        beginner: 'You only need to memorize ONE strong master passphrase when a password manager safely stores the rest.',
      },
      simulation: {
        type: 'password-lab',
        title: 'Master Passphrase Strength Lab',
        instructions: 'Build a long, memorable 14+ character passphrase for your password vault (never use your real password).',
        touchAlternativeNote: 'Tap example buttons or type a practice passphrase.',
        data: { sampleWeak: 'password123', sampleStrong: 'VictoriaFalls!Mango84Star' },
      },
      guidedPractice: { steps: ['Check if your email uses a completely unique password not used on any other site.', 'Look for "Passkeys" in your Google or Apple account security settings.'], hints: ['Length beats complexity: 4 random words + a number + symbol is easy to remember and hard to crack!'] },
      independentChallenge: { prompt: 'Design a practice 4-word passphrase pattern (do not share your real password).', checklist: ['At least 14 characters', 'Combines words, numbers, and a symbol'], sampleSolution: 'Zambezi-River-Mango-74!' },
      quiz: mkQuickQuiz(
        'q-cyb-1',
        ['Why is reusing the same password on every website so risky?', ['If one small website is breached, attackers try that same password on your email and bank', 'It slows down your mouse', 'Websites delete duplicate passwords', 'It uses more battery'], 0, 'Think about credential stuffing.', 'Password reuse lets a breach on one minor site compromise your most important accounts.'],
        ['Why are Passkeys (Fingerprint/Face ID login) even safer than traditional passwords?', ['They are cryptographically tied to the real website domain and cannot be typed into a fake phishing page', 'They are shorter than 4 characters', 'They work without a device', 'They are shared publicly'], 0, 'Passkeys automatically verify the true website domain.', 'Passkeys resist phishing because your device will never sign in on a fake lookalike domain.']
      ),
      recap: ['Give every critical account (especially email & banking) a unique password.', 'Use a Password Manager and enable Passkeys wherever supported.'],
    },
  },
  {
    id: 'les-cyb-2',
    moduleId: 'mod-cyber-networking',
    slug: 'authenticator-apps-and-2fa',
    title: 'Authenticator Apps & 2FA: Stronger Protection Than SMS Codes',
    summary: 'Upgrade from SMS codes to offline Authenticator Apps so SIM-swap scammers cannot break into your accounts.',
    durationMinutes: 7,
    sortOrder: 2,
    recommendedPaths: ['build', 'apply', 'beginner', 'explore'],
    skills: ['Two-Factor Authentication', 'Authenticator Apps', 'Backup Codes'],
    content: {
      objective: 'Compare SMS 2FA vs. Authenticator App 2FA and store emergency recovery codes safely.',
      explanation: [
        '**Two-Factor Authentication (2FA)** requires two proofs: something you **know** (your password) + something you **have** (a 6-digit code on your phone).',
        'While SMS codes help, a **SIM-swap scammer** can intercept SMS texts. An **Authenticator App** (Google Authenticator, Microsoft Authenticator, or Authy) generates fresh 6-digit codes every 30 seconds **100% offline**—even with no SIM signal! Always write down your **Backup Recovery Codes** on paper in a safe drawer.',
      ],
      narrationScript:
        'Two-Factor Authentication adds a powerful second lock to your accounts. Learn why offline Authenticator Apps beat SMS codes against SIM-swap attacks, and why saving backup recovery codes on paper keeps you safe.',
      media: { imageUrl: '/media/mod-cyber-networking.jpg', imageAlt: 'Authenticator Apps & 2FA', videoTitle: '2FA & Authenticator Apps Walkthrough', captions: 'Protect accounts with offline 2FA Authenticator Apps.' },
      pathExamples: {
        explore: '2FA is like needing BOTH a key AND a secret handshake to open your treehouse!',
        build: 'Turn on 2FA on your email and social media accounts today.',
        apply: 'Offline TOTP authenticator apps immune to SIM-swaps are standard across modern tech workplaces.',
        beginner: 'Always store the 8–10 printed recovery codes in a safe folder at home in case you ever replace your phone.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Account Security Strength Sorter',
        instructions: 'Sort each login method into Weak Protection, Good Protection, or Strongest Protection.',
        touchAlternativeNote: 'Tap each card and pick the matching security level.',
        data: {
          categories: ['Weak Protection', 'Good Protection', 'Strongest Protection'],
          items: [
            { id: 'fa1', label: 'Short reused password only (no 2FA)', answer: 'Weak Protection' },
            { id: 'fa2', label: 'Unique password + SMS 2FA code', answer: 'Good Protection' },
            { id: 'fa3', label: 'Unique password + Offline Authenticator App (2FA)', answer: 'Strongest Protection' },
            { id: 'fa4', label: 'Passkey (Fingerprint / Face ID)', answer: 'Strongest Protection' },
          ],
        },
      },
      guidedPractice: { steps: ['Open your primary email Security Settings and check if 2-Step Verification is ON.', 'Note where to save printed recovery codes safely offline.'], hints: ['Never approve a random 2FA login prompt you did not trigger yourself!'] },
      independentChallenge: { prompt: 'Explain why an Authenticator App still works even when your phone is in Airplane Mode.', checklist: ['Mentioned offline time-based code generation'], sampleSolution: 'Authenticator apps use a shared secret key and the current clock time to generate 6-digit codes without needing mobile signal.' },
      quiz: mkQuickQuiz(
        'q-cyb-2',
        ['Why is an Authenticator App safer than SMS codes for 2FA?', ['It generates codes offline on your device and cannot be hijacked by a SIM-swap attack', 'It emails your password to everyone', 'It removes the need for a screen lock', 'It only works on public Wi-Fi'], 0, 'Think about SIM-swap fraud.', 'Offline Authenticator Apps stay locked to your physical device even if your SIM number is swapped.'],
        ['What should you do if a 2FA login approval notification pops up on your phone when you are NOT trying to sign in?', ['Tap DENY immediately and change your password', 'Tap Approve to make it go away', 'Ignore it for a month', 'Share the code with a stranger'], 0, 'Someone else has your password and is trying to break in!', 'Denying unexpected 2FA prompts stops an active break-in and warns you to update your password.']
      ),
      recap: ['Enable 2FA on email, banking, and social accounts.', 'Prefer Authenticator Apps or Passkeys and store recovery codes safely.'],
    },
  },
  {
    id: 'les-cyb-3',
    moduleId: 'mod-cyber-networking',
    slug: 'securing-home-school-wifi-routers',
    title: 'Securing Home & School Wi-Fi Routers (WPA3 & Guest Networks)',
    summary: 'Lock down Wi-Fi routers by changing default admin passwords, enabling WPA2/WPA3, and separating guest Wi-Fi.',
    durationMinutes: 7,
    sortOrder: 3,
    recommendedPaths: ['build', 'apply', 'beginner', 'explore'],
    skills: ['Wi-Fi Security', 'Router Hardening', 'Guest Networks'],
    content: {
      objective: 'Apply 4 essential Wi-Fi router security steps to protect home, school, and small-office networks.',
      explanation: [
        'Your **Wi-Fi router** is the front door to every phone and computer in your home or school. Many routers ship with factory-default admin logins like `admin / admin`—attackers know these by heart!',
        'Follow the **4-Step Router Lock**: (1) Change the **Router Admin Password**, (2) set Wi-Fi encryption to **WPA2-AES or WPA3** (never open/WEP), (3) use a strong **Wi-Fi password**, and (4) turn on a separate **Guest Wi-Fi network** for visitors and smart TVs so they cannot reach your work computers.',
      ],
      narrationScript:
        'Your Wi-Fi router is the front gate of your home or school network. Protect it in four steps: change the factory admin password, turn on WPA2 or WPA3 encryption, set a strong Wi-Fi passphrase, and create a separate Guest network for visitors.',
      media: { imageUrl: '/media/mod-cyber-networking.jpg', imageAlt: 'Wi-Fi Router Security', videoTitle: 'Securing Wi-Fi Routers Walkthrough', captions: 'Harden home and school Wi-Fi routers in 4 simple steps.' },
      pathExamples: {
        explore: 'Never share your home Wi-Fi password publicly online!',
        build: 'Using WPA2/WPA3 encryption scrambles your Wi-Fi traffic so neighbors cannot spy on it.',
        apply: 'Isolating smart IoT gadgets and visitors onto a Guest SSID protects office laptops and files.',
        beginner: 'Check the sticker under your router, then ask your IT helper or ISP to help change the default admin password.',
      },
      simulation: {
        type: 'desktop-sandbox',
        title: 'Router Security Hardening Checklist',
        instructions: 'Complete the 3 essential steps to secure a home or school Wi-Fi router.',
        touchAlternativeNote: 'Tap each router security action to lock down the network.',
        data: {
          steps: [
            { id: 'r1', label: 'Change Default Router Admin Password', action: 'admin_pw', hint: 'Never leave factory admin/admin credentials active.' },
            { id: 'r2', label: 'Enable WPA2 / WPA3 Encryption', action: 'wpa3', hint: 'Scrambles wireless traffic against eavesdroppers.' },
            { id: 'r3', label: 'Enable Separate Guest Wi-Fi', action: 'guest_wifi', hint: 'Keeps visitor devices separate from work/school PCs.' },
          ],
        },
      },
      guidedPractice: { steps: ['Check whether your Wi-Fi shows a padlock icon (WPA2/WPA3) when connecting.', 'Ensure visitor devices use a Guest network when available.'], hints: ['Never leave a home or office Wi-Fi completely open without a password!'] },
      independentChallenge: { prompt: 'List the 4 router security settings every home or school office should check.', checklist: ['Admin password changed', 'WPA2/WPA3 enabled', 'Strong Wi-Fi password', 'Guest network separated'], sampleSolution: '1. Change default admin password, 2. Use WPA2/WPA3, 3. Strong Wi-Fi passphrase, 4. Separate Guest Wi-Fi.' },
      quiz: mkQuickQuiz(
        'q-cyb-3',
        ['Why should you change the default "admin/admin" login on a new Wi-Fi router?', ['Factory default passwords are publicly known and let attackers hijack your router settings', 'It makes the router heavier', 'It removes Wi-Fi signal', 'It changes your phone number'], 0, 'Attackers scan for default router logins first.', 'Changing the default admin password stops attackers from taking over your network DNS and traffic.'],
        ['What is the main security benefit of a separate "Guest Wi-Fi" network?', ['Visitors get internet access without being able to reach your private computers or printers', 'It uses zero electricity', 'It disables passwords', 'It slows down all websites'], 0, 'Think about isolating untrusted devices.', 'Guest Wi-Fi isolates visitor and IoT devices from your sensitive work or family devices.']
      ),
      recap: ['Change factory router admin passwords and enforce WPA2/WPA3 encryption.', 'Use a Guest Wi-Fi network to isolate visitors and smart gadgets.'],
    },
  },
  {
    id: 'les-cyb-4',
    moduleId: 'mod-cyber-networking',
    slug: 'ransomware-and-321-backup-rule',
    title: 'Ransomware Defense & The 3-2-1 Backup Rule',
    summary: 'Make your files untouchable against ransomware, theft, or broken hard drives using the 3-2-1 Backup Rule.',
    durationMinutes: 7,
    sortOrder: 4,
    recommendedPaths: ['build', 'apply', 'beginner', 'explore'],
    skills: ['Ransomware Defense', '3-2-1 Backup Rule', 'Data Recovery'],
    content: {
      objective: 'Explain how ransomware works and design a simple 3-2-1 backup plan for personal or school files.',
      explanation: [
        '**Ransomware** is nasty malware (often hidden in fake invoice attachments or pirated software) that locks/encrypts every file on your computer and demands money to unlock them.',
        'The #1 superpower that defeats ransomware AND broken laptops is the **3-2-1 Backup Rule**: keep **3 copies** of important files, on **2 different media** (e.g., laptop + USB drive), with **1 copy off-site/offline** (e.g., Cloud Drive or an unplugged backup drive stored safely)!',
      ],
      narrationScript:
        'Ransomware locks your files and demands payment, while a dropped laptop can erase years of work in one second. The 3-2-1 Backup Rule—three copies, two media types, one off-site—makes your files virtually invincible.',
      media: { imageUrl: '/media/mod-cyber-networking.jpg', imageAlt: '3-2-1 Backup Rule', videoTitle: 'Ransomware & 3-2-1 Backups', captions: 'Protect every important file with the 3-2-1 Backup Rule.' },
      pathExamples: {
        explore: 'Save your best school projects on your computer AND in the cloud so nothing ever gets lost!',
        build: 'Never download "free cracked/pirated" games or apps—they are the #1 carrier of ransomware.',
        apply: 'Keeping an offline/unplugged backup drive protects schools and small businesses even if ransomware hits.',
        beginner: 'Backing up family photos to both a USB drive and cloud storage gives total peace of mind.',
      },
      simulation: {
        type: 'file-organizer',
        title: 'Build a 3-2-1 Backup Strategy',
        instructions: 'Assign each backup copy to the right part of the 3-2-1 Backup Rule.',
        touchAlternativeNote: 'Tap each copy and assign it to the matching backup tier.',
        data: {
          folders: [
            { id: 'primary', label: 'Copy 1: Working Device (Laptop/Phone)' },
            { id: 'local', label: 'Copy 2: Unplugged Local USB / External Drive' },
            { id: 'offsite', label: 'Copy 3: Off-Site Encrypted Cloud Backup' },
          ],
          files: [
            { id: 'bk1', name: 'Active_School_Records.xlsx', correctFolder: 'primary' },
            { id: 'bk2', name: 'Weekly_USB_Snapshot.zip', correctFolder: 'local' },
            { id: 'bk3', name: 'Cloud_Drive_AutoBackup.pdf', correctFolder: 'offsite' },
          ],
        },
      },
      guidedPractice: { steps: ['Identify your 3 most irreplaceable folders (e.g. Photos, Schoolwork, Business Accounts).', 'Verify where Copy 2 and Copy 3 live today.'], hints: ['Unplug your backup USB drive after copying so ransomware cannot encrypt it too!'] },
      independentChallenge: { prompt: 'Sketch your personal 3-2-1 backup plan in 3 short lines.', checklist: ['Named Copy 1 (device)', 'Named Copy 2 (second medium)', 'Named Copy 3 (off-site/cloud)'], sampleSolution: 'Copy 1: Laptop. Copy 2: Unplugged USB drive at home. Copy 3: Google Drive cloud folder.' },
      quiz: mkQuickQuiz(
        'q-cyb-4',
        ['What does the "1" in the 3-2-1 Backup Rule stand for?', ['Keep at least 1 copy off-site (such as secure cloud storage or another location)', 'Use only 1 password', 'Back up only 1 file a year', 'Leave 1 USB plugged in forever'], 0, 'Off-site protects against fire, theft, or local ransomware.', 'One off-site copy ensures your data survives theft, fire, or local ransomware.'],
        ['Why should you unplug an external backup USB drive after finishing a backup?', ['So ransomware infecting your PC later cannot jump over and encrypt the backup drive too', 'Because USB drives run out of ink', 'To save Wi-Fi data', 'So the computer screen stays bright'], 0, 'Connected drives can be encrypted by ransomware.', 'An air-gapped (unplugged) backup drive stays completely safe if your PC is ever infected.']
      ),
      recap: ['Avoid pirated software and unknown attachments to block ransomware.', 'Follow 3-2-1: 3 copies, 2 media types, 1 off-site/offline.'],
    },
  },
  {
    id: 'les-cyb-5',
    moduleId: 'mod-cyber-networking',
    slug: 'cyber-incident-response-boss',
    title: 'Cyber Incident Response Boss Challenge',
    summary: 'Respond calmly and decisively to password leaks, rogue Wi-Fi, and ransomware scares.',
    durationMinutes: 7,
    sortOrder: 5,
    recommendedPaths: ['build', 'apply', 'beginner', 'explore'],
    skills: ['Incident Response', 'Cyber Hygiene', 'Calm Recovery'],
    content: {
      objective: 'Execute the right step-by-step response during common cybersecurity incidents.',
      explanation: [
        'Great defenders do not panic—they follow a calm checklist: **Disconnect** compromised machines from Wi-Fi, **Freeze/Change** affected passwords from a clean device, **Restore** from clean 3-2-1 backups, and **Report** fraud to official cyber authorities (ZICTA `7070` / Police `991`).',
        'In this **Cyber Incident Boss Challenge**, face down **CipherLock** across 3 realistic emergencies—a leaked password alert, a ransomware scare in a computer lab, and unknown devices on your Wi-Fi router!',
      ],
      narrationScript:
        'Put your Practical Cybersecurity and Wi-Fi skills to the test! Defeat three real-world cyber incidents with calm, decisive defense moves.',
      media: { imageUrl: '/media/mod-cyber-networking.jpg', imageAlt: 'Cyber Incident Response Boss', videoTitle: 'Cyber Defense Boss Challenge', captions: 'Defend your accounts, Wi-Fi, and backups calmly.' },
      pathExamples: {
        explore: 'Always tell a trusted adult or teacher right away if something strange happens on your screen!',
        build: 'Disconnecting an infected PC from Wi-Fi stops malware from spreading to other lab computers.',
        apply: 'Calm incident response (Isolate → Reset Passwords → Restore Backups → Report) is real IT security practice.',
        beginner: 'Having backups and 2FA turns a scary cyber scare into a calm 10-minute recovery.',
      },
      simulation: {
        type: 'boss-battle',
        title: 'Cyber Shield Incident Boss Challenge',
        instructions: 'Choose the best defensive response to neutralize all 3 cyber threats!',
        touchAlternativeNote: 'Tap the safest response in each round.',
        data: {
          bossName: 'CipherLock (The Network Intruder)',
          rounds: [
            { prompt: 'You get an alert that a website you used 2 years ago was breached. You reused that password on your email!', options: ['Change your email password immediately to a unique passphrase and turn on 2FA', 'Do nothing and hope nobody notices', 'Share your password on WhatsApp to ask friends'], correctIndex: 0, damageText: 'Account locked down! Unique passwords + 2FA stop credential stuffing.' },
            { prompt: 'A lab PC starts showing a suspicious ransomware lock screen. What is your first move?', options: ['Disconnect it from Wi-Fi/Ethernet immediately so it cannot spread, then notify IT/Teacher', 'Pay the ransom immediately', 'Plug in your backup USB drive to check it'], correctIndex: 0, damageText: 'Threat isolated! Unplugged 3-2-1 backups save the day.' },
            { prompt: 'You notice 5 unknown phones connected to your home Wi-Fi router.', options: ['Change the Wi-Fi password to a strong WPA2/WPA3 passphrase and update the router admin password', 'Turn off your TV', 'Delete your photos'], correctIndex: 0, damageText: 'Network secured! You mastered Module 14!' },
          ],
        },
      },
      guidedPractice: { steps: ['Review the 4-word incident checklist: Isolate, Reset, Restore, Report.'], hints: ['Never pay ransomware—restoring from clean backups is safer and denies criminals profit.'] },
      independentChallenge: { prompt: 'Check one account today and upgrade it with a unique passphrase + 2FA.', checklist: ['Updated at least one password or enabled 2FA'], sampleSolution: 'I updated my main email password and turned on Authenticator App 2FA.' },
      quiz: mkQuickQuiz(
        'q-cyb-5',
        ['What is the very first step if a computer appears infected with spreading malware on a school or office network?', ['Disconnect it from Wi-Fi/Ethernet to isolate it and alert the teacher/IT admin', 'Plug in all backup drives', 'Email the suspicious file to coworkers', 'Turn up the volume'], 0, 'Isolation stops malware from spreading to other devices.', 'Disconnecting immediately contains the incident and protects the rest of the network.'],
        ['When changing passwords after a breach, which device should you use?', ['A known clean, uninfected device (like your updated phone)', 'The infected computer', 'A stranger’s unlocked phone', 'An open public cybercafe PC'], 0, 'An infected PC could have a keylogger.', 'Always change compromised passwords from a clean, trusted device.']
      ),
      recap: ['Isolate, Reset from a clean device, Restore from 3-2-1 backups, and Report.', 'You mastered Module 14: Practical Cybersecurity & Wi-Fi!'],
    },
  },

  // ================= MODULE 15: DIGITAL DESIGN, PHOTO & VIDEO =================
  {
    id: 'les-des-1',
    moduleId: 'mod-digital-design',
    slug: 'visual-design-contrast-fonts-color',
    title: 'Visual Design Foundations: Contrast, Alignment, Fonts & Color',
    summary: 'Make every poster, slide, and flyer look clean and professional using 4 timeless design rules.',
    durationMinutes: 7,
    sortOrder: 1,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Visual Hierarchy', 'Color Contrast', 'Typography', 'Clean Layout'],
    content: {
      objective: 'Apply Contrast, Alignment, White Space, and a 2-Font limit to create readable, attractive designs.',
      explanation: [
        'Great design is NOT about cramming 10 colors and 6 fancy fonts onto one page! Professional designers follow **4 simple rules**: (1) **High Contrast** (dark text on light background or white text on deep color), (2) **Max 2 Fonts** (one bold heading font + one clean body font), (3) **Consistent Alignment**, and (4) **Generous White Space** so the eye can breathe!',
        'Whether you are building a school slide deck, a church notice, or a business flyer, strong **Visual Hierarchy** guides the viewer’s eye from the big main headline straight to the date, venue, and next action in 3 seconds.',
      ],
      narrationScript:
        'Welcome to Digital Design, Photography, and Short Video! Great design is simple and clear: use strong color contrast, stick to two clean fonts, align your elements neatly, and leave breathing room around your text.',
      media: { imageUrl: '/media/mod-digital-design.jpg', imageAlt: 'Digital Design Foundations', videoTitle: '4 Rules of Clean Design', captions: 'Master Contrast, Alignment, White Space, and 2-Font harmony.' },
      pathExamples: {
        explore: 'Yellow text on a white background is super hard to read—dark text on light paper pops right off the page!',
        build: 'Clean slides with 1 big message per slide always earn higher marks than crowded walls of tiny text.',
        apply: 'Applying contrast and 2-font rules makes small-business flyers look agency-designed in minutes.',
        beginner: 'Less is more: pick 1 main brand color, 1 accent color, and plenty of clean space.',
      },
      simulation: {
        type: 'slide-builder',
        title: 'Clean Poster & Slide Layout Studio',
        instructions: 'Choose a clear headline, concise bullets, and high-contrast theme for your event slide.',
        touchAlternativeNote: 'Tap layout options to build a clean, high-contrast slide.',
        data: { topic: 'Community Digital Skills Day' },
      },
      guidedPractice: { steps: ['Look at any poster around you and check if the main headline is readable from 2 meters away.', 'Limit your next slide or flyer to 2 fonts and 2 main colors.'], hints: ['If everything is BIG and BOLD, nothing stands out—make only the #1 message biggest!'] },
      independentChallenge: { prompt: 'Sketch a 3-part flyer layout (Big Headline, Key Date/Location, Clear Call-to-Action) with strong contrast.', checklist: ['1 clear headline', 'High contrast colors', 'Uncluttered white space'], sampleSolution: 'Deep teal header with bold white headline "Free ICT Workshop", crisp white body with Saturday 10:00 AM details, and amber CTA badge.' },
      quiz: mkQuickQuiz(
        'q-des-1',
        ['Which color combination gives the best readability for a poster headline?', ['Dark navy text on a clean white background', 'Light yellow text on a white background', 'Neon green text on bright red', 'Grey text on slightly darker grey'], 0, 'Strong contrast makes text effortless to read.', 'High contrast between text and background is essential for readability and accessibility.'],
        ['How many different font families should a clean flyer or presentation normally use?', ['At most 2 (one for headings, one for body text)', 'At least 7 different decorative fonts', 'A different font for every single word', 'Only tiny italic script'], 0, 'Consistency looks professional.', 'Using 1–2 complementary fonts keeps designs unified and easy to scan.']
      ),
      recap: ['Follow the 4 rules: High Contrast, Max 2 Fonts, Neat Alignment, Generous White Space.'],
    },
  },
  {
    id: 'les-des-2',
    moduleId: 'mod-digital-design',
    slug: 'creating-posters-flyers-social-graphics',
    title: 'Creating Posters, Event Flyers & Social Media Graphics',
    summary: 'Structure an irresistible event flyer or product post with Who, What, When, Where, and a clear Call-to-Action.',
    durationMinutes: 7,
    sortOrder: 2,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Flyer Layout', 'Visual Hierarchy', 'Social Graphics'],
    content: {
      objective: 'Structure a complete event or business graphic with clear hierarchy and accurate contact details.',
      explanation: [
        'Before opening Canva, PowerPoint, or any design app, write down the **5Ws**: **What** is happening, **When** (date & time), **Where** (venue/link), **Who** it is for, and **How to act** (phone/website/QR code).',
        'Size your canvas to match where it will be shared: **Square (1080×1080)** for WhatsApp/Instagram posts, **Vertical (1080×1920)** for Status/Stories, and **A4 Portrait** for printed noticeboard flyers!',
      ],
      narrationScript:
        'Every effective poster or social graphic answers five clear questions: What, When, Where, Who, and How to act—sized cleanly for WhatsApp, Instagram, or printed noticeboards.',
      media: { imageUrl: '/media/mod-digital-design.jpg', imageAlt: 'Event Flyer and Social Graphics', videoTitle: 'Poster & Social Graphic Design', captions: 'Plan your 5Ws and choose the right canvas size.' },
      pathExamples: {
        explore: 'Design a fun birthday or school-club poster with big readable text!',
        build: 'Square graphics look crisp in WhatsApp school groups without getting cropped.',
        apply: 'Checking phone numbers and dates twice before exporting saves costly printing mistakes.',
        beginner: 'Start from a clean free template and swap in your own headline, photo, and details.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Choose the Right Graphic Canvas Size',
        instructions: 'Match each sharing destination to the best layout format.',
        touchAlternativeNote: 'Tap each destination and choose the best canvas format.',
        data: {
          categories: ['Square (1:1)', 'Vertical Story (9:16)', 'Landscape / Print (16:9 or A4)'],
          items: [
            { id: 'dg1', label: 'WhatsApp Group / Instagram Feed Post', answer: 'Square (1:1)' },
            { id: 'dg2', label: 'WhatsApp Status / TikTok / Reels Cover', answer: 'Vertical Story (9:16)' },
            { id: 'dg3', label: 'Classroom Projector Presentation Slide', answer: 'Landscape / Print (16:9 or A4)' },
            { id: 'dg4', label: 'Printed School Noticeboard Flyer', answer: 'Landscape / Print (16:9 or A4)' },
          ],
        },
      },
      guidedPractice: { steps: ['Draft the 5Ws for a real or imaginary community event.', 'Proofread the date, time, and contact info twice before saving as PNG or PDF.'], hints: ['Export print flyers as PDF and WhatsApp graphics as crisp PNG/JPG!'] },
      independentChallenge: { prompt: 'List the 5 essential pieces of information every event flyer must include.', checklist: ['What, When, Where, Who, and Call-to-Action'], sampleSolution: 'What: Free Coding Club; When: Sat 10 AM; Where: School Library; Who: Ages 10–18; Action: Register with Teacher Banda.' },
      quiz: mkQuickQuiz(
        'q-des-2',
        ['Which detail is most often accidentally forgotten on beginner event flyers?', ['The exact date, time, venue, or how to register/contact', 'Adding 8 emojis', 'Making the background neon', 'Using 5 different fonts'], 0, 'Always check the 5Ws!', 'Missing dates, venues, or contact info stops readers from attending.'],
        ['Which format is best for sending a flyer to a print shop?', ['High-resolution PDF', 'A blurry screenshot', 'A .txt file', 'An audio clip'], 0, 'PDF keeps sharp edges and exact page dimensions.', 'PDF preserves fonts, margins, and crisp print quality.']
      ),
      recap: ['Include the 5Ws and proofread dates/numbers before exporting.', 'Match canvas orientation to WhatsApp, Stories, Slides, or Print.'],
    },
  },
  {
    id: 'les-des-3',
    moduleId: 'mod-digital-design',
    slug: 'smartphone-photography-lighting-framing',
    title: 'Smartphone Photography: Lighting, Rule of Thirds & Sharp Focus',
    summary: 'Take studio-clean photos for school projects, IDs, and products using only a smartphone and natural light.',
    durationMinutes: 7,
    sortOrder: 3,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Mobile Photography', 'Lighting', 'Composition'],
    content: {
      objective: 'Capture crisp, well-lit smartphone photos using lens care, window light, tap-to-focus, and the Rule of Thirds.',
      explanation: [
        'The #1 secret to sharper smartphone photos takes 2 seconds: **gently wipe the camera lens** with a soft cloth (fingerprints make photos look foggy!).',
        'Next, **put the light in front of your subject** (facing a window or soft outdoor shade—avoid harsh midday overhead shadows or shooting straight into the bright sun), turn on **Camera Gridlines** for the **Rule of Thirds**, and **tap your subject on screen** to lock sharp focus before pressing capture!',
      ],
      narrationScript:
        'You do not need an expensive camera to take stunning photos! Wipe your phone lens gently, face your subject toward soft window light, turn on camera gridlines for balanced framing, and tap the screen to lock sharp focus.',
      media: { imageUrl: '/media/mod-digital-design.jpg', imageAlt: 'Smartphone Photography Tips', videoTitle: 'Smartphone Photography Walkthrough', captions: 'Wipe the lens, use window light, and tap to focus.' },
      pathExamples: {
        explore: 'Turn on the 3×3 camera grid and place your pet or flower where two lines cross!',
        build: 'Taking clean, bright photos of science models makes your presentations look awesome.',
        apply: 'Crisp product photography on a tidy background dramatically increases trust for small online shops.',
        beginner: 'Holding your phone steady with both hands and tapping the face on screen stops blurry photos instantly.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Photo Pro vs. Common Mistake Sorter',
        instructions: 'Sort each photography habit into Pro Technique or Common Mistake.',
        touchAlternativeNote: 'Tap each card and choose Pro Technique or Common Mistake.',
        data: {
          categories: ['Pro Technique', 'Common Mistake'],
          items: [
            { id: 'ph1', label: 'Wipe lens gently and face subject toward soft window light', answer: 'Pro Technique' },
            { id: 'ph2', label: 'Tap subject on screen to lock focus and hold steady with both hands', answer: 'Pro Technique' },
            { id: 'ph3', label: 'Place bright midday sun directly behind the person’s head (dark silhouette)', answer: 'Common Mistake' },
            { id: 'ph4', label: 'Pinch-zoom 10x digitally instead of stepping closer', answer: 'Common Mistake' },
          ],
        },
      },
      guidedPractice: { steps: ['Wipe your phone lens and turn on Gridlines in Camera Settings.', 'Take one well-lit photo near a window and compare it with a backlit photo.'], hints: ['Stepping physically closer always gives sharper detail than digital pinch-zoom!'] },
      independentChallenge: { prompt: 'Take a crisp photo of a book or desk item near window light with a tidy background.', checklist: ['Wiped lens', 'Used soft front/side lighting', 'Tapped to focus'], sampleSolution: 'Placed the book near a bright window, cleared clutter behind it, and tapped to focus sharply.' },
      quiz: mkQuickQuiz(
        'q-des-3',
        ['Why do smartphone photos often look hazy or streaky at night?', ['Fingerprints and smudges on the camera lens', 'Too much battery charge', 'Airplane mode is off', 'Dark mode is enabled'], 0, 'Phones live in pockets and hands all day!', 'A quick gentle wipe of the camera lens removes oils and restores crisp clarity.'],
        ['When taking a portrait indoors, where should the window light be?', ['In front of or slightly to the side of the person’s face', 'Directly behind the person’s back', 'Completely covered in darkness', 'Flashing strobe lights'], 0, 'Light on the face makes expressions bright and clear.', 'Front or side window light illuminates the subject evenly without dark silhouettes.']
      ),
      recap: ['Wipe the lens, face soft light, step closer instead of zooming, and tap to focus.'],
    },
  },
  {
    id: 'les-des-4',
    moduleId: 'mod-digital-design',
    slug: 'short-video-storytelling-audio-captions',
    title: 'Short-Video Creation: Clear Audio, Stability & Captions',
    summary: 'Record engaging educational or business short videos with crisp audio, steady framing, and accessible captions.',
    durationMinutes: 7,
    sortOrder: 4,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Short-Video Production', 'Audio Clarity', 'Video Captions'],
    content: {
      objective: 'Plan and record a 30–60 second video with clear audio, steady framing, and accessible on-screen captions.',
      explanation: [
        'Viewers forgive an average camera, but they immediately click away from **bad, windy, or echoey audio**! Record in a quiet room (curtains and pillows reduce echo!), keep the phone close to your voice, and rest your phone on a stack of books or tripod so the shot stays rock-steady.',
        'Structure every short video with **Hook (first 3 seconds) → 1 Clear Tip → Call-to-Action**, and add **Captions** so people watching on mute or with hearing differences can follow every word!',
      ],
      narrationScript:
        'Great short videos rely on three secrets: clear quiet audio, steady framing, and readable captions so everyone—including viewers watching on mute—understands your message.',
      media: { imageUrl: '/media/mod-digital-design.jpg', imageAlt: 'Short Video Production', videoTitle: 'Short-Video Creation Walkthrough', captions: 'Master Hook-Tip-Action structure, clear audio, and captions.' },
      pathExamples: {
        explore: 'Make a 30-second book review or science experiment explainer!',
        build: 'Adding captions makes school video projects inclusive and easy to understand.',
        apply: 'Short 45-second product demos with clean voiceover help local businesses reach customers effortlessly.',
        beginner: 'Prop your phone against two books at eye level so your hands stay free and the video never shakes.',
      },
      simulation: {
        type: 'code-debugger',
        title: 'Order a Winning 45-Second Video Script',
        instructions: 'Arrange the 4 short-video production steps in the best logical order.',
        touchAlternativeNote: 'Tap Up/Down buttons to order the video workflow cleanly.',
        data: {
          initialOrder: [
            { id: 'v3', text: '3. Record steady video in a quiet, well-lit space' },
            { id: 'v1', text: '1. Plan your 3-second Hook, 1 clear tip, and closing' },
            { id: 'v4', text: '4. Trim pauses, add readable captions, and export' },
            { id: 'v2', text: '2. Wipe lens, prop phone at eye level, and test audio' },
          ],
          correctOrderIds: ['v1', 'v2', 'v3', 'v4'],
        },
      },
      guidedPractice: { steps: ['Write a 3-sentence script (Hook, Tip, Closing) for a 30-second video.', 'Test recording 5 seconds first and listen back to check audio clarity.'], hints: ['Record horizontal (landscape) for YouTube/classrooms, vertical for Stories/Reels!'] },
      independentChallenge: { prompt: 'Draft a 30-second video script teaching one DigiSpark online safety tip.', checklist: ['Clear 3-second Hook', 'One actionable tip', 'Short closing'], sampleSolution: 'Hook: Never lose your WhatsApp! Tip: Open Settings -> Account -> Two-Step Verification and set a 6-digit PIN. Closing: Share this tip with family!' },
      quiz: mkQuickQuiz(
        'q-des-4',
        ['Why should you add on-screen captions to short educational or business videos?', ['They make videos accessible to deaf/hard-of-hearing viewers AND people watching on mute', 'They make the file 100x bigger', 'They mute the microphone', 'They remove color'], 0, 'Many people watch mobile videos with sound off!', 'Captions boost accessibility, comprehension, and engagement for everyone.'],
        ['What is the easiest zero-cost way to reduce echo and wind noise when recording on a phone?', ['Record indoors in a quiet room with soft furnishings and stay close to the microphone', 'Record next to a busy highway', 'Hold the phone 5 meters away', 'Cover the microphone with tape'], 0, 'Quiet indoor spaces absorb echo naturally.', 'Quiet rooms with curtains/soft surfaces and close mic distance deliver crisp voice audio.']
      ),
      recap: ['Clear audio + steady framing + captions make any smartphone video shine.'],
    },
  },
  {
    id: 'les-des-5',
    moduleId: 'mod-digital-design',
    slug: 'copyright-attribution-royalty-free',
    title: 'Copyright, Attribution & Royalty-Free Media Safety',
    summary: 'Respect creators’ work, avoid copyright takedowns, and find legal Creative Commons & royalty-free photos and music.',
    durationMinutes: 6,
    sortOrder: 5,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Copyright Ethics', 'Creative Commons', 'Attribution'],
    content: {
      objective: 'Distinguish copyrighted material from Creative Commons / royalty-free media and credit creators properly.',
      explanation: [
        'Just because a photo or song appears on Google Images or YouTube does **NOT** mean it is free to copy! Most online images, songs, and videos are protected by **Copyright**—using them without permission can get your school project flagged or your business page taken down.',
        'Instead, shoot your **own photos**, or use **Creative Commons (CC)** / **Royalty-Free** libraries (like Unsplash, Pexels, Wikimedia Commons, or Pixabay) and give clear **attribution** (*"Photo by [Name] via Wikimedia Commons, CC BY"*).',
      ],
      narrationScript:
        'Respecting digital creators protects you from copyright takedowns. Use your own photos or legal Creative Commons and royalty-free libraries, and always credit the original creator.',
      media: { imageUrl: '/media/mod-digital-design.jpg', imageAlt: 'Copyright and Creative Commons', videoTitle: 'Copyright & Attribution Walkthrough', captions: 'Use royalty-free media legally and credit creators.' },
      pathExamples: {
        explore: 'Just like you put your name on your drawing, always credit other artists when you use their free pictures!',
        build: 'Using Wikimedia Commons or your own photos keeps school projects 100% honest and legal.',
        apply: 'Commercial business flyers must use properly licensed or original photos and music to avoid legal claims.',
        beginner: 'Never grab watermarked stock photos—choose free royalty-free sites or snap your own photo.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Legal Media vs. Copyright Risk Sorter',
        instructions: 'Sort each media choice into Safe & Legal or Copyright Risk.',
        touchAlternativeNote: 'Tap each card and choose Safe & Legal or Copyright Risk.',
        data: {
          categories: ['Safe & Legal', 'Copyright Risk'],
          items: [
            { id: 'cp1', label: 'A photo you snapped yourself on your smartphone', answer: 'Safe & Legal' },
            { id: 'cp2', label: 'A Creative Commons photo with proper creator attribution', answer: 'Safe & Legal' },
            { id: 'cp3', label: 'A random copyrighted movie song added to a commercial ad', answer: 'Copyright Risk' },
            { id: 'cp4', label: 'A watermarked paid stock photo cropped to hide the watermark', answer: 'Copyright Risk' },
          ],
        },
      },
      guidedPractice: { steps: ['Practice writing a 1-line attribution credit for a Creative Commons image.'], hints: ['Check the license badge (CC0, CC BY, Royalty-Free) before downloading!'] },
      independentChallenge: { prompt: 'List 2 safe ways to get legal images for a school slide or business poster.', checklist: ['Included original photos or licensed royalty-free/CC sources'], sampleSolution: '1. Take my own well-lit smartphone photo. 2. Download a Creative Commons image and credit the creator.' },
      quiz: mkQuickQuiz(
        'q-des-5',
        ['If you find an image on Google Search, is it automatically free to use on a business flyer?', ['No — most images online are copyrighted unless explicitly licensed for reuse', 'Yes — everything on Google is free', 'Only if you crop out the watermark', 'Only on weekends'], 0, 'Search engines index copyrighted work too.', 'Always verify the usage license or use original/royalty-free media.'],
        ['What does "Attribution" mean when using a Creative Commons photo?', ['Giving clear credit to the original creator and license', 'Deleting the creator’s name', 'Charging the creator money', 'Changing the file extension'], 0, 'Credit the author!', 'Attribution properly credits the photographer, artist, or musician.']
      ),
      recap: ['Use original photos or licensed Creative Commons / royalty-free media and credit creators.', 'You mastered Module 15: Digital Design, Photo & Short-Video!'],
    },
  },

  // ================= MODULE 16: WEB BUILDING & BEGINNER CODING =================
  {
    id: 'les-web-1',
    moduleId: 'mod-web-coding',
    slug: 'how-websites-work-domains-hosting-https',
    title: 'How Websites Work: Domains, Hosting, Browsers & HTTPS',
    summary: 'Understand the building blocks of every website—domain names, web servers, browsers, and secure HTTPS.',
    durationMinutes: 7,
    sortOrder: 1,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Web Architecture', 'Domains & DNS', 'Web Hosting', 'HTTPS'],
    content: {
      objective: 'Explain the roles of a Domain Name, DNS, Web Hosting Server, Browser, and HTTPS certificate.',
      explanation: [
        'Every website works like a shop: the **Domain Name** (like `techlessons.lamtoninvestments.com`) is the street address, **DNS** is the global phonebook turning that name into an IP number, **Web Hosting** (like a VPS server) is the building storing the HTML/CSS/JS files, and your **Browser** fetches and draws those files on screen!',
        '**HTTPS** (the padlock) encrypts traffic between your browser and the hosting server so nobody on the Wi-Fi can read your login or forms.',
      ],
      narrationScript:
        'Welcome to Web Building and Beginner Coding! Every website combines four simple pieces: a Domain Name address, DNS phonebook lookup, a Web Hosting server storing the files, and your Browser drawing the page securely over HTTPS.',
      media: { imageUrl: '/media/mod-web-coding.jpg', imageAlt: 'How Websites Work', videoTitle: 'Domains, Hosting & Browsers Walkthrough', captions: 'See how domains, DNS, hosting servers, and HTTPS connect.' },
      pathExamples: {
        explore: 'Think of a domain name as a house address and the web server as the house holding all the pictures and games!',
        build: 'Understanding domains and servers helps you launch school club websites safely.',
        apply: 'Knowing DNS A-records, VPS hosting, and Let’s Encrypt SSL lets you deploy real web apps to the world.',
        beginner: 'Seeing how domains and hosting work makes buying a business website clear and stress-free.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'Web Building Blocks Sorter',
        instructions: 'Match each web component to its job.',
        touchAlternativeNote: 'Tap each card and pick its matching web role.',
        data: {
          categories: ['Address & Lookup', 'Storage & Delivery', 'Viewing & Security'],
          items: [
            { id: 'wb1', label: 'Domain Name (e.g. digispark.org)', answer: 'Address & Lookup' },
            { id: 'wb2', label: 'DNS (Turns names into IP numbers)', answer: 'Address & Lookup' },
            { id: 'wb3', label: 'Web Hosting Server (Stores HTML/CSS/JS)', answer: 'Storage & Delivery' },
            { id: 'wb4', label: 'Web Browser & HTTPS SSL Padlock', answer: 'Viewing & Security' },
          ],
        },
      },
      guidedPractice: { steps: ['Look at the address bar of DigiSpark and spot https:// and the domain name.'], hints: ['Without HTTPS, traffic travels in plain text!'] },
      independentChallenge: { prompt: 'Explain the difference between a Domain Name and Web Hosting in one simple sentence.', checklist: ['Compared address vs. storage space'], sampleSolution: 'A domain name is your website’s address, while web hosting is the server computer that stores and serves your site files.' },
      quiz: mkQuickQuiz(
        'q-web-1',
        ['What is the job of a Web Hosting Server?', ['To store your website’s files and send them to visitors’ browsers 24/7', 'To charge your phone battery', 'To print paper flyers', 'To replace your keyboard'], 0, 'Hosting is where the website files live.', 'Web hosting servers store and deliver your HTML, CSS, JavaScript, and media files.'],
        ['What does DNS do when you type a website name into your browser?', ['Looks up the server’s IP address like an internet phonebook', 'Deletes your browser history', 'Translates English to French', 'Increases screen brightness'], 0, 'DNS = Domain Name System.', 'DNS translates human-friendly domain names into numeric IP addresses.']
      ),
      recap: ['Domain = address, DNS = phonebook, Hosting = server, Browser = viewer, HTTPS = encryption.'],
    },
  },
  {
    id: 'les-web-2',
    moduleId: 'mod-web-coding',
    slug: 'html-structure-first-webpage',
    title: 'Building Your First Webpage with HTML Structure',
    summary: 'Learn core HTML tags (h1, p, a, img, ul) that give every webpage its skeleton and accessibility.',
    durationMinutes: 7,
    sortOrder: 2,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['HTML5 Basics', 'Semantic Tags', 'Web Accessibility'],
    content: {
      objective: 'Identify core HTML tags (`<h1>`, `<p>`, `<a>`, `<img>`, `<ul>`) and explain why semantic HTML helps accessibility.',
      explanation: [
        '**HTML (HyperText Markup Language)** is the skeleton of every webpage! It uses matching tags like `<h1>My Portfolio</h1>` for main headings, `<p>Hello world!</p>` for paragraphs, `<a href="...">Visit</a>` for links, and `<img src="..." alt="Description">` for images.',
        'Always include an **`alt` text description** on every `<img>` tag—screen readers read it aloud for visually impaired learners, and it displays if slow internet blocks the photo!',
      ],
      narrationScript:
        'HTML is the skeleton of the web! With just a handful of clean tags—headings, paragraphs, links, lists, and images with alt text—you can structure accessible webpages for anyone in the world.',
      media: { imageUrl: '/media/mod-web-coding.jpg', imageAlt: 'HTML Structure Tags', videoTitle: 'HTML Basics Walkthrough', captions: 'Build clean webpage skeletons with h1, p, a, ul, and img.' },
      pathExamples: {
        explore: 'HTML tags are like LEGO bricks—<h1> is the giant sign brick and <p> is the story brick!',
        build: 'Using proper <h1>, <h2>, and <button> tags makes your websites keyboard and screen-reader friendly.',
        apply: 'Clean semantic HTML improves accessibility and search-engine ranking (SEO).',
        beginner: 'Even if you use a website builder, knowing basic HTML helps you fix formatting glitches in seconds.',
      },
      simulation: {
        type: 'code-debugger',
        title: 'Assemble a Clean HTML Webpage',
        instructions: 'Order the 4 HTML sections from top to bottom to form a valid webpage.',
        touchAlternativeNote: 'Tap Up/Down buttons to put the HTML structure in order.',
        data: {
          initialOrder: [
            { id: 'h3', text: '<p>Welcome to my first webpage!</p>' },
            { id: 'h1', text: '<!doctype html><html><body>' },
            { id: 'h4', text: '</body></html>' },
            { id: 'h2', text: '<h1>Hello from DigiSpark</h1>' },
          ],
          correctOrderIds: ['h1', 'h2', 'h3', 'h4'],
        },
      },
      guidedPractice: { steps: ['Match each tag: <h1> (heading), <p> (paragraph), <a> (link), <img> (image).'], hints: ['Most HTML tags open with <tag> and close with </tag>!'] },
      independentChallenge: { prompt: 'Write 3 lines of HTML showing a heading, a short intro paragraph, and a link.', checklist: ['Used <h1>', 'Used <p>', 'Used <a>'], sampleSolution: '<h1>Chanda’s Tech Hub</h1>\n<p>I build clean websites and spreadsheets.</p>\n<a href="https://example.com">View Projects</a>' },
      quiz: mkQuickQuiz(
        'q-web-2',
        ['Which HTML tag creates the main top-level heading of a webpage?', ['<h1>', '<p>', '<br>', '<img>'], 0, 'H stands for Heading, 1 is the highest level.', '<h1> defines the primary page heading for both readers and screen readers.'],
        ['Why should every HTML <img> tag include an alt="..." attribute?', ['So screen readers can describe the image and it still makes sense if the image fails to load', 'To make the image spin', 'To increase file size', 'To change the website domain'], 0, 'Alt = alternative text description.', 'Alt text makes web images accessible and resilient on slow connections.']
      ),
      recap: ['HTML structures every webpage with semantic tags like <h1>, <p>, <a>, and <img> with alt text.'],
    },
  },
  {
    id: 'les-web-3',
    moduleId: 'mod-web-coding',
    slug: 'css-styling-and-responsive-design',
    title: 'Styling Pages with CSS & Mobile-First Responsive Design',
    summary: 'Bring webpages to life with CSS colors, fonts, spacing, and mobile-responsive layouts that fit every screen.',
    durationMinutes: 7,
    sortOrder: 3,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['CSS Basics', 'Responsive Design', 'Mobile-First Layout'],
    content: {
      objective: 'Explain how CSS styles HTML elements and why mobile-first responsive design is vital for phone users.',
      explanation: [
        'If HTML is the skeleton of a webpage, **CSS (Cascading Style Sheets)** is the paint, clothing, and layout! CSS rules like `color: #0f766e; font-size: 18px; border-radius: 12px;` control colors, spacing, and rounded cards.',
        'Because most learners browse on **smartphones**, modern websites use **Responsive Design** (flexible grids and Flexbox) so columns stack neatly on small phone screens without horizontal scrolling!',
      ],
      narrationScript:
        'CSS brings webpages to life with color, spacing, and mobile-first responsive layouts so every page looks crisp on both a pocket smartphone and a wide classroom monitor.',
      media: { imageUrl: '/media/mod-web-coding.jpg', imageAlt: 'CSS Styling & Responsive Design', videoTitle: 'CSS & Responsive Layouts', captions: 'Style pages with CSS and build mobile-first layouts.' },
      pathExamples: {
        explore: 'CSS lets you paint your webpage any color and round off corners like shiny app buttons!',
        build: 'Designing mobile-first ensures classmates on phones can read every button effortlessly.',
        apply: 'Flexbox, CSS Grid, and responsive breakpoints are the foundation of modern frontend development.',
        beginner: 'Knowing what CSS does helps you customize website themes and fix cramped text cleanly.',
      },
      simulation: {
        type: 'device-sorter',
        title: 'HTML vs. CSS vs. JavaScript Sorter',
        instructions: 'Sort each web feature into HTML (Structure), CSS (Style & Layout), or JavaScript (Interactivity).',
        touchAlternativeNote: 'Tap each card and pick HTML, CSS, or JavaScript.',
        data: {
          categories: ['HTML (Structure)', 'CSS (Style & Layout)', 'JavaScript (Interactivity)'],
          items: [
            { id: 'cs1', label: 'Headings, paragraphs, and links on the page', answer: 'HTML (Structure)' },
            { id: 'cs2', label: 'Colors, rounded corners, and mobile responsive grids', answer: 'CSS (Style & Layout)' },
            { id: 'cs3', label: 'Checking a quiz score and showing confetti on click', answer: 'JavaScript (Interactivity)' },
          ],
        },
      },
      guidedPractice: { steps: ['Resize your browser window from wide to narrow and notice how DigiSpark stacks cards cleanly!'], hints: ['Responsive design prevents tiny unreadable text on phones.'] },
      independentChallenge: { prompt: 'Explain the difference between HTML, CSS, and JavaScript using a house analogy.', checklist: ['Covered HTML, CSS, and JavaScript'], sampleSolution: 'HTML is the brick structure, CSS is the paint and furniture layout, and JavaScript is the electricity and smart switches.' },
      quiz: mkQuickQuiz(
        'q-web-3',
        ['What does "Responsive Web Design" mean?', ['A webpage automatically adapts its layout cleanly to phones, tablets, and desktop screens', 'The website only works on one brand of laptop', 'The page reloads every second', 'The site has no colors'], 0, 'Think about viewing a site on both a phone and a monitor.', 'Responsive layouts adapt grids and text smoothly to any screen size.'],
        ['Which web language controls colors, fonts, spacing, and card borders?', ['CSS', 'HTML', 'SQL', 'PDF'], 0, 'Cascading Style Sheets.', 'CSS controls all visual styling and layout presentation.']
      ),
      recap: ['HTML = Structure, CSS = Style & Responsive Layout, JavaScript = Interactivity.'],
    },
  },
  {
    id: 'les-web-4',
    moduleId: 'mod-web-coding',
    slug: 'beginner-python-variables-conditions-loops',
    title: 'Beginner Python Logic: Variables, Conditions & Loops',
    summary: 'Write clear beginner programming logic using variables, if/else decisions, and loops.',
    durationMinutes: 8,
    sortOrder: 4,
    recommendedPaths: ['explore', 'build', 'apply', 'beginner'],
    skills: ['Python Basics', 'Variables', 'If/Else Logic', 'Loops'],
    content: {
      objective: 'Use variables, if/else conditions, and loops to express clear step-by-step computer programs.',
      explanation: [
        'Programming is simply giving a computer clear instructions! Every language—including beginner-friendly **Python**—rests on 3 superpowers: **Variables** (labeled boxes storing data like `score = 85`), **Conditions** (`if score >= 80: print("Mastered!")`), and **Loops** (repeating a task automatically 10 or 1,000 times without getting tired!).',
        'Try writing and running your own mini Python-style script right inside the **DigiSpark Project Sandbox → Code Lab**!',
      ],
      narrationScript:
        'Every computer program is built from three friendly building blocks: variables that store information, if-else conditions that make smart decisions, and loops that repeat work accurately.',
      media: { imageUrl: '/media/mod-web-coding.jpg', imageAlt: 'Python Variables, Conditions & Loops', videoTitle: 'Beginner Python Logic Walkthrough', captions: 'Master variables, if/else decisions, and loops.' },
      pathExamples: {
        explore: 'A variable is like a labeled jar: `stars = 5` means the jar named stars holds the number 5!',
        build: 'Loops let a computer grade 500 quiz questions in less than a blink.',
        apply: 'Python is one of the world’s top languages for web apps, data science, automation, and AI.',
        beginner: 'Reading simple `if / else` logic builds crystal-clear problem-solving skills for any career.',
      },
      simulation: {
        type: 'code-debugger',
        title: 'Fix the Python Quiz Grader Script',
        instructions: 'Order the 4 Python lines so the program stores the score, checks mastery, and prints the result.',
        touchAlternativeNote: 'Tap Up/Down buttons to order the program steps.',
        data: {
          initialOrder: [
            { id: 'p3', text: 'if score >= 80:' },
            { id: 'p1', text: 'learner = "Thandiwe"' },
            { id: 'p4', text: '    print("Mastered!")' },
            { id: 'p2', text: 'score = 90' },
          ],
          correctOrderIds: ['p1', 'p2', 'p3', 'p4'],
        },
      },
      guidedPractice: { steps: ['Open Project Sandbox -> Code Lab and run a 3-line script with a variable and print().'], hints: ['Define a variable BEFORE you try to print or check it!'] },
      independentChallenge: { prompt: 'Write a 3-line Python snippet that stores your name, stores a score, and prints a greeting.', checklist: ['Created a variable', 'Used print()'], sampleSolution: 'name = "Kelvin"\nscore = 95\nprint(name)' },
      quiz: mkQuickQuiz(
        'q-web-4',
        ['In programming, what is a "variable"?', ['A named container that stores a value like a number or text', 'A broken computer cable', 'A type of virus', 'A Wi-Fi router'], 0, 'Think of a labeled storage box.', 'Variables store and label values so programs can use and update them.'],
        ['What is the main purpose of a "loop" in coding?', ['To repeat a set of instructions automatically without writing them over and over', 'To shut down the computer', 'To delete your screen', 'To change font color'], 0, 'Loops automate repetition.', 'Loops repeat actions cleanly and accurately across many items.']
      ),
      recap: ['Variables store data, Conditions (if/else) make choices, and Loops automate repetition.'],
    },
  },
  {
    id: 'les-web-5',
    moduleId: 'mod-web-coding',
    slug: 'debugging-and-web-launch-boss',
    title: 'Debugging Code & Launching Safely (Web & Coding Boss Challenge)',
    summary: 'Spot syntax bugs calmly and verify security checks before publishing any website or script.',
    durationMinutes: 7,
    sortOrder: 5,
    recommendedPaths: ['build', 'apply', 'beginner', 'explore'],
    skills: ['Debugging', 'Web Security Basics', 'Testing'],
    content: {
      objective: 'Diagnose common coding bugs calmly and apply essential safety checks before launching a webpage.',
      explanation: [
        'Every great programmer writes bugs—**debugging** is simply detective work! Read the error message calmly, check for **missing quotes, missing brackets, or typos in variable names**, and test one small change at a time.',
        'Before publishing any website: **never hardcode secret API keys or passwords** in frontend HTML/JS, enable **HTTPS**, and test your site on a **mobile phone screen**!',
      ],
      narrationScript:
        'Every programmer encounters bugs—debugging is calm detective work! Read error messages carefully, never expose secret keys in frontend code, and defeat the Syntax Bug Boss!',
      media: { imageUrl: '/media/mod-web-coding.jpg', imageAlt: 'Debugging & Web Launch Boss', videoTitle: 'Debugging & Launch Checklist', captions: 'Hunt bugs calmly and launch websites securely.' },
      pathExamples: {
        explore: 'Debugging is like finding one missing puzzle piece—never give up when an error pops up!',
        build: 'Reading the exact line number in an error message saves 90% of debugging time.',
        apply: 'Keeping secrets in server environment variables (never in public Git repos or frontend JS) is golden engineering.',
        beginner: 'Testing your work on a phone before sharing catches layout issues immediately.',
      },
      simulation: {
        type: 'boss-battle',
        title: 'Web & Coding Debugger Boss Challenge',
        instructions: 'Solve all 3 coding & web-launch challenges to master Module 16!',
        touchAlternativeNote: 'Tap the best engineering fix in each round.',
        data: {
          bossName: 'Syntax Gremlin',
          rounds: [
            { prompt: 'Your Python line `print("Hello DigiSpark)` throws a SyntaxError. What is missing?', options: ['The closing double quote `"` before the `)`', 'A new monitor', 'More RAM'], correctIndex: 0, damageText: 'Bug squashed! Always match opening and closing quotes.' },
            { prompt: 'Where should a website’s database password or private API key NEVER be placed?', options: ['Hardcoded inside public frontend HTML/JavaScript or committed to GitHub', 'Inside protected server environment configuration', 'In a secure vault'], correctIndex: 0, damageText: 'Secrets protected! Never expose keys in public client code.' },
            { prompt: 'Your webpage looks great on a laptop, but the text overflows off the right side on a phone. What fixes it?', options: ['Responsive CSS layout rules and flexible widths', 'Tell phone users to buy a desktop', 'Remove all text'], correctIndex: 0, damageText: 'Boss defeated! You mastered Module 16: Web Building & Coding!' },
          ],
        },
      },
      guidedPractice: { steps: ['Check the 3 launch rules: No hardcoded secrets, HTTPS enabled, tested on mobile.'], hints: ['Errors are clues, not failures!'] },
      independentChallenge: { prompt: 'List 2 things you check when a piece of code gives an error.', checklist: ['Read the error message / line number', 'Checked quotes, brackets, or spelling'], sampleSolution: 'I read the exact error line first and check for missing quotes, brackets, or misspelled variable names.' },
      quiz: mkQuickQuiz(
        'q-web-5',
        ['What is the #1 rule about secret API keys or database passwords in web development?', ['Never hardcode them in public frontend code or commit them to GitHub', 'Put them in the webpage title', 'Email them to visitors', 'Write them in CSS comments'], 0, 'Anyone can view frontend HTML/CSS/JS in their browser!', 'Secrets must stay safely on the server, never in client-side code or public repos.'],
        ['What should you do first when your code shows an error message?', ['Read the error message and line number carefully to locate the exact clue', 'Delete the entire project immediately', 'Restart the Wi-Fi router', 'Give up'], 0, 'Error messages point directly to the problem.', 'Reading error messages calmly is the fastest path to fixing bugs.']
      ),
      recap: ['Debug calmly by reading line numbers and checking quotes/spelling.', 'You mastered Module 16: Web Building & Beginner Coding!'],
    },
  },
];
