/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, ChatThread } from '../types';
import { Search, Heart, Star, Sparkles, MessageSquare, ArrowLeft, ShieldCheck } from 'lucide-react';
import ReputationDashboard from './ReputationDashboard';
import BeeAvatarRenderer from './BeeAvatarRenderer';

// Helper for user online status
const getOnlineBadge = (userId: string) => {
  if (userId === 'bee_b1' || userId === 'bee_b5' || userId === 'user_u1') {
    return { color: 'bg-emerald-500', label: '🟢 Online', pulse: true };
  } else if (userId === 'bee_b2' || userId === 'bee_b4') {
    return { color: 'bg-amber-400', label: '🟡 Aktívny nedávno', pulse: false };
  } else {
    return { color: 'bg-neutral-300', label: '⚪ Offline', pulse: false };
  }
};

interface CommunityScreenProps {
  currentUser: User;
  setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
  activeBees: User[];
  activeChats: ChatThread[];
  setActiveChats: React.Dispatch<React.SetStateAction<ChatThread[]>>;
  onOpenDirectChat: (bee: User) => void;
  isHiveActive?: boolean;
  hiveCurrentBees?: number;
  hiveRequiredBees?: number;
  showDetailedStats?: boolean;
}

export default function CommunityScreen({
  currentUser,
  setCurrentUser,
  activeBees,
  activeChats,
  setActiveChats,
  onOpenDirectChat,
  isHiveActive = true,
  hiveCurrentBees = 15,
  hiveRequiredBees = 50,
  showDetailedStats = true
}: CommunityScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBee, setSelectedBee] = useState<User | null>(null);

  const handleToggleFavoriteBee = (beeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const isFav = currentUser.favoriteUserIds.includes(beeId);
    let updated: string[];
    if (isFav) {
      updated = currentUser.favoriteUserIds.filter(id => id !== beeId);
    } else {
      updated = [...currentUser.favoriteUserIds, beeId];
    }
    setCurrentUser(prev => ({ ...prev, favoriteUserIds: updated }));
  };

  const filteredBees = activeBees.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          b.bio.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.skills.some(sk => sk.toLowerCase().includes(searchQuery.toLowerCase()));
    
    // exclude current user from neighbors directory list search
    return matchesSearch && b.id !== currentUser.id;
  });

  // Calculate top performers (Bee týždňa and Bee mesiaca) from active helpers
  const activeHelperBees = activeBees.filter(b => b.isBee);
  const sortedBees = [...activeHelperBees].sort((a, b) => {
    // Primary: rating, Secondary: reviewCount, Tertiary: xp
    if (b.rating !== a.rating) return b.rating - a.rating;
    if (b.reviewCount !== a.reviewCount) return b.reviewCount - a.reviewCount;
    return (b.xp || 0) - (a.xp || 0);
  });

  const beeOfMonth = sortedBees[0] || null;
  const beeOfWeek = sortedBees[1] || sortedBees[0] || null;

  return (
    <div className="space-y-4 text-neutral-800 text-left animate-fadeIn">
      
      {/* DIRECTORY LIST VIEW */}
      {!selectedBee ? (
        <div className="space-y-3">
          <div className="bg-white p-4.5 rounded-2xl border border-neutral-200">
            <h3 className="font-extrabold text-sm text-neutral-950 flex items-center gap-1.5 font-display mb-1">
              👥 Adresár Susedov & Pomocníkov
            </h3>
            <p className="text-[10px] text-neutral-400">Nájdite overené miestne Včielky vo vašej mestskej časti</p>
            
            <div className="relative mt-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Vyhľadať susedov, zručnosť (vŕtačka, kosenie, chémia)..."
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl py-2 pl-9 pr-4 text-xs text-neutral-800 focus:outline-none focus:border-yellow-400 font-medium placeholder-neutral-400"
              />
            </div>
          </div>

          {/* 🏆 LEADERBOARD WINNERS SECTION */}
          <div className="bg-gradient-to-br from-yellow-50 to-amber-50/40 p-4 rounded-2xl border border-yellow-200/80 space-y-3 shadow-3xs">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-extrabold text-xs text-neutral-950 uppercase tracking-wider font-mono flex items-center gap-1">
                  🏆 Susedské Rebríčky Slávy
                </h4>
                <p className="text-[9px] text-neutral-400">Pomocníci vyhodnotení podľa vyriešených Chores, úrovne, hodnotenia a celkovej aktivity</p>
              </div>
            </div>

            {!showDetailedStats ? (
              <div className="bg-white/90 backdrop-blur-xs p-5 rounded-2xl border border-yellow-150 text-center space-y-3 shadow-3xs animate-fadeIn">
                <span className="text-3xl block animate-bounce" style={{ animationDuration: '3s' }}>👑</span>
                <div className="space-y-1">
                  <h5 className="font-black text-xs text-neutral-900 font-sans tracking-tight">Bee týždňa sa čoskoro objaví</h5>
                  <p className="text-[9.5px] text-neutral-500 max-w-xs mx-auto leading-relaxed font-medium">
                    🏆 Rebríček sa aktivuje po dosiahnutí potrebných zakladajúcich členov. Pomôžte nám vybudovať živé a bezpečné prostredie pre všetkých susedov!
                  </p>
                </div>
                <div className="text-[8.5px] font-bold font-mono text-amber-800 bg-amber-50/80 border border-amber-200 rounded-lg px-2.5 py-1 inline-block">
                  🌱 Budujeme základy susedskej komunity
                </div>
              </div>
            ) : (!isHiveActive || hiveCurrentBees < 18) ? (
              <div className="bg-white/90 backdrop-blur-xs p-5 rounded-2xl border border-yellow-150 text-center space-y-3 shadow-3xs animate-fadeIn">
                <span className="text-3xl block animate-bounce" style={{ animationDuration: '3s' }}>👑</span>
                <div className="space-y-1">
                  <h5 className="font-black text-xs text-neutral-900 font-sans tracking-tight">Bee týždňa sa čoskoro objaví</h5>
                  <p className="text-[9.5px] text-neutral-500 max-w-xs mx-auto leading-relaxed font-medium">
                    🏆 Rebríček sa aktivuje po dosiahnutí dostatočnej aktivity komunity. Pomôžte nám vybudovať živé a bezpečné prostredie pre všetkých susedov!
                  </p>
                </div>
                <div className="text-[8.5px] font-bold font-mono text-amber-800 bg-amber-50/80 border border-amber-200 rounded-lg px-2.5 py-1 inline-block">
                  🚀 Susedská výzva: {hiveCurrentBees} / 18 registrovaných susedov
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* BEE TÝŽDŇA */}
                {beeOfWeek && (
                  <div 
                    onClick={() => setSelectedBee(beeOfWeek)}
                    className="bg-white hover:bg-neutral-50 p-2.5 rounded-xl border border-yellow-200 shadow-3xs hover:border-yellow-400 transition cursor-pointer relative overflow-hidden flex items-center gap-3"
                  >
                    <div className="absolute top-0 right-0 w-12 h-12 bg-sky-100/35 rounded-bl-full pointer-events-none"></div>
                    
                    <div className="relative shrink-0">
                      <img src={beeOfWeek.avatar} className="w-10 h-10 rounded-full object-cover border-2 border-sky-400 shadow-3xs" alt="" />
                      <span className="absolute -top-1 -right-1 text-xs">🌟</span>
                      <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 ${getOnlineBadge(beeOfWeek.id).color} border border-white rounded-full ${getOnlineBadge(beeOfWeek.id).pulse ? 'animate-pulse' : ''}`} title={getOnlineBadge(beeOfWeek.id).label}></span>
                    </div>

                    <div className="space-y-0.5 flex-1 min-w-0">
                      <span className="text-[7.5px] bg-sky-100 font-extrabold text-sky-850 px-1.5 py-0.2 rounded font-mono uppercase tracking-wider block w-fit">
                        🌟 Bee Týždňa
                      </span>
                      <h5 className="font-extrabold text-xs text-neutral-900 truncate">{beeOfWeek.name}</h5>
                      <div className="flex items-center gap-1 text-[9px] text-neutral-400 font-mono">
                        <span className="text-yellow-600 font-bold">★ {beeOfWeek.rating.toFixed(1)}</span>
                        <span>•</span>
                        <span>{beeOfWeek.reviewCount} výpomocí</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* BEE MESIACA */}
                {beeOfMonth && (
                  <div 
                    onClick={() => setSelectedBee(beeOfMonth)}
                    className="bg-white hover:bg-neutral-50 p-2.5 rounded-xl border border-yellow-200 shadow-3xs hover:border-yellow-400 transition cursor-pointer relative overflow-hidden flex items-center gap-3"
                  >
                    <div className="absolute top-0 right-0 w-12 h-12 bg-indigo-55/35 bg-indigo-50/30 rounded-bl-full pointer-events-none"></div>
                    
                    <div className="relative shrink-0">
                      <img src={beeOfMonth.avatar} className="w-10 h-10 rounded-full object-cover border-2 border-indigo-400 shadow-3xs" alt="" />
                      <span className="absolute -top-1 -right-1 text-xs">👑</span>
                      <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 ${getOnlineBadge(beeOfMonth.id).color} border border-white rounded-full ${getOnlineBadge(beeOfMonth.id).pulse ? 'animate-pulse' : ''}`} title={getOnlineBadge(beeOfMonth.id).label}></span>
                    </div>

                    <div className="space-y-0.5 flex-1 min-w-0">
                      <span className="text-[7.5px] bg-indigo-100 font-extrabold text-indigo-850 px-1.5 py-0.2 rounded font-mono uppercase tracking-wider block w-fit">
                        👑 Bee Mesiaca
                      </span>
                      <h5 className="font-extrabold text-xs text-neutral-900 truncate">{beeOfMonth.name}</h5>
                      <div className="flex items-center gap-1 text-[9px] text-neutral-400 font-mono">
                        <span className="text-yellow-600 font-bold">★ {beeOfMonth.rating.toFixed(1)}</span>
                        <span>•</span>
                        <span>{beeOfMonth.reviewCount} výpomocí</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            {filteredBees.map(bee => {
              const isFav = currentUser.favoriteUserIds.includes(bee.id);
              return (
                <div
                  key={bee.id}
                  onClick={() => setSelectedBee(bee)}
                  className="bg-white p-3 rounded-2xl border border-neutral-200 hover:border-yellow-400 hover:shadow-3xs transition cursor-pointer flex justify-between items-center text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative shrink-0">
                      <BeeAvatarRenderer avatarIdOrUrl={bee.avatar} size={44} />
                      <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 ${getOnlineBadge(bee.id).color} border border-white rounded-full ${getOnlineBadge(bee.id).pulse ? 'animate-pulse' : ''}`} title={getOnlineBadge(bee.id).label}></span>
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-extrabold text-xs text-neutral-950">{bee.name}</span>
                        <span className="text-[8px] bg-yellow-101 shadow-3xs text-yellow-905 border border-yellow-250 font-bold px-1.5 py-0.2 rounded font-mono uppercase tracking-wider">
                          {bee.level.replace(/[^\p{L}\p{N}\s]/gu, '').trim() || bee.level}
                        </span>
                        <span className="text-[8px] bg-emerald-50 text-emerald-855 border border-emerald-200 font-bold px-1.5 py-0.2 rounded font-mono flex items-center gap-0.5 shrink-0">
                          🛡️ Overený
                        </span>
                      </div>
                      
                      {/* Compact human trust row exactly for the neighborhood list */}
                      <div className="flex items-center gap-2 text-[10px] text-neutral-450 font-mono mt-0.5">
                        <span className="text-yellow-600 font-extrabold">★ {bee.rating.toFixed(2)}</span>
                        <span>•</span>
                        <span className="font-bold text-neutral-600">🤝 {bee.reviewCount || 0} výpomocí</span>
                        <span>•</span>
                        <span className="text-[9px]">📍 {bee.location.split('-').pop()?.trim() || bee.location}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleToggleFavoriteBee(bee.id, e)}
                    className={`p-2 rounded-lg border transition cursor-pointer flex-shrink-0 ${
                      isFav ? 'bg-rose-50 border-rose-200 text-rose-500' : 'bg-neutral-50 border-neutral-250 text-neutral-400'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500' : ''}`} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        
        /* INDIVIDUAL BEE PROFILE DETAIL MODAL LAYER */
        <div className="bg-white border border-neutral-200 rounded-2xl p-4.5 space-y-4 animate-scaleUp">
          <div className="flex justify-between items-center pb-2 border-b border-neutral-100">
            <button
              onClick={() => setSelectedBee(null)}
              className="p-1 px-2.5 text-xs font-semibold text-neutral-500 border border-neutral-200 bg-neutral-50 rounded-lg flex items-center gap-1.5 hover:text-neutral-900 transition"
            >
              &larr; Späť na Zoznam
            </button>

            <span className="text-[8.5px] font-mono font-bold text-neutral-400 uppercase">Profil Pomocníka</span>
          </div>

          {/* BEE HEAD PROFILE */}
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="relative flex flex-col items-center gap-1">
              <div className="relative">
                <BeeAvatarRenderer avatarIdOrUrl={selectedBee.avatar} size={64} />
                <span className="absolute bottom-0 right-0 bg-neutral-950 text-[9px] text-white p-1 rounded-full border border-white">🛡️</span>
                {/* Dynamic Online status badge */}
                <span className={`absolute top-0 right-1 w-3.5 h-3.5 ${getOnlineBadge(selectedBee.id).color} border-2 border-white rounded-full ${getOnlineBadge(selectedBee.id).pulse ? 'animate-pulse' : ''}`} title={getOnlineBadge(selectedBee.id).label}></span>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <h4 className="font-extrabold text-sm text-neutral-950">{selectedBee.name}</h4>
                <span className="text-[8px] font-bold font-mono bg-yellow-400 text-neutral-950 px-1.5 rounded">
                  {selectedBee.level}
                </span>
                {selectedBee.isFoundingBee && (
                  <span className="text-[8.5px] bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 font-extrabold text-white px-2 py-0.5 rounded font-mono shadow-[0_0_8px_rgba(245,158,11,0.5)] border border-amber-300 animate-pulse" title="🏆 Founding Bee 'Patrí medzi zakladajúce včielky tejto komunity.'">
                    🏆 Founding Bee
                  </span>
                )}
                {beeOfMonth && selectedBee.id === beeOfMonth.id && (
                  <span className="text-[8.5px] bg-indigo-500 font-extrabold text-white px-2 py-0.5 rounded font-mono shadow-3xs flex items-center gap-0.5 animate-pulse" title="👑 Držiteľ statusu Susedská Včela Mesiaca (Najvyššie zapojenie a najlepšie hodnotenie).">
                    👑 Bee Mesiaca
                  </span>
                )}
                {beeOfWeek && selectedBee.id === beeOfWeek.id && (
                  <span className="text-[8.5px] bg-sky-500 font-extrabold text-white px-2 py-0.5 rounded font-mono shadow-3xs flex items-center gap-0.5 animate-pulse" title="🌟 Držiteľ statusu Susedská Včela Týždňa (Rýchla a ochotná pomoc susedom v posledných dňoch).">
                    🌟 Bee Týždňa
                  </span>
                )}
              </div>
              <p className="text-[10px] text-neutral-400 font-mono mt-0.5">Susedská Včielka z {selectedBee.location}</p>
            </div>

            <div className="flex items-center gap-1.5 justify-center text-xs font-bold text-neutral-800">
              <span className="text-amber-500 font-bold">★ {selectedBee.rating.toFixed(2)}</span>
              <span className="text-neutral-300">•</span>
              <span className="text-neutral-500 font-mono font-medium">({selectedBee.reviewCount} výmen dokončených)</span>
            </div>
          </div>

          {/* BIO */}
          <div className="bg-neutral-50 p-3 rounded-xl border italic text-xs leading-relaxed text-neutral-600">
            "{selectedBee.bio || 'Tento sused zatiaľ nemá uverejnený verejný opis.'}"
          </div>

          {/* DYNAMIC REPUTATION ANALYSIS & TRUST BADGES */}
          <ReputationDashboard user={selectedBee} />

          {/* SKILLS CHIPS LIST */}
          <div className="space-y-1.5 text-xs">
            <span className="text-[9px] font-bold text-neutral-400 font-mono uppercase tracking-widest block">Certifikované zručnosti:</span>
            <div className="flex flex-wrap gap-1.5">
              {selectedBee.skills.map(sk => (
                <span key={sk} className="bg-yellow-50 text-yellow-905 border border-yellow-200 font-bold text-[9px] px-2 py-0.5 rounded-full font-mono">
                  ✓ {sk}
                </span>
              ))}
            </div>
          </div>

          {/* DIRECT ACTION TRIGGERS */}
          <div className="pt-2 border-t flex gap-2">
            <button
              onClick={() => onOpenDirectChat(selectedBee)}
              className="flex-1 bg-neutral-900 hover:bg-neutral-850 text-white font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <MessageSquare className="w-4 h-4 text-yellow-400" /> Napísať rychlú správu
            </button>

            <button
              onClick={(e) => handleToggleFavoriteBee(selectedBee.id, e)}
              className={`px-3 py-2.5 rounded-xl border transition flex items-center justify-center cursor-pointer ${
                currentUser.favoriteUserIds.includes(selectedBee.id)
                  ? 'bg-rose-50 border-rose-200 text-rose-500'
                  : 'bg-white border-neutral-250 text-neutral-400 hover:text-neutral-650'
              }`}
            >
              <Heart className={`w-4 h-4 ${currentUser.favoriteUserIds.includes(selectedBee.id) ? 'fill-rose-500' : ''}`} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
