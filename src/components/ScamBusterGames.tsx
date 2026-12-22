import React, { useEffect, useMemo, useState } from 'react';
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
  Plus,
  Archive,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { ScamCategoryId, ScamCustomGameRecord, ScamCustomGameType } from '../../shared/types';

interface Props {
  isAdmin?: boolean;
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

export const ScamBusterGames: React.FC<Props> = ({ isAdmin = false, onEarnBonusXp, onJumpToShare }) => {
  const [activeGame, setActiveGame] = useState<'rapid' | 'chat' | 'detective'>('rapid');
  const [scamXp, setScamXp] = useState(0);
  const [pledgeTaken, setPledgeTaken] = useState(false);

  // Admin custom games state
  const [customGames, setCustomGames] = useState<ScamCustomGameRecord[]>([]);
  const [showAdminBuilder, setShowAdminBuilder] = useState(false);
  const [adminMsg, setAdminMsg] = useState('');
  const [newGameType, setNewGameType] = useState<ScamCustomGameType>('rapid_scenario');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ScamCategoryId>('mobile_money');
  const [newXp, setNewXp] = useState(30);

  // Rapid scenario builder fields
  const [rChannel, setRChannel] = useState('WhatsApp');
  const [rSender, setRSender] = useState('Unknown Number');
  const [rMessage, setRMessage] = useState('');
  const [rIsScam, setRIsScam] = useState(true);
  const [rTactic, setRTactic] = useState('Urgency & Impersonation');
  const [rExplanation, setRExplanation] = useState('');

  // Chat roleplay builder fields
  const [cScammerName, setCScammerName] = useState('');
  const [cScammerMsg, setCScammerMsg] = useState('');
  const [cBestReply, setCBestReply] = useState('');
  const [cBestOutcome, setCBestOutcome] = useState('SCAMMER BUSTED! Smart verification kept your account safe.');
  const [cTrapReply1, setCTrapReply1] = useState('');
  const [cTrapOutcome1, setCTrapOutcome1] = useState('Careful! That gives the scammer exactly what they want.');
  const [cTrapReply2, setCTrapReply2] = useState('');
  const [cTrapOutcome2, setCTrapOutcome2] = useState('Still risky! Always verify through an official channel first.');

  // Red-Flag Detective builder fields
  const [dNormalText, setDNormalText] = useState('Message: Important update regarding your account. ');
  const [dFlag1, setDFlag1] = useState('');
  const [dHint1, setDHint1] = useState('');
  const [dFlag2, setDFlag2] = useState('');
  const [dHint2, setDHint2] = useState('');

  const loadCustomGames = async () => {
    try {
      const res = await apiRequest<{ games: ScamCustomGameRecord[] }>('/api/scams/games');
      setCustomGames(res.data.games);
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadCustomGames();
  }, []);

  const allRapidScenarios = useMemo<RapidScenario[]>(() => {
    const extras: RapidScenario[] = customGames
      .filter((g) => g.gameType === 'rapid_scenario')
      .map((g) => ({
        id: g.id,
        channel: String(g.payload.channel || 'Message'),
        sender: String(g.payload.sender || 'Unknown'),
        message: String(g.payload.message || g.title),
        isScam: g.payload.isScam !== false,
        tactic: String(g.payload.tactic || 'Custom Admin Challenge'),
        explanation: String(g.payload.explanation || 'Always verify before acting!'),
      }));
    return [...extras, ...RAPID_SCENARIOS];
  }, [customGames]);

  const allChatChallenges = useMemo<ChatChallenge[]>(() => {
    const extras: ChatChallenge[] = customGames
      .filter((g) => g.gameType === 'chat_roleplay')
      .map((g) => ({
        id: g.id,
        scammerName: String(g.payload.scammerName || g.title),
        scammerMsg: String(g.payload.scammerMsg || ''),
        options: Array.isArray(g.payload.options)
          ? (g.payload.options as Array<{ label: string; isBest: boolean; outcome: string }>)
          : [],
      }))
      .filter((c) => c.scammerMsg && c.options.length >= 2);
    return [...extras, ...CHAT_CHALLENGES];
  }, [customGames]);

  const allDetectiveCases = useMemo<DetectiveCase[]>(() => {
    const extras: DetectiveCase[] = customGames
      .filter((g) => g.gameType === 'red_flag_detective')
      .map((g) => ({
        id: g.id,
        title: g.title,
        segments: Array.isArray(g.payload.segments)
          ? (g.payload.segments as Array<{ id: string; text: string; isRedFlag: boolean; hint: string }>)
          : [],
      }))
      .filter((d) => d.segments.some((s) => s.isRedFlag));
    return [...extras, ...DETECTIVE_CASES];
  }, [customGames]);

  const handleCreateAdminGame = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminMsg('');
    if (!newTitle.trim()) {
      setAdminMsg('Please enter a title for the new scam awareness game.');
      return;
    }

    let payload: Record<string, unknown> = {};
    if (newGameType === 'rapid_scenario') {
      if (!rMessage.trim() || !rExplanation.trim()) {
        setAdminMsg('Please provide the scenario message and explanation.');
        return;
      }
      payload = {
        channel: rChannel,
        sender: rSender,
        message: rMessage.trim(),
        isScam: rIsScam,
        tactic: rTactic.trim(),
        explanation: rExplanation.trim(),
      };
    } else if (newGameType === 'chat_roleplay') {
      if (!cScammerMsg.trim() || !cBestReply.trim() || !cTrapReply1.trim()) {
        setAdminMsg('Please enter the scammer message, the best Scam-Buster reply, and at least one trap option.');
        return;
      }
      const options = [
        { label: cTrapReply1.trim(), isBest: false, outcome: cTrapOutcome1.trim() },
        { label: cBestReply.trim(), isBest: true, outcome: cBestOutcome.trim() },
      ];
      if (cTrapReply2.trim()) {
        options.push({ label: cTrapReply2.trim(), isBest: false, outcome: cTrapOutcome2.trim() });
      }
      payload = {
        scammerName: cScammerName.trim() || newTitle.trim(),
        scammerMsg: cScammerMsg.trim(),
        options,
      };
    } else {
      if (!dFlag1.trim() || !dHint1.trim()) {
        setAdminMsg('Please enter at least one red-flag phrase and its explanation hint.');
        return;
      }
      const segments = [
        { id: 'seg-norm', text: dNormalText.trim() || 'Message: ', isRedFlag: false, hint: 'Normal context text.' },
        { id: 'seg-f1', text: dFlag1.trim(), isRedFlag: true, hint: dHint1.trim() },
      ];
      if (dFlag2.trim()) {
        segments.push({
          id: 'seg-f2',
          text: dFlag2.trim(),
          isRedFlag: true,
          hint: dHint2.trim() || 'Suspicious scam red flag!',
        });
      }
      payload = { segments };
    }

    try {
      await apiRequest('/api/scams/games', {
        method: 'POST',
        body: JSON.stringify({
          gameType: newGameType,
          title: newTitle.trim(),
          category: newCategory,
          xpReward: newXp,
          payload,
        }),
      });
      setNewTitle('');
      setRMessage('');
      setRExplanation('');
      setCScammerName('');
      setCScammerMsg('');
      setCBestReply('');
      setCTrapReply1('');
      setCTrapReply2('');
      setDFlag1('');
      setDHint1('');
      setDFlag2('');
      setDHint2('');
      setShowAdminBuilder(false);
      setAdminMsg('New scam awareness game published! It is now live in the arena below.');
      await loadCustomGames();
      setRapidIdx(0);
      setChatIdx(0);
      setCaseIdx(0);
    } catch (err) {
      setAdminMsg(err instanceof Error ? err.message : 'Unable to save custom game.');
    }
  };

