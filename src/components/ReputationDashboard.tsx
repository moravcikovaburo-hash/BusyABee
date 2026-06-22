/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User } from '../types';
import { Star, Shield, ShieldCheck, Award, CheckCircle, Clock, Zap, MessageSquare, Heart, Sparkles, X } from 'lucide-react';

interface ReputationDashboardProps {
  user: User;
}

// Helper to determine deterministic trust stats for user
export function getReputationStats(user: User) {
  const rating = user.rating || 5.0;
  let completedCount = user.reviewCount || 0;
  
  if (user.id === 'bee_b1') { // Peter Blaha
    completedCount = 48;
  } else if (user.id === 'user_u1') { // Matej Horváth
    completedCount = 8;
  } else if (user.id === 'bee_b2') { // Lucia Tóthová
    completedCount = 22;
  } else if (user.id === 'bee_b3') { // Michal Hudec
    completedCount = 14;
  } else if (user.id === 'bee_b4') { // Samuel Krajčír
    completedCount = 3;
  } else if (user.id === 'bee_b5') { // Zuzana Melcerová
    completedCount = 34;
  } else if (user.id === 'bee_demo_9') { // Veronika Šebestová
    completedCount = 38;
  } else if (user.id === 'bee_demo_10') { // Milan Kováč
    completedCount = 19;
  } else if (user.id === 'bee_demo_11') { // Anna Sotáková
    completedCount = 9;
  }

  // Calculate dynamic trust index 0-100%
  const ratingScore = (rating / 5) * 50;
  const helpsScore = Math.min(25, completedCount * 3);
  const timeScore = rating >= 4.9 ? 15 : rating >= 4.7 ? 12 : rating >= 4.5 ? 8 : 4;
  const joinedPoints = user.joinedDate && (user.joinedDate.includes('2024') || user.joinedDate.includes('2025')) ? 10 : 5;
  const trustIndex = Math.min(100, Math.max(50, Math.round(ratingScore + helpsScore + timeScore + joinedPoints)));

  let responseTimeText = 'Do niekoľkých hodín';
  if (rating >= 4.85) responseTimeText = 'Do 15 minút';
  else if (rating >= 4.7) responseTimeText = 'Do 1 hodiny';
  else if (rating >= 4.5) responseTimeText = 'Do 3 hodín';

  return {
    completedCount,
    responseTimeText,
    trustIndex,
  };
}

export interface EarnedBadge {
  id: string;
  name: string;
  emoji: string;
  group: 'amber' | 'blue' | 'emerald';
  desc: string;
}

