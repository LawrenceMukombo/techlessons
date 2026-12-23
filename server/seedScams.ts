import type { DatabaseSync } from 'node:sqlite';
import type { ScamCategoryId } from '../shared/types.js';

interface SeedScamStory {
  id: string;
  isAnonymous: boolean;
  authorDisplayName: string;
  category: ScamCategoryId;
  title: string;
  storyText: string;
  redFlags: string[];
  lessonLearned: string;
  amountLostHint: string;
  channel: string;
  likesCount: number;
  createdAt: string;
  comments: Array<{ id: string; author: string; isAnonymous: boolean; body: string }>;
}

export const SCAM_CATEGORIES: Array<{ id: ScamCategoryId; label: string; shortDesc: string }> = [
  { id: 'mobile_money', label: 'Mobile Money & SIM Swap', shortDesc: 'Wrong-transfer tricks, OTP theft & SIM hijacking' },
  { id: 'phishing_sms', label: 'Phishing Links & Fake SMS', shortDesc: 'Fake parcel alerts, bank warnings & cloned links' },
  { id: 'investment_crypto', label: 'Ponzi, Crypto & Quick-Cash', shortDesc: '"Double your money" groups & fake trading bots' },
  { id: 'job_scholarship', label: 'Fake Jobs & Scholarships', shortDesc: 'Upfront uniform, medical, or visa processing fees' },
  { id: 'romance_social', label: 'Romance & Account Hijack', shortDesc: 'Catfishing & hacked WhatsApp/Facebook emergencies' },
  { id: 'online_shopping', label: 'Fake Online Shops', shortDesc: 'Too-cheap gadgets & deposit-before-delivery traps' },
  { id: 'impersonation_gov', label: 'Bank, Police & Tax Impostors', shortDesc: 'Fake arrest bail calls & urgent authority threats' },
  { id: 'tech_support_ai', label: 'Tech Support & AI Voice Scams', shortDesc: 'Remote-access apps (AnyDesk) & AI voice cloning' },
];

