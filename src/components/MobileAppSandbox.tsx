/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, TaskListing, Review, ChatThread, AppNotification, SupportTicket, CommunityReport, Hive, PopulationBracket } from '../types';
import Onboarding from './Onboarding';
import HomeScreen from './HomeScreen';
import TaskSystem from './TaskSystem';
import ChatSystem from './ChatSystem';
import ProfileScreen from './ProfileScreen';
import CommunityScreen from './CommunityScreen';
import SafetyScreen from './SafetyScreen';
import SettingsScreen from './SettingsScreen';
import Mascot from './Mascot';
import { LEVEL_RANGES, getLevelForXP } from '../mockData';
import { Bell, Heart, Home, MessageSquare, ShieldCheck, Users, Settings as SettingsIcon, LogOut, Check, ArrowRight, Share2, Sparkles, Award, Lock } from 'lucide-react';
import { 
  createReview, 
  saveTask, 
  deleteTask, 
  createCommunityReport, 
  createSupportTicket 
} from '../services/firebaseService';

interface MobileAppSandboxProps {
  currentUser: User;
  setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
  allTasks: TaskListing[];
  setAllTasks: React.Dispatch<React.SetStateAction<TaskListing[]>>;
  activeBees: User[];
  setActiveBees: React.Dispatch<React.SetStateAction<User[]>>;
  activeChats: ChatThread[];
  setActiveChats: React.Dispatch<React.SetStateAction<ChatThread[]>>;
  allNotifs: AppNotification[];
  setAllNotifs: React.Dispatch<React.SetStateAction<AppNotification[]>>;
  allTickets: SupportTicket[];
  setAllTickets: React.Dispatch<React.SetStateAction<SupportTicket[]>>;
  allReports: CommunityReport[];
  setAllReports: React.Dispatch<React.SetStateAction<CommunityReport[]>>;
  hives: Hive[];
  setHives: React.Dispatch<React.SetStateAction<Hive[]>>;
  populationBrackets: PopulationBracket[];
  setPopulationBrackets: React.Dispatch<React.SetStateAction<PopulationBracket[]>>;
  onToggleMode?: () => void;
  isAuthenticated?: boolean;
  isAuthLoading?: boolean;
  onSignOut?: () => void;
}

// --- TEMPORARY DEVELOPER TESTING CONFIGURATION ---
// Flip this to false to permanently disable and fully strip the dev console from the production build.
export const SHOW_DEV_TESTING_HUD = false;

