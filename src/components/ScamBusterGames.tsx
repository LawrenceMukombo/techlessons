import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  HeartHandshake,
  Zap,
  MessageSquareWarning,
  SearchCheck,
  Trophy,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

interface Props {
  onEarnBonusXp?: (xp: number, reason: string) => void;
  onJumpToShare?: () => void;
}

interface RapidScenario {
  id: string;
  channel: string;
  sender: string;
  message: string;
  isScam: boolean;
  tactic: string;
  explanation: string;
}

const RAPID_SCENARIOS: RapidScenario[] = [
  {
    id: 'rs-1',
    channel: 'SMS',
    sender: '+26097XXXX12',
    message: 'You have received ZMW 2,500. Call me urgently, I sent my baby’s hospital money to you by mistake—refund to 096XXXX88!',
    isScam: true,
    tactic: 'Fake Empathy & Urgency',
    explanation: 'SCAM! The SMS came from a normal phone number, not the official mobile network. Always check your real USSD balance first.',
  },
  {
    id: 'rs-2',
    channel: 'School Notice',
    sender: 'Official School Portal',
    message: 'Parent-Teacher meeting is this Friday at 14:00 in the main hall. No fees or links required—just bring your learner’s report book.',
    isScam: false,
    tactic: 'Safe & Transparent',
    explanation: 'SAFE! No links, no urgency, no request for passwords, OTPs, or money.',
  },
  {
    id: 'rs-3',
    channel: 'WhatsApp',
    sender: 'Friend’s Account',
    message: 'Please vote for my daughter in a school contest! Click this link and type the 6-digit WhatsApp code they SMS you.',
    isScam: true,
    tactic: 'Hijacked Account + OTP Theft',
    explanation: 'SCAM! A real contest NEVER needs a 6-digit WhatsApp code. That code hands your WhatsApp account to scammers.',
  },
  {
    id: 'rs-4',
    channel: 'Phone Call',
    sender: 'Unknown Number',
    message: 'Hello, this is Network Support. Your SIM closes at midnight unless you read back the 4-digit 5G upgrade code we just sent.',
    isScam: true,
    tactic: 'Fear & Fake Authority',
    explanation: 'SCAM! Mobile networks NEVER ask for OTP codes or PINs over the phone. That code triggers a SIM swap.',
  },
  {
    id: 'rs-5',
    channel: 'WhatsApp Group',
    sender: 'Admin "FastWealth"',
    message: 'Invest ZMW 500 today and receive ZMW 1,500 guaranteed in 24 hours! Look at these 10 screenshots from happy members!',
    isScam: true,
    tactic: 'Greed & Fake Social Proof',
    explanation: 'SCAM! Guaranteed fast returns are always Ponzi schemes. Even if they pay once, they vanish when you invest bigger.',
  },
  {
    id: 'rs-6',
    channel: 'Official App',
    sender: 'Mobile Money USSD',
    message: 'You dialed the official USSD menu yourself to check your balance before making any transfer.',
    isScam: false,
    tactic: 'Smart Verification Habit',
    explanation: 'SAFE! Initiating the check yourself through the official USSD code or official app is the gold standard.',
  },
  {
    id: 'rs-7',
    channel: 'Browser Pop-up',
    sender: 'Flashing Red Screen',
    message: 'WARNING: 14 VIRUSES DETECTED! Call +1-800-FAKE-TECH immediately and install AnyDesk so our technician can clean your banking app!',
    isScam: true,
    tactic: 'Panic & Remote Control Hijack',
    explanation: 'SCAM! Never call numbers on flashing browser pop-ups or install remote-access apps like AnyDesk for strangers.',
  },
  {
    id: 'rs-8',
    channel: 'WhatsApp',
    sender: 'Unknown Number (Cousin’s Photo)',
    message: 'Hey! My phone fell in water, using a friend’s line. Send ZMW 1,000 urgently, I will pay you back tonight—don’t call, mic is broken.',
    isScam: true,
    tactic: 'Impersonation & Isolation',
    explanation: 'SCAM! Call your cousin’s real saved number or ask your secret family safe word before ever sending money.',
  },
];

interface ChatChallenge {
  id: string;
  scammerName: string;
  scammerMsg: string;
  options: Array<{ label: string; isBest: boolean; outcome: string }>;
}

