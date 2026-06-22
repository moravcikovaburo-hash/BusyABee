/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, TaskListing, Review, ChatThread, AppNotification, SupportTicket, CommunityReport, BeeLevel } from './types';

import beeAvatar1 from './assets/images/cute_bee_worker_1781885678575.jpg';
import beeAvatar2 from './assets/images/cute_bee_happy_1781885694645.jpg';
import beeAvatar3 from './assets/images/cute_bee_queen_1781885710111.jpg';
import beeAvatar4 from './assets/images/cute_bee_intelligent_1781885726820.jpg';
import beeAvatar5 from './assets/images/cute_bee_pilot_1781885867623.jpg';
import beeAvatar6 from './assets/images/cute_bee_builder_1781885885575.jpg';
import beeAvatar7 from './assets/images/cute_bee_gardener_1781885899683.jpg';
import beeAvatar8 from './assets/images/cute_bee_baker_1781885913451.jpg';

export const CATEGORIES = [
  { id: 'all', name: '🐝 Všetky kategórie', icon: 'Grid' },
  { id: 'gardening', name: '🏡 Záhradníctvo', icon: 'Leaf', description: 'Kosenie, pletie buriny, polievanie, starostlivosť o záhradu' },
  { id: 'garden_surplus', name: '🌱 Prebytky zo záhrady', icon: 'Sprout', description: 'Ponuka prebytočnej zeleniny, ovocia, byliniek, sadeníc pre susedov' },
  { id: 'pets', name: '🐕 Domáci miláčikovia', icon: 'Dog', description: 'Venčenie psov, kŕmenie mačiek, stráženie zvierat' },
  { id: 'cleaning', name: '🧹 Upratovanie', icon: 'Sparkles', description: 'Upratovanie izieb, umývanie okien, čistenie dvorov' },
  { id: 'repairs', name: '🛠️ Domáce opravy', icon: 'Hammer', description: 'Montáž nábytku, oprava pántov, upevnenie políc' },
  { id: 'shopping', name: '🛒 Nákupy', icon: 'ShoppingBag', description: 'Nákupy potravín, vyzdvihnutie balíkov, lekáreň' },
  { id: 'transport', name: '🚗 Preprava', icon: 'Car', description: 'Odvoz na stanicu, pomoc s prevozom krabíc' },
  { id: 'tutoring', name: '📚 Doučovanie', icon: 'BookOpen', description: 'Matematika, slovenský jazyk, angličtina, gitara' },
  { id: 'tech', name: '💻 Technológie', icon: 'Laptop', description: 'Nastavenie Wi-Fi, inštalácia programov, nastavenie TV' },
  { id: 'elderly', name: '👵 Pomoc seniorom', icon: 'Heart', description: 'Spoločnosť, prečítanie správ, drobná výpomoc v dome' },
  { id: 'other', name: '💡 Iné', icon: 'Info', description: 'Akékoľvek iné susedské služby a pomoc' }
];