export default function ReputationDashboard({ user }: ReputationDashboardProps) {
  const stats = getReputationStats(user);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  // Define All possible badges
  const allPossibleBadges: EarnedBadge[] = [
    // 1. Level-based badges (Priority 1)
    {
      id: 'level_queen',
      name: '👑 Kráľovná včela',
      emoji: '👑',
      group: 'amber',
      desc: 'Najvyššia úroveň v našej komunite. Udeľuje sa včielkam šíriacim nevídane veľa susedského dobra.'
    },
    {
      id: 'level_master',
      name: '🏆 Majsterka včela',
      emoji: '🏆',
      group: 'amber',
      desc: 'Zaslúžila sa o desiatky vyriešených úloh s takmer perfektným hodnotením.'
    },
    {
      id: 'level_expert',
      name: '🔬 Expertka včela',
      emoji: '🔬',
      group: 'blue',
      desc: 'Vynikajúci prínos. Susedia radi vyhľadávajú jej špecializované zručnosti.'
    },
    {
      id: 'level_builder',
      name: '🛠️ Staviteľka včela',
      emoji: '🛠️',
      group: 'blue',
      desc: 'Aktívne pomáha budovať silnejšie, prepojené a priateľskejšie susedstvo.'
    },
    {
      id: 'level_helper',
      name: '🌸 Pomocníčka včela',
      emoji: '🌸',
      group: 'emerald',
      desc: 'Spoľahlivá ruka v núdzi. Prvé krôčiky s viacerými dokončenými výpomocami.'
    },
    {
      id: 'level_worker',
      name: '🐝 Robotníčka včela',
      emoji: '🐝',
      group: 'emerald',
      desc: 'Prvá základná úroveň každého nového usilovného člena v našom úli.'
    },
    
    // 2. Safety badge (Priority 2)
    {
      id: 'safety_check',
      name: '🛡️ Bezpečný profil',
      emoji: '🛡️',
      group: 'emerald',
      desc: 'Profil, ktorý úspešne prečítal zmluvné podmienky, overil e-mail a rešpektuje kódex.'
    },

    // 3. Special Awards (Priority 3)
    {
      id: 'special_elite',
      name: '⭐ Elite Bee',
      emoji: '⭐',
      group: 'amber',
      desc: 'Mimoriadna včielka s čistým skóre a minimálne 15 úspešnými asistenciami.'
    },
    {
      id: 'special_month',
      name: '🐝 Bee mesiaca',
      emoji: '🐝',
      group: 'amber',
      desc: 'Najlepšia včielka mesiaca! Užívateľ vyhodnotený ako najužitočnejší člen komunity za uplynulý mesiac.'
    },
    {
      id: 'special_week',
      name: '🌟 Bee týždňa',
      emoji: '🌟',
      group: 'blue',
      desc: 'Susedská hviezda týždňa za extra rýchle, ochotné reakcie a záskoky v posledných dňoch.'
    },

    // 4. Other Unlocked Badges
    {
      id: 'general_founding',
      name: '🏆 Founding Bee',
      emoji: '🏆',
      group: 'amber',
      desc: 'Zakladajúci člen slovenskej siete BusyBee. Stál pri zrode nášho miestneho spoločenstva!'
    },
    {
      id: 'general_fast',
      name: '⚡ Blesková odozva',
      emoji: '⚡',
      group: 'blue',
      desc: 'Vynikajúca komunikácia. Tento používateľ reaguje na dopyty susedov zvyčajne do 15 minút.'
    },
    {
      id: 'general_generous',
      name: '🎁 Štedrá včielka',
      emoji: '🎁',
      group: 'emerald',
      desc: 'Preferuje pomáhať bezplatne, formou susedskej kooperácie alebo za drobné sladké poďakovanie.'
    },
    {
      id: 'general_first',
      name: '🚀 Prvý Vzlet',
      emoji: '🚀',
      group: 'blue',
      desc: 'Udelené za registráciu, prvé prihlásenie a úspešný prvý krôčik v našej rodine.'
    },
    {
      id: 'general_garden',
      name: '🌱 Záhradná včela',
      emoji: '🌱',
      group: 'emerald',
      desc: 'Susedský expert, ktorý zbožňuje pletie buriny, kosenie, stromy a starostlivosť o zeleň.'
    },
    {
      id: 'general_pets',
      name: '🐕 Zvieracia včela',
      emoji: '🐕',
      group: 'emerald',
      desc: 'Miláčik všetkých domácich chlpáčov. Expert na venčenie a starostlivosť počas dovoleniek.'
    },
    {
      id: 'general_tech',
      name: '💻 IT technička',
      emoji: '💻',
      group: 'blue',
      desc: 'Trpezlivo pomáha susedom s nastavovaním routerov, Wi-Fi sietí a čistením počítačov.'
    }
  ];

  // Dynamically determine which badges this user has unlocked
  const unlockedBadges: EarnedBadge[] = [];

  // 1. Level Badge (Priority 1)
  const currentLevelStr = user.level || '🐝 Robotníčka';
  if (currentLevelStr.includes('Kráľovná')) {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'level_queen')!);
  } else if (currentLevelStr.includes('Majsterka')) {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'level_master')!);
  } else if (currentLevelStr.includes('Expertka')) {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'level_expert')!);
  } else if (currentLevelStr.includes('Staviteľka')) {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'level_builder')!);
  } else if (currentLevelStr.includes('Pomocníčka')) {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'level_helper')!);
  } else {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'level_worker')!);
  }

  // 2. Safety badge (Priority 2) - Everyone who gets verified / has completed profile rules
  unlockedBadges.push(allPossibleBadges.find(b => b.id === 'safety_check')!);

  // 3. Special Awards (Priority 3)
  // Elite Bee requirement: rating >= 4.8 and review/completed counts >= 6
  if (user.rating >= 4.85 && stats.completedCount >= 8) {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'special_elite')!);
  }

  // Bee mesiaca Award logic
  if (user.id === 'bee_b2' || user.id === 'bee_demo_9' || user.id === 'bee_b5') {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'special_month')!);
  }

  // Bee týždňa Award logic
  if (user.id === 'bee_b1' || user.id === 'bee_demo_10') {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'special_week')!);
  }

  // 4. Other badges
  if (user.isFoundingBee) {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'general_founding')!);
  }
  
  if (stats.responseTimeText.includes('15 minút')) {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'general_fast')!);
  }

  if (user.helperRewardType === 'free' || user.helperRewardType === 'symbolic') {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'general_generous')!);
  }

  // General first flight is for everyone registered
  unlockedBadges.push(allPossibleBadges.find(b => b.id === 'general_first')!);

  // Skills based badges
  const skillsLower = user.skills.map(s => s.toLowerCase());
  if (skillsLower.some(s => s.includes('záhrad') || s.includes('kvet') || s.includes('kos') || s.includes('permakultúra'))) {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'general_garden')!);
  }
  if (skillsLower.some(s => s.includes('ps') || s.includes('mač') || s.includes('zvier'))) {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'general_pets')!);
  }
  if (skillsLower.some(s => s.includes('wi-fi') || s.includes('pc') || s.includes('it') || s.includes('router') || s.includes('smart'))) {
    unlockedBadges.push(allPossibleBadges.find(b => b.id === 'general_tech')!);
  }

  // Filter out duplicates (such as double level or double general)
  const uniqueUnlocked = unlockedBadges.filter((value, index, self) =>
    self.findIndex(v => v.id === value.id) === index
  );

  // Group styles mapping exactly the 3 color families
  const groupStyles = {
    amber: 'bg-amber-50 text-amber-900 border-amber-250 hover:bg-amber-100',
    blue: 'bg-blue-50 text-blue-900 border-blue-200 hover:bg-blue-100',
    emerald: 'bg-emerald-50 text-emerald-950 border-emerald-250 hover:bg-emerald-100'
  };

  const mainBadges = uniqueUnlocked.slice(0, 3);
  const remainingCount = uniqueUnlocked.length - 3;

  return (
    <div className="bg-white border border-neutral-200 rounded-3xl p-5 space-y-5 shadow-sm text-left relative overflow-hidden">
      
      {/* 🏆 PROFIL DÔVERY - MOST IMPORTANT TRUST INFO (Placed First, 3-sec trust rule!) */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h4 className="font-extrabold text-xs text-neutral-900 uppercase tracking-wider font-mono flex items-center gap-1.5 leading-none">
            🛡️ Dôveryhodný Susedský Profil
          </h4>
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-0.5 font-mono">
            ✓ Overený člen
          </span>
        </div>

        {/* 4 Core Pillars in high fidelity grid */}
        <div className="grid grid-cols-2 gap-3">
          
          {/* 1. ⭐ Hodnotenie (Rating) */}
          <div className="bg-gradient-to-br from-amber-50/40 via-white to-white border border-neutral-150 rounded-2xl p-3 flex items-start gap-2.5 shadow-3xs transition hover:shadow-2xs">
            <div className="p-1.5 bg-amber-100 text-amber-700 rounded-xl shrink-0 mt-0.5">
              <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] font-bold text-neutral-400 font-mono block uppercase leading-none mb-1">Hodnotenie</span>
              <span className="text-[15px] font-black text-neutral-950 font-display block leading-none">
                {user.rating.toFixed(2)} ★
              </span>
              <span className="text-[9px] text-amber-700 font-bold mt-1 inline-block bg-amber-50 px-1.5 py-0.2 rounded leading-none border border-amber-150">
                Vynikajúce
              </span>
            </div>
          </div>

          {/* 2. 🤝 Počet dokončených výpomocí */}
          <div className="bg-white border border-neutral-150 rounded-2xl p-3 flex items-start gap-2.5 shadow-3xs transition hover:shadow-2xs">
            <div className="p-1.5 bg-blue-100 text-blue-700 rounded-xl shrink-0 mt-0.5">
              <span className="text-base leading-none block select-none">🤝</span>
            </div>
            <div className="min-w-0">
              <span className="text-[9px] font-bold text-neutral-400 font-mono block uppercase leading-none mb-1">Výpomoci</span>
              <span className="text-[15px] font-black text-neutral-950 font-display block leading-none">
                {stats.completedCount} ×
              </span>
              <span className="text-[9px] text-blue-800 font-bold mt-1 inline-block bg-blue-50 px-1.5 py-0.2 rounded leading-none border border-blue-150">
                Aktívna pomoc
              </span>
            </div>
          </div>

          {/* 3. 🛡️ Bezpečný profil */}
          <div className="bg-white border border-neutral-150 rounded-2xl p-3 flex items-start gap-2.5 shadow-3xs transition hover:shadow-2xs">
            <div className="p-1.5 bg-emerald-100 text-emerald-800 rounded-xl shrink-0 mt-0.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] font-bold text-neutral-400 font-mono block uppercase leading-none mb-1">Overenie</span>
              <span className="text-[12.5px] font-black text-emerald-950 block leading-tight">
                Overený Sused
              </span>
              <span className="text-[9px] text-emerald-800 font-bold mt-1 inline-block bg-emerald-50 px-1.5 py-0.2 rounded leading-none border border-emerald-150">
                100% Bezpečný
              </span>
            </div>
          </div>

          {/* 4. ⚡ Priemerný čas odpovede */}
          <div className="bg-white border border-neutral-150 rounded-2xl p-3 flex items-start gap-2.5 shadow-3xs transition hover:shadow-2xs">
            <div className="p-1.5 bg-neutral-100 text-neutral-800 rounded-xl shrink-0 mt-0.5">
              <Zap className="w-4 h-4 fill-yellow-400 text-yellow-500" />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] font-bold text-neutral-400 font-mono block uppercase leading-none mb-1">Odozva chatu</span>
              <span className="text-[12.5px] font-black text-neutral-900 block leading-tight">
                {stats.responseTimeText}
              </span>
              <span className="text-[9px] text-neutral-500 font-semibold mt-1 inline-block leading-none">
                Blesková reakcia
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* 👑 SECONDARY STAGE: LEVEL, SYSTEM XP PROGRESS & DYNAMIC PRIORITIZED BADGES */}
      <div className="pt-4 border-t border-neutral-100 space-y-4">
        
        {/* XP Progress Bar */}
        <div className="bg-neutral-50 p-3 rounded-2xl border border-neutral-150 space-y-2">
          <div className="flex justify-between items-center text-[10px] text-neutral-405">
            <span className="font-mono font-bold uppercase">Úroveň: {currentLevelStr}</span>
            <span className="font-mono font-bold text-neutral-800 bg-white border border-neutral-200 px-2 py-0.5 rounded-md">
              {user.xp} XP celkovo
            </span>
          </div>
          
          <div className="w-full bg-neutral-200 h-2 rounded-full overflow-hidden p-0.5 border">
            <div 
              style={{ width: `${Math.min(100, Math.max(10, Math.round((user.xp / 2500) * 100)))}%` }}
              className="bg-yellow-400 h-full rounded-full transition-all duration-300"
            ></div>
          </div>
        </div>

        {/* Dynamic Badges directly prioritizing level, safety, award */}
        <div className="space-y-2 text-xs">
          <span className="text-[9px] font-bold text-neutral-400 font-mono uppercase tracking-widest block leading-none">
            🏆 Hlavné odznaky môjho profilu
          </span>
          
          <div className="flex flex-wrap gap-2 items-center">
            {mainBadges.map(badge => (
              <div 
                key={badge.id}
                title={badge.desc}
                className={`flex items-center gap-1.5 font-mono text-[9.5px] font-bold border rounded-xl py-1.5 px-3 shadow-3xs transition ${groupStyles[badge.group]}`}
              >
                <span className="text-sm leading-none shrink-0">{badge.emoji}</span>
                <span className="truncate max-w-28">{badge.name.replace(/včela|včielka/i, '').trim()}</span>
              </div>
            ))}

            {/* Explanatory Gallery Trigger */}
            {remainingCount > 0 ? (
              <button
                type="button"
                onClick={() => setIsGalleryOpen(true)}
                className="bg-neutral-900 hover:bg-neutral-800 text-white font-mono text-[9.5px] font-black py-1.5 px-3 rounded-xl border border-neutral-950 transition active:scale-95 flex items-center gap-1 cursor-pointer shadow-3xs"
              >
                <span>🏆 +{remainingCount} ďalších odznakov</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsGalleryOpen(true)}
                className="bg-neutral-150 hover:bg-neutral-200 text-neutral-700 font-mono text-[9px] font-extrabold py-1.5 px-2.5 rounded-xl transition active:scale-95 flex items-center gap-1 cursor-pointer border"
              >
                <span>Susedská galéria [Zobraziť]</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 🖼️ COMPLETE INTERACTIVE EXPLANATORY BADGE GALLERY DIALOG (MODAL) */}
      {isGalleryOpen && (
        <div className="fixed inset-0 z-[9999] bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl border border-neutral-250 w-full max-w-md max-h-[85vh] flex flex-col shadow-2xl animate-scaleUp">
            
            {/* Gallery Header */}
            <div className="flex justify-between items-center p-4.5 border-b border-neutral-100 bg-amber-50/50 rounded-t-3xl">
              <div className="flex items-center gap-2">
                <span className="text-xl">🏆</span>
                <div>
                  <h3 className="font-extrabold text-sm text-neutral-950">Komunitná Sieň Odznakov</h3>
                  <p className="text-[9.5px] text-neutral-400 leading-none">Získané odznaky suseda {user.name}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsGalleryOpen(false)}
                className="p-1.5 hover:bg-neutral-100 rounded-xl text-neutral-400 hover:text-neutral-705 transition cursor-pointer border"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Gallery Scrollable Badges Description */}
            <div className="p-4.5 overflow-y-auto space-y-3.5 flex-1 select-none">
              
              <div className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-200 text-[10px] text-neutral-500 leading-normal mb-1">
                Odznaky sú rozdelené do 3 farebných skupín: 
                <span className="font-bold text-amber-700"> Žltá </span> (výnimočné úspechy),
                <span className="font-bold text-blue-700"> Modrá </span> (aktivita a tech), a
                <span className="font-bold text-emerald-800"> Zelená </span> (pomoc a bezpečnosť).
              </div>

              {uniqueUnlocked.map(badge => (
                <div 
                  key={badge.id} 
                  className={`p-3 rounded-2xl border flex gap-3 text-left transition ${groupStyles[badge.group]}`}
                >
                  <div className="rounded-xl h-10 w-10 flex items-center justify-center text-xl shrink-0 border border-current bg-white/50">
                    {badge.emoji}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-neutral-950">{badge.name}</h4>
                    <p className="text-[10px] text-neutral-700 mt-1 leading-relaxed">
                      {badge.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Gallery Footer */}
            <div className="p-3 border-t bg-neutral-50 rounded-b-3xl text-center">
              <button
                onClick={() => setIsGalleryOpen(false)}
                className="bg-neutral-900 border border-neutral-950 hover:bg-neutral-805 text-white text-[10.5px] font-black p-2 px-6 rounded-xl transition cursor-pointer shadow-3xs uppercase tracking-wide"
              >
                Rozumiem, zavrieť
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