export const SEEDED_SCAM_STORIES: SeedScamStory[] = [
  {
    id: 'scam-seed-01',
    isAnonymous: true,
    authorDisplayName: 'Anonymous Survivor',
    category: 'mobile_money',
    title: 'The "Wrong Mobile Money Transfer" SMS Trick',
    storyText:
      'I received a normal-looking SMS saying ZMW 1,800 had been deposited into my mobile money wallet. Two minutes later, a panicked man called crying that he accidentally sent his mother’s hospital money to my number and begged me to send it back immediately to a different number. Feeling sorry for him, I sent ZMW 1,800 without checking my real wallet balance. When I dialed the official USSD menu later, I realized the SMS was sent from a regular phone number—no money had ever entered my account.',
    redFlags: [
      'The SMS came from an ordinary 10-digit phone number instead of the official network sender ID.',
      'Extreme emotional urgency ("hospital emergency") to stop you from checking your real balance.',
      'Asking you to send the refund to a DIFFERENT number.',
    ],
    lessonLearned: 'Always check your real balance via the official USSD menu or official app—never trust an SMS screenshot or text alone.',
    amountLostHint: 'ZMW 1,800',
    channel: 'SMS & Phone Call',
    likesCount: 64,
    createdAt: '2026-11-10T09:15:00.000Z',
    comments: [
      {
        id: 'scam-cmt-01a',
        author: 'Chanda M.',
        isAnonymous: false,
        body: 'This exact trick was tried on my aunt last month! Checking *115# saved her immediately.',
      },
    ],
  },
  {
    id: 'scam-seed-02',
    isAnonymous: false,
    authorDisplayName: 'Kelvin B.',
    category: 'mobile_money',
    title: 'Fake Network "5G SIM Upgrade" Call That Drained My Wallet',
    storyText:
      'Someone called claiming to be from my mobile network’s technical desk, saying my SIM card would be deactivated at midnight unless I upgraded to 5G. They knew my full name and asked me to read back a 4-digit "upgrade verification code" that arrived by SMS. Seconds after I read it, my phone lost signal completely—they had swapped my SIM and emptied both my mobile money and linked bank app.',
    redFlags: [
      'Mobile networks NEVER ask you to read back an OTP or PIN over the phone.',
      'Artificial deadline ("deactivated at midnight") designed to cause panic.',
      'Knowing your name does not prove they are genuine—names are easy to find on social media or caller ID apps.',
    ],
    lessonLearned: 'Never read any SMS one-time code (OTP) or PIN to anyone on a call. Hang up and walk into an official service center.',
    amountLostHint: 'ZMW 4,200',
    channel: 'Phone Call',
    likesCount: 51,
    createdAt: '2026-11-12T14:20:00.000Z',
    comments: [
      {
        id: 'scam-cmt-02a',
        author: 'Anonymous Learner',
        isAnonymous: true,
        body: 'Thank you for sharing! I did not know an OTP could trigger a SIM swap.',
      },
    ],
  },
  {
    id: 'scam-seed-03',
    isAnonymous: true,
    authorDisplayName: 'Anonymous Survivor',
    category: 'mobile_money',
    title: 'Fake Agent Booth Float Receipt & Shoulder-Surfing PIN',
    storyText:
      'At a busy roadside booth, I handed cash to deposit into my wallet. The person showed me a quick "Transaction Successful" screen on their phone and rushed me away because of a queue. On my walk home I realized I never got an official confirmation SMS. Worse, someone standing behind me had watched me type my PIN earlier.',
    redFlags: [
      'Rushing you away before your own phone receives the official confirmation SMS.',
      'No physical keypad privacy when entering your PIN.',
    ],
    lessonLearned: 'Shield your screen when typing your PIN and never leave a booth until your own balance updates.',
    amountLostHint: 'ZMW 650',
    channel: 'In-Person / Booth',
    likesCount: 29,
    createdAt: '2026-11-14T11:05:00.000Z',
    comments: [],
  },
  {
    id: 'scam-seed-04',
    isAnonymous: false,
    authorDisplayName: 'Mutale K.',
    category: 'phishing_sms',
    title: '"Your Parcel Is Held at Customs — Pay ZMW 25" Phishing Link',
    storyText:
      'I was actually expecting a delivery, so when an SMS arrived with a link saying "Customs fee ZMW 25 required within 12 hours or parcel returned", I clicked it without checking the URL. The page looked identical to the courier website. I entered my debit card number, expiry, CVV, and the bank OTP. Instead of ZMW 25, they charged ZMW 3,900 at an overseas merchant!',
    redFlags: [
      'The link used a weird domain ending in ".top" instead of the real courier website.',
      'A tiny fee (ZMW 25) is bait to harvest your full card details and bank OTP.',
    ],
    lessonLearned: 'Never click delivery links in SMS. Open your browser and go directly to the official courier site to track parcels.',
    amountLostHint: 'ZMW 3,900',
    channel: 'SMS & Website',
    likesCount: 73,
    createdAt: '2026-11-15T16:40:00.000Z',
    comments: [
      {
        id: 'scam-cmt-04a',
        author: 'Teacher Banda',
        isAnonymous: false,
        body: 'Always inspect the full domain name before typing any card info. Great warning for our learners!',
      },
    ],
  },
  {
    id: 'scam-seed-05',
    isAnonymous: true,
    authorDisplayName: 'Anonymous Survivor',
    category: 'phishing_sms',
    title: 'WhatsApp "Vote for My Child in a School Contest" Account Takeover',
    storyText:
      'A friend messaged me on WhatsApp asking me to vote for her daughter in an art competition by clicking a link and entering my phone number. The site sent a 6-digit WhatsApp registration code to my phone and asked me to type it in to "confirm my vote". The moment I typed it, my WhatsApp logged out—the scammer took over my account and started begging all my contacts for money!',
    redFlags: [
      'A real voting website NEVER needs a 6-digit WhatsApp verification code.',
      'The friend’s account had already been hijacked by the same scam.',
    ],
    lessonLearned: 'Turn on Two-Step Verification (6-digit PIN) inside WhatsApp Settings -> Account, and never share 6-digit login codes.',
    amountLostHint: 'Account hijacked (contacts targeted)',
    channel: 'WhatsApp',
    likesCount: 88,
    createdAt: '2026-11-16T08:30:00.000Z',
    comments: [],
  },
  {
    id: 'scam-seed-06',
    isAnonymous: true,
    authorDisplayName: 'Anonymous Survivor',
    category: 'phishing_sms',
    title: 'Fake Bank "KYC Verification Required Today" Email',
    storyText:
      'An email with my bank’s logo warned that my account would be frozen unless I clicked "Verify KYC Now". The login page asked for my internet banking password and security questions. Thankfully I called my bank’s official branch number 20 minutes later and they froze the account just before a transfer went through.',
    redFlags: [
      'Sender address was "bank-verify-alerts@gmail.com" instead of an official bank domain.',
      'Threatening immediate account freeze to rush your decision.',
    ],
    lessonLearned: 'Always check the sender’s actual email domain and verify directly through your bank’s official app or hotline.',
    amountLostHint: 'Prevented in time',
    channel: 'Email',
    likesCount: 34,
    createdAt: '2026-11-18T10:12:00.000Z',
    comments: [],
  },
  {
    id: 'scam-seed-07',
    isAnonymous: false,
    authorDisplayName: 'Bwalya S.',
    category: 'investment_crypto',
    title: '"Double Your Money in 48 Hours" WhatsApp Investment Group',
    storyText:
      'I was added to a WhatsApp group full of people posting screenshots of huge profits. To test it, I invested ZMW 500—and amazingly they paid me back ZMW 900 in two days! Convinced it was real, I borrowed money and invested ZMW 8,000. The next morning, the admin deleted the group, blocked everyone, and vanished. The "happy investors" posting screenshots were all fake accounts run by the scammers.',
    redFlags: [
      'Guaranteed high returns in days ("double your money") are mathematically impossible and always Ponzi traps.',
      'Paying out a small first deposit is deliberate bait to make you invest a much larger sum.',
      'Group chat filled with overly enthusiastic testimonials.',
    ],
    lessonLearned: 'If an investment promises fast, guaranteed, risk-free returns, it is 100% a scam—even if it pays out once.',
    amountLostHint: 'ZMW 8,000',
    channel: 'WhatsApp / Telegram',
    likesCount: 95,
    createdAt: '2026-11-19T13:50:00.000Z',
    comments: [
      {
        id: 'scam-cmt-07a',
        author: 'Anonymous Survivor',
        isAnonymous: true,
        body: 'They got me the exact same way—paid my first K300 back so I trusted them with my savings.',
      },
    ],
  },
  {
    id: 'scam-seed-08',
    isAnonymous: true,
    authorDisplayName: 'Anonymous Survivor',
    category: 'investment_crypto',
    title: 'Fake Crypto Trading Dashboard & Endless "Withdrawal Tax Fees"',
    storyText:
      'An online mentor showed me a sleek crypto trading website where my $200 deposit supposedly grew to $4,800 in two weeks. When I tried to withdraw, the site demanded a 15% "international clearance tax" paid upfront. I paid it, and then they demanded another "anti-money-laundering unlock fee". The profit numbers on the dashboard were completely fake HTML.',
    redFlags: [
      'Legitimate platforms deduct fees from your balance—they NEVER ask you to send fresh money to unlock a withdrawal.',
      'Unregistered trading platform found via social media DMs.',
    ],
    lessonLearned: 'Never pay upfront "tax" or "unlock" fees to release supposed profits. Check financial regulator registries first.',
    amountLostHint: '$650',
    channel: 'Website & Telegram',
    likesCount: 47,
    createdAt: '2026-11-20T18:00:00.000Z',
    comments: [],
  },
  {
    id: 'scam-seed-09',
    isAnonymous: false,
    authorDisplayName: 'Grace N.',
    category: 'job_scholarship',
    title: 'Fake NGO Job Offer Asking for "Uniform & Medical Fee"',
    storyText:
      'After posting my CV online, I received a congratulatory WhatsApp message offering me a well-paid data clerk job at a famous NGO—without even a real interview! They said I just needed to send ZMW 450 via mobile money for a "medical certificate and ID badge" before orientation Monday. Once I sent the money, the HR number was switched off permanently.',
    redFlags: [
      'Job offered instantly with no real interview and unusually high pay.',
      'Asking a job seeker to pay money via personal mobile money for onboarding/uniform/medical clearance.',
      'Using a free Gmail/WhatsApp number instead of an official organization domain.',
    ],
    lessonLearned: 'Real employers NEVER charge you money to get hired. Verify job offers on the organization’s official website.',
    amountLostHint: 'ZMW 450',
    channel: 'WhatsApp',
    likesCount: 61,
    createdAt: '2026-11-22T09:00:00.000Z',
    comments: [],
  },
  {
    id: 'scam-seed-10',
    isAnonymous: true,
    authorDisplayName: 'Anonymous Survivor',
    category: 'job_scholarship',
    title: 'Fake Abroad Scholarship Demanding "Embassy Processing Fee"',
    storyText:
      'I received an official-looking PDF letter saying I had won a full university scholarship in Europe, even though I barely remembered applying. The letter asked me to wire $180 to a "travel coordinator" within 48 hours to secure my seat. When I emailed the real university admissions office listed on their website, they confirmed the letter was forged.',
    redFlags: [
      'Scholarship awarded without formal application or interviews.',
      'Urgent wire transfer to an individual coordinator rather than an official embassy or university portal.',
    ],
    lessonLearned: 'Always verify scholarship and visa instructions directly on the official university or embassy `.edu`/`.gov` website.',
    amountLostHint: '$180',
    channel: 'Email',
    likesCount: 42,
    createdAt: '2026-11-24T12:15:00.000Z',
    comments: [],
  },
  {
    id: 'scam-seed-11',
    isAnonymous: true,
    authorDisplayName: 'Anonymous Survivor',
    category: 'romance_social',
    title: 'The Overseas "Engineer" Stranded at Customs',
    storyText:
      'For three months I chatted daily with someone I met on Facebook who claimed to be an engineer working abroad. They always had an excuse why their camera was broken so we never video-called. One day they claimed they had shipped me a gift box with cash inside, and a "customs officer" messaged demanding ZMW 2,500 clearance fee. Both accounts were the same scammer.',
    redFlags: [
      'Refusing live video calls for months while building fast emotional attachment.',
      'Promising expensive gifts/cash parcels that mysteriously get "stuck at customs".',
    ],
    lessonLearned: 'Never send money or pay customs fees for someone you have only met online. Reverse-image-search profile photos.',
    amountLostHint: 'ZMW 2,500',
    channel: 'Facebook & WhatsApp',
    likesCount: 53,
    createdAt: '2026-11-26T19:40:00.000Z',
    comments: [],
  },
  {
    id: 'scam-seed-12',
    isAnonymous: false,
    authorDisplayName: 'Lombe P.',
    category: 'romance_social',
    title: '"My Phone Fell in Water — Send Emergency Money" Friend Impersonation',
    storyText:
      'I got a WhatsApp message from an unknown number with my cousin’s profile photo saying: "Hey, my phone fell in water, I’m using a friend’s line. Please send me K1,200 urgently, I’ll refund tonight." Because the photo looked like him, I nearly sent it—until I called his old normal number and he picked up laughing, completely fine!',
    redFlags: [
      'Unknown number using a stolen public profile photo from Facebook/WhatsApp.',
      'Convenient excuse ("broken phone") why they cannot take a voice call.',
    ],
    lessonLearned: 'Always call your friend or relative on their saved number (or ask a personal question only they know) before sending emergency money.',
    amountLostHint: 'Prevented (ZMW 1,200 saved)',
    channel: 'WhatsApp',
    likesCount: 77,
    createdAt: '2026-11-28T07:50:00.000Z',
    comments: [],
  },
  {
    id: 'scam-seed-13',
    isAnonymous: true,
    authorDisplayName: 'Anonymous Survivor',
    category: 'online_shopping',
    title: 'Half-Price Laptop on Facebook Marketplace ("Pay Deposit to Reserve")',
    storyText:
      'I saw a brand-new laptop listed for half the normal shop price on Facebook Marketplace. The seller said five other buyers were on their way, so if I sent a ZMW 1,000 deposit they would hold it for me and send it by bus. As soon as I sent the deposit, the listing disappeared and I was blocked.',
    redFlags: [
      'Price far below normal market value ("too good to be true").',
      'Fake competition pressure ("5 other buyers coming now") to force an upfront deposit.',
      'Refusing cash-on-delivery or meeting in a safe public place.',
    ],
    lessonLearned: 'For classifieds and social marketplace items, inspect the item in person in a safe public place before paying a single ngwee.',
    amountLostHint: 'ZMW 1,000',
    channel: 'Facebook Marketplace',
    likesCount: 68,
    createdAt: '2026-12-01T15:10:00.000Z',
    comments: [],
  },
  {
    id: 'scam-seed-14',
    isAnonymous: false,
    authorDisplayName: 'Mwila T.',
    category: 'online_shopping',
    title: 'Fake Instagram Smartphone Store With Stolen Reviews',
    storyText:
      'An Instagram shop with 20,000 followers offered smartphones with "free nationwide delivery". Noticeably, comments were disabled on all their posts. After I paid the delivery and booking fee, they demanded insurance money too. I later learned scammers buy old accounts with followers and turn off comments so victims cannot warn others.',
    redFlags: [
      'Comments turned off on every post.',
      'High follower count with very few real likes or authentic customer tags.',
      'No verified physical shop address or registered business payment account.',
    ],
    lessonLearned: 'Check if comments are enabled, search the shop’s phone number online for scam reports, and prefer trusted retailers or pay-on-delivery.',
    amountLostHint: 'ZMW 1,400',
    channel: 'Instagram',
    likesCount: 39,
    createdAt: '2026-12-03T11:30:00.000Z',
    comments: [],
  },
  {
    id: 'scam-seed-15',
    isAnonymous: true,
    authorDisplayName: 'Anonymous Survivor',
    category: 'impersonation_gov',
    title: 'Fake Revenue / Tax Authority Call Threatening Immediate Arrest',
    storyText:
      'A stern caller claimed to be an inspector from the tax authority saying my small shop had an unpaid penalty and police were already dispatched unless I settled ZMW 3,000 immediately to a personal mobile number. My heart was racing, so I stepped outside and called my accountant—who confirmed government tax agencies NEVER collect fines via personal mobile wallets.',
    redFlags: [
      'Threats of immediate arrest to trigger fear and bypass logical thinking.',
      'Demanding payment to a personal mobile number instead of an official government payment reference.',
    ],
    lessonLearned: 'Government agencies issue formal written notices and use official bank/portal payment channels—never personal mobile wallets.',
    amountLostHint: 'Prevented (ZMW 3,000 saved)',
    channel: 'Phone Call',
    likesCount: 44,
    createdAt: '2026-12-05T10:00:00.000Z',
    comments: [],
  },
  {
    id: 'scam-seed-16',
    isAnonymous: true,
    authorDisplayName: 'Anonymous Survivor',
    category: 'impersonation_gov',
    title: '"Your Child Was Arrested — Send Bail Money Now" Panic Call',
    storyText:
      'Late in the evening, a caller claiming to be a police sergeant said my younger brother had been arrested in a traffic incident and needed K2,000 immediately to avoid spending the night in cells. Thankfully I put the call on hold and phoned my brother’s roommate, who told me my brother was right there eating dinner!',
    redFlags: [
      'Late-night panic call designed to stop you from thinking clearly.',
      'Insisting you stay on the line and not tell anyone else.',
    ],
    lessonLearned: 'Hang up immediately and verify your family member’s safety directly through their own number or a trusted contact.',
    amountLostHint: 'Prevented',
    channel: 'Phone Call',
    likesCount: 59,
    createdAt: '2026-12-07T20:20:00.000Z',
    comments: [],
  },
  {
    id: 'scam-seed-17',
    isAnonymous: false,
    authorDisplayName: 'Joseph C.',
    category: 'tech_support_ai',
    title: 'Fake Virus Pop-Up & AnyDesk Remote Access Hijack',
    storyText:
      'While browsing a free movie site, a loud flashing screen popped up saying "WINDOWS INFECTED — CALL TECH SUPPORT NOW". When I called the number, the "technician" instructed me to install AnyDesk so he could "clean the virus", and then asked me to log into my online banking to "check if hackers stole anything". He was watching my screen live and initiated a transfer!',
    redFlags: [
      'A browser pop-up with loud alarms and a phone number is ALWAYS a fake scam ad.',
      'Strangers asking you to install remote-control apps (AnyDesk, TeamViewer) and open banking apps.',
    ],
    lessonLearned: 'Close fake virus pop-ups (Alt+F4 or close the browser tab). Never grant remote access to your computer or phone to an unsolicited caller.',
    amountLostHint: 'ZMW 2,800',
    channel: 'Website & Phone Call',
    likesCount: 62,
    createdAt: '2026-12-09T14:45:00.000Z',
    comments: [],
  },
  {
    id: 'scam-seed-18',
    isAnonymous: true,
    authorDisplayName: 'Anonymous Survivor',
    category: 'tech_support_ai',
    title: 'AI Voice-Cloning Call That Sounded Exactly Like My Sister',
    storyText:
      'I answered an unknown number and heard a 10-second crying voice that sounded 100% like my sister saying she had been in a car accident and needed mobile money sent to a tow-truck driver. Scammers had cloned her voice using a short public TikTok video! What saved me was our family "safe word"—when I asked for our family code word, the caller immediately hung up.',
    redFlags: [
      'Short, frantic voice clip followed by someone else taking over the phone demanding money.',
      'Refusing to answer a personal verification question or family safe word.',
    ],
    lessonLearned: 'Agree on a secret "family safe word" with loved ones to beat AI voice-cloning scams, and always call back on their real number.',
    amountLostHint: 'Prevented',
    channel: 'Phone Call (AI Voice)',
    likesCount: 91,
    createdAt: '2026-12-12T17:10:00.000Z',
    comments: [
      {
        id: 'scam-cmt-18a',
        author: 'Thandiwe M.',
        isAnonymous: false,
        body: 'The family safe word idea is brilliant! I am setting one up with my parents tonight.',
      },
    ],
  },
];

