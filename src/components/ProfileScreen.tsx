/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Review, TaskListing } from '../types';
import { LEVEL_RANGES, MOCK_REVIEWS } from '../mockData';
import { Award, ShieldCheck, Heart, Star, Sparkles, BookOpen, Clock, Hammer, Edit3, Settings } from 'lucide-react';
import ReputationDashboard from './ReputationDashboard';
import BeeAvatarRenderer, { BUSYBEE_PRESETS } from './BeeAvatarRenderer';

interface ProfileScreenProps {
  currentUser: User;
  setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
  allTasks: TaskListing[];
  beeReviews: { [key: string]: Review[] };
  onNavigateToTask: (taskId: string) => void;
  onNavigateToSettings: () => void;
}

export default function ProfileScreen({ 
  currentUser, 
  setCurrentUser, 
  allTasks, 
  beeReviews, 
  onNavigateToTask,
  onNavigateToSettings
}: ProfileScreenProps) {
  const [profileTab, setProfileTab] = useState<'achievements' | 'reviews' | 'skills' | 'saved'>('achievements');
  
  // Local editable state for biography
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [editedBio, setEditedBio] = useState(currentUser.bio);
  
  // States for helper pricing preferences
  const [editRewardType, setEditRewardType] = useState<'free' | 'symbolic' | 'full' | 'negotiable'>(currentUser.helperRewardType || 'free');
  const [editPrice, setEditPrice] = useState(currentUser.helperPrice || 'Bezplatná susedská výpomoc');

  // Edit skills state
  const [editSkills, setEditSkills] = useState<string[]>(currentUser.skills);
  const [isEditingSkills, setIsEditingSkills] = useState(false);

  // Profile avatar editing
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const PRESET_AVATARS = [
    'https://img.freepik.com/premium-vector/cute-little-bee-vector-illustration-white-background_164333-149.jpg',
    'https://img.freepik.com/free-vector/cute-bee-flying-cartoon-vector-icon-illustration-animal-nature-icon-concept-isolated-flat_138676-4277.jpg',
    'https://img.freepik.com/premium-vector/cute-bee-cartoon-character-cute-honey-bee-free-vector.jpg',
    'https://img.freepik.com/premium-vector/cartoon-cute-fairy-bee-with-magic-wand-illustration_273512-126.jpg',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200'
  ];

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('Obrázok je príliš veľký. Prosím vyberte fotku do 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCurrentUser(prev => ({
            ...prev,
            avatar: event.target!.result as string
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const activeLevelRange = LEVEL_RANGES.find(r => currentUser.level === r.name) || LEVEL_RANGES[0];
  const nextLevelRange = LEVEL_RANGES[LEVEL_RANGES.indexOf(activeLevelRange) + 1] || activeLevelRange;

  // Calculate progress
  const xpInCurrentRange = currentUser.xp - activeLevelRange.min;
  const rangeXpTotal = nextLevelRange.min - activeLevelRange.min;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((xpInCurrentRange / (rangeXpTotal || 1)) * 100))
  );

  const handleSaveBio = () => {
    setCurrentUser(prev => ({
      ...prev,
      bio: editedBio,
      helperRewardType: editRewardType,
      helperPrice: editPrice
    }));
    setIsEditingBio(false);
  };

  const handleToggleLocalSkill = (sk: string) => {
    if (editSkills.includes(sk)) {
      setEditSkills(editSkills.filter(s => s !== sk));
    } else {
      setEditSkills([...editSkills, sk]);
    }
  };

  const handleSaveSkills = () => {
    setCurrentUser(prev => ({
      ...prev,
      skills: editSkills,
      // Mini gamification bonus on editing profile!
      xp: prev.xp + (prev.skills.length !== editSkills.length ? 15 : 0)
    }));
    setIsEditingSkills(false);
  };

  // Static list of possible skills to check
  const SKILL_CHOICES = [
    'Montáž nábytku',
    'Kosenie trávnika',
    'Starostlivosť o kvety',
    'Stráženie psov',
    'Kŕmenie mačiek',
    'Upratovanie',
    'Drobné opravy v dome',
    'Nákup potravín',
    'Doučovanie matematiky',
    'Doučovanie jazykov',
    'Oprava bicyklov',
    'Nastavenie Wi-Fi',
    'Pomoc so smartphonom',
    'Spoločnosť pre seniorov'
  ];

  // Dynamic achievements unlocked list
  const achievementsList = [
    { id: 'founding_bee', title: '🏆 Founding Bee', desc: 'Patrí medzi zakladajúce včielky tejto komunity.', unlocked: !!currentUser.isFoundingBee, date: 'Navždy' },
    { id: 'first_flight', title: '🌱 Prvý Vzlet', desc: 'Založenie konta v sieti BusyBee a registrácia.', unlocked: true, date: 'Pred mesiacom' },
    { id: 'rules_reader', title: '🛡️ Svedomitá Včela', desc: 'Prečítanie komunitných pravidiel v bezpečí.', unlocked: true, date: 'Zajtra' },
    { id: 'five_stars', title: '⭐ Zlaté Krídla', desc: 'Dosiahnutie perfektného hodnotenia 5.0 ★ za pomoc.', unlocked: currentUser.rating >= 4.9, date: 'Práve teraz' },
    { id: 'elite_bee', title: '👑 Vyššia Šľachta', desc: 'Dosiahnutie alebo prekonanie úrovne Majsterka či Kráľovná.', unlocked: currentUser.xp >= 1400, date: 'Prebieha' }
  ];

  // Get reviews of this specific user
  const personalReviews = beeReviews[currentUser.id] || MOCK_REVIEWS;

  // Filter tasks that the user marked as favored
  const savedTasks = allTasks.filter(t => currentUser.favoriteTaskIds.includes(t.id));

  // Count Completed Chores
  const completedCount = allTasks.filter(t => t.assignedBeeId === currentUser.id && t.status === 'completed').length + currentUser.reviewCount;

  return (
    <div className="space-y-4 text-neutral-800 text-left animate-fadeIn">
      
      {/* QUICK QUICK SETTINGS NAVIGATION */}
      <div className="bg-amber-50/70 border border-amber-200 p-3 rounded-2xl flex items-center justify-between shadow-3xs">
        <div className="flex items-center gap-2">
          <span className="text-base">⚙️</span>
          <div>
            <h4 className="font-bold text-[11px] text-neutral-900 leading-tight">Správa vášho profilu & hesla</h4>
            <p className="text-[9px] text-neutral-400">Zmena mena, e-mailu, hesla, odhlásenie</p>
          </div>
        </div>
        <button
          onClick={onNavigateToSettings}
          className="bg-neutral-900 hover:bg-neutral-800 text-white font-black text-[10px] px-3 py-1.5 rounded-xl flex items-center gap-1 transition active:scale-95 cursor-pointer"
        >
          <span>Upraviť údaje</span> &rarr;
        </button>
      </div>
      
      {/* PROFILE HEADER OVERVIEW */}
      <div className="bg-white border border-neutral-200 rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
          <div className="flex flex-col items-center gap-2">
            <div className="relative flex flex-col items-center gap-1">
              <div className="relative">
                <BeeAvatarRenderer avatarIdOrUrl={currentUser.avatar} size={80} />
                <span className="absolute bottom-0 right-0 bg-neutral-950 text-white rounded-full p-1 text-[10px]" title="Overený sused">
                  🛡️
                </span>
                {/* 2. Online status badge */}
                <span className="absolute top-0 right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full animate-pulse" title="Online"></span>
              </div>
              {currentUser.isFoundingBee && (
                <div className="bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 text-[9px] font-black text-white px-3 py-0.5 rounded-full shadow-[0_0_12px_rgba(245,158,11,0.6)] border border-amber-300 animate-pulse text-center tracking-wide flex items-center gap-0.5 whitespace-nowrap">
                  👑 Founding Bee
                </div>
              )}
            </div>
            
            <button
              type="button"
              onClick={() => setShowAvatarPicker(!showAvatarPicker)}
              className="text-[9px] font-black text-neutral-600 hover:text-neutral-950 border border-neutral-300 rounded-lg p-1 px-2.5 bg-neutral-50 hover:bg-neutral-100 transition shadow-3xs uppercase tracking-tight cursor-pointer"
            >
              📷 Zmeniť fotku
            </button>
          </div>

          <div className="space-y-1 flex-1">
            <div className="flex flex-col md:flex-row items-center gap-2">
              <h3 className="text-lg font-black text-neutral-950 font-display flex items-center gap-1.5">
                {currentUser.name}
              </h3>
              <div className="flex flex-wrap gap-1.5 items-center justify-center">
                <span className="bg-yellow-100 text-yellow-905 font-bold font-mono text-[9px] px-2 py-0.5 rounded-full uppercase border border-yellow-200">
                  {currentUser.level}
                </span>
                {currentUser.isFoundingBee && (
                  <span className="text-[10px] bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 font-extrabold text-white px-2.5 py-0.5 rounded-full font-mono flex items-center gap-0.5 shadow-[0_0_8px_rgba(245,158,11,0.5)] border border-amber-300 animate-pulse" title="🏆 Founding Bee 'Patrí medzi zakladajúce včielky tejto komunity.'">
                    🏆 Founding Bee
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-[10px] text-neutral-400 font-mono">
              <span>📍 {currentUser.location}</span>
              <span>•</span>
              <span>📅 Členom od {currentUser.joinedDate}</span>
            </div>
          </div>
        </div>

        {/* AVATAR SELECTOR DRAWER / SYSTEM DRAWER BOX (USER REQUEST FILE UPLOADER & PRESETS) */}
      {showAvatarPicker && (
        <div className="bg-amber-50/40 border border-yellow-250 p-5 rounded-2xl space-y-4 shadow-3xs animate-slideDown">
          <div className="flex justify-between items-center pb-1">
            <h5 className="text-[10px] font-black font-mono uppercase text-neutral-850 tracking-wider flex items-center gap-1">
              ⚙️ Vyber si profilovú identitu
            </h5>
            <button 
              type="button"
              onClick={() => setShowAvatarPicker(false)}
              className="text-neutral-450 hover:text-neutral-700 text-xs font-bold"
            >
              Zavrieť [x]
            </button>
          </div>

            {/* HIGHLY PROMINENT FILE UPLOAD OPTION AS THE PRIMARY SELECTION */}
            <div className="bg-white p-4 flex flex-col items-center text-center space-y-3 shadow-3xs border-2 border-dashed border-yellow-400 rounded-2xl">
              <div className="w-12 h-12 rounded-full bg-yellow-50 flex items-center justify-center text-lg shadow-inner">
                📸
              </div>
              <div className="space-y-1">
                <p className="font-extrabold text-neutral-900 text-[10px] text-yellow-800 uppercase font-mono tracking-tight">
                  ⭐ DÔVERYHODNOSŤ NA PRVOM MIESTE ⭐
                </p>
                <p className="text-[10px] text-neutral-500 leading-relaxed max-w-sm">
                  Komunita BusyABee funguje na vzájomnej dôvere susedov. **Dôrazne odporúčame nahrať vašu reálnu fotografiu**, aby vás susedia ľahko spoznali pri osobnom stretnutí a dôverovali vám.
                </p>
              </div>
              
              <label className="w-full sm:w-auto bg-neutral-950 hover:bg-neutral-850 text-white font-black text-xs px-5 py-2.5 rounded-xl border border-neutral-900 cursor-pointer transition transform active:scale-98 shadow-md uppercase tracking-wider block text-center">
                📤 Nahrať reálnu fotografiu (Odporúčané)
                <input 
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFileChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* PRESETS CHOICE GRID (LIMIT TO FIVE AS BACKUP) */}
            <div className="space-y-2">
              <p className="text-[9.5px] font-bold text-neutral-400 uppercase tracking-widest font-mono text-center">
                Alebo zvoliť predvolenú včielku:
              </p>
              <div className="grid grid-cols-5 gap-3 max-w-sm mx-auto p-1.5 bg-white border border-neutral-200 rounded-2xl shadow-3xs">
                {BUSYBEE_PRESETS.map((preset) => (
                  <button
                    type="button"
                    key={preset.id}
                    onClick={() => {
                      setCurrentUser(prev => ({ ...prev, avatar: preset.id }));
                    }}
                    className={`relative rounded-full aspect-square overflow-hidden border-2 transition flex items-center justify-center p-1 cursor-pointer ${
                      currentUser.avatar === preset.id ? 'border-yellow-500 bg-yellow-55 scale-102' : 'border-neutral-200 hover:border-neutral-300 bg-white'
                    }`}
                    title={`${preset.name}: ${preset.desc}`}
                  >
                    <BeeAvatarRenderer avatarIdOrUrl={preset.id} size={36} />
                    {currentUser.avatar === preset.id && (
                      <span className="absolute inset-0 bg-yellow-400/10 rounded-full flex items-center justify-center font-bold text-xs text-neutral-900">✓</span>
                    )}
                  </button>
                ))}
              </div>
              
              {/* Detailed view of currently selected preset */}
              {BUSYBEE_PRESETS.find(p => p.id === currentUser.avatar) && (
                <div className="text-center p-2.5 bg-neutral-50 rounded-xl text-[10px] text-neutral-500 border border-neutral-150">
                  <p className="font-extrabold text-neutral-700">{BUSYBEE_PRESETS.find(p => p.id === currentUser.avatar)?.name}</p>
                  <p className="italic">{BUSYBEE_PRESETS.find(p => p.id === currentUser.avatar)?.desc}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* REPUTATION AND TRUST DASHBOARD BLOCK */}
        <ReputationDashboard user={currentUser} />

        {/* COMPREHENSIVE XP & PROGRESS PANEL */}
        <div className="bg-neutral-50/50 p-3.5 rounded-2xl border border-neutral-150 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-mono font-bold text-[9px] text-neutral-400 uppercase">Aktuálny pokrok v úli</span>
            <span className="font-bold text-neutral-700">{currentUser.xp} XP</span>
          </div>

          <div className="w-full bg-neutral-150 h-2.5 rounded-full overflow-hidden p-0.5 border">
            <div
              style={{ width: `${progressPercent}%` }}
              className="bg-yellow-400 h-full rounded-full transition-all duration-300"
            ></div>
          </div>

          <div className="flex justify-between text-[8px] font-mono text-neutral-400 leading-normal">
            <span>Úroveň: {activeLevelRange.name}</span>
            <span>Pre ďalší level zostáva {nextLevelRange.min - currentUser.xp} XP</span>
            <span>{nextLevelRange.name !== activeLevelRange.name ? nextLevelRange.name : 'Max level'}</span>
          </div>
        </div>

        {/* BIO SECTION */}
        <div className="space-y-1.5 pt-1">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-neutral-400 font-mono uppercase tracking-widest">O mne / Vizitka suseda</span>
            
            <button
              onClick={() => {
                if (isEditingBio) handleSaveBio();
                else setIsEditingBio(true);
              }}
              className="text-[10px] font-bold text-neutral-600 hover:text-neutral-900 border border-neutral-200 px-2 py-0.5 rounded-md hover:bg-neutral-50 transition"
            >
              {isEditingBio ? 'Uložiť' : 'Upraviť'}
            </button>
          </div>

          {isEditingBio ? (
            <div className="space-y-3">
              <textarea
                maxLength={250}
                value={editedBio}
                onChange={(e) => setEditedBio(e.target.value)}
                className="w-full bg-neutral-50 p-2 text-xs text-neutral-800 border border-neutral-200 rounded-xl leading-relaxed focus:outline-none focus:border-yellow-400 font-medium"
                rows={3}
              />

              <div className="bg-amber-50/20 p-2.5 rounded-xl border border-yellow-200/60 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[9px] font-bold text-neutral-400 font-mono block uppercase mb-1">Preferencia odmeny</label>
                  <select
                    value={editRewardType}
                    onChange={(e) => {
                      const val = e.target.value as any;
                      setEditRewardType(val);
                      if (val === 'free') {
                        setEditPrice('Bezplatná susedská výpomoc');
                      } else if (val === 'symbolic') {
                        setEditPrice('Za fľašu sirupu / koláč');
                      } else {
                        setEditPrice('10 € / hodina');
                      }
                    }}
                    className="w-full bg-white border border-neutral-200 rounded-xl p-2 text-xs focus:outline-none text-neutral-800 font-medium"
                  >
                    <option value="free">💙 Bezplatná pomoc/výpomoc</option>
                    <option value="symbolic">🎁 Symbolická (čokoláda/káva)</option>
                    <option value="full">💶 Plná finančná odmena</option>
                    <option value="negotiable">🤝 Susedská dohoda / K prejednaniu</option>
                  </select>
                </div>

                <div>
                  <label className="text-[9px] font-bold text-neutral-400 font-mono block uppercase mb-1">Cena / hodinová sadzba</label>
                  <input
                    type="text"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    placeholder="Sadzba, napr. 12 € / hod"
                    className="w-full bg-white border border-neutral-200 rounded-xl p-2 text-xs focus:outline-none focus:border-yellow-400 text-neutral-800 font-medium"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-neutral-500 leading-relaxed italic bg-neutral-50 p-2.5 rounded-xl border border-neutral-100">
                "{currentUser.bio || 'Váš profil nemá vyplnenú vizitku pre susedov. Pridajte pár zaujímavostí!'}"
              </p>

              {/* Display helper preferences */}
              <div className="bg-gradient-to-r from-neutral-50 to-neutral-100 p-2.5 rounded-2xl border border-neutral-200 flex justify-between items-center text-xs">
                <div>
                  <span className="text-[8px] font-black font-mono text-neutral-400 uppercase block">Preferovaná odmena pomocníka:</span>
                  <span className="font-bold text-neutral-800 mt-0.5 inline-block">
                    {currentUser.helperRewardType === 'free' ? '💙 Bezplatná susedská výpomoc' :
                     currentUser.helperRewardType === 'symbolic' ? '🎁 Symbolická odmena' :
                     currentUser.helperRewardType === 'full' ? '💶 Plná finančná odmena' :
                     '🤝 Susedská dohoda / k prejednaniu'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[8px] font-black font-mono text-neutral-400 uppercase block">Sadzba / Cena práce:</span>
                  <span className="font-mono font-bold text-amber-600 bg-white px-2 py-0.5 rounded border border-neutral-200 text-[10.5px]">
                    {currentUser.helperPrice || 'Dohodou / Zadarmo'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* STATS MATRIX SUMMARY */}
        <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-neutral-100">
          <div className="p-2 bg-neutral-50 rounded-xl border">
            <span className="text-base text-neutral-700 block">★</span>
            <span className="text-xs font-black block text-neutral-950 mt-0.5">{currentUser.rating.toFixed(2)}</span>
            <span className="text-[8px] font-mono text-neutral-400 uppercase tracking-tight block mt-0.5">Skóre a dôvera</span>
          </div>

          <div className="p-2 bg-neutral-50 rounded-xl border">
            <span className="text-base text-neutral-700 block">🤝</span>
            <span className="text-xs font-black block text-neutral-950 mt-0.5">{completedCount}x</span>
            <span className="text-[8px] font-mono text-neutral-400 uppercase tracking-tight block mt-0.5">Výpomoci hotové</span>
          </div>

          <div className="p-2 bg-neutral-50 rounded-xl border">
            <span className="text-base text-neutral-700 block">🏆</span>
            <span className="text-xs font-black block text-neutral-950 mt-0.5">
              {achievementsList.filter(a => a.unlocked).length} z {achievementsList.length}
            </span>
            <span className="text-[8px] font-mono text-neutral-400 uppercase tracking-tight block mt-0.5">Odznaky dňa</span>
          </div>
        </div>
      </div>

      {/* FILTER TABS */}
      <div className="flex border-b border-neutral-200 text-xs">
        {[
          { id: 'achievements', label: '🏆 Odznaky' },
          { id: 'reviews', label: '💬 Recenzie' },
          { id: 'skills', label: '🛠️ Zručnosti' },
          { id: 'saved', label: '❤️ Uložené' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setProfileTab(tab.id as any)}
            className={`flex-1 text-center py-2.5 font-bold transition ${
              profileTab === tab.id 
                ? 'text-yellow-600 border-b-2 border-yellow-400' 
                : 'text-neutral-400 hover:text-neutral-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT 1: ACHIEVEMENTS */}
      {profileTab === 'achievements' && (
        <div className="space-y-2.5">
          {achievementsList.map(ach => (
            <div 
              key={ach.id} 
              className={`p-3 rounded-2xl border flex items-center gap-3 text-left transition ${
                ach.unlocked ? 'bg-white border-neutral-200' : 'bg-neutral-50 border-neutral-100 opacity-60'
              }`}
            >
              <div className={`p-2.5 rounded-xl h-10 w-10 flex items-center justify-center text-lg ${
                ach.unlocked ? 'bg-yellow-100 text-yellow-950' : 'bg-neutral-100 text-neutral-400'
              }`}>
                {ach.id === 'first_flight' ? '🚀' : 
                 ach.id === 'rules_reader' ? '🛡️' : 
                 ach.id === 'five_stars' ? '★' : '👑'}
              </div>

              <div className="flex-1 space-y-0.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-xs text-neutral-950">{ach.title}</h4>
                  {ach.unlocked && (
                    <span className="text-[8px] font-mono text-neutral-400">{ach.date}</span>
                  )}
                </div>
                <p className="text-[10px] text-neutral-400 leading-tight">
                  {ach.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB CONTENT 2: REVIEWS */}
      {profileTab === 'reviews' && (
        <div className="space-y-2.5">
          {personalReviews.length === 0 ? (
            <p className="text-xs italic text-neutral-400 py-6 text-center">Nemáte zatiaľ žiadne verejné hodnotenia pomoci.</p>
          ) : (
            personalReviews.map(rev => (
              <div key={rev.id} className="bg-white p-3 rounded-2xl border border-neutral-100 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src={rev.authorAvatar} className="w-6 h-6 rounded-full object-cover border" alt="" />
                    <span className="font-extrabold text-neutral-900 text-[11px]">{rev.authorName}</span>
                  </div>

                  <div className="flex gap-0.5 text-yellow-400 text-lg">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <span key={i}>★</span>
                    ))}
                  </div>
                </div>

                <p className="italic text-neutral-500 leading-normal pl-1">
                  "{rev.comment}"
                </p>

                {rev.taskTitle && (
                  <p className="text-[9px] font-mono text-neutral-400 text-right">
                    K úlohe: {rev.taskTitle}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB CONTENT 3: SKILLS CONFIGURATION */}
      {profileTab === 'skills' && (
        <div className="bg-white border border-neutral-200 rounded-2xl p-4 space-y-3">
          <div className="flex justify-between items-center border-b pb-2">
            <h4 className="font-extrabold text-xs text-neutral-800">🛠️ Správa susedských zručností</h4>
            <button
              onClick={() => {
                if (isEditingSkills) handleSaveSkills();
                else setIsEditingSkills(true);
              }}
              className="text-[10px] font-bold text-neutral-500 hover:text-neutral-800 cursor-pointer"
            >
              {isEditingSkills ? 'Uložiť zmeny' : 'Upraviť zoznam'}
            </button>
          </div>

          {isEditingSkills ? (
            <div className="space-y-3">
              <p className="text-[10px] text-neutral-400 leading-tight">
                Zaškrtnite zručnosti, ktoré chcete ponúkať. Uložením zmien odomknete body vedomosti!
              </p>
              
              <div className="flex flex-wrap gap-1.5 p-1 max-h-[160px] overflow-y-auto">
                {SKILL_CHOICES.map(sk => {
                  const hasIt = editSkills.includes(sk);
                  return (
                    <button
                      type="button"
                      key={sk}
                      onClick={() => handleToggleLocalSkill(sk)}
                      className={`text-[9px] font-bold p-1 px-2 rounded-full border transition ${
                        hasIt 
                          ? 'bg-yellow-400 border-yellow-400 text-neutral-950 font-black' 
                          : 'bg-neutral-50 text-neutral-500 hover:bg-neutral-100'
                      }`}
                    >
                      {hasIt ? '✓ ' : '+ '} {sk}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {currentUser.skills.map(sk => (
                <span 
                  key={sk} 
                  className="text-[10px] font-bold bg-neutral-100 text-neutral-700 py-1 px-2.5 rounded-full border border-neutral-200"
                >
                  🐝 {sk}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 4: SAVED MINI LIST */}
      {profileTab === 'saved' && (
        <div className="space-y-2.5">
          {savedTasks.length === 0 ? (
            <div className="bg-amber-50/25 rounded-2xl border-2 border-dashed border-yellow-250 p-6 text-center space-y-3.5 animate-fadeIn">
              <span className="text-2xl block">❤️</span>
              <div>
                <h4 className="font-extrabold text-neutral-950 text-xs font-sans">Zatiaľ nemáte uložené žiadne susedské výpomoci.</h4>
                <p className="text-[9.5px] text-neutral-400 max-w-xs mx-auto mt-1 leading-relaxed">
                  Označte srdiečkom zaujímavé inzeráty v okolí a zobrazia sa vám trvalo uložené v tejto záložke.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTask('lobby')}
                className="mx-auto px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-neutral-950 font-black text-[10px] rounded-xl transition duration-150 cursor-pointer shadow-3xs flex items-center gap-1"
              >
                🔍 Nájsť prvú výpomoc
              </button>
            </div>
          ) : (
            savedTasks.map(task => (
              <div
                key={task.id}
                onClick={() => onNavigateToTask(task.id)}
                className="bg-white p-3 rounded-2xl border border-neutral-150 text-left cursor-pointer hover:border-yellow-400 transition space-y-2"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[9px] uppercase font-mono font-bold text-neutral-400">{task.neededDate}</span>
                  <span className="text-[10px] font-mono font-bold text-emerald-600">+{task.xpReward} XP</span>
                </div>
                
                <h4 className="font-extrabold text-xs text-neutral-950 leading-tight">{task.title}</h4>
                <p className="text-[10px] text-neutral-400 flex items-center gap-1">📍 {task.location}</p>
              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
}