  const handleArchiveCustomGame = async (id: string) => {
    try {
      await apiRequest(`/api/scams/games/${id}`, { method: 'DELETE' });
      setAdminMsg('Custom game archived.');
      await loadCustomGames();
      setRapidIdx(0);
      setChatIdx(0);
      setCaseIdx(0);
    } catch (err) {
      setAdminMsg(err instanceof Error ? err.message : 'Unable to archive game.');
    }
  };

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
  const currentRapid = allRapidScenarios[rapidIdx] || allRapidScenarios[0];
  const answerRapid = (guessedScam: boolean) => {
    if (rapidFeedback || rapidDone || !currentRapid) return;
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
    if (rapidIdx + 1 < allRapidScenarios.length) {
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
  const currentChat = allChatChallenges[chatIdx] || allChatChallenges[0];
  const pickChatReply = (opt: { isBest: boolean; outcome: string }) => {
    setChatOutcome({ busted: opt.isBest, text: opt.outcome });
    if (opt.isBest) {
      award(30, `Beat the Scammer: ${currentChat.scammerName}`);
    }
  };

  // Game 3 handlers
  const currentCase = allDetectiveCases[caseIdx] || allDetectiveCases[0];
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
              { id: 'rapid', label: `1. Spot the Scam! (${allRapidScenarios.length})`, icon: <ShieldAlert className="h-3.5 w-3.5" /> },
              { id: 'chat', label: `2. Beat the Scammer (${allChatChallenges.length})`, icon: <MessageSquareWarning className="h-3.5 w-3.5" /> },
              { id: 'detective', label: `3. Red-Flag Detective (${allDetectiveCases.length})`, icon: <SearchCheck className="h-3.5 w-3.5" /> },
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
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowAdminBuilder((s) => !s)}
                className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-teal-800"
              >
                {showAdminBuilder ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {showAdminBuilder ? 'Close Builder' : 'Admin: + Add Scam Game'}
              </button>
            )}
          </div>
        </div>