export function seedScamStories(db: DatabaseSync): void {
  const insertStory = db.prepare(
    `INSERT OR IGNORE INTO scam_stories
     (id, user_id, is_anonymous, author_display_name, category, title, story_text, original_language, original_transcript, input_mode, red_flags_json, lesson_learned, amount_lost_hint, channel, likes_count, status, created_at)
     VALUES (?, NULL, ?, ?, ?, ?, ?, 'en', '', 'typed', ?, ?, ?, ?, ?, 'published', ?)`
  );
  const insertComment = db.prepare(
    `INSERT OR IGNORE INTO scam_story_comments
     (id, story_id, user_id, is_anonymous, author_display_name, body, created_at)
     VALUES (?, ?, NULL, ?, ?, ?, ?)`
  );

  for (const s of SEEDED_SCAM_STORIES) {
    insertStory.run(
      s.id,
      s.isAnonymous ? 1 : 0,
      s.authorDisplayName,
      s.category,
      s.title,
      s.storyText,
      JSON.stringify(s.redFlags),
      s.lessonLearned,
      s.amountLostHint,
      s.channel,
      s.likesCount,
      s.createdAt
    );
    for (const c of s.comments) {
      insertComment.run(c.id, s.id, c.isAnonymous ? 1 : 0, c.author, c.body, s.createdAt);
    }
  }

  // Seed verified Zambia Anti-Fraud & Cybercrime Helplines (INSERT OR IGNORE)
  const insertHelpline = db.prepare(
    `INSERT OR IGNORE INTO anti_fraud_helplines
     (id, country, agency, category, primary_number, alt_number, ussd_or_web, description, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)`
  );
  const defaultHelplines = [
    [
      'hl-zicta',
      'Zambia',
      'ZICTA — Cybercrime & Scam Reporting (Toll-Free)',
      'National Cybercrime & Police',
      '7070',
      '+260 211 378 200',
      'Dial *707# to report/block scam numbers • info@zicta.zm',
      'Official Zambia ICT regulator toll-free line for mobile scams, SIM swaps, phishing SMS, and online fraud.',
    ],
    [
      'hl-police-emerg',
      'Zambia',
      'Zambia Police — Emergency & Anti-Fraud Unit',
      'National Cybercrime & Police',
      '991',
      '+260 211 253 161',
      'General Emergency: 999 • antifrauds.lusaka@zambiapolice.org.zm',
      'Call 991/999 for urgent emergencies or +260 211 253 161 for the Police Headquarters Anti-Fraud & Cyber Crime Unit.',
    ],
    [
      'hl-airtel',
      'Zambia',
      'Airtel Money Zambia — Fraud & Account Freeze',
      'Mobile Money Fraud Lines',
      '111',
      '+260 977 770 097',
      'AirtelCustomerServices@zm.airtel.com',
      'Call immediately to freeze a compromised Airtel Money wallet, report a wrong transfer trick, or block a SIM swap.',
    ],
    [
      'hl-mtn',
      'Zambia',
      'MTN MoMo Zambia — Fraud & Customer Care',
      'Mobile Money Fraud Lines',
      '215',
      '+260 966 750 750',
      'Alt short code: 303 • MoMoSupport.ZM@mtn.com',
      'Report suspected MTN MoMo fraud, unauthorized withdrawals, or spoofed deposit SMS messages right away.',
    ],
    [
      'hl-zamtel',
      'Zambia',
      'Zamtel Money — Fraud & Support Line',
      'Mobile Money Fraud Lines',
      '111',
      '+260 211 333 152',
      'WhatsApp Support: +260 956 200 000',
      'Contact Zamtel support immediately to secure your Zamtel Money wallet or report scam calls.',
    ],
  ];
  const nowIso = new Date().toISOString();
  for (const h of defaultHelplines) {
    insertHelpline.run(h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], nowIso);
  }
}