const CHAT_CHALLENGES: ChatChallenge[] = [
  {
    id: 'cc-1',
    scammerName: 'Unknown Caller ("Hospital Emergency")',
    scammerMsg:
      'Please brother/sister, I just sent ZMW 1,500 to your number by mistake! Look at the SMS! My child is at the clinic, please send it back to 097-FAKE-999 right now!',
    options: [
      {
        label: 'Send ZMW 1,500 quickly because it sounds like an emergency',
        isBest: false,
        outcome: 'Oh no! The SMS was fake—no money actually entered your wallet. Scammers use hospital stories to rush you.',
      },
      {
        label: 'Check my real balance via official USSD first & tell them to contact the network provider for any real reversal',
        isBest: true,
        outcome: 'SCAMMER BUSTED! Official USSD showed zero deposit. The scammer hung up immediately!',
      },
      {
        label: 'Read them my mobile money PIN so they can reverse it themselves',
        isBest: false,
        outcome: 'Danger! Never share your PIN—that gives them full control of your wallet.',
      },
    ],
  },
  {
    id: 'cc-2',
    scammerName: 'Fake HR Recruiter ("Global NGO")',
    scammerMsg:
      'Congratulations! You got the Data Clerk job paying ZMW 15,000/month with NO interview needed! Just send ZMW 400 to my personal mobile number for your uniform & ID badge before 5pm.',
    options: [
      {
        label: 'Pay ZMW 400 immediately so I do not lose this dream job',
        isBest: false,
        outcome: 'Trap! Real employers NEVER charge upfront onboarding fees to a personal mobile wallet.',
      },
      {
        label: 'Ask for their personal bank account instead of mobile money',
        isBest: false,
        outcome: 'Still a trap! Paying any upfront fee for a job offer with no real interview is a classic job scam.',
      },
      {
        label: 'Refuse to pay, verify the NGO’s official website careers page, and report the scam to help others',
        isBest: true,
        outcome: 'SCAMMER BUSTED! You spotted the fake job fee and protected other job seekers too!',
      },
    ],
  },
  {
    id: 'cc-3',
    scammerName: 'AI Voice-Cloned "Sibling"',
    scammerMsg:
      '(Crying voice sounding just like your sister): "I had a car accident! My phone is dying, please send ZMW 2,000 to the tow truck driver right now!"',
    options: [
      {
        label: 'Ask for our secret Family Safe Word and hang up to call my sister’s real saved number',
        isBest: true,
        outcome: 'SCAMMER BUSTED! The AI voice scammer could not answer your family safe word and disconnected!',
      },
      {
        label: 'Send the money right away because the voice sounds 100% real',
        isBest: false,
        outcome: 'Careful! Modern AI can clone a voice from just 10 seconds of a social media video. Always verify!',
      },
      {
        label: 'Send half now and half later',
        isBest: false,
        outcome: 'Even sending half loses money to a scammer. Always hang up and verify on their real number first.',
      },
    ],
  },
];

interface DetectiveCase {
  id: string;
  title: string;
  segments: Array<{ id: string; text: string; isRedFlag: boolean; hint: string }>;
}

const DETECTIVE_CASES: DetectiveCase[] = [
  {
    id: 'dc-1',
    title: 'Inspect this Suspicious Parcel SMS',
    segments: [
      { id: 's1', text: 'From: +44-7900-FAKE-01', isRedFlag: true, hint: 'Unknown foreign mobile number instead of an official courier sender.' },
      { id: 's2', text: ' | Message: Your parcel is held at customs. ', isRedFlag: false, hint: 'Normal context text.' },
      { id: 's3', text: 'Pay ZMW 25 within 2 HOURS or it will be destroyed!', isRedFlag: true, hint: 'Extreme urgency + tiny bait fee to harvest your card.' },
      { id: 's4', text: ' Tap here: http://zambia-post-customs.top/pay ', isRedFlag: true, hint: 'Unencrypted http:// and suspicious ".top" fake domain!' },
      { id: 's5', text: 'Enter your full card number and bank OTP.', isRedFlag: true, hint: 'Asking for card + OTP on an unverified link drains your account.' },
    ],
  },
  {
    id: 'dc-2',
    title: 'Inspect this Facebook Marketplace Laptop Deal',
    segments: [
      { id: 'b1', text: 'Brand New Core i7 Laptop — ZMW 1,800 ONLY! (Normal price ZMW 12,000)', isRedFlag: true, hint: 'Too-good-to-be-true price is classic bait.' },
      { id: 'b2', text: ' | Located in Lusaka. ', isRedFlag: false, hint: 'Normal location text.' },
      { id: 'b3', text: '5 other buyers are coming now—send ZMW 800 deposit to reserve!', isRedFlag: true, hint: 'Fake competition pressure to force an upfront deposit.' },
      { id: 'b4', text: 'No meetups, no cash-on-delivery—pay first then I send by bus.', isRedFlag: true, hint: 'Refusing in-person inspection in a safe public place.' },
    ],
  },
];

