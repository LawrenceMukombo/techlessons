import type { AppLocale } from '../../shared/types';

export interface LocalePack {
  code: AppLocale;
  label: string;
  region: string;
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  nav: {
    home: string;
    paths: string;
    practice: string;
    projects: string;
    liveClass: string;
    collaborate: string;
    achievements: string;
    downloads: string;
    guardian: string;
    profile: string;
  };
  searchPlaceholder: string;
  glossaryTitle: string;
  glossaryTerms: Record<string, string>;
}

export const LOCALE_PACKS: Record<AppLocale, LocalePack> = {
  en: {
    code: 'en',
    label: 'English',
    region: 'International',
    greetingMorning: 'Good Morning',
    greetingAfternoon: 'Good Afternoon',
    greetingEvening: 'Good Evening',
    nav: {
      home: 'Home',
      paths: 'Learning Paths',
      practice: 'Practice & Quests',
      projects: 'Project Sandbox',
      liveClass: 'Live Classroom',
      collaborate: 'Collaborate & Help',
      achievements: 'Achievements & Certificates',
      downloads: 'Offline Downloads',
      guardian: 'Guardian Portal',
      profile: 'Profile & Safety',
    },
    searchPlaceholder: 'Search 51 lessons, skills, or glossary terms...',
    glossaryTitle: 'Key ICT Terms',
    glossaryTerms: {
      Hardware: 'Physical parts of a computer you can touch (screen, keyboard, CPU).',
      Software: 'Programs and apps that tell hardware what to do.',
      Password: 'A secret phrase protecting your account from strangers.',
      Phishing: 'A fake message trying to trick you into sharing secrets.',
      Spreadsheet: 'A grid of rows and columns used for budgets and formulas.',
      Algorithm: 'Clear step-by-step instructions to solve a problem.',
      Cloud: 'Saving and accessing files securely over the internet.',
    },
  },
  bem: {
    code: 'bem',
    label: 'Icibemba',
    region: 'Zambia',
    greetingMorning: 'Mwashibukeni',
    greetingAfternoon: 'Mwashibukeni / Mwabombeni',
    greetingEvening: 'Chungulo busuma',
    nav: {
      home: 'Ukutendekela',
      paths: 'Inshila sha Kusambilila',
      practice: 'Ukuesha & Imilimo',
      projects: 'Icifulo ca Milimo',
      liveClass: 'Ikalasi lya Nomba',
      collaborate: 'Ukubombela Pamo',
      achievements: 'Ifya Kupoka',
      downloads: 'Ifyabikwa Offline',
      guardian: 'Abafyashi',
      profile: 'Icipande Candi',
    },
    searchPlaceholder: 'Fwaya amasambililo 51 nelyo amashiwi...',
    glossaryTitle: 'Amashiwi ya ICT (Icibemba)',
    glossaryTerms: {
      Hardware: 'Ifyuma fya kompyuta ifyo wingekata (screen, keyboard, mouse).',
      Software: 'Ama-program ayo yabomba mukati ka kompyuta.',
      Password: 'Ishiwi lya nkama ilya kucingilila akaunti yobe.',
      Phishing: 'Ubufi bwa pa intaneti ubwa kufwaya ukwiba ifya nkama.',
      Spreadsheet: 'Itabulo lya kupenda indalama na ma-formula.',
      Algorithm: 'Intampulo sha kukonka pa kupwisha ubwafya.',
      Cloud: 'Ukusunga amafailo pa intaneti mu mutende.',
    },
  },
  nya: {
    code: 'nya',
    label: 'Chinyanja',
    region: 'Zambia / Malawi',
    greetingMorning: 'Mwauka bwanji',
    greetingAfternoon: 'Mwaswera bwanji',
    greetingEvening: 'Madzulo abwino',
    nav: {
      home: 'Poyambira',
      paths: 'Njira za Maphunziro',
      practice: 'Kuyesa & Ntchito',
      projects: 'Malo a Mapulojekiti',
      liveClass: 'Kalasi ya Panopa',
      collaborate: 'Kugwirira Pamodzi',
      achievements: 'Zopambana',
      downloads: 'Zosungidwa Offline',
      guardian: 'Makolo / Oyang’anira',
      profile: 'Mbiri Yanga',
    },
    searchPlaceholder: 'Fufuzani maphunziro 51 kapena mawu...',
    glossaryTitle: 'Mawu Ofunika a ICT (Chinyanja)',
    glossaryTerms: {
      Hardware: 'Ziwalo za kompyuta zomwe mungakhudze (screen, keyboard).',
      Software: 'Mapulogalamu omwe amauza kompyuta zochita.',
      Password: 'Mawu achinsinsi oteteza akaunti yanu.',
      Phishing: 'Uthenga wabodza wofuna kuba zinsinsi zanu.',
      Spreadsheet: 'Tebulo yowerengera ndalama ndi ma-formula.',
      Algorithm: 'Ndondomeko yatsatanetsatane yothetsera vuto.',
      Cloud: 'Kusunga mafayilo pa intaneti motetezeka.',
    },
  },
  toi: {
    code: 'toi',
    label: 'Chitonga',
    region: 'Zambia',
    greetingMorning: 'Mwabuka buti',
    greetingAfternoon: 'Mwayusa buti',
    greetingEvening: 'Buzuba bubotu',
    nav: {
      home: 'Kutalika',
      paths: 'Nzila zya Kwiiya',
      practice: 'Kusola & Milimo',
      projects: 'Cibaka ca Mapulojekiti',
      liveClass: 'Kilasi lya Lino',
      collaborate: 'Kubelekela Antoomwe',
      achievements: 'Zyakuzunda',
      downloads: 'Zyabikkwa Offline',
      guardian: 'Bazyali',
      profile: 'Mbiri Yangu',
    },
    searchPlaceholder: 'Yandaula ziiyo 51 naa mabala...',
    glossaryTitle: 'Mabala a ICT (Chitonga)',
    glossaryTerms: {
      Hardware: 'Zibeela zya kompyuta nzyokonzya kuguma.',
      Software: 'Mapulogilamu aabelesya kompyuta.',
      Password: 'Bbala lyamaseseke lyakukwabilila akaunti yako.',
      Phishing: 'Mulumbe wakubeja uuyanda kubba maseseke aako.',
      Spreadsheet: 'Tebulo yakubala mali ama-formula.',
      Algorithm: 'Ntaamu zyakutobela kutegwa umanye buyumuyumu.',
      Cloud: 'Kubikka mafayilo pa intaneti cakukwabililwa.',
    },
  },
  sw: {
    code: 'sw',
    label: 'Kiswahili',
    region: 'East & Central Africa',
    greetingMorning: 'Habari za Asubuhi',
    greetingAfternoon: 'Habari za Mchana',
    greetingEvening: 'Habari za Jioni',
    nav: {
      home: 'Nyumbani',
      paths: 'Njia za Kujifunza',
      practice: 'Mazoezi & Kazi',
      projects: 'Studio ya Miradi',
      liveClass: 'Darasa la Moja kwa Moja',
      collaborate: 'Shirikiana & Msaada',
      achievements: 'Mafanikio & Vyeti',
      downloads: 'Hifadhi Offline',
      guardian: 'Mlezi / Mzazi',
      profile: 'Wasifu & Usalama',
    },
    searchPlaceholder: 'Tafuta masomo 51, ujuzi, au istilahi...',
    glossaryTitle: 'Istilahi za ICT (Kiswahili)',
    glossaryTerms: {
      Hardware: 'Sehemu za kompyuta zinazoshikika (skrini, kibodi, kipanya).',
      Software: 'Programu zinazoongoza kompyuta kufanya kazi.',
      Password: 'Neno la siri linalolinda akaunti yako.',
      Phishing: 'Ujumbe bandia unaolenga kuiba taarifa zako za siri.',
      Spreadsheet: 'Jedwali la mahesabu, bajeti na fomula.',
      Algorithm: 'Hatua wazi za kufuata ili kutatua tatizo.',
      Cloud: 'Kuhifadhi faili kwa usalama kwenye mtandao.',
    },
  },
  fr: {
    code: 'fr',
    label: 'Français',
    region: 'Francophone Africa',
    greetingMorning: 'Bonjour',
    greetingAfternoon: 'Bon après-midi',
    greetingEvening: 'Bonsoir',
    nav: {
      home: 'Accueil',
      paths: 'Parcours',
      practice: 'Pratique & Quêtes',
      projects: 'Atelier Projets',
      liveClass: 'Classe en Direct',
      collaborate: 'Collaboration & Aide',
      achievements: 'Succès & Certificats',
      downloads: 'Téléchargements',
      guardian: 'Espace Parent',
      profile: 'Profil & Sécurité',
    },
    searchPlaceholder: 'Rechercher 51 leçons, compétences ou termes...',
    glossaryTitle: 'Glossaire TIC (Français)',
    glossaryTerms: {
      Hardware: 'Composants physiques d’un ordinateur (écran, clavier, unité centrale).',
      Software: 'Programmes et applications qui pilotent le matériel.',
      Password: 'Phrase secrète qui protège votre compte.',
      Phishing: 'Message frauduleux visant à voler vos informations.',
      Spreadsheet: 'Feuille de calcul pour budgets et formules.',
      Algorithm: 'Suite d’étapes précises pour résoudre un problème.',
      Cloud: 'Stockage sécurisé de fichiers accessibles sur Internet.',
    },
  },
};

export function getLocalePack(locale: AppLocale): LocalePack {
  return LOCALE_PACKS[locale] || LOCALE_PACKS.en;
}