        {adminMsg && <div className="rounded-xl bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-900">{adminMsg}</div>}

        {/* ADMIN SCAM GAME BUILDER */}
        {isAdmin && showAdminBuilder && (
          <form
            onSubmit={handleCreateAdminGame}
            className="rounded-2xl border-2 border-teal-200 bg-teal-50/40 p-4 space-y-3"
          >
            <div className="text-sm font-extrabold text-teal-950">Admin Scam Awareness Game Builder</div>
            <div className="grid gap-3 md:grid-cols-3">
              <label className="space-y-1 text-xs">
                <span className="font-bold text-slate-700">Game Engine</span>
                <select
                  value={newGameType}
                  onChange={(e) => setNewGameType(e.target.value as ScamCustomGameType)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="rapid_scenario">1. Spot the Scam! (Rapid Scenario)</option>
                  <option value="chat_roleplay">2. Beat the Scammer (Chat Roleplay)</option>
                  <option value="red_flag_detective">3. Red-Flag Detective (Tap Red Flags)</option>
                </select>
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-bold text-slate-700">Scam Category</span>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as ScamCategoryId)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="mobile_money">Mobile Money &amp; SIM Swap</option>
                  <option value="phishing_sms">Phishing Links &amp; Fake SMS</option>
                  <option value="investment_crypto">Ponzi, Crypto &amp; Quick-Cash</option>
                  <option value="job_scholarship">Fake Jobs &amp; Scholarships</option>
                  <option value="romance_social">Romance &amp; Account Hijack</option>
                  <option value="online_shopping">Fake Online Shops</option>
                  <option value="impersonation_gov">Bank, Police &amp; Tax Impostors</option>
                  <option value="tech_support_ai">Tech Support &amp; AI Voice Scams</option>
                </select>
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-bold text-slate-700">XP Reward (10–150)</span>
                <input
                  type="number"
                  min={10}
                  max={150}
                  value={newXp}
                  onChange={(e) => setNewXp(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
                />
              </label>
            </div>

            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Game / Scenario Title (e.g. Fake Bank Loan Approval SMS)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
            />

            {newGameType === 'rapid_scenario' && (
              <div className="space-y-2.5">
                <div className="grid gap-2 md:grid-cols-3">
                  <input
                    value={rChannel}
                    onChange={(e) => setRChannel(e.target.value)}
                    placeholder="Channel (SMS, WhatsApp, Call)"
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={rSender}
                    onChange={(e) => setRSender(e.target.value)}
                    placeholder="Sender (e.g. +26097XXXX)"
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <select
                    value={rIsScam ? 'scam' : 'safe'}
                    onChange={(e) => setRIsScam(e.target.value === 'scam')}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
                  >
                    <option value="scam">Correct Answer: SCAM</option>
                    <option value="safe">Correct Answer: SAFE / LEGIT</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={rMessage}
                  onChange={(e) => setRMessage(e.target.value)}
                  placeholder="Exact message or call script the player must judge..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs"
                />
                <div className="grid gap-2 md:grid-cols-2">
                  <input
                    value={rTactic}
                    onChange={(e) => setRTactic(e.target.value)}
                    placeholder="Psychological tactic (e.g. Fake Urgency)"
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={rExplanation}
                    onChange={(e) => setRExplanation(e.target.value)}
                    placeholder="Teaching explanation shown after answering..."
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>
            )}

            {newGameType === 'chat_roleplay' && (
              <div className="space-y-2.5">
                <input
                  value={cScammerName}
                  onChange={(e) => setCScammerName(e.target.value)}
                  placeholder="Scammer persona (e.g. Fake Mobile Money Agent)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <textarea
                  rows={2}
                  value={cScammerMsg}
                  onChange={(e) => setCScammerMsg(e.target.value)}
                  placeholder="Scammer's incoming chat message..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs"
                />
                <div className="grid gap-2 md:grid-cols-2">
                  <input
                    value={cBestReply}
                    onChange={(e) => setCBestReply(e.target.value)}
                    placeholder="Best Scam-Buster Reply (Correct)"
                    className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={cBestOutcome}
                    onChange={(e) => setCBestOutcome(e.target.value)}
                    placeholder="Outcome message when player picks Best Reply"
                    className="rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={cTrapReply1}
                    onChange={(e) => setCTrapReply1(e.target.value)}
                    placeholder="Risky Trap Option 1"
                    className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={cTrapOutcome1}
                    onChange={(e) => setCTrapOutcome1(e.target.value)}
                    placeholder="Outcome when player picks Trap 1"
                    className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={cTrapReply2}
                    onChange={(e) => setCTrapReply2(e.target.value)}
                    placeholder="Risky Trap Option 2 (optional)"
                    className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={cTrapOutcome2}
                    onChange={(e) => setCTrapOutcome2(e.target.value)}
                    placeholder="Outcome when player picks Trap 2"
                    className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>
            )}

            {newGameType === 'red_flag_detective' && (
              <div className="space-y-2.5">
                <input
                  value={dNormalText}
                  onChange={(e) => setDNormalText(e.target.value)}
                  placeholder="Normal safe context segment (e.g. Hello customer,)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <div className="grid gap-2 md:grid-cols-2">
                  <input
                    value={dFlag1}
                    onChange={(e) => setDFlag1(e.target.value)}
                    placeholder="Red Flag Phrase #1 (clickable trap)"
                    className="rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={dHint1}
                    onChange={(e) => setDHint1(e.target.value)}
                    placeholder="Why Red Flag #1 is dangerous"
                    className="rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={dFlag2}
                    onChange={(e) => setDFlag2(e.target.value)}
                    placeholder="Red Flag Phrase #2 (optional)"
                    className="rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={dHint2}
                    onChange={(e) => setDHint2(e.target.value)}
                    placeholder="Why Red Flag #2 is dangerous"
                    className="rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdminBuilder(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-1.5 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-teal-700 px-5 py-1.5 text-xs font-extrabold text-white hover:bg-teal-800"
              >
                Publish Scam Game
              </button>
            </div>

            {customGames.length > 0 && (
              <div className="border-t border-teal-200 pt-3 space-y-1.5">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-900">
                  Admin Published Custom Games ({customGames.length})
                </div>
                {customGames.map((cg) => (
                  <div
                    key={cg.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-teal-200 bg-white px-3 py-1.5 text-xs"
                  >
                    <span>
                      <strong>{cg.title}</strong> <span className="text-slate-500">({cg.gameType})</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleArchiveCustomGame(cg.id)}
                      className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-800"
                    >
                      <Archive className="h-3 w-3" /> Archive
                    </button>
                  </div>
                ))}
              </div>
            )}
          </form>
        )}

        {/* GAME 1: SPOT THE SCAM RAPID-FIRE */}
        {activeGame === 'rapid' && (
          <div className="space-y-4">
            {rapidDone ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
                <Trophy className="mx-auto h-10 w-10 text-amber-500" />
                <h4 className="text-lg font-extrabold text-slate-900">
                  Round Complete! You busted {rapidCorrect} / {allRapidScenarios.length} scenarios!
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
                    Scenario {rapidIdx + 1} of {allRapidScenarios.length}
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
                Roleplay {chatIdx + 1} of {allChatChallenges.length}: {currentChat.scammerName}
              </span>
              <div className="flex gap-1.5">
                {allChatChallenges.map((c, idx) => (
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
                {allDetectiveCases.map((dc, idx) => (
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