function getRank(xp: number): { title: string; nextAt: number } {
  if (xp >= 200) return { title: 'Community Shield Hero', nextAt: 300 };
  if (xp >= 120) return { title: 'Master Scam Buster', nextAt: 200 };
  if (xp >= 50) return { title: 'Red-Flag Detective', nextAt: 120 };
  return { title: 'Scam Spotter', nextAt: 50 };
}

export const ScamBusterGames: React.FC<Props> = ({ onEarnBonusXp, onJumpToShare }) => {
  const [activeGame, setActiveGame] = useState<'rapid' | 'chat' | 'detective'>('rapid');
  const [scamXp, setScamXp] = useState(0);
  const [pledgeTaken, setPledgeTaken] = useState(false);

  // Game 1: Rapid-Fire Spot the Scam
  const [rapidIdx, setRapidIdx] = useState(0);
  const [rapidStreak, setRapidStreak] = useState(0);
  const [rapidCorrect, setRapidCorrect] = useState(0);
  const [rapidFeedback, setRapidFeedback] = useState<{ right: boolean; text: string; tactic: string } | null>(null);
  const [rapidDone, setRapidDone] = useState(false);

  // Game 2: Beat the Scammer Chat
  const [chatIdx, setChatIdx] = useState(0);
  const [chatOutcome, setChatOutcome] = useState<{ busted: boolean; text: string } | null>(null);

  // Game 3: Red-Flag Detective
  const [caseIdx, setCaseIdx] = useState(0);
  const [foundFlags, setFoundFlags] = useState<Record<string, boolean>>({});
  const [detectiveHint, setDetectiveHint] = useState('');

  const award = (xp: number, reason: string) => {
    setScamXp((prev) => prev + xp);
    onEarnBonusXp?.(xp, reason);
  };

  const handlePledge = () => {
    if (pledgeTaken) return;
    setPledgeTaken(true);
    award(25, 'Took the Zero-Stigma Scam Buster Pledge!');
  };

  // Game 1 handlers
  const currentRapid = RAPID_SCENARIOS[rapidIdx];
  const answerRapid = (guessedScam: boolean) => {
    if (rapidFeedback || rapidDone) return;
    const isRight = guessedScam === currentRapid.isScam;
    if (isRight) {
      setRapidCorrect((c) => c + 1);
      setRapidStreak((s) => s + 1);
      award(15, `Busted scenario: ${currentRapid.tactic}`);
    } else {
      setRapidStreak(0);
    }
    setRapidFeedback({ right: isRight, text: currentRapid.explanation, tactic: currentRapid.tactic });
  };

  const nextRapid = () => {
    setRapidFeedback(null);
    if (rapidIdx + 1 < RAPID_SCENARIOS.length) {
      setRapidIdx(rapidIdx + 1);
    } else {
      setRapidDone(true);
      award(40, 'Completed Spot the Scam Rapid Challenge!');
    }
  };

  const resetRapid = () => {
    setRapidIdx(0);
    setRapidStreak(0);
    setRapidCorrect(0);
    setRapidFeedback(null);
    setRapidDone(false);
  };

  // Game 2 handlers
  const currentChat = CHAT_CHALLENGES[chatIdx];
  const pickChatReply = (opt: { isBest: boolean; outcome: string }) => {
    setChatOutcome({ busted: opt.isBest, text: opt.outcome });
    if (opt.isBest) {
      award(30, `Beat the Scammer: ${currentChat.scammerName}`);
    }
  };

  // Game 3 handlers
  const currentCase = DETECTIVE_CASES[caseIdx];
  const totalFlagsInCase = currentCase.segments.filter((s) => s.isRedFlag).length;
  const foundCountInCase = currentCase.segments.filter((s) => s.isRedFlag && foundFlags[s.id]).length;
  const tapSegment = (seg: { id: string; isRedFlag: boolean; hint: string }) => {
    if (seg.isRedFlag) {
      if (!foundFlags[seg.id]) {
        const next = { ...foundFlags, [seg.id]: true };
        setFoundFlags(next);
        setDetectiveHint(`Red Flag Found! ${seg.hint}`);
        const nowFound = currentCase.segments.filter((s) => s.isRedFlag && next[s.id]).length;
        if (nowFound === totalFlagsInCase) {
          award(40, `Defused all red flags in "${currentCase.title}"!`);
        }
      }
    } else {
      setDetectiveHint(`That part looks normal (${seg.hint}). Keep looking for suspicious urgency, links, or payment demands!`);
    }
  };

  const rank = getRank(scamXp);

  return (
    <div className="space-y-5">
      {/* Anti-Stigma Empowerment & Zero-Shame Pledge Banner */}
      <section className="hc-surface rounded-2xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 via-teal-50/70 to-amber-50/70 p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-0.5 text-[11px] font-extrabold text-emerald-900">
              <HeartHandshake className="h-3.5 w-3.5" /> Zero Shame • Zero Stigma • 100% Support
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Getting Scammed Is Never Your Fault — Speaking Up Makes You a Hero
            </h2>
            <p className="text-xs leading-relaxed text-slate-700">
              Even doctors, engineers, teachers, and bank managers get targeted by sophisticated social-engineering scams.
              Scammers win when people feel embarrassed and stay silent. When you bust a scam and share your story—anonymously or with your name—you protect your family, classmates, and neighbors from falling into the same trap!
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="rounded-xl border border-teal-200 bg-white px-3.5 py-2 text-right shadow-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Your Scam Buster Rank</div>
              <div className="flex items-center gap-1.5 text-sm font-extrabold text-teal-800">
                <Trophy className="h-4 w-4 text-amber-500" /> {rank.title} ({scamXp} XP)
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handlePledge}
            disabled={pledgeTaken}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              pledgeTaken
                ? 'bg-emerald-600 text-white'
                : 'bg-teal-700 text-white hover:bg-teal-800'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            {pledgeTaken ? 'Pledge Signed: I Bust Scams & Break the Silence! (+25 XP)' : 'Take the Zero-Stigma Scam Buster Pledge (+25 XP)'}
          </button>
          {onJumpToShare && (
            <button
              type="button"
              onClick={onJumpToShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-800 hover:bg-rose-50"
            >
              <Sparkles className="h-3.5 w-3.5" /> Share a Story to Protect Others
            </button>
          )}
        </div>
      </section>

      {/* Scam Buster Game Selector */}
      <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Zap className="h-5 w-5 text-amber-500" /> Scam Buster Training Arena (3 Interactive Games)
            </h3>
            <p className="text-xs text-slate-500">
              Train your brain to spot scammer psychology before a real scammer ever calls or texts you!
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'rapid', label: '1. Spot the Scam!', icon: <ShieldAlert className="h-3.5 w-3.5" /> },
              { id: 'chat', label: '2. Beat the Scammer Chat', icon: <MessageSquareWarning className="h-3.5 w-3.5" /> },
              { id: 'detective', label: '3. Red-Flag Detective', icon: <SearchCheck className="h-3.5 w-3.5" /> },
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGame(g.id as typeof activeGame)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  activeGame === g.id ? 'bg-indigo-700 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {g.icon} {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* GAME 1: SPOT THE SCAM RAPID-FIRE */}
        {activeGame === 'rapid' && (
          <div className="space-y-4">
            {rapidDone ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
                <Trophy className="mx-auto h-10 w-10 text-amber-500" />
                <h4 className="text-lg font-extrabold text-slate-900">
                  Round Complete! You busted {rapidCorrect} / {RAPID_SCENARIOS.length} scenarios!
                </h4>
                <p className="text-xs text-slate-700">
                  Your scam-spotting instincts are getting sharper. Share what you learned with a friend or family member today!
                </p>
                <button
                  type="button"
                  onClick={resetRapid}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
                >
                  <RotateCcw className="h-4 w-4" /> Play Again
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>
                    Scenario {rapidIdx + 1} of {RAPID_SCENARIOS.length}
                  </span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-900">
                    Streak: {rapidStreak} 🔥
                  </span>
                </div>

                <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-indigo-900">{currentRapid.channel}</span>
                    <span className="font-mono text-slate-500">From: {currentRapid.sender}</span>
                  </div>
                  <p className="text-sm font-bold leading-relaxed text-slate-900">"{currentRapid.message}"</p>
                </div>

                {!rapidFeedback ? (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => answerRapid(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-rose-700"
                    >
                      <ShieldAlert className="h-5 w-5" /> SCAM — Bust It!
                    </button>
                    <button
                      type="button"
                      onClick={() => answerRapid(false)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700"
                    >
                      <ShieldCheck className="h-5 w-5" /> SAFE — Legit!
                    </button>
                  </div>
                ) : (
                  <div
                    className={`rounded-xl border p-4 space-y-2 ${
                      rapidFeedback.right
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                        : 'border-amber-300 bg-amber-50 text-amber-950'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-extrabold">
                      {rapidFeedback.right ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-amber-600" />
                      )}
                      {rapidFeedback.right ? 'Nice Catch! (+15 XP)' : 'Good Learning Moment — Now You Know!'}
                      <span className="ml-auto rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        Tactic: {rapidFeedback.tactic}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed">{rapidFeedback.text}</p>
                    <button
                      type="button"
                      onClick={nextRapid}
                      className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      Next Scenario →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* GAME 2: BEAT THE SCAMMER LIVE CHAT ROLEPLAY */}
        {activeGame === 'chat' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span>
                Roleplay {chatIdx + 1} of {CHAT_CHALLENGES.length}: {currentChat.scammerName}
              </span>
              <div className="flex gap-1.5">
                {CHAT_CHALLENGES.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setChatIdx(idx);
                      setChatOutcome(null);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      chatIdx === idx ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Case {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-4 text-white space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                Incoming Message • {currentChat.scammerName}
              </div>
              <div className="max-w-xl rounded-2xl rounded-tl-none bg-slate-800 p-3.5 text-xs leading-relaxed text-slate-100">
                "{currentChat.scammerMsg}"
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700">Choose your reply to outsmart the scammer:</div>
              {currentChat.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => pickChatReply(opt)}
                  className="block w-full rounded-xl border-2 border-slate-200 bg-slate-50 p-3 text-left text-xs font-bold text-slate-800 transition hover:border-teal-500 hover:bg-teal-50"
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {chatOutcome && (
              <div
                className={`rounded-xl border p-3.5 text-xs font-semibold ${
                  chatOutcome.busted
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                    : 'border-rose-300 bg-rose-50 text-rose-950'
                }`}
              >
                {chatOutcome.busted ? '🛡️ ' : '⚠️ '}
                {chatOutcome.text}
              </div>
            )}
          </div>
        )}

        {/* GAME 3: RED-FLAG DETECTIVE */}
        {activeGame === 'detective' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-slate-900">
                {currentCase.title} — Tap every hidden red flag ({foundCountInCase}/{totalFlagsInCase} found)
              </span>
              <div className="flex gap-1.5">
                {DETECTIVE_CASES.map((dc, idx) => (
                  <button
                    key={dc.id}
                    type="button"
                    onClick={() => {
                      setCaseIdx(idx);
                      setFoundFlags({});
                      setDetectiveHint('');
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      caseIdx === idx ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Message {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/40 p-5 leading-loose">
              <div className="flex flex-wrap gap-2">
                {currentCase.segments.map((seg) => {
                  const found = Boolean(foundFlags[seg.id]);
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => tapSegment(seg)}
                      className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-bold transition ${
                        found
                          ? 'border-rose-500 bg-rose-100 text-rose-900 line-through'
                          : 'border-slate-300 bg-white text-slate-800 hover:border-amber-500 hover:bg-amber-50'
                      }`}
                    >
                      {found ? `🚩 ${seg.text}` : seg.text}
                    </button>
                  );
                })}
              </div>
            </div>

            {detectiveHint && (
              <div className="rounded-xl bg-teal-50 px-3.5 py-2.5 text-xs font-semibold text-teal-950">
                {detectiveHint}
              </div>
            )}

            {foundCountInCase === totalFlagsInCase && (
              <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-extrabold text-emerald-900">
                🎉 All {totalFlagsInCase} Red Flags Defused! (+40 XP) You spotted every trick in this scam!
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