export const LEVEL_RANGES: { name: BeeLevel; min: number; max: number; icon: string; badgeColor: string; label: string }[] = [
  { name: '🐝 Robotníčka', min: 0, max: 150, icon: '🐝', badgeColor: 'bg-yellow-50 text-yellow-800 border-yellow-200', label: '1. Úroveň: Robotníčka' },
  { name: '🌸 Pomocníčka', min: 151, max: 400, icon: '🌸', badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200', label: '2. Úroveň: Pomocníčka' },
  { name: '🛠️ Staviteľka', min: 401, max: 800, icon: '🛠️', badgeColor: 'bg-blue-50 text-blue-800 border-blue-200', label: '3. Úroveň: Staviteľka' },
  { name: '🔬 Expertka', min: 801, max: 1400, icon: '🔬', badgeColor: 'bg-indigo-50 text-indigo-800 border-indigo-200', label: '4. Úroveň: Expertka' },
  { name: '🏆 Majsterka', min: 1401, max: 2200, icon: '🏆', badgeColor: 'bg-purple-50 text-purple-800 border-purple-200', label: '5. Úroveň: Majsterka' },
  { name: '👑 Kráľovná', min: 2201, max: 999999, icon: '👑', badgeColor: 'bg-amber-100 text-amber-900 border-amber-300 font-bold', label: '6. Úroveň: Kráľovná' }
];

export function getLevelForXP(xp: number): BeeLevel {
  const range = LEVEL_RANGES.find(r => xp >= r.min && xp <= r.max);
  return range ? range.name : '🐝 Robotníčka';
}

export const INITIAL_USER: User = {
  id: 'user_u1',
  name: 'Matej Horváth',
  email: 'matej.kb@busybee.sk',
  avatar: beeAvatar1,
  isBee: true,
  xp: 130,
  level: '🐝 Robotníčka',
  rating: 4.88,
  reviewCount: 4,
  bio: 'Ahoj! Som sused z Ružinova, ktorý rád pomáha s montážou IKEA nábytku, nastavovaním routrov and občasným venčením psov. Vždy s úsmevom!',
  skills: ['Montáž nábytku', 'Nastavenie Wi-Fi', 'Kosenie trávnika', 'Doučovanie'],
  location: 'Bratislava - Ružinov',
  joinedDate: 'Október 2025',
  favoriteUserIds: ['bee_b2', 'bee_b5'],
  favoriteTaskIds: ['task_t2'],
  helperRewardType: 'negotiable',
  helperPrice: 'Dohodou / symbolicky',
  isFoundingBee: true
};

export const POPULAR_BEES: User[] = [
  {
    id: 'bee_b1',
    name: 'Peter Blaha',
    email: 'peter.blaha@post.sk',
    avatar: beeAvatar2,
    isBee: true,
    xp: 2450,
    level: '👑 Kráľovná', // In-game level
    rating: 4.98,
    reviewCount: 48,
    bio: 'Bývalý učiteľ technických dielní na dôchodku. Špecialista na záhradníctvo, domáce opravy a montáže. Rád trávim čas užitočne v našej komunite.',
    skills: ['Domáce opravy', 'Záhradníctvo', 'Brúsenie nástrojov', 'Inštalácia svietidiel'],
    location: 'Bratislava - Petržalka',
    joinedDate: 'Máj 2024',
    favoriteUserIds: [],
    favoriteTaskIds: [],
    helperRewardType: 'symbolic',
    helperPrice: 'Káva s koláčom, prípadne symbolické krytie nákladov'
  },
  {
    id: 'bee_b2',
    name: 'Lucia Tóthová',
    email: 'lucia.toth@sused.sk',
    avatar: beeAvatar3,
    isBee: true,
    xp: 950,
    level: '🔬 Expertka',
    rating: 4.91,
    reviewCount: 22,
    bio: 'Študentka environmentalistiky na UK. Veľmi rada pomôžem s polievaním kvetov, opaterou domácich zvierat and doučovaním chémie či biológie.',
    skills: ['Doučovanie chémie', 'Starostlivosť o kvety', 'Stráženie psov', 'Doučovanie jazykov'],
    location: 'Bratislava - Staré Mesto',
    joinedDate: 'Január 2025',
    favoriteUserIds: [],
    favoriteTaskIds: [],
    helperRewardType: 'full',
    helperPrice: '12 € / hodina',
    isFoundingBee: true
  },
  {
    id: 'bee_b3',
    name: 'Michal Hudec',
    email: 'miso.hudec@gmail.com',
    avatar: beeAvatar4,
    isBee: true,
    xp: 620,
    level: '🛠️ Staviteľka',
    rating: 4.79,
    reviewCount: 14,
    bio: 'Cez týždeň pracujem v logistike, cez víkendy rád pomôžem susedom s ťažkým sťahovaním, vypratávaním pivníc alebo odvozom starého nábytku.',
    skills: ['Ťažké sťahovanie', 'Nakladanie dodávok', 'Vypratávanie pivníc', 'Autodoprava'],
    location: 'Bratislava - Karlova Ves',
    joinedDate: 'August 2025',
    favoriteUserIds: [],
    favoriteTaskIds: [],
    helperRewardType: 'full',
    helperPrice: '15 € / hodina sťahovania'
  },
  {
    id: 'bee_b4',
    name: 'Samuel Krajčír',
    email: 'samo.krajcir@centrum.sk',
    avatar: beeAvatar5,
    isBee: true,
    xp: 90,
    level: '🐝 Robotníčka',
    rating: 4.70,
    reviewCount: 3,
    bio: 'Mladý študent, ktorý hľadá drobné brigády v okolí. Veľmi usilovný, ochotný pokosiť trávu, vyvenčiť psíka alebo pomôcť s nákupom.',
    skills: ['Kosenie trávnika', 'Hrabanie lístia', 'Nákupy', 'Čistenie terasy'],
    location: 'Bratislava - Dúbravka',
    joinedDate: 'Máj 2026',
    favoriteUserIds: [],
    favoriteTaskIds: [],
    helperRewardType: 'free',
    helperPrice: 'Zadarmo (Susedská výpomoc)'
  },
  {
    id: 'bee_b5',
    name: 'Zuzana Melcerová',
    email: 'zuzka.melcer@azet.sk',
    avatar: beeAvatar6,
    isBee: true,
    xp: 1550,
    level: '🏆 Majsterka',
    rating: 4.95,
    reviewCount: 34,
    bio: 'IT inžinierka s vášňou pre domáce sieťové technológie. Ak vám padá Wi-Fi, neviete nastaviť tlačiareň alebo si neviete dať rady so softvérom, rada pomôžem.',
    skills: ['Diagnostika Wi-Fi', 'Vyčistenie PC', 'Zapojenie tlačiarní', 'Nastavenie TV boxov'],
    location: 'Bratislava - Nové Mesto',
    joinedDate: 'Júl 2024',
    favoriteUserIds: [],
    favoriteTaskIds: [],
    helperRewardType: 'full',
    helperPrice: '20 € / úkon'
  }
];

export const INITIAL_TASKS: TaskListing[] = [
  {
    id: 'task_tsurplus_1',
    title: 'Sadenice cherry paradajok a chilli papričiek',
    description: 'Zostalo mi po vysádzaní skleníka asi 10 kusov krásnych, silných prebytočných sadeníc sladkých cherry paradajok a 4 kelímky pálivých chilli papričiek. Vypestované s láskou na našej domácej hriadke v Ružinove. Už začínajú nahadzovať kvety.',
    category: 'garden_surplus',
    location: 'Bratislava - Ružinov',
    creatorId: 'user_u88',
    creatorName: 'Jakub Švec',
    creatorAvatar: beeAvatar5,
    neededDate: 'Tento týždeň po 17:00',
    xpReward: 40,
    status: 'open',
    offers: [],
    rewardType: 'free',
    price: 'Darujem za odvoz',
    surplusType: 'gift',
    urgency: 'flexible'
  },
  {
    id: 'task_tsurplus_2',
    title: 'Čerstvá bio rebarbora a domáce bylinky',
    description: 'Obrali sme veľké množstvo sviežej rebarbory a mäty, ktoré nestíhame spracovať. Všetko je 100% bio bez postrekov. Radi vymeníme za niečo iné zo záhrady (napr. jahody, šalát, ríbezle, med) prípadne predáme celý zväzok za symbolické euro.',
    category: 'garden_surplus',
    location: 'Bratislava - Nové Mesto',
    creatorId: 'user_u77',
    creatorName: 'Eva Molnárová',
    creatorAvatar: beeAvatar7,
    neededDate: 'Dnes alebo zajtra',
    xpReward: 50,
    status: 'open',
    offers: [],
    rewardType: 'symbolic',
    price: 'Výmena za iné plodiny / 1 € zväzok',
    surplusType: 'exchange',
    urgency: 'today'
  },
  {
    id: 'task_t1',
    title: 'Pomoc s vytriedením a zbalením kníh na povale',
    description: 'Máme asi 10 veľkých krabíc starých kníh a časopisov na povale, ktoré treba roztriediť, zabaliť do fólie a uložiť do plastových boxov proti vlhkosti. Treba vyjsť po rebríku. Respirátor proti prachu poskytneme!',
    category: 'cleaning',
    location: 'Bratislava - Ružinov',
    creatorId: 'user_u99',
    creatorName: 'Babička Mária Vargová',
    creatorAvatar: beeAvatar3,
    neededDate: 'Zajtra poobede',
    xpReward: 90,
    status: 'open',
    offers: [
      {
        id: 'offer_o1',
        beeId: 'bee_b3',
        beeName: 'Michal Hudec',
        beeAvatar: beeAvatar4,
        beeLevel: '🛠️ Staviteľka',
        beeRating: 4.79,
        message: 'Dobrý deň, pani Mária. Rád vám s tými ťažkými krabicami pomôžem a znesiem ich dolu alebo bezpečne zabalím. Mám k dispozícii aj vlastnú pevnú lepiacu pásku.',
        createdDate: 'Pred 2 hodinami'
      }
    ],
    rewardType: 'symbolic',
    price: 'Domáci jablkový koláč a dobrá káva',
    urgency: 'today'
  },
  {
    id: 'task_t2',
    title: 'Individuálne lekcie hry na akustickú gitaru',
    description: 'Nedávno som zdedil krásnu akustickú gitaru, ale nemám žiadne hudobné základy. Hľadám trpezlivého suseda, ktorý by ma naučil správny prstoklad, základné akordy (A, C, D, G, Em) a jednoduché cvičenia na koordináciu. Sladké koláče a čaj zaručené!',
    category: 'tutoring',
    location: 'Bratislava - Staré Mesto',
    creatorId: 'user_u88',
    creatorName: 'Jakub Švec',
    creatorAvatar: beeAvatar5,
    neededDate: 'Táto sobota dopoludnia',
    xpReward: 120,
    status: 'open',
    offers: [],
    rewardType: 'full',
    price: '15 € / hodina',
    urgency: 'flexible'
  },
  {
    id: 'task_t3',
    title: 'Kŕmenie a kontrola kocúra Bernarda počas víkendu',
    description: 'Hľadáme zodpovedného suseda na občasnú návševu nášho bytu 2-krát denne (ráno a večer) v piatok a sobotu. Treba nasypať granule, vyčistiť záchodík a chvíľu sa s ním pohrať s laserom. Bernard is starší mílius, len na začiatku trochu plachý.',
    category: 'pets',
    location: 'Bratislava - Nové Mesto',
    creatorId: 'user_u77',
    creatorName: 'Eva Molnárová',
    creatorAvatar: beeAvatar7,
    neededDate: 'Tento piatok & sobota',
    xpReward: 80,
    status: 'open',
    offers: [
      {
        id: 'offer_o2',
        beeId: 'bee_b2',
        beeName: 'Lucia Tóthová',
        beeAvatar: beeAvatar3,
        beeLevel: '🔬 Expertka',
        beeRating: 4.91,
        message: 'Ahoj Eva! Bývam len tri ulice od teba a mačky priam zbožňujem. Rada sa o Bernarda postarám a pošlem ti fotku pri každej návšteve.',
        createdDate: 'Pred 42 minútami'
      }
    ],
    rewardType: 'free',
    price: 'Zadarmo (Susedská výpomoc)',
    urgency: 'urgent'
  },
  {
    id: 'task_t4',
    title: 'Montáž vešiaka na kľúče a oprava dvierok na špajzi',
    description: 'Drevený organizér na kľúče na chodbe nám odpadáva zo steny, a dvierka na kuchynskej špajzi sa nedajú úplne zavrieť (pánt vyzerá uvoľnený alebo vykrivený). Potrebujem niekoho so vŕtačkou a pár hmoždinkami do sadrokartónu.',
    category: 'repairs',
    location: 'Bratislava - Petržalka',
    creatorId: 'user_u66',
    creatorName: 'Juraj Kováčik',
    creatorAvatar: beeAvatar8,
    neededDate: 'Kedykoľvek budúci týždeň',
    xpReward: 70,
    status: 'assigned',
    assignedBeeId: 'bee_b1',
    assignedBeeName: 'Peter Blaha',
    offers: [],
    rewardType: 'full',
    price: '20 € celkovo',
    urgency: 'flexible'
  }
];

export const MOCK_REVIEWS: Review[] = [
  {
    id: 'rev_1',
    authorName: 'Patrícia Balážová',
    authorAvatar: beeAvatar1,
    rating: 5,
    comment: 'Pán Peter bol úžasný! Opravil nám vŕzgajúce schody za necelú hodinu a ešte ukázal synovi, ako správne brúsiť drevo. Skutočný klenot našej komunity.',
    date: 'Pred 2 dňami',
    taskTitle: 'Oprava vŕzgajúceho schodiska'
  },
  {
    id: 'rev_2',
    authorName: 'Róbert Antal',
    authorAvatar: beeAvatar5,
    rating: 5,
    comment: 'Lucia skvelo doučila našu dcéru základy chémie pred písomkou. Vysvetlila ťažké vzorce formou každodenných príkladov. Sme veľmi vďační.',
    date: 'Pred 2 týždňami',
    taskTitle: 'Doučovanie chémie pred písomkou'
  },
  {
    id: 'rev_3',
    authorName: 'Marián Švec',
    authorAvatar: beeAvatar6,
    rating: 4,
    comment: 'Pomohol nám zniesť ťažké skrine do pivnice. Veľmi silný a ochotný chalan, dával skvelý pozor, aby neuchodil steny v bytovke.',
    date: 'Pred mesiacom',
    taskTitle: 'Sťahovanie starého šatníka'
  }
];

export const FAQ_ITEMS = [
  {
    q: 'Ako funguje platforma BusyBee? Platí sa niečo?',
    a: 'BusyBee je hyperlokálna komunitná platforma pre susedov. Naším primárnym cieľom je vzájomná pomoc a spájanie ľudí. Aplikácia je úplne bezplatná, bez provízií a akýchkoľvek skrytých poplatkov.'
  },
  {
    q: 'Platí sa pomocníkom? Nahrádzajú XP body peniaze?',
    a: 'XP body NIE SÚ platidlo ani mena a v žiadnom prípade nenahrádzajú finančnú odmenu! Sú určené výhradne na budovanie reputácie, motiváciu, odomykanie vyšších úrovní a zvyšovanie dôvery v komunite. Ak sa rozhodnete poskytnúť pomocníkovi finančnú alebo materiálnu kompenzáciu, výška odmeny je čisto vašou vzájomnou dohodou. BusyBee nesprostredkúva platby, neúčtuje provízie a nevstupuje do dohôd medzi vami.'
  },
  {
    q: 'Je BusyBee klasický marketplace ako Fiverr alebo inzertný portál?',
    a: 'Nie, BusyBee nie je klasickým komerčným inzertným portálom ani marketplacom. Nejde o hľadanie najlacnejších komerčných služieb ani o klasický biznis. Hlavným cieľom je vytvoriť silnú, bezpečnú a trvalú susedskú sieť, kde si ľudia dokážu nezištne pomôcť v rámci jednej mestskej časti, spoznať svojich susedov a spoločne budovať lepšiu lokálnu komunitu.'
  },
  {
    q: 'Čo je to XP systém a aké sú úrovne?',
    a: 'Aby sme zaistili bezpečnosť a spoľahlivosť, pomocníci získavajú body skúseností (XP) za každú úspešne dokončenú pomoc. Body pomáhajú rozlišovať skúsených členov komunity prostredníctvom úrovní: 1. Robotníčka, 2. Pomocníčka, 3. Staviteľka, 4. Expertka, 5. Majsterka a najvyššia hodnosť 6. Kráľovná.'
  },
  {
    q: 'Ako sa staráte o bezpečnosť susedov?',
    a: 'Odporúčame prečítať si hodnotenia a recenzie, ktoré pomocníkovi zanechali iní susedia. Komunikujte výhradne cez náš integrovaný chat, a pri prvom stretnutí uprednostňujte denné hodiny a dohľad ďalšej osoby. Podozrivé profily či nevhodné inzeráty môžete okamžite nahlásiť lokálnemu moderátorovi cez zabudovaný systém.'
  }
];

export const COMMUNITY_GUIDELINES = [
  {
    title: '🐝 Buďte milí a susedskí',
    desc: 'Snažte sa ku všetkým správať s rešpektom, trpezlivosťou a úsmevom. Žiadna diskriminácia, osočovanie alebo vulgarizmy nebudú tolerované. Sme tu, aby sme si pomáhali.'
  },
  {
    title: '🚫 Žiadny firemný marketing',
    desc: 'Nepoužívajte BusyBee na hromadnú reklamu komerčných firiem, sieťového marketingu (MLM) alebo agentúrnych služieb. Sme platforma pre priamu susedskú pomoc a férove privátne zárobky miestnych pomocníkov.'
  },
  {
    title: '⚠️ Žiadna nebezpečná práca',
    desc: 'Nežiadajte ani neponúkajte práce na rizikových stavbách, montáž vo výškach bez istenia, zaobchádzanie s nebezpečnými látkami či lekársku starostlivosť bez licencie.'
  },
  {
    title: '🔒 Chráňte si svoje osobné údaje',
    desc: 'Na komunikáciu používajte výhradne náš chat. Nikdy v opise úlohy neuvádzajte svoje presné rodné číslo, čísla kreditných kariet, presné heslá alebo privátne telefonické kontakty na verejné prezeranie.'
  },
  {
    title: '🧹 Zanechajte priestor čistejší než bol',
    desc: 'Pomocníci s hrdosťou dbajú na to, aby po dokončení práce upratali všetky hobliny, odstresnuté konáre či obaly od krabíc. Slušnosť a poriadok sú našou vizitkou.'
  }
];

export const INITIAL_CHATS: ChatThread[] = [
  {
    id: 'thread_1',
    otherParticipantId: 'bee_b1',
    otherParticipantName: 'Peter Blaha',
    otherParticipantAvatar: beeAvatar2,
    otherParticipantTitle: '👑 Kráľovná',
    lastMessageText: 'Ahoj! Zoberiem so sebou celú skrinku s náradím zajtra o 10:00. Daj mi vedieť, či netreba ešte niečo.',
    lastMessageTime: '10:42 AM',
    unreadCount: 1,
    messages: [
      {
        id: 'msg_1',
        senderId: 'user_u1',
        senderName: 'Matej Horváth',
        senderAvatar: beeAvatar1,
        text: 'Ahoj Peter! Veľká vďaka, že si sa podujal na opravu toho nášho pántu na špajzi.',
        timestamp: '10:35 AM'
      },
      {
        id: 'msg_2',
        senderId: 'bee_b1',
        senderName: 'Peter Blaha',
        senderAvatar: beeAvatar2,
        text: 'Ahoj! Zoberiem so sebou celú skrinku s náradím zajtra o 10:00. Daj mi vedieť, či netreba ešte niečo.',
        timestamp: '10:42 AM'
      }
    ]
  },
  {
    id: 'thread_2',
    otherParticipantId: 'bee_b2',
    otherParticipantName: 'Lucia Tóthová',
    otherParticipantAvatar: beeAvatar3,
    otherParticipantTitle: '🔬 Expertka',
    lastMessageText: 'Môžem vám poslať materiály na chémiu vopred, ak chcete.',
    lastMessageTime: 'Včera',
    unreadCount: 0,
    messages: [
      {
        id: 'msg_3',
        senderId: 'bee_b2',
        senderName: 'Lucia Tóthová',
        senderAvatar: beeAvatar3,
        text: 'Ahoj, rada doučím chémiu alebo biológiu! Mám veľa prehľadných tabuliek.',
        timestamp: 'Predvčerom'
      },
      {
        id: 'msg_4',
        senderId: 'user_u1',
        senderName: 'Matej Horváth',
        senderAvatar: beeAvatar1,
        text: 'To by bolo super, Lucia. Dcéra má trochu guláš v periodickej tabuľke.',
        timestamp: 'Predvčerom'
      },
      {
        id: 'msg_5',
        senderId: 'bee_b2',
        senderName: 'Lucia Tóthová',
        senderAvatar: beeAvatar3,
        text: 'Môžem vám poslať materiály na chémiu vopred, ak chcete.',
        timestamp: 'Včera'
      }
    ]
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'not_1',
    title: '🏆 Odomknutý úspech!',
    body: 'Získali ste odznak „Prvý susedský let“ za úspešné prečítanie pravidiel komunity. Gratulujeme!',
    type: 'badge',
    timestamp: 'Pred 20 minútami',
    read: false
  },
  {
    id: 'not_2',
    title: '⚡ Získané skúsenosti',
    body: 'Za vytvorenie vášho profilu a výber zručností ste získali +50 XP bodov!',
    type: 'xp',
    timestamp: 'Pred 1 hodinou',
    read: false
  },
  {
    id: 'not_3',
    title: '📩 Nová ponuka pomoci',
    body: 'Michal Hudec reagoval na vašu úlohu: Skladanie kníh na povale!',
    type: 'offer',
    timestamp: 'Pred 2 hodinami',
    read: true
  }
];

export const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'tick_1',
    ticketId: 'REQ-1092',
    subject: 'Neprišiel mi potvrdzujúci e-mail pri testovacej registrácii',
    description: 'Skúšobne som sa chcel zaregistrovať a v sandboxe to prebehlo, len ma zaujíma ako prebieha skutočné doručenie na reálnu adresu.',
    category: 'Technická chyba',
    status: 'Resolved',
    createdDate: '18. Jún 2026'
  }
];

export const INITIAL_REPORTS: CommunityReport[] = [
  {
    id: 'rep_1',
    reporterName: 'Sused Ján',
    reportedName: 'Komerčná Firma s.r.o.',
    reason: 'Komerčná reklama',
    targetType: 'listing',
    targetId: 'task_tfake',
    details: 'Tento inzerát ponúka drahé profesionálne tepovanie sedačiek za 150€ a odkazuje na firemnú webstránku.',
    status: 'pending',
    createdDate: '18. Jún 2026'
  }
];