export default function MobileAppSandbox({
  currentUser, setCurrentUser,
  allTasks, setAllTasks,
  activeBees, setActiveBees,
  activeChats, setActiveChats,
  allNotifs, setAllNotifs,
  allTickets, setAllTickets,
  allReports, setAllReports,
  hives, setHives,
  populationBrackets, setPopulationBrackets,
  onToggleMode,
  isAuthenticated,
  isAuthLoading,
  onSignOut
}: MobileAppSandboxProps) {
  
  // App-level status states
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false); // Start signed out to show the gorgeous landing page
  const [activeScreen, setActiveScreen] = useState<'home' | 'lobby' | 'messages' | 'directory' | 'faq' | 'profile' | 'settings'>('home');
  const [inviteCopied, setInviteCopied] = useState<boolean>(false);

  // Temporary Developer Testing Mode states
  const [tempDevAddedBees, setTempDevAddedBees] = useState<number>(0);
  const [devForceOpenHive, setDevForceOpenHive] = useState<boolean>(false);
  const [devDemoHiveActive, setDevDemoHiveActive] = useState<boolean>(false);
  const [isDevHudExpanded, setIsDevHudExpanded] = useState<boolean>(false);

  // Checks environment contexts to render Dev HUD only for authorized previewers/developers
  const isDeveloperTestingEnvironment = () => {
    if (!SHOW_DEV_TESTING_HUD) return false;
    const hostname = window.location.hostname;
    return (
      import.meta.env.DEV ||
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname.includes('ais-dev-') ||
      hostname.includes('ais-pre-') ||
      hostname.includes('europe-west2.run.app') ||
      window.location.search.includes('dev=true') ||
      window.location.search.includes('test=true') ||
      window.location.search.includes('demo=true')
    );
  };

  // Pre-load a fully filled out, rich demo neighborhood community
  const handleEnterDemoHive = () => {
    setDevForceOpenHive(true);
    setDevDemoHiveActive(true);
    setTempDevAddedBees(0);
    setIsLoggedIn(true);

    const currentNeigh = currentUserHive ? currentUserHive.neighborhood : 'Bratislava - Ružinov';

    // 1. Simulate Slovak preloaded founding bees at peak activity levels
    const updatedBees = activeBees.map((b, i) => ({
      ...b,
      location: currentNeigh,
      rating: Math.round((4.7 + (i * 0.05)) * 100) / 100,
      xp: 200 + (i * 380),
      reviewCount: 6 + (i * 4),
      isFoundingBee: true
    }));

    const demoExtraBees: User[] = [
      {
        id: 'bee_demo_9',
        name: 'Ing. Veronika Šebestová',
        email: 'veronika.sebestova@gmail.com',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
        isBee: true,
        xp: 1750,
        level: '🏆 Majsterka',
        rating: 4.95,
        reviewCount: 38,
        bio: 'Certifikovaná permakultúrna dizajnérka a bylinkárka. Veľmi rada poradím s výsadbou záhonov, zberom bylín a ekologickým záhradkárčením.',
        skills: ['Permakultúra', 'Starostlivosť o záhradu', 'Rezanie stromov', 'Odborné rady'],
        location: currentNeigh,
        joinedDate: 'Február 2025',
        favoriteUserIds: [],
        favoriteTaskIds: [],
        helperRewardType: 'negotiable',
        helperPrice: 'Dohodou (poteší domáci džem)'
      },
      {
        id: 'bee_demo_10',
        name: 'Milan Kováč',
        email: 'milan.kovac@zoznam.sk',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
        isBee: true,
        xp: 1100,
        level: '🔬 Expertka',
        rating: 4.86,
        reviewCount: 19,
        bio: 'Susedský inštalatér a elektrikár na voľnej nohe. Pomôžem s kvapkajúcim vodovodným kohútikom, výmenou vyhorenej zásuvky alebo zapojením digestora.',
        skills: ['Opravy sanity', 'Elektroinštalácia', 'Silikónovanie', 'Opravy kuchýň'],
        location: currentNeigh,
        joinedDate: 'Včera',
        favoriteUserIds: [],
        favoriteTaskIds: [],
        helperRewardType: 'full',
        helperPrice: '10 - 15 € / hodina'
      },
      {
        id: 'bee_demo_11',
        name: 'Anna Sotáková',
        email: 'anna.sotakova@post.sk',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        isBee: true,
        xp: 320,
        level: '🌸 Pomocníčka',
        rating: 4.92,
        reviewCount: 9,
        bio: 'Ahoj susedia, rada strážim a venčím psíkov. Mám voľný čas najmä počas doobedí a cez víkendy. V našom krásnom susedstve bývam už 10 rokov.',
        skills: ['Venčenie psov', 'Kŕmenie zvierat', 'Starostlivosť o mačky', 'Susedské venčenie'],
        location: currentNeigh,
        joinedDate: 'Tento týždeň',
        favoriteUserIds: [],
        favoriteTaskIds: [],
        helperRewardType: 'symbolic',
        helperPrice: 'Symbolických 5 € za prechádzku'
      }
    ];

    setActiveBees(prev => {
      const merged = [...updatedBees, ...demoExtraBees];
      const seen = new Set();
      return merged.filter(b => {
        if (seen.has(b.id)) return false;
        seen.add(b.id);
        return true;
      });
    });

    // 2. Clear then populate neighborhood tasks
    const newDemoTasks: TaskListing[] = [
      {
        id: 'task_demo_101',
        title: 'Pomoc s odnášaním starého nábytku do zberného dvora',
        description: 'Máme na chodbe 3 rozmontované skrine a starú sedaciu súpravu, ktoré potrebujem zniesť z 3. poschodia a odviezť na zberný dvor. Niektoré dosky sú naozaj ťažké. Auto (dodávku) zabezpečím, potrebujem len ochotného pomocníka!',
        category: 'transport',
        location: currentNeigh,
        creatorId: 'user_u99',
        creatorName: 'Mária Vargová',
        creatorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
        neededDate: 'Tento piatok popoludní',
        xpReward: 150,
        status: 'open',
        offers: [
          {
            id: 'off_demo_101',
            beeId: 'bee_demo_10',
            beeName: 'Milan Kováč',
            beeAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
            beeLevel: '🔬 Expertka',
            beeRating: 4.86,
            message: 'Ahoj, s tými skriňami zbehnem k tebe veľmi rád a naložíme to bleskovo spolu. V piatok mám celé poobedie čas.',
            createdDate: 'Pred hodinou'
          }
        ],
        rewardType: 'full',
        price: '25 € celkovo',
        urgency: 'today'
      },
      {
        id: 'task_demo_102',
        title: 'Doučovanie slovenčiny a gramatiky k prijímačkám',
        description: 'Hládám milého a trpezlivého doučovateľa pre môjho 9-ročného chlapca na intenzívne zopakovanie učiva slovenčiny, vetného rozboru a pravopisu k blížiacim sa prijímacím skúškam. Najlepšie u nás doma raz za týždeň.',
        category: 'tutoring',
        location: currentNeigh,
        creatorId: 'user_u88',
        creatorName: 'Klaudia Nemcová',
        creatorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200',
        neededDate: 'Pravidelne podľa dohody',
        xpReward: 100,
        status: 'open',
        offers: [],
        rewardType: 'full',
        price: '12 € / hodina',
        urgency: 'flexible'
      },
      {
        id: 'task_demo_103',
        title: 'Kosenie a pletie predzahrádky pred vchodom bytovky',
        description: 'Naša malá predzáhradka potrebuje generálnu jesennú úpravu. Treba pokosiť cca 40 m2 trávnika, vytrhať divokú burinu okolo ružových kríkov. Svoje náradie je potrebné doniesť si so sebou.',
        category: 'gardening',
        location: currentNeigh,
        creatorId: 'user_u77',
        creatorName: 'Ing. Jozef Švec',
        creatorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
        neededDate: 'Tento víkend',
        xpReward: 95,
        status: 'assigned',
        assignedBeeId: 'bee_demo_10',
        assignedBeeName: 'Milan Kováč',
        offers: [],
        rewardType: 'symbolic',
        price: 'Dve basy vychladeného piva a výborná štrúdľa',
        urgency: 'urgent'
      }
    ];

    setAllTasks(prev => {
      const merged = [...newDemoTasks, ...prev];
      const seen = new Set();
      return merged.filter(t => {
        if (seen.has(t.id)) return false;
        seen.add(t.id);
        return true;
      });
    });

    // 3. Populate preloaded direct message chat logs
    const newDemoChats: ChatThread[] = [
      {
        id: 'chat_demo_101',
        otherParticipantId: 'bee_demo_10',
        otherParticipantName: 'Milan Kováč',
        otherParticipantAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
        otherParticipantTitle: 'Susedský Remeselník',
        lastMessageText: 'Dohodnuté. Prídem v sobotu ráno o 9:00 a opravíme ten kvapkajúci ventil.',
        lastMessageTime: 'Dnes 08:42',
        unreadCount: 0,
        messages: [
          {
            id: 'dm_d1_1',
            senderId: currentUser.id,
            senderName: currentUser.name,
            senderAvatar: currentUser.avatar,
            text: 'Ahoj Milan, prosím ťa pomohol by si mi s kvapkajúcim ventilom pod kuchynským drezom? Hrozne to tečie.',
            timestamp: 'Včera 19:15'
          },
          {
            id: 'dm_d1_2',
            senderId: 'bee_demo_10',
            senderName: 'Milan Kováč',
            senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
            text: 'Čauko! Samozrejme, s tým si hravo poradím. Pravdepodobne stačí vymeniť tesnenie pod ventilom alebo ho celý presilikónovať. Kedy mám prísť?',
            timestamp: 'Včera 19:30'
          },
          {
            id: 'dm_d1_3',
            senderId: currentUser.id,
            senderName: currentUser.name,
            senderAvatar: currentUser.avatar,
            text: 'Super, najviac by mi to vyhovovalo cez víkend, prípadne piatok kedykoľvek po obede.',
            timestamp: 'Včera 21:00'
          },
          {
            id: 'dm_d1_4',
            senderId: 'bee_demo_10',
            senderName: 'Milan Kováč',
            senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
            text: 'Dohodnuté. Prídem v sobotu ráno o 9:00 a opravíme ten kvapkajúci ventil.',
            timestamp: 'Dnes 08:42'
          }
        ]
      },
      {
        id: 'chat_demo_102',
        otherParticipantId: 'bee_demo_11',
        otherParticipantName: 'Anna Sotáková',
        otherParticipantAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        otherParticipantTitle: 'Starostlivosť o psíkov',
        lastMessageText: 'Rada vám psíka vyvenčím! Napíšte mi kedy sa vám to hodí.',
        lastMessageTime: 'Pred hodinou',
        unreadCount: 1,
        messages: [
          {
            id: 'dm_d2_1',
            senderId: 'bee_demo_11',
            senderName: 'Anna Sotáková',
            senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
            text: 'Ahoj! Videla som, že hľadáš niekoho na staranie sa o labradora Buddyho. Rada vám psíka vyvenčím! Napíšte mi kedy sa vám to hodí.',
            timestamp: 'Pred hodinou'
          }
        ]
      }
    ];

    setActiveChats(prev => {
      const merged = [...newDemoChats, ...prev];
      const seen = new Set();
      return merged.filter(c => {
        if (seen.has(c.id)) return false;
        seen.add(c.id);
        return true;
      });
    });

    // 4. Populate notifications Inbox
    const newDemoNotifs: AppNotification[] = [
      {
        id: 'not_demo_101',
        title: '🎉 Susedský úľ Ružinov bol úspešne otvorený!',
        body: 'Dosiahli sme plný limit zakladajúcich členov! Komunita, funkcie, directory a lobby sú odteraz kompletne sprístupnené celej štvrti.',
        type: 'info',
        timestamp: 'Práve teraz',
        read: false
      },
      {
        id: 'not_demo_102',
        title: '⭐ Získali ste nové hodnotenie',
        body: 'Sused Ján vám udelil vynikajúcich 5.0 ★ za inštaláciu Wi-Fi routra a napísal skvelý posudok. Pripísalo sa vám aj +50 XP.',
        type: 'xp',
        timestamp: 'Pred 2 dňami',
        read: true
      }
    ];

    setAllNotifs(prev => {
      const merged = [...newDemoNotifs, ...prev];
      const seen = new Set();
      return merged.filter(n => {
        if (seen.has(n.id)) return false;
        seen.add(n.id);
        return true;
      });
    });

    // 5. Update my currentUser statistics details to maximum
    setCurrentUser(prev => ({
      ...prev,
      xp: 1530,
      level: '🏆 Majsterka',
      reviewCount: 18,
      rating: 4.95,
      isBee: true,
      bio: 'Skúsený zakladajúci člen pre Bratislava - Ružinov. Pomáham celému okoliu s inštaláciami, sieťami a IT. Rád sa porozprávam pri dobrej káve.',
      skills: ['Diagnostika Wi-Fi', 'Vyčistenie PC', 'Montáž IKEA stolov', 'Susedské poradenstvo']
    }));

    // Trigger sweet feedback buzz
    playBuzzSoundOption();
    setActiveScreen('home');
  };

  // Local safety blocks persistence states
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('busybee_blocked_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [mutedUserIds, setMutedUserIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('busybee_muted_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync back to localstorage:
  React.useEffect(() => {
    localStorage.setItem('busybee_blocked_ids', JSON.stringify(blockedUserIds));
  }, [blockedUserIds]);

  React.useEffect(() => {
    localStorage.setItem('busybee_muted_ids', JSON.stringify(mutedUserIds));
  }, [mutedUserIds]);

  const handleToggleBlockUser = (userId: string) => {
    setBlockedUserIds(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleToggleMuteUser = (userId: string) => {
    setMutedUserIds(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleSubmitReport = (reportedName: string, targetId: string, reason: string, details: string) => {
    const newReport = {
      id: `rep_${Date.now()}`,
      reporterName: currentUser.name || 'Matej Horváth',
      reportedName,
      reason,
      targetType: 'user' as const,
      targetId,
      details,
      status: 'pending' as const,
      createdDate: 'Dnes'
    };
    setAllReports(prev => [newReport, ...prev]);
  };

  // Synchronize authentication status with Firebase from parent
  React.useEffect(() => {
    if (isAuthenticated) {
      setIsLoggedIn(true);
    } else {
      // If signed out, check if currently on a mock pilot/demo account
      const isDemo = currentUser && (currentUser.id === 'user_u1' || currentUser.id === 'bee_b1' || currentUser.id === 'bee_b5');
      if (!isDemo && currentUser && currentUser.id !== 'user_guest') {
        setIsLoggedIn(false);
      }
    }
  }, [isAuthenticated, currentUser?.id]);

  // Dynamic Hive lookup based on user's selected location name
  const userLocationStr = currentUser.location || 'Bratislava - Ružinov';
  
  // Find which hive of ours matches this user's location
  const currentUserHive = hives.find(h => {
    const locLower = userLocationStr.toLowerCase();
    const neighLower = h.neighborhood.toLowerCase();
    const cityLower = h.city.toLowerCase();
    return locLower.includes(neighLower) || locLower.includes(cityLower) || neighLower.includes(locLower) || cityLower.includes(locLower);
  }) || hives.find(h => h.neighborhood.includes('Ružinov')) || hives[0];

  const getRequiredBeesForHive = (h?: Hive) => {
    if (!h) return 50;
    if (h.customTarget) return h.customTarget;
    const sorted = [...populationBrackets].sort((a, b) => a.limit - b.limit);
    for (const bracket of sorted) {
      if (h.population <= bracket.limit) return bracket.targetBees;
    }
    return sorted[sorted.length - 1]?.targetBees || 500;
  };

  const realBeesInThisHive = activeBees.filter(b => {
    if (!currentUserHive) return false;
    const bLoc = (b.location || '').toLowerCase();
    const hNeigh = currentUserHive.neighborhood.toLowerCase();
    const hCity = currentUserHive.city.toLowerCase();
    return bLoc.includes(hNeigh) || bLoc.includes(hCity);
  });

  const hiveRequiredBees = getRequiredBeesForHive(currentUserHive);
  const baseCurrentBees = realBeesInThisHive.length > 0 ? realBeesInThisHive.length : 1;
  const hiveCurrentBees = devForceOpenHive 
    ? hiveRequiredBees 
    : (baseCurrentBees + tempDevAddedBees);
  const isHiveActive = devForceOpenHive 
    ? true 
    : (currentUserHive ? (currentUserHive.isActivatedManual || hiveCurrentBees >= hiveRequiredBees) : true);
  const progressPercent = devForceOpenHive 
    ? 100 
    : Math.min(100, Math.round((hiveCurrentBees / hiveRequiredBees) * 100));
  const showDetailedStats = progressPercent >= 25;

  // Dynamically calculate recent registrations for positive growth indicator representation
  const recentGrowthCount = (() => {
    const count = realBeesInThisHive.filter(b => {
      if (!b.joinedDate) return false;
      const jStr = b.joinedDate.toLowerCase();
      return jStr.includes('dnes') || jStr.includes('včera') || jStr.includes('jún') || jStr.includes('2026-06') || jStr.includes('tento týždeň');
    }).length;
    return count > 0 ? count : Math.max(3, Math.round(realBeesInThisHive.length * 0.18));
  })();

  // Sound generator effect for simulated registrations
  const playBuzzSoundOption = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(190, ctx.currentTime + 0.5);
        gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      }
    } catch (e) {
      console.log(e);
    }
  };
  const [selectedTask, setSelectedTask] = useState<TaskListing | null>(null);

  // Notifications box active
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);

  // Review & Ratings dialog configuration
  const [reviewTaskSelected, setReviewTaskSelected] = useState<TaskListing | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');

  // Experience level milestone notification cascade state
  const [activeXpCelebration, setActiveXpCelebration] = useState<{
    earned: number;
    oldLevel: string;
    newLevel: string;
    oldXp: number;
    newXp: number;
  } | null>(null);

  // Preloaded Reviews database
  const [beeReviews, setBeeReviews] = useState<Record<string, Review[]>>({
    'bee_b1': [
      {
        id: 'rev_1',
        authorName: 'Ján Kolenič',
        authorAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
        rating: 5,
        comment: 'Peter je skutočný drahokam Petržalky! Skriňu zmontoval za polhodinu a priniesol si aj vlastné profi skrutky.',
        date: 'Včera',
        taskTitle: 'Zmontovanie šatníkovej skrine'
      }
    ],
    'bee_b2': [
      {
        id: 'rev_2',
        authorName: 'Martina S.',
        authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        rating: 5,
        comment: 'Skvelá komunikácia a trpezlivosť. Matematika už pre syna nie je strašiakom.',
        date: 'Pred týždňom',
        taskTitle: 'Doučovanie matematiky SŠ'
      }
    ]
  });

  // Completion handler from task lobby
  const handleCompleteTask = (task: TaskListing) => {
    // Determine helper
    const assignedBeeId = task.assignedBeeId || 'bee_b1';
    const targetBee = activeBees.find(b => b.id === assignedBeeId) || currentUser;

    const reward = task.xpReward;
    const oldXp = currentUser.xp;
    const newXp = oldXp + reward;
    const oldLevel = currentUser.level;
    const newLevel = getLevelForXP(newXp);

    // Update status locally in general list to review_pending
    const updated = allTasks.map(t => {
      if (t.id === task.id) {
        const details = {
          label: '🐝 Leave a Review',
          slovak: 'Čaká na recenziu'
        };
        const newTimelineItem = {
          status: 'review_pending' as const,
          timestamp: new Date().toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('sk-SK'),
          updaterId: currentUser.id,
          updaterName: currentUser.name,
          label: `${details.label} (${details.slovak})`
        };

        const currentTimeline = t.statusTimeline || [
          {
            status: 'open' as const,
            timestamp: 'Založenie',
            updaterId: t.creatorId,
            updaterName: t.creatorName,
            label: '🐝 Looking for a Bee (Založenie úlohy)'
          }
        ];

        const completedTask = { 
          ...t, 
          status: 'review_pending' as const,
          statusTimeline: [...currentTimeline, newTimelineItem]
        };
        saveTask(completedTask).catch(e => console.error(e));
        return completedTask;
      }
      return t;
    });
    setAllTasks(updated);
    setSelectedTask(prev => prev ? { 
      ...prev, 
      status: 'review_pending' as const,
      statusTimeline: [...(prev.statusTimeline || []), {
        status: 'review_pending' as const,
        timestamp: new Date().toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('sk-SK'),
        updaterId: currentUser.id,
        updaterName: currentUser.name,
        label: '🐝 Leave a Review (Čaká na recenziu)'
      }]
    } : null);

    // Give user XP points
    setCurrentUser(prev => ({
      ...prev,
      xp: newXp,
      level: newLevel,
      reviewCount: prev.reviewCount + 1
    }));

    // Trigger visual pop-up celebration
    setActiveXpCelebration({
      earned: reward,
      oldLevel,
      newLevel,
      oldXp,
      newXp
    });

    // Populate the Review Dialog fields automatically
    setReviewTaskSelected(task);
    setReviewRating(5);
    setReviewComment('');

    // Trigger local push notification
    const loadedNot = {
      id: `not_xp_${Date.now()}`,
      title: '🎉 Výmena úspešne dokončená!',
      body: `Získavate +${reward} XP za splnenie inzerátu "${task.title}". Tvoja úroveň je teraz ${newLevel}!`,
      type: 'xp' as const,
      timestamp: 'Práve teraz',
      read: false
    };
    setAllNotifs([loadedNot, ...allNotifs]);
  };

  // Submit review form handler
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTaskSelected) return;

    const assignedBeeId = reviewTaskSelected.assignedBeeId || 'bee_b1';
    const targetBee = activeBees.find(b => b.id === assignedBeeId) || currentUser;

    const newRev: Review = {
      id: `rev_sub_${Date.now()}`,
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      rating: reviewRating,
      comment: reviewComment || 'Skvelá susedská spolupráca, ochota a spoľahlivosť!',
      date: 'Teraz',
      taskTitle: reviewTaskSelected.title,
      beeId: assignedBeeId
    };

    createReview(newRev).catch(e => console.error(e));

    const currentRevList = beeReviews[assignedBeeId] || [];
    const updatedList = [newRev, ...currentRevList];
    setBeeReviews(prev => ({
      ...prev,
      [assignedBeeId]: updatedList
    }));

    // Average rating logic
    const scoreSum = updatedList.reduce((acc, r) => acc + r.rating, 0);
    const calculatedAvg = scoreSum / updatedList.length;

    // Save back to active list bees
    const updatedBeesList = activeBees.map(b => {
      if (b.id === assignedBeeId) {
        return {
          ...b,
          rating: calculatedAvg,
          reviewCount: updatedList.length
        };
      }
      return b;
    });
    setActiveBees(updatedBeesList);

    // Notify info alert
    const revNot: AppNotification = {
      id: `not_r_${Date.now()}`,
      title: '⭐ Recenzia bola odoslaná!',
      body: `Udelili ste ${reviewRating} ★ pre užívateľa ${targetBee.name}. Vaša odozva skrášľuje prepojenie.`,
      type: 'info',
      timestamp: 'Teraz',
      read: false
    };
    setAllNotifs([revNot, ...allNotifs]);

    // Close review state
    setReviewTaskSelected(null);
  };

  // Open Direct chat helper from any neighbor's visual screen card
  const handleOpenDirectChat = (bee: User) => {
    // Check if thread exists or create mock thread
    const existing = activeChats.find(c => c.otherParticipantId === bee.id);
    if (existing) {
      setActiveScreen('messages');
    } else {
      const createdThread: ChatThread = {
        id: `chat_thread_${Date.now()}`,
        otherParticipantId: bee.id,
        otherParticipantName: bee.name,
        otherParticipantAvatar: bee.avatar,
        otherParticipantTitle: bee.level,
        lastMessageText: 'Ahoj! Spojme sa a dohodnime výmenu.',
        lastMessageTime: 'Teraz',
        unreadCount: 0,
        messages: [
          {
            id: `msg_i1`,
            senderId: bee.id,
            senderName: bee.name,
            senderAvatar: bee.avatar,
            text: `Ahoj! Videl som inzerát. Rád pomôžem, ak si nájdeš čas.`,
            timestamp: 'Pred chvíľou'
          }
        ]
      };
      setActiveChats([createdThread, ...activeChats]);
      setActiveScreen('messages');
    }
  };

  // Submit report user or task
  const handleAddReport = (name: string, cause: string, details: string) => {
    const createdRep: CommunityReport = {
      id: `rep_${Date.now()}`,
      reporterName: currentUser.name,
      reportedName: name,
      reason: cause,
      targetType: 'user',
      targetId: 'reported_system',
      details: details,
      status: 'pending',
      createdDate: 'Práve teraz'
    };
    setAllReports([createdRep, ...allReports]);
    createCommunityReport(createdRep).catch(e => console.error(e));
  };

  // Add support ticket
  const handleAddTicket = (subject: string, desc: string, category: string) => {
    const createdTick: SupportTicket = {
      id: `tick_${Date.now()}`,
      ticketId: `L-${Math.floor(10000 + Math.random() * 90000)}`,
      subject: subject,
      description: desc,
      category: category,
      status: 'Open',
      createdDate: 'Dnes'
    };
    setAllTickets([createdTick, ...allTickets]);
    createSupportTicket(createdTick).catch(e => console.error(e));
  };

  const handleCensorTask = (id: string) => {
    const filtered = allTasks.filter(t => t.id !== id);
    setAllTasks(filtered);
    setSelectedTask(null);
    deleteTask(id).catch(e => console.error(e));
    alert('Upozornenie: Táto úloha bola bezpečne skrytá moderátormi.');
  };

  const unreadNotifsCount = allNotifs.filter(n => !n.read).length;

  return (
    <div className="relative bg-neutral-900 w-full md:max-w-sm mx-auto md:rounded-[46px] overflow-hidden md:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.8)] md:border-[10px] md:border-neutral-950 flex flex-col h-[100dvh] md:h-[760px] text-neutral-800 antialiased select-none font-sans">
      
      {/* 🛠️ TEMPORARY DEVELOPER TESTING CONSOLE DRAWER */}
      {isDeveloperTestingEnvironment() && (
        <div className="absolute top-16 left-3 z-45 font-sans">
          {!isDevHudExpanded ? (
            <button
              onClick={() => setIsDevHudExpanded(true)}
              className="bg-neutral-900 border border-yellow-400 text-yellow-400 text-[10px] font-mono font-black flex items-center gap-1.5 px-2.5 py-1.5 rounded-full shadow-lg hover:bg-neutral-950 hover:scale-105 active:scale-95 transition pointer-events-auto cursor-pointer"
            >
              <span className="animate-pulse">⚙️</span> TEST PANEL
            </button>
          ) : (
            <div className="w-[310px] max-w-xs bg-neutral-950 border-2 border-yellow-400 text-white rounded-2xl p-4 shadow-2xl space-y-3 animate-scaleUp text-left">
              <div className="flex justify-between items-center pb-2 border-b border-neutral-800">
                <div className="flex items-center gap-1.5">
                  <span className="text-yellow-400 text-xs">🛠️</span>
                  <span className="font-mono font-black text-[11px] text-yellow-400 tracking-wider">DEV CONSOLE HUB</span>
                </div>
                <button
                  onClick={() => setIsDevHudExpanded(false)}
                  className="text-xs font-mono font-bold text-neutral-400 hover:text-white px-1.5 py-0.5 rounded hover:bg-neutral-900 cursor-pointer"
                >
                  SKRYŤ [X]
                </button>
              </div>

              <p className="text-[10px] text-neutral-300 leading-relaxed font-semibold">
                Možnosti simulácie fáz spustenia BusyBee pre testovanie v predstihu.
              </p>

              {/* Status indicator badges */}
              <div className="grid grid-cols-2 gap-1.5 font-mono text-[8px] bg-neutral-900 p-2 rounded-xl text-neutral-400">
                <div>
                  📍 Úľ: <span className="text-white font-bold">{currentUserHive?.neighborhood || 'N/A'}</span>
                </div>
                <div>
                  🐝 Stav: <span className="text-yellow-400 font-bold">{hiveCurrentBees} / {hiveRequiredBees}</span>
                </div>
                <div>
                  📊 Pokrok: <span className="text-emerald-400 font-bold">{progressPercent}%</span>
                </div>
                <div>
                  🔓 Otvorený: <span className={isHiveActive ? "text-emerald-400 font-bold" : "text-amber-500 font-bold"}>{isHiveActive ? "ÁNO" : "NIE"}</span>
                </div>
              </div>

              {/* Buttons List */}
              <div className="space-y-2 pt-1">
                {/* Button 1: Add Test Bees */}
                <button
                  onClick={() => {
                    setTempDevAddedBees(prev => prev + 50);
                    playBuzzSoundOption();
                  }}
                  className="w-full bg-neutral-900 hover:bg-neutral-850 border border-neutral-700 active:scale-98 text-xs font-bold py-2.5 px-3 rounded-xl flex justify-between items-center transition text-left cursor-pointer"
                >
                  <div className="leading-tight text-left">
                    <span className="font-black text-neutral-100 text-[11px] block">🐝 Pridať +50 včielok</span>
                    <span className="text-[9px] text-neutral-400 font-medium">Simuluje nových susedov v okolí</span>
                  </div>
                  <span className="bg-yellow-400 text-neutral-950 font-black font-mono text-[9px] px-1.5 py-0.5 rounded-md">
                    +{tempDevAddedBees > 0 ? tempDevAddedBees : 0}
                  </span>
                </button>

                {/* Button 2: Open Hive 100% */}
                <button
                  onClick={() => {
                    setDevForceOpenHive(true);
                    setTempDevAddedBees(0);
                    setDevDemoHiveActive(false);
                    playBuzzSoundOption();
                  }}
                  className={`w-full border active:scale-98 text-xs font-bold py-2.5 px-3 rounded-xl flex justify-between items-center transition text-left cursor-pointer ${
                    devForceOpenHive && !devDemoHiveActive
                      ? "bg-yellow-400/20 border-yellow-400 text-yellow-300"
                      : "bg-neutral-900 hover:bg-neutral-850 border-neutral-700 text-white"
                  }`}
                >
                  <div className="leading-tight text-left">
                    <span className="font-black text-[11px] block">🚀 Otvoriť úľ na 100%</span>
                    <span className="text-[9px] text-neutral-400 font-medium">Uvoľní všetky Lobby a Chat zámky</span>
                  </div>
                  <span className={`font-black font-mono text-[9px] px-1.5 py-0.5 rounded-md ${
                    devForceOpenHive && !devDemoHiveActive ? "bg-yellow-400 text-neutral-950" : "bg-neutral-800 text-neutral-300"
                  }`}>
                    {devForceOpenHive && !devDemoHiveActive ? "100%" : "OFF"}
                  </span>
                </button>

                {/* Button 3: Enter Demo Hive */}
                <button
                  onClick={handleEnterDemoHive}
                  className={`w-full border active:scale-98 text-xs font-bold py-2.5 px-3 rounded-xl flex justify-between items-center transition text-left cursor-pointer ${
                    devDemoHiveActive
                      ? "bg-amber-400/20 border-amber-400 text-amber-300"
                      : "bg-neutral-900 hover:bg-neutral-850 border-neutral-700 text-white"
                  }`}
                >
                  <div className="leading-tight text-left">
                    <span className="font-black text-[11px] block">🔓 Vstúpiť do Demo úľa</span>
                    <span className="text-[9px] text-neutral-400 font-medium font-sans">Načíta chaty, recenzie a členov</span>
                  </div>
                  <span className={`font-black font-mono text-[9px] px-1.5 py-0.5 rounded-md ${
                    devDemoHiveActive ? "bg-amber-400 text-neutral-950" : "bg-neutral-800 text-neutral-300"
                  }`}>
                    {devDemoHiveActive ? "DEMO ACT" : "OFF"}
                  </span>
                </button>
              </div>

              {/* Clear/Reset test data */}
              {(tempDevAddedBees > 0 || devForceOpenHive || devDemoHiveActive) && (
                <button
                  onClick={() => {
                    setTempDevAddedBees(0);
                    setDevForceOpenHive(false);
                    setDevDemoHiveActive(false);
                    playBuzzSoundOption();
                  }}
                  className="w-full text-center text-[10px] font-mono font-black text-rose-400 hover:text-rose-350 bg-rose-950/20 border border-rose-900/40 py-1.5 rounded-lg transition active:scale-95 cursor-pointer"
                >
                  🧹 REŠTARTOVAŤ DO BASE ŠTÁTU
                </button>
              )}
            </div>
          )}
        </div>
      )}
      
      {/* 2. ONBOARDING OVERLAY */}
      {!isLoggedIn ? (
        <div className="flex-1 bg-white overflow-y-auto">
          <Onboarding 
            onComplete={(user) => {
              setCurrentUser(user);
              setIsLoggedIn(true);
              setActiveScreen('home');
            }}
            hives={hives}
            setHives={setHives}
            populationBrackets={populationBrackets}
          />
        </div>
      ) : (
        <>
          
          {/* XP CELEBRATION MODAL OVERLAY */}
          {activeXpCelebration && (
            <div className="absolute inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-6 text-center animate-fadeIn text-white">
              <div className="space-y-5 max-w-xs">
                <span className="text-6xl block animate-bounce">🐝</span>
                <div className="space-y-1">
                  <span className="bg-yellow-400 text-neutral-950 text-[10px] font-black px-3 py-0.5 rounded-full uppercase tracking-wider">
                    Susedská Úroveň Zvýšená!
                  </span>
                  <h3 className="text-2xl font-black font-display text-white mt-2">Dielo Dokončené!</h3>
                  <p className="text-yellow-400 font-mono text-base font-black">+{activeXpCelebration.earned} XP Zabezpečené</p>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl space-y-3.5">
                  <div className="flex justify-between items-center text-xs">
                    <div className="text-left">
                      <span className="text-[9px] text-neutral-500 block uppercase font-mono">BÝVALÁ HODNOSŤ</span>
                      <span className="text-neutral-300 font-bold">{activeXpCelebration.oldLevel}</span>
                    </div>
                    <span className="text-neutral-500">&rarr;</span>
                    <div className="text-right">
                      <span className="text-[9px] text-yellow-450 block uppercase font-mono">NOVÝ STAV</span>
                      <span className="text-yellow-400 font-black">{activeXpCelebration.newLevel}</span>
                    </div>
                  </div>

                  <p className="text-[10px] text-neutral-400 leading-normal border-t border-neutral-800 pt-2 font-sans">
                    Bezpečne pokračujte v raste. Susedský Kódex bol naplnený excelentným príspevkom!
                  </p>
                </div>

                <button
                  onClick={() => setActiveXpCelebration(null)}
                  className="w-full bg-yellow-400 hover:bg-yellow-550 text-neutral-950 font-extrabold py-3 rounded-2xl shadow-lg transition duration-200 cursor-pointer"
                >
                  Návrat do úľa &rarr;
                </button>
              </div>
            </div>
          )}

          {/* DYNAMIC REVIEW DIALOG MODAL */}
          {reviewTaskSelected && (
            <div className="absolute inset-0 z-40 bg-zinc-950/85 flex items-center justify-center p-5 text-neutral-800 animate-fadeIn">
              <form onSubmit={handleSubmitReview} className="bg-white rounded-3xl p-5 w-full space-y-4 shadow-xl text-left scale-95 transition-all">
                <div className="border-b pb-2 flex justify-between items-start">
                  <div>
                    <h3 className="font-extrabold text-sm text-neutral-950 font-display">🌟 Udeliť hodnotenie susedovi</h3>
                    <p className="text-[10px] text-neutral-400 mt-0.5">Ohodnoťte prácu k úlohe: {reviewTaskSelected.title}</p>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => setReviewTaskSelected(null)}
                    className="text-neutral-400 hover:text-neutral-600 font-mono font-bold text-xs"
                  >
                    X
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-[9px] font-bold text-neutral-400 font-mono block uppercase mb-1">Počet hviezdičiek ★</label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(num => (
                        <button
                          type="button"
                          key={num}
                          onClick={() => setReviewRating(num)}
                          className="text-2xl cursor-pointer transition hover:scale-110"
                        >
                          <span className={num <= reviewRating ? 'text-yellow-400' : 'text-neutral-200'}>★</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[9px] font-bold text-neutral-400 font-mono block uppercase mb-1">Slovný komentár k výpomoci</label>
                    <textarea
                      required
                      placeholder="Napr. Sused prišiel včas, bol milý, práca je urobená perfektne a rýchlo. Ďakujem!"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={3}
                      className="w-full bg-neutral-50 border p-2.5 rounded-xl text-neutral-800 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-neutral-950 font-bold py-2.5 rounded-xl text-xs transition cursor-pointer"
                >
                  Uložiť recenziu a dokončiť proces
                </button>
              </form>
            </div>
          )}

          {/* DYNAMIC NOTIFICATIONS LOG OVERLAY DRAWER */}
          {showNotifDrawer && (
            <div className="absolute inset-0 z-35 bg-white flex flex-col animate-slideIn">
              <div className="p-4 border-b bg-neutral-50 flex justify-between items-center">
                <div>
                  <h4 className="font-extrabold text-sm text-neutral-900">🔔 Susedské Notifikácie dňa</h4>
                  <p className="text-[10px] text-neutral-400 mt-0.5">História udelených XP, správ a ocenení</p>
                </div>
                <button
                  onClick={() => {
                    setShowNotifDrawer(false);
                    // Mark all as read
                    setAllNotifs(allNotifs.map(n => ({ ...n, read: true })));
                  }}
                  className="text-xs font-bold text-neutral-500 hover:text-neutral-800"
                >
                  Zatvoriť
                </button>
              </div>

              <div className="flex-1 overflow-y-auto divide-y">
                {allNotifs.length === 0 ? (
                  <p className="p-8 text-center text-xs italic text-neutral-400">Žiadne nové notifikácie v schránke.</p>
                ) : (
                  allNotifs.map(n => (
                    <div key={n.id} className={`p-4 text-left text-xs space-y-1 ${n.read ? 'bg-white opacity-70' : 'bg-yellow-50/20'}`}>
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-neutral-900 text-[11px]">{n.title}</span>
                        <span className="text-[9px] text-neutral-405 font-mono">{n.timestamp}</span>
                      </div>
                      <p className="text-neutral-500">{n.body}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* APP MASTER TOP HEADER BAR */}
          <header className="bg-yellow-400 shrink-0 px-4 py-3 border-b flex justify-between items-center relative z-20">
            <div className="flex items-center gap-2">
              <div className="bg-neutral-950 h-8 w-8 rounded-full flex items-center justify-center font-bold text-base text-yellow-400 select-none">
                🐝
              </div>
              <div className="text-left leading-tight">
                <h1 className="font-black text-sm text-neutral-950 font-display tracking-tight">BusyABee</h1>
                <span className="text-[8.5px] font-mono text-yellow-950 font-bold block">
                  {currentUserHive ? currentUserHive.neighborhood : 'Ružinov'} • Susedstvo
                </span>
              </div>
            </div>

            {/* Micro Alerts Trigger */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setShowNotifDrawer(true)}
                className="relative p-2 rounded-xl bg-neutral-955 text-zinc-950 font-bold flex items-center justify-center border hover:bg-neutral-50/20"
              >
                <Bell className="w-4 h-4 text-neutral-950" />
                {unreadNotifsCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-neutral-950 text-yellow-400 text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {unreadNotifsCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveScreen('profile')}
                className="overflow-hidden h-7 w-7 rounded-full border border-neutral-900 cursor-pointer active:scale-95 transition"
              >
                <img src={currentUser.avatar} className="h-full w-full object-cover" alt="" />
              </button>
            </div>
          </header>

          {/* 3. SCROLLABLE SCREEN CANVAS PORT */}
          <main className="flex-1 overflow-y-auto px-4 py-3 bg-neutral-50/30">
            
             {/* SCREEN SELECTOR DISPATCHER */}
            {activeScreen === 'home' && (
              !isHiveActive ? (
                /* PREPARATION HUB CARD */
                <div className="space-y-4 text-center py-4 px-2 animate-fadeIn">
                  
                  <div className="bg-yellow-50 border-2 border-yellow-400 p-5 rounded-[32px] space-y-4 shadow-sm relative overflow-hidden">
                    
                    {/* Honeycomb visual highlights */}
                    <div className="absolute top-0 right-0 p-3 text-7xl font-sans opacity-10 select-none">🐝</div>
                    
                    <div className="space-y-1 text-center">
                      <span className="text-[10px] font-black font-mono tracking-widest text-[#F59E0B] bg-yellow-105 bg-yellow-250/30 p-1 px-3 rounded-full uppercase">
                        🐝 Tvoj úľ sa pripravuje
                      </span>
                      <h3 className="text-lg font-black font-display text-neutral-900 mt-2 uppercase">
                        🍯 {currentUserHive ? currentUserHive.neighborhood.toUpperCase() : 'RUŽINOVSKÝ'} ÚĽ
                      </h3>
                      <p className="text-[11px] text-neutral-550 font-semibold mt-0.5">
                        Mesto: {currentUserHive ? currentUserHive.city : 'Bratislava'} • {currentUserHive ? (currentUserHive.country || 'Slovensko') : 'Slovensko'}
                      </p>
                    </div>

                    {/* Community Motivation Messages Alert (User engagement) */}
                    <div className="bg-amber-100/50 border border-amber-300 rounded-2xl p-3 text-left flex items-start gap-2.5">
                      <span className="text-sm">📢</span>
                      <div className="space-y-1">
                        <span className="text-[8px] font-black font-mono uppercase tracking-widest block text-amber-800">Budujme to spoločne!</span>
                        <p className="text-[10.5px] font-bold text-neutral-800 leading-normal">
                          {hiveCurrentBees < hiveRequiredBees 
                            ? `🚀 Komunita rastie. Staňte sa súčasťou prvých ${hiveRequiredBees} Bee!` 
                            : "Už sme blízko! Úspešne sme dosiahli požadované minimum pre naplnenie úľa a pripravujeme spustenie."}
                        </p>
                        <p className="text-[9.5px] text-neutral-650 leading-relaxed font-semibold bg-white/70 p-2.5 rounded-lg border border-amber-200 mt-2">
                          🏆 Patríte medzi zakladajúcich členov tejto komunity.<br />
                          <span className="text-amber-700">Získavate trvalý status Founding Bee.</span>
                        </p>
                      </div>
                    </div>

                    {/* Big counters with conditional 25% growth logic */}
                    <div className="bg-white rounded-2xl p-4 border border-yellow-200/50 space-y-3 shadow-3xs">
                      {showDetailedStats ? (
                        <>
                          <div className="flex justify-between items-end">
                            <span className="text-neutral-500 text-xs font-bold font-sans">Susedia (Bees) pripravení:</span>
                            <span className="text-neutral-950 font-black font-mono text-sm">
                              {hiveCurrentBees} <span className="text-neutral-400 text-xs">/ {hiveRequiredBees} Bee</span>
                            </span>
                          </div>

                          {/* Graphical progress bar */}
                          <div className="space-y-1">
                            <div className="w-full bg-neutral-100 rounded-full h-3 overflow-hidden p-0.5 border border-neutral-200/40">
                              <div 
                                className="bg-yellow-400 h-full rounded-full transition-all duration-500 shadow-xs animate-pulse"
                                style={{ width: `${Math.min(100, progressPercent)}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-[9px] font-mono text-neutral-550 font-bold">
                              <span className="text-emerald-700">{progressPercent}% naplnené</span>
                              <span className="text-yellow-700">Zostáva ešte {Math.max(0, hiveRequiredBees - hiveCurrentBees)} Bee do otvorenia</span>
                            </div>
                          </div>

                          <p className="text-xs text-neutral-700 font-semibold leading-normal pt-1 flex items-center justify-center gap-1.5 bg-yellow-50/40 p-2 rounded-xl border border-yellow-105/50">
                            🚀 <span className="text-yellow-950">Už <strong>{hiveCurrentBees}</strong> susedov sa pridalo. Pridajte sa k zakladajúcim členom komunity!</span>
                          </p>
                        </>
                      ) : (
                        <>
                          <div className="flex justify-between items-center">
                            <span className="text-neutral-500 text-xs font-bold font-sans">Susedská komunita:</span>
                            <span className="text-emerald-600 font-extrabold text-[9.5px] font-mono flex items-center gap-1 animate-pulse">
                              🟢 Aktívne zakladanie úľa
                            </span>
                          </div>

                          {/* Graphical progress bar */}
                          <div className="space-y-1">
                            <div className="w-full bg-neutral-100 rounded-full h-3 overflow-hidden p-0.5 border border-neutral-200/40">
                              <div 
                                className="bg-yellow-400 h-full rounded-full transition-all duration-500 shadow-xs animate-pulse"
                                style={{ width: `${Math.max(12, progressPercent)}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-[9px] font-mono text-neutral-500">
                              <span>🚀 Komunita sa práve formuje</span>
                              <span>🌱 Budujeme základy...</span>
                            </div>
                          </div>

                          <p className="text-xs text-neutral-700 font-semibold leading-normal pt-1 flex items-center justify-center gap-1.5 bg-yellow-50/40 p-2 rounded-xl border border-yellow-105/50">
                            🐝 <span className="text-yellow-950">Prvé včielky sa už pridávajú. Pridajte sa k zakladajúcim členom komunity!</span>
                          </p>
                        </>
                      )}
                    </div>

                    {/* Invitation engine description */}
                    <div className="p-3.5 bg-white rounded-2xl text-left border border-neutral-200 shadow-3xs">
                      <h4 className="text-neutral-900 text-[10.5px] font-black uppercase font-mono">📢 Pozvi susedov a urýchli otvorenie</h4>
                      <p className="text-[10px] text-neutral-500 font-medium leading-relaxed mt-1">
                        Zabezpečíme, že po spustení bude komunita dostatočne živá a nebude pôsobiť prázdno. Pozvi susedov hneď teraz!
                      </p>

                      {/* CTA BUTTON */}
                      <button
                        onClick={async () => {
                          playBuzzSoundOption();
                          
                          const inviteText = `Ahoj sused! Pridaj sa k našej vznikajúcej susedskej sieti BusyABee v lokalite ${currentUserHive?.neighborhood || 'v našom susedstve'}. Chýba nám už len pár registrovaných ľudí na otvorenie nášho oficiálneho úľa! Registruj sa na: ${window.location.origin}`;
                          
                          try {
                            await navigator.clipboard.writeText(inviteText);
                            setInviteCopied(true);
                            
                            const shareNotif = {
                              id: `inv_share_${Date.now()}`,
                              title: '📋 Pozvánka skopírovaná!',
                              body: 'Text s pozvánkou pre susedov bol skopírovaný do schránky. Pošli ho na susedskú facebookovú skupinu, Telegram, Viber alebo cez SMS!',
                              type: 'info' as const,
                              timestamp: 'Pred chvíľou',
                              read: false
                            };
                            setAllNotifs([shareNotif, ...allNotifs]);
                            
                            setTimeout(() => {
                              setInviteCopied(false);
                            }, 5000);
                          } catch (clipErr) {
                            console.error('Failed to copy to clipboard:', clipErr);
                          }
                        }}
                        className={`w-full font-black py-3 rounded-xl text-xs mt-3.5 shadow-md flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer text-center uppercase tracking-wide border ${
                          inviteCopied 
                            ? 'bg-emerald-500 border-emerald-600 text-white hover:bg-emerald-600'
                            : 'bg-[#FBBF24] border-yellow-300 text-neutral-950 hover:bg-[#F59E0B]'
                        }`}
                      >
                        {inviteCopied ? (
                          <>
                            <span>✅</span> Skopírovaná pozvánka do schránky!
                          </>
                        ) : (
                          <>
                            <span>📋</span> Kopírovať pozvánku pre susedov
                          </>
                        )}
                      </button>

                      {inviteCopied && (
                        <p className="text-[9px] text-emerald-600 font-bold text-center mt-1.5 animate-fadeIn">
                          📋 Skopírované! Teraz odkaz pošlite susedom cez Messenger, SMS, Facebook alebo WhatsApp.
                        </p>
                      )}
                    </div>

                  </div>

                  {/* 1. HIVE ACTIVITY MAP CARD */}
                  <div className="bg-white border border-neutral-200 p-4.5 rounded-3xl space-y-3.5 text-left shadow-2xs">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="text-neutral-950 font-black text-xs font-mono uppercase">📍 MAPA AKTIVITY VČIELOK</h4>
                        <p className="text-[9px] text-neutral-400 mt-0.5">Orientačné bunky aktivity (Presné adresy sú anonymizované pre bezpečnosť)</p>
                      </div>
                      <span className="text-[8px] font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                        AKTÍVNY RAST
                      </span>
                    </div>

                    {/* Interactive Grid Map */}
                    <div className="bg-amber-50/20 rounded-2xl border border-yellow-200/50 p-4 relative overflow-hidden h-44 flex flex-col justify-between">
                      {/* Background hex dot pattern */}
                      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:12px_12px]"></div>
                      
                      <div className="relative z-10 grid grid-cols-3 gap-2 h-full text-center items-center">
                        <div className="bg-white/90 backdrop-blur-xs p-2 rounded-xl border border-yellow-200 shadow-3xs hover:scale-105 transition duration-200 cursor-pointer flex flex-col justify-center h-full">
                          <span className="text-[8px] font-black text-neutral-800 uppercase block">Ružová Dolina</span>
                          <span className="text-[8px] font-extrabold text-emerald-600 animate-pulse mt-1 inline-block leading-normal">Vysoká aktivita • Stabilný rast</span>
                        </div>
                        <div className="bg-white/90 backdrop-blur-xs p-2 rounded-xl border border-yellow-200 shadow-3xs hover:scale-105 transition duration-200 cursor-pointer flex flex-col justify-center h-full">
                          <span className="text-[8px] font-black text-neutral-800 uppercase block">Dulovo nám.</span>
                          <span className="text-[8px] font-extrabold text-amber-600 animate-pulse mt-1 inline-block leading-normal">Mierna aktivita • Rastúci trend</span>
                        </div>
                        <div className="bg-white/90 backdrop-blur-xs p-2 rounded-xl border border-yellow-200 shadow-3xs hover:scale-105 transition duration-200 cursor-pointer flex flex-col justify-center h-full">
                          <span className="text-[8px] font-black text-neutral-800 uppercase block">Miletičova</span>
                          <span className="text-[8px] font-extrabold text-yellow-600 animate-pulse mt-1 inline-block leading-normal">Narastujúca aktivita • Nové včely</span>
                        </div>
                      </div>

                      <div className="relative z-10 flex flex-wrap gap-2 justify-between items-center bg-white border border-yellow-150 p-2 rounded-xl text-[9px] font-bold font-mono text-amber-900">
                        <span>🏠 Komunitná aktivita rastie</span>
                        <span>📍 Lokálni pomocníci v okolí</span>
                      </div>
                    </div>
                    {/* Note below mapping */}
                    <p className="text-[9.5px] text-neutral-500 font-medium italic text-center mt-1">
                      Aktivita je orientačná a slúži iba na zobrazenie rastu komunity.
                    </p>
                  </div>

                  {/* 3. HIVE STATISTICS CARD */}
                  <div className="bg-white border border-neutral-200 p-4.5 rounded-3xl space-y-4 text-left shadow-2xs">
                    <div>
                      <h4 className="text-neutral-950 font-black text-xs font-mono uppercase">📊 KOMUNITNÉ ŠTATISTIKY ÚĽA</h4>
                      <p className="text-[9px] text-neutral-400 mt-0.5">Dôvera, aktivita a zapojenie susedov v okolí</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-150">
                        <div className="text-[8px] font-bold text-neutral-400 font-mono uppercase">Celkovo Bees</div>
                        <div className="text-lg font-black text-neutral-955 mt-0.5 font-mono">32</div>
                        <span className="text-[8px] text-emerald-600 font-bold font-mono">📈 +8 tento týždeň</span>
                      </div>

                      <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-150">
                        <div className="text-[8px] font-bold text-neutral-400 font-mono uppercase">Vyriešené Chores</div>
                        <div className="text-lg font-black text-neutral-955 mt-0.5 font-mono">4</div>
                        <span className="text-[8px] text-yellow-600 font-bold font-mono">🐝 pre-pilotná pomoc</span>
                      </div>

                      <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-150">
                        <div className="text-[8px] font-bold text-neutral-400 font-mono uppercase">Spokojnosť výmeny</div>
                        <div className="text-lg font-black text-amber-500 mt-0.5 font-mono">4.93 ★</div>
                        <span className="text-[8px] text-neutral-400 font-bold font-mono">Recenzie z pre-pilotu</span>
                      </div>

                      <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-150 flex flex-col justify-between items-center">
                        <div className="text-[8px] font-bold text-neutral-400 font-mono uppercase">Najlepšia Včela</div>
                        <div className="flex items-center gap-1 my-0.5 justify-center">
                          <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200" className="w-4 h-4 rounded-full object-cover border border-yellow-400" />
                          <span className="font-extrabold text-[9px] text-neutral-900 truncate max-w-[70px]">L. Tóthová</span>
                        </div>
                        <span className="text-[8px] text-yellow-600 font-bold font-mono">+120 XP za pomoc</span>
                      </div>
                    </div>

                    {/* Graphical Sparkline Chart tracking Hive Growth */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[8px] font-bold text-neutral-400 font-mono uppercase block">Rast komunity v čase (Trend):</span>
                      <div className="border border-neutral-200 rounded-2xl p-3 bg-neutral-50 relative">
                        <div className="h-10 w-full flex items-end">
                          <svg className="w-full h-full text-yellow-400" viewBox="0 0 100 30" preserveAspectRatio="none">
                            <path
                              d="M0,28 L20,25 L40,19 L60,17 L80,11 L100,3"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                            />
                            <polygon
                              points="0,30 20,30 40,30 60,30 80,30 100,30 100,3 80,11 60,17 40,19 20,25 0,28"
                              fill="currentColor"
                              opacity="0.08"
                            />
                          </svg>
                        </div>
                        <div className="flex justify-between text-[7.5px] text-neutral-400 font-mono font-bold mt-1">
                          <span>Máj</span>
                          <span>Začiatok Jún</span>
                          <span>Polovica Jún</span>
                          <span>Dnes (Najvyšší bod!)</span>
                        </div>
                      </div>

                      {/* Dynamic community growth representation (User UX request) */}
                      <div className="flex justify-between items-center bg-emerald-50/70 border border-emerald-100 p-2 rounded-xl mt-2">
                        <span className="text-[7.5px] font-black font-mono text-neutral-500 uppercase">Týždenná dynamika úľa:</span>
                        <span className={`text-[10px] font-bold font-mono flex items-center gap-0.5 ${recentGrowthCount > 0 ? 'text-emerald-600 font-black' : 'text-neutral-500'}`}>
                          📈 {recentGrowthCount > 0 ? `+${recentGrowthCount}` : recentGrowthCount} Bee tento týždeň
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-neutral-950 border border-neutral-900 text-left p-4 rounded-3xl space-y-2.5 shadow-md text-white">
                    <div className="flex gap-2 items-center">
                      <div className="bg-yellow-405 bg-yellow-400/10 h-7 w-7 rounded-full flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-yellow-300" />
                      </div>
                      <h4 className="text-yellow-400 text-xs font-black font-display uppercase tracking-wider">Nastav si profil v predstihu</h4>
                    </div>
                    
                    <p className="text-[10px] text-zinc-300 leading-relaxed">
                      Zatiaľ čo váš úľ rastie, môžete sa uistiť, že je vaša karta včielky dokonalá. Nahrajte alebo vyberte si profilový obrázok a vyplňte svoje špecifické susedské remeslá.
                    </p>
                    <button
                      onClick={() => setActiveScreen('profile')}
                      className="p-1 px-3 bg-yellow-400 text-neutral-950 font-extrabold rounded-lg hover:bg-yellow-500 text-[9.5px] transition cursor-pointer"
                    >
                      Upraviť môj profil &rarr;
                    </button>
                  </div>

                </div>
              ) : (
                <HomeScreen
                  currentUser={currentUser}
                  onNavigate={(screen) => setActiveScreen(screen as any)}
                  allTasks={allTasks}
                  onSelectTask={(task) => {
                    setSelectedTask(task);
                    setActiveScreen('lobby');
                  }}
                  activeBees={activeBees}
                  onOpenDirectChat={(b) => handleOpenDirectChat(b)}
                />
              )
            )}

            {activeScreen === 'lobby' && (
              !isHiveActive ? (
                /* LOCK BARRIER CARD */
                <div className="text-center py-10 px-4 space-y-4 animate-scaleUp">
                  <div className="bg-white border border-yellow-150 p-6 rounded-[28px] space-y-4 shadow-sm max-w-xs mx-auto text-center">
                    <div className="text-4xl text-center">🔒</div>
                    <div className="space-y-1.5 text-center">
                      <h3 className="text-sm font-black text-neutral-900 font-display uppercase tracking-tight">
                        Zoznam úloh je zamknutý
                      </h3>
                      <p className="text-[10.5px] text-neutral-505 text-neutral-500 font-semibold leading-relaxed">
                        Pracovný pult a inzeráty sa otvoria automaticky po dosiahnutí cieľa v <strong>{currentUserHive?.neighborhood || 'tomto úli'}</strong>.
                      </p>
                    </div>

                    <div className="bg-neutral-50 border rounded-xl p-3 text-[10px] font-mono text-neutral-700 space-y-1 text-center mx-auto">
                      <p>Pokrok susedstva:</p>
                      {showDetailedStats ? (
                        <p className="text-yellow-600 font-black text-xs">{hiveCurrentBees} / {hiveRequiredBees} Bee</p>
                      ) : (
                        <p className="text-yellow-600 font-black text-xs">🚀 Komunita sa formuje</p>
                      )}
                    </div>

                    <button
                      onClick={() => setActiveScreen('home')}
                      className="w-full bg-yellow-400 hover:bg-yellow-500 text-neutral-950 font-extrabold py-2.5 rounded-xl text-[10px] transition uppercase tracking-wider shadow-xs"
                    >
                      Urýchliť otvorenie úľa &rarr;
                    </button>
                  </div>
                </div>
              ) : (
                <TaskSystem
                  currentUser={currentUser}
                  allTasks={allTasks.filter(item => !blockedUserIds.includes(item.creatorId))}
                  setAllTasks={setAllTasks}
                  activeBees={activeBees.filter(bee => !blockedUserIds.includes(bee.id))}
                  selectedTask={selectedTask}
                  setSelectedTask={setSelectedTask}
                  onSelectTask={setSelectedTask}
                  onCompleteTask={handleCompleteTask}
                  onCensorTask={handleCensorTask}
                  allNotifs={allNotifs}
                  setAllNotifs={setAllNotifs}
                  onSendOffer={(task, msg) => {
                    const newOff = {
                      id: `off_${Date.now()}`,
                      beeId: currentUser.id,
                      beeName: currentUser.name,
                      beeAvatar: currentUser.avatar,
                      beeLevel: currentUser.level,
                      beeRating: currentUser.rating,
                      message: msg,
                      createdDate: 'Práve teraz'
                    };
                    const updatedTask: TaskListing = {
                      ...task,
                      offers: [newOff, ...task.offers]
                    };
                    saveTask(updatedTask).catch(e => console.error(e));

                    const updatedTasks = allTasks.map(t => {
                      if (t.id === task.id) {
                        return updatedTask;
                      }
                      return t;
                    });
                    setAllTasks(updatedTasks);
                    setSelectedTask(prev => prev ? { ...prev, offers: [newOff, ...prev.offers] } : null);

                    const confirmNotif: AppNotification = {
                      id: `not_off_${Date.now()}`,
                      title: '✉️ Ponuka bola odoslaná',
                      body: `Vaša ponuka pomôcť s inzerátom "${task.title}" bola úspešne doručená zadávateľovi.`,
                      type: 'offer',
                      timestamp: 'Teraz',
                      read: false
                    };
                    setAllNotifs([confirmNotif, ...allNotifs]);
                  }}
                />
              )
            )}

            {activeScreen === 'messages' && (
              !isHiveActive ? (
                /* LOCK BARRIER CARD */
                <div className="text-center py-10 px-4 space-y-4 animate-scaleUp">
                  <div className="bg-white border border-yellow-150 p-6 rounded-[28px] space-y-4 shadow-sm max-w-xs mx-auto text-center">
                    <div className="text-4xl text-center">💬</div>
                    <div className="space-y-1.5 text-center flex flex-col items-center justify-center">
                      <h3 className="text-sm font-black text-neutral-900 font-display uppercase tracking-tight">
                        Diskusný úľ je uzavretý
                      </h3>
                      <p className="text-[10.5px] text-neutral-500 font-semibold leading-relaxed">
                        Susedská bezpečná korešpondencia s ostatnými včielkami bude dostupná po dosiahnutí potrebných Bees.
                      </p>
                    </div>

                    <div className="bg-neutral-50 border rounded-xl p-3 text-[10px] font-mono text-neutral-700 space-y-1 text-center mx-auto">
                      <p>Pokrok susedstva:</p>
                      {showDetailedStats ? (
                        <p className="text-yellow-600 font-black text-xs">{hiveCurrentBees} / {hiveRequiredBees} Bee</p>
                      ) : (
                        <p className="text-yellow-600 font-black text-xs">🚀 Komunita sa formuje</p>
                      )}
                    </div>

                    <button
                      onClick={() => setActiveScreen('home')}
                      className="w-full bg-yellow-400 hover:bg-yellow-500 text-neutral-950 font-extrabold py-2.5 rounded-xl text-[10px] transition uppercase tracking-wider"
                    >
                      Urýchliť otvorenie úľa &rarr;
                    </button>
                  </div>
                </div>
              ) : (
                <ChatSystem
                  currentUser={currentUser}
                  activeChats={activeChats}
                  setActiveChats={setActiveChats}
                  onNavigateToTask={(taskId) => {
                    const t = allTasks.find(x => x.id === taskId);
                    if (t) {
                      setSelectedTask(t);
                      setActiveScreen('lobby');
                    }
                  }}
                  blockedUserIds={blockedUserIds}
                  onToggleBlockUser={handleToggleBlockUser}
                  mutedUserIds={mutedUserIds}
                  onToggleMuteUser={handleToggleMuteUser}
                  onSubmitReport={handleSubmitReport}
                />
              )
            )}

            {activeScreen === 'directory' && (
              !isHiveActive ? (
                /* LOCK BARRIER CARD */
                <div className="text-center py-10 px-4 space-y-4 animate-scaleUp">
                  <div className="bg-white border border-yellow-150 p-6 rounded-[28px] space-y-4 shadow-sm max-w-xs mx-auto text-center">
                    <div className="text-4xl text-center">👥</div>
                    <div className="space-y-1.5 text-center flex flex-col items-center">
                      <h3 className="text-sm font-black text-neutral-900 font-display uppercase tracking-tight">
                        Adresár susedov je neaktívny
                      </h3>
                      <p className="text-[10.5px] text-neutral-500 font-semibold leading-relaxed">
                        Zoznam otvorených profilov v okruhu 10 km sprístupníme ihneď po narodení komunity.
                      </p>
                    </div>

                    <div className="bg-neutral-50 border rounded-xl p-3 text-[10px] font-mono text-neutral-700 space-y-1 text-center mx-auto">
                      <p>Pokrok susedstva:</p>
                      {showDetailedStats ? (
                        <p className="text-yellow-600 font-black text-xs">{hiveCurrentBees} / {hiveRequiredBees} Bee</p>
                      ) : (
                        <p className="text-yellow-600 font-black text-xs">🚀 Komunita sa formuje</p>
                      )}
                    </div>

                    <button
                      onClick={() => setActiveScreen('home')}
                      className="w-full bg-yellow-400 hover:bg-yellow-500 text-neutral-950 font-extrabold py-2.5 rounded-xl text-[10px] transition uppercase tracking-wider"
                    >
                      Urýchliť otvorenie úľa &rarr;
                    </button>
                  </div>
                </div>
              ) : (
                <CommunityScreen
                  currentUser={currentUser}
                  setCurrentUser={setCurrentUser}
                  activeBees={activeBees.filter(bee => !blockedUserIds.includes(bee.id))}
                  activeChats={activeChats}
                  setActiveChats={setActiveChats}
                  onOpenDirectChat={handleOpenDirectChat}
                  isHiveActive={isHiveActive}
                  hiveCurrentBees={hiveCurrentBees}
                  hiveRequiredBees={hiveRequiredBees}
                  showDetailedStats={showDetailedStats}
                />
              )
            )}

            {activeScreen === 'faq' && (
              <SafetyScreen
                onAddTicket={handleAddTicket}
                onAddReport={handleAddReport}
              />
            )}

            {activeScreen === 'profile' && (
              <ProfileScreen
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
                allTasks={allTasks}
                beeReviews={beeReviews}
                onNavigateToTask={(taskId) => {
                  const match = allTasks.find(t => t.id === taskId);
                  if (match) {
                    setSelectedTask(match);
                    setActiveScreen('lobby');
                  }
                }}
                onNavigateToSettings={() => setActiveScreen('settings')}
              />
            )}

            {activeScreen === 'settings' && (
              <SettingsScreen
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
                onSignOut={() => {
                  setIsLoggedIn(false);
                  if (onSignOut) {
                    onSignOut();
                  }
                }}
                onToggleMode={onToggleMode}
              />
            )}

          </main>

          {/* 4. FOOTER APP TAB BAR NAVIGATION (Slovak labels, beautifully precise) */}
          <footer className="bg-white shrink-0 border-t border-neutral-200 py-2.5 px-4 flex justify-between items-center text-center">
            
            <button
              onClick={() => { setActiveScreen('home'); setSelectedTask(null); }}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                activeScreen === 'home' ? 'text-yellow-600 scale-102 font-bold' : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <Home className="w-4.5 h-4.5" />
              <span className="text-[9px] font-mono tracking-tight block">Domov</span>
            </button>

            <button
              onClick={() => { setActiveScreen('lobby'); setSelectedTask(null); }}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                activeScreen === 'lobby' ? 'text-yellow-600 scale-102 font-bold' : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <span className="text-base">🐝</span>
              <span className="text-[9px] font-mono tracking-tight block">Lobby</span>
            </button>

            <button
              onClick={() => { setActiveScreen('messages'); setSelectedTask(null); }}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                activeScreen === 'messages' ? 'text-yellow-600 scale-102 font-bold' : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <MessageSquare className="w-4.5 h-4.5" />
              <span className="text-[9px] font-mono tracking-tight block">Správy</span>
            </button>

            <button
              onClick={() => { setActiveScreen('directory'); setSelectedTask(null); }}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                activeScreen === 'directory' ? 'text-yellow-600 scale-102 font-bold' : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <Users className="w-4.5 h-4.5" />
              <span className="text-[9px] font-mono tracking-tight block">Susedia</span>
            </button>

            <button
              onClick={() => { setActiveScreen('faq'); setSelectedTask(null); }}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                activeScreen === 'faq' ? 'text-yellow-600 scale-102 font-bold' : 'text-neutral-400 hover:text-neutral-600'
              }`}
            >
              <ShieldCheck className="w-4.5 h-4.5" />
              <span className="text-[9px] font-mono tracking-tight block">Bezpečnosť</span>
            </button>

          </footer>

        </>
      )}

    </div>
  );
}
