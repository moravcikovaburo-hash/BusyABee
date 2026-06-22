/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, TaskListing, TaskOffer, AppNotification } from '../types';
import { CATEGORIES } from '../mockData';
import { Search, Plus, Sparkles, MapPin, Calendar, Award, Check, Trash, Edit2, AlertTriangle, ShieldCheck, Heart, Send, ArrowLeft } from 'lucide-react';
import { saveTask, createReview } from '../services/firebaseService';

interface TaskSystemProps {
  currentUser: User;
  allTasks: TaskListing[];
  setAllTasks: React.Dispatch<React.SetStateAction<TaskListing[]>>;
  activeBees: User[];
  onSelectTask: (task: TaskListing) => void;
  selectedTask: TaskListing | null;
  setSelectedTask: React.Dispatch<React.SetStateAction<TaskListing | null>>;
  onCompleteTask: (task: TaskListing) => void;
  onCensorTask: (taskId: string) => void;
  onSendOffer: (task: TaskListing, message: string) => void;
  allNotifs: AppNotification[];
  setAllNotifs: React.Dispatch<React.SetStateAction<AppNotification[]>>;
}

export default function TaskSystem({
  currentUser,
  allTasks,
  setAllTasks,
  activeBees,
  onSelectTask,
  selectedTask,
  setSelectedTask,
  onCompleteTask,
  onCensorTask,
  onSendOffer,
  allNotifs,
  setAllNotifs
}: TaskSystemProps) {
  // Navigation inside task screen
  const [taskView, setTaskView] = useState<'list' | 'create' | 'edit'>('list');

  // Inline User rating states
  const [localReviewRating, setLocalReviewRating] = useState<number>(5);
  const [localReviewComment, setLocalReviewComment] = useState<string>('');

  const ALL_STAGES: { key: TaskListing['status']; label: string; slovak: string }[] = [
    { key: 'open', label: '🐝 Looking for a Bee', slovak: 'Hľadá sa pomocník' },
    { key: 'assigned', label: '🐝 Bee Found', slovak: 'Pomocník vybraný' },
    { key: 'in_progress', label: '🐝 BusyABee at Work', slovak: 'Prebiehajú práce' },
    { key: 'completed', label: '🐝 Job Completed', slovak: 'Práca dokončená' },
    { key: 'review_pending', label: '🐝 Leave a Review', slovak: 'Čaká na hodnotenie' },
    { key: 'closed', label: '🐝 Hive Closed', slovak: 'Uzavreté do histories' }
  ];

  const getStatusDetails = (status: TaskListing['status']) => {
    switch (status) {
      case 'open':
        return {
          label: '🐝 Looking for a Bee',
          slovak: 'Hľadá sa pomocník',
          color: 'bg-blue-50 text-blue-700 border-blue-200',
          badgeColor: 'bg-blue-50 border border-blue-200 text-blue-800',
          icon: '🐝'
        };
      case 'assigned':
        return {
          label: '🐝 Bee Found',
          slovak: 'Bee sa našiel',
          color: 'bg-amber-50 text-amber-700 border-amber-250',
          badgeColor: 'bg-amber-50 border border-amber-250 text-amber-800',
          icon: '🤝'
        };
      case 'in_progress':
        return {
          label: '🐝 BusyABee at Work',
          slovak: 'BusyABee v práci',
          color: 'bg-yellow-50 text-yellow-800 border-yellow-250',
          badgeColor: 'bg-yellow-400 text-neutral-950',
          icon: '⚡'
        };
      case 'completed':
        return {
          label: '🐝 Job Completed',
          slovak: 'Služba dokončená',
          color: 'bg-emerald-50 text-emerald-700 border-emerald-205',
          badgeColor: 'bg-emerald-55 border border-emerald-300 text-emerald-900',
          icon: '🎉'
        };
      case 'review_pending':
        return {
          label: '🐝 Leave a Review',
          slovak: 'Čaká na recenziu',
          color: 'bg-purple-50 text-purple-700 border-purple-200',
          badgeColor: 'bg-purple-100/85 border border-purple-200 text-purple-900',
          icon: '⭐'
        };
      case 'closed':
        return {
          label: '🐝 Hive Closed',
          slovak: 'Úľ uzavretý',
          color: 'bg-neutral-50 text-neutral-600 border-neutral-200',
          badgeColor: 'bg-neutral-200 border border-neutral-300 text-neutral-800',
          icon: '📦'
        };
      case 'cancelled':
        return {
          label: '❌ Cancelled',
          slovak: 'Zrušené',
          color: 'bg-rose-50 text-rose-700 border-rose-250',
          badgeColor: 'bg-rose-100 text-rose-900',
          icon: '❌'
        };
      default:
        return {
          label: 'Unknown',
          slovak: 'Neznámy stav',
          color: 'bg-neutral-50 text-neutral-600 border-neutral-100',
          badgeColor: 'bg-neutral-100 text-neutral-800',
          icon: '❓'
        };
    }
  };

  const transitionTaskStatus = (
    task: TaskListing,
    newStatus: TaskListing['status'],
    metadata?: {
      assignedBeeId?: string;
      assignedBeeName?: string;
      additionalTimelineNote?: string;
    }
  ) => {
    // Build the updated status label
    const details = getStatusDetails(newStatus);
    const labelWithNote = metadata?.additionalTimelineNote 
      ? `${details.label} (${metadata.additionalTimelineNote})`
      : `${details.label} (${details.slovak})`;

    const newTimelineItem = {
      status: newStatus,
      timestamp: new Date().toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('sk-SK'),
      updaterId: currentUser.id,
      updaterName: currentUser.name,
      label: labelWithNote
    };

    // Build the current timeline
    const currentTimeline = task.statusTimeline || [
      {
        status: 'open' as const,
        timestamp: 'Založenie',
        updaterId: task.creatorId,
        updaterName: task.creatorName,
        label: '🐝 Looking for a Bee (Založenie úlohy)'
      }
    ];

    const updatedTask: TaskListing = {
      ...task,
      status: newStatus,
      statusTimeline: [...currentTimeline, newTimelineItem],
      ...(metadata?.assignedBeeId && { assignedBeeId: metadata.assignedBeeId }),
      ...(metadata?.assignedBeeName && { assignedBeeName: metadata.assignedBeeName })
    };

    // Save and emit changes
    const updatedTasks = allTasks.map(t => (t.id === task.id ? updatedTask : t));
    setAllTasks(updatedTasks);
    setSelectedTask(updatedTask);
    saveTask(updatedTask).catch(e => console.error(e));

    // Send notifications
    const notifTitleMap: Record<string, string> = {
      assigned: '🤝 Pomocník vybraný!',
      in_progress: '⚡ Práca začala!',
      completed: '🎉 Práca dokončená!',
      review_pending: '⭐ Čaká na recenzie!',
      closed: '📦 Úloha uzavretá!',
      cancelled: '❌ Úloha zrušená!'
    };

    const notifBodyMap: Record<string, string> = {
      assigned: `Pre vašu úlohu "${task.title}" bol vybraný pomocník ${metadata?.assignedBeeName || 'Bee'}.`,
      in_progress: `Pomocník ${task.assignedBeeName || task.assignedBeeName || 'Bee'} začal pracovať na úlohe "${task.title}".`,
      completed: `Pomocník ${task.assignedBeeName || task.assignedBeeName || 'Bee'} úspešne dokončil prácu na "${task.title}". Potvrďte splnenie!`,
      review_pending: `Schválili ste prácu na "${task.title}". Zanechajte hodnotenie!`,
      closed: `Úloha "${task.title}" bola úspešne uzavretá. Ďakujeme za susedskú pomoc!`,
      cancelled: `Úloha "${task.title}" bola zrušená.`
    };

    if (newStatus !== 'open') {
      const newNotif: AppNotification = {
        id: `not_status_${Date.now()}`,
        title: notifTitleMap[newStatus] || 'Zmena stavu',
        body: notifBodyMap[newStatus] || `Úloha "${task.title}" zmenila stav na ${newStatus}.`,
        type: 'status',
        timestamp: 'Práve teraz',
        read: false
      };
      setAllNotifs(prev => [newNotif, ...prev]);
    }
  };

  // Search & Filters
  const [selectCategory, setSelectCategory] = useState('all');
  const [selectSurplusType, setSelectSurplusType] = useState('all'); // 'all', 'gift', 'exchange', 'sell'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectLocation, setSelectLocation] = useState('all');
  const [selectRewardType, setSelectRewardType] = useState('all');
  const [selectRadius, setSelectRadius] = useState('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectUrgency, setSelectUrgency] = useState('all');

  // Simulated distances for each task based on stable seed values
  const getSimulatedDistance = (taskId: string, title: string) => {
    const hash = (taskId.length * 3 + title.charCodeAt(0) * 7 + (title.charCodeAt(title.length - 1) || 0) * 11) % 19;
    return (hash * 0.9 + 0.3).toFixed(1); // will map to stable values between 0.3 km and 17.4 km
  };

  // Create Task Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState('gardening');
  const [newSurplusType, setNewSurplusType] = useState<'gift' | 'exchange' | 'sell'>('gift');
  const [newLocation, setNewLocation] = useState('Bratislava - Ružinov');
  const [neededDate, setNeededDate] = useState('Tento víkend');
  const [xpReward, setXpReward] = useState(100);
  const [newRewardType, setNewRewardType] = useState<'free' | 'symbolic' | 'full'>('free');
  const [newPrice, setNewPrice] = useState('Bezplatná (Susedská výpomoc)');
  const [urgency, setUrgency] = useState<'flexible' | 'today' | 'urgent'>('flexible');

  // Edit Task Form State
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState('gardening');
  const [editSurplusType, setEditSurplusType] = useState<'gift' | 'exchange' | 'sell'>('gift');
  const [editLocation, setEditLocation] = useState('Bratislava - Ružinov');
  const [editNeededDate, setEditNeededDate] = useState('Tento víkend');
  const [editXpReward, setEditXpReward] = useState(100);
  const [editRewardType, setEditRewardType] = useState<'free' | 'symbolic' | 'full'>('free');
  const [editPrice, setEditPrice] = useState('');
  const [editUrgency, setEditUrgency] = useState<'flexible' | 'today' | 'urgent'>('flexible');

  // Send Offer Text State
  const [offerText, setOfferText] = useState('');

  // Favorites
  const [favoriteTaskIds, setFavoriteTaskIds] = useState<string[]>(currentUser.favoriteTaskIds);

  const toggleFavorite = (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (favoriteTaskIds.includes(taskId)) {
      setFavoriteTaskIds(favoriteTaskIds.filter(id => id !== taskId));
    } else {
      setFavoriteTaskIds([...favoriteTaskIds, taskId]);
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;

    const created: TaskListing = {
      id: `task_${Date.now()}`,
      title: newTitle,
      description: newDescription,
      category: newCategory,
      location: newLocation,
      creatorId: currentUser.id,
      creatorName: currentUser.name,
      creatorAvatar: currentUser.avatar,
      neededDate: neededDate,
      xpReward: Number(xpReward) || 80,
      status: 'open',
      offers: [],
      rewardType: newCategory === 'garden_surplus' ? (newSurplusType === 'sell' ? 'full' : newSurplusType === 'exchange' ? 'symbolic' : 'free') : newRewardType,
      price: newPrice,
      surplusType: newCategory === 'garden_surplus' ? newSurplusType : undefined,
      urgency: urgency
    };

    setAllTasks([created, ...allTasks]);
    saveTask(created).catch(e => console.error(e));
    setNewTitle('');
    setNewDescription('');
    setNewRewardType('free');
    setNewPrice('Bezplatná (Susedská výpomoc)');
    setUrgency('flexible');
    setTaskView('list');
    onSelectTask(created);
  };

  const startEdit = (task: TaskListing) => {
    setEditTitle(task.title);
    setEditDescription(task.description);
    setEditCategory(task.category);
    setEditSurplusType(task.surplusType || 'gift');
    setEditLocation(task.location);
    setEditNeededDate(task.neededDate);
    setEditXpReward(task.xpReward);
    setEditRewardType(task.rewardType || 'free');
    setEditPrice(task.price || '');
    setEditUrgency(task.urgency || 'flexible');
    setTaskView('edit');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !editTitle.trim()) return;

    const updatedTasks = allTasks.map(t => {
      if (t.id === selectedTask.id) {
        const u: TaskListing = {
          ...t,
          title: editTitle,
          description: editDescription,
          category: editCategory,
          location: editLocation,
          neededDate: editNeededDate,
          xpReward: Number(editXpReward) || 80,
          rewardType: editCategory === 'garden_surplus' ? (editSurplusType === 'sell' ? 'full' : editSurplusType === 'exchange' ? 'symbolic' : 'free') : editRewardType,
          price: editPrice,
          surplusType: editCategory === 'garden_surplus' ? editSurplusType : undefined,
          urgency: editUrgency
        };
        setSelectedTask(u);
        saveTask(u).catch(e => console.error(e));
        return u;
      }
      return t;
    });

    setAllTasks(updatedTasks);
    setTaskView('list');
  };

  const handleCancelTask = (taskId: string) => {
    const updated = allTasks.map(t => {
      if (t.id === taskId) {
        const cancelled: TaskListing = { ...t, status: 'cancelled' as const };
        setSelectedTask(cancelled);
        saveTask(cancelled).catch(e => console.error(e));
        return cancelled;
      }
      return t;
    });
    setAllTasks(updated);
  };

  const handleOfferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !offerText.trim()) return;
    onSendOffer(selectedTask, offerText);
    setOfferText('');
  };

  // Filters
  const filtered = allTasks.filter(t => {
    // If the task status is not 'open', it must only be visible to participants (creator and assigned bee)
    if (t.status !== 'open') {
      if (t.creatorId !== currentUser.id && t.assignedBeeId !== currentUser.id) {
        return false;
      }
    }

    const matchesCategory = selectCategory === 'all' || t.category === selectCategory;
    const matchesSurplusType = selectCategory !== 'garden_surplus' || selectSurplusType === 'all' || t.surplusType === selectSurplusType;
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLocation = selectLocation === 'all' || t.location === selectLocation;
    const matchesRewardType = selectRewardType === 'all' || (t.rewardType || 'free') === selectRewardType;
    const matchesUrgency = selectUrgency === 'all' || (t.urgency || 'flexible') === selectUrgency;
    
    // Radius check
    const dist = parseFloat(getSimulatedDistance(t.id, t.title));
    const matchesRadius = selectRadius === 'all' || dist <= parseFloat(selectRadius);
    
    // Favorites check
    const matchesFavorites = !onlyFavorites || favoriteTaskIds.includes(t.id);
    
    return matchesCategory && matchesSurplusType && matchesSearch && matchesLocation && matchesRewardType && matchesRadius && matchesFavorites && matchesUrgency;
  });

  // Unique list of neighborhoods present in data
  const locations = Array.from(new Set(allTasks.map(t => t.location)));

  return (
    <div className="space-y-4 animate-fadeIn text-neutral-800">
      
      {/* HEADER SECTION WITH CREATION OPTION */}
      {taskView === 'list' && !selectedTask && (
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-center bg-white p-3.5 rounded-2xl border border-neutral-200 shadow-2xs">
            <div>
              <h2 className="text-base font-extrabold text-neutral-950 tracking-tight font-display">
                🐝 Susedské Lobby Služieb
              </h2>
              <p className="text-[10px] text-neutral-400 mt-0.5">Zoznam vzájomnej požiadaviek a pomoci v komunitách</p>
            </div>
            
            <button
              onClick={() => setTaskView('create')}
              className="bg-neutral-900 hover:bg-neutral-850 text-white font-bold p-2 px-3 rounded-xl text-xs flex items-center gap-1 cursor-pointer transition shadow-xs"
            >
              <Plus className="w-4 h-4 text-yellow-400" /> Pridať úlohu
            </button>
          </div>

          {/* SEARCH & FILTERS CONTROLS */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Vyhľadať zadania v okolí (uprac, kosenie, gitara)..."
                className="w-full bg-white border border-neutral-200 rounded-2xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-yellow-400 font-medium placeholder-neutral-400 text-neutral-800"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-neutral-400 hover:text-neutral-600 font-mono"
                >
                  ZRUŠIŤ
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
              <select
                value={selectCategory}
                onChange={(e) => setSelectCategory(e.target.value)}
                className="bg-white border border-neutral-200 rounded-xl p-2 text-[10px] sm:text-xs focus:outline-none text-neutral-700 font-medium truncate"
              >
                <option value="all">📁 Všetky kategórie</option>
                {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>

              <select
                value={selectLocation}
                onChange={(e) => setSelectLocation(e.target.value)}
                className="bg-white border border-neutral-200 rounded-xl p-2 text-[10px] sm:text-xs focus:outline-none text-neutral-700 font-medium truncate"
              >
                <option value="all">📍 Každá lokalita</option>
                {locations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>

              <select
                value={selectRewardType}
                onChange={(e) => setSelectRewardType(e.target.value)}
                className="bg-white border border-neutral-200 rounded-xl p-2 text-[10px] sm:text-xs focus:outline-none text-neutral-700 font-medium truncate"
              >
                <option value="all">💰 Každá odmena</option>
                <option value="free">💙 Výpomoc</option>
                <option value="symbolic">🎁 Symbolická</option>
                <option value="full">💶 Plná finančná</option>
              </select>

              <select
                value={selectUrgency}
                onChange={(e) => setSelectUrgency(e.target.value)}
                className="bg-white border border-neutral-200 rounded-xl p-2 text-[10px] sm:text-xs focus:outline-none text-neutral-700 font-medium truncate"
              >
                <option value="all">⚡ Hľadaj podľa súrnosti</option>
                <option value="flexible">🟢 Flexibilné (bez termínu)</option>
                <option value="today">🟠 Vyžaduje sa dnes</option>
                <option value="urgent">🔴 Veľmi Súrne!</option>
              </select>
            </div>

            {/* OUPUT GARDEN SURPLUS TYPE PILTERS IF SELECTED */}
            {selectCategory === 'garden_surplus' && (
              <div className="bg-emerald-50/50 border border-emerald-100 p-2.5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 animate-fadeIn">
                <span className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-900 font-mono flex items-center gap-1">
                  🌱 Filtrovať typ záhradných produktov:
                </span>
                <div className="flex gap-1.5 w-full sm:w-auto">
                  {[
                    { val: 'all', label: 'Všetko' },
                    { val: 'gift', label: '🎁 Darujem' },
                    { val: 'exchange', label: '🔄 Vymením' },
                    { val: 'sell', label: '💶 Predám' }
                  ].map(item => (
                    <button
                      type="button"
                      key={item.val}
                      onClick={() => setSelectSurplusType(item.val)}
                      className={`flex-1 sm:flex-initial text-[10px] font-extrabold px-3 py-1.5 rounded-xl border transition ${
                        selectSurplusType === item.val
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-3xs font-black'
                          : 'bg-white hover:bg-neutral-50 text-neutral-700 border-neutral-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ADITIONAL RADIUS AND FAVORITE ACCION FILTERS */}
            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              <select
                value={selectRadius}
                onChange={(e) => setSelectRadius(e.target.value)}
                className="bg-white border border-neutral-200 rounded-xl p-2 text-[10px] sm:text-xs focus:outline-none text-neutral-750 font-bold"
              >
                <option value="all">🌐 Celé okolie (Akýkoľvek rádius)</option>
                <option value="1">📍 Rádius: Do 1 km (Najbližšie)</option>
                <option value="3">📍 Rádius: Do 3 km (Pár minút)</option>
                <option value="5">📍 Rádius: Do 5 km (Krátka jazda)</option>
                <option value="10">📍 Rádius: Do 10 km (Vzdialenejšie)</option>
                <option value="25">📍 Rádius: Do 25 km (Regionálne)</option>
              </select>

              <button
                type="button"
                onClick={() => setOnlyFavorites(!onlyFavorites)}
                className={`p-2 rounded-xl text-[10px] sm:text-xs font-bold transition flex items-center justify-center gap-1.5 border cursor-pointer select-none ${
                  onlyFavorites 
                    ? 'bg-rose-50 border-rose-300 text-rose-600 shadow-2xs' 
                    : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-rose-500 text-rose-500' : 'text-neutral-455'}`} />
                <span>{onlyFavorites ? '❤️ Iba Moje Obľúbené' : '🤍 Moje Obľúbené'}</span>
                {favoriteTaskIds.length > 0 && (
                  <span className="bg-rose-100 text-rose-700 text-[9px] px-1.5 py-0.5 rounded-full font-extrabold font-mono">
                    {favoriteTaskIds.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 1: TASKS DIRECTORY LISTING */}
      {taskView === 'list' && !selectedTask && (
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="bg-amber-50/20 rounded-3xl border-2 border-dashed border-yellow-300 p-8 text-center space-y-4 animate-fadeIn">
              <div className="text-4xl">🐝</div>
              <div>
                <h4 className="font-black text-neutral-950 text-sm font-display font-sans">Zatiaľ nemáte uložené žiadne susedské výpomoci.</h4>
                <p className="text-[10px] text-neutral-500 max-w-xs mx-auto mt-1 leading-relaxed">
                  Či už hľadáte niekoho na pomoc v záhrade, s upratovaním alebo chcete podať pomocnú ruku susedom vo vašom okolí, najprv sa zapojte do komunity.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 justify-center max-w-xs mx-auto pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectCategory('all');
                    setOnlyFavorites(false);
                    setSearchQuery('');
                    setSelectUrgency('all');
                  }}
                  className="w-full sm:w-auto px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-neutral-950 font-black text-[10.5px] rounded-xl transition duration-150 cursor-pointer shadow-3xs"
                >
                  🐝 Preskúmať komunitu
                </button>
                <button
                  type="button"
                  onClick={() => setTaskView('create')}
                  className="w-full sm:w-auto px-4 py-2 bg-neutral-950 hover:bg-neutral-850 text-white font-black text-[10.5px] rounded-xl transition duration-150 cursor-pointer shadow-3xs"
                >
                  🔍 Nájsť prvú výpomoc
                </button>
              </div>
            </div>
          ) : (
            filtered.map((task) => {
              const categoryDetails = CATEGORIES.find(c => c.id === task.category);
              const isFav = favoriteTaskIds.includes(task.id);
              const taskUrgency = task.urgency || 'flexible';
              const urgencyDetails = 
                taskUrgency === 'urgent' ? { label: '🔴 SÚRNE!', style: 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse' } :
                taskUrgency === 'today' ? { label: '🟠 Dnes', style: 'bg-amber-50 text-amber-700 border-amber-200' } :
                { label: '🟢 Flexibilné', style: 'bg-emerald-50 text-emerald-700 border-emerald-150' };

              const borderHighlightClass = taskUrgency === 'urgent'
                ? 'border-red-400 ring-2 ring-red-100 shadow-[0_0_12px_rgba(239,68,68,0.15)] bg-red-50/5 hover:border-red-500'
                : 'border-neutral-250 hover:border-yellow-400 bg-white';
              
              return (
                <div
                  key={task.id}
                  onClick={() => onSelectTask(task)}
                  className={`border rounded-2xl p-4 shadow-2xs hover:shadow-xs transition duration-200 cursor-pointer text-left space-y-3 relative overflow-hidden ${borderHighlightClass}`}
                >
                  {taskUrgency === 'urgent' && (
                    <div className="absolute top-0 right-0 bg-red-600 text-white font-black text-[8px] font-mono tracking-widest px-2.5 py-0.5 rounded-bl-lg uppercase">
                      🔥 SURNE
                    </div>
                  )}
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex gap-2 items-center">
                      <span className="text-xs font-bold text-neutral-800 bg-neutral-100 px-2 py-0.5 rounded-full">
                        {categoryDetails ? categoryDetails.name : 'Iné'}
                      </span>
                      {task.category === 'garden_surplus' && task.surplusType && (
                        <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded border antialiased select-none tracking-wide ${
                          task.surplusType === 'gift' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                          task.surplusType === 'exchange' ? 'bg-indigo-50 text-indigo-800 border-indigo-200' :
                          'bg-amber-50 text-amber-900 border-amber-200'
                        }`}>
                          {task.surplusType === 'gift' ? '🎁 DARUJEM' :
                           task.surplusType === 'exchange' ? '🔄 VYMENÍM' : '💶 PREDÁM'}
                        </span>
                      )}
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded flex items-center gap-1 border ${getStatusDetails(task.status).color}`}>
                        {getStatusDetails(task.status).icon} {getStatusDetails(task.status).label}
                      </span>
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${urgencyDetails.style}`}>
                        {urgencyDetails.label}
                      </span>
                    </div>

                    <div className="flex gap-1.5 items-center">
                      <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-lg">
                        +{task.xpReward} XP
                      </span>
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite(task.id, e)}
                        className={`p-1.5 rounded-lg border transition cursor-pointer ${
                          isFav ? 'bg-rose-50 border-rose-200 text-rose-500' : 'bg-white border-neutral-200 text-neutral-400 hover:text-neutral-600'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-extrabold text-neutral-950 text-sm tracking-tight leading-snug group-hover:text-yellow-600 transition">
                      {task.title}
                    </h3>
                    <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                      {task.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px] font-semibold text-neutral-700 bg-neutral-50 border border-neutral-150 p-2 rounded-xl">
                    <span>Odmena:</span>
                    <span className={`px-1.5 py-0.5 rounded-md text-[8px] uppercase font-bold shrink-0 ${
                      task.rewardType === 'free' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                      task.rewardType === 'symbolic' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      {task.rewardType === 'free' ? 'výpomoc' :
                       task.rewardType === 'symbolic' ? 'symbolická' : 'plná odmena'}
                    </span>
                    <span className="font-bold text-neutral-900 border-l pl-2 border-neutral-200 font-mono truncate">
                      {task.price}
                    </span>
                  </div>

                  <div className="pt-2.5 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2 text-[10px] text-neutral-400 font-mono">
                    <div className="flex items-center gap-1">
                      <img src={task.creatorAvatar} className="w-4.5 h-4.5 rounded-full object-cover border border-neutral-200" alt="" />
                      <span className="text-neutral-600 font-semibold">{task.creatorName}</span>
                    </div>

                    <div className="flex gap-2 items-center">
                      <span className="flex items-center gap-0.5 text-amber-700 font-extrabold bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200">
                        📍 {getSimulatedDistance(task.id, task.title)} km
                      </span>
                      <span className="flex items-center gap-0.5"><MapPin className="w-3 h-3 text-neutral-300" /> {task.location}</span>
                      <span className="flex items-center gap-0.5"><Calendar className="w-3 h-3 text-neutral-300" /> {task.neededDate}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* VIEW 2: TASK DETAILS CONTAINER */}
      {taskView === 'list' && selectedTask && (
        <div className="bg-white border border-neutral-200 rounded-2xl p-4.5 text-left space-y-4 animate-scaleUp">
          
          {/* HEADER BACK BUTTON */}
          <div className="flex justify-between items-center pb-2.5 border-b border-neutral-100">
            <button
              onClick={() => setSelectedTask(null)}
              className="p-2 px-3.5 text-xs font-black text-neutral-900 hover:text-neutral-950 bg-yellow-400 hover:bg-yellow-500 border border-neutral-300 rounded-xl flex items-center gap-1.5 transition shadow-xs active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[3px]" /> Späť na ponuky
            </button>
            
            <div className="flex gap-1.5">
              {selectedTask.creatorId === currentUser.id && selectedTask.status === 'open' && (
                <>
                  <button
                    onClick={() => startEdit(selectedTask)}
                    className="p-1.5 hover:bg-neutral-100 text-neutral-600 rounded-lg border border-neutral-200"
                    title="Upraviť inzerát"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleCancelTask(selectedTask.id)}
                    className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg border border-rose-200"
                    title="Zrušiť inzerát"
                  >
                    <Trash className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
              
              <button 
                onClick={() => onCensorTask(selectedTask.id)}
                className="p-1.5 bg-neutral-50 border hover:bg-rose-50 text-neutral-400 hover:text-rose-600 rounded-lg text-[9px] font-mono font-bold"
              >
                🚨 ZALOVAŤ
              </button>
            </div>
          </div>

          {/* BASIC INFO HEADER */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono font-bold uppercase py-0.5 px-2 bg-yellow-400 text-neutral-900 rounded-full">
                {CATEGORIES.find(c => c.id === selectedTask.category)?.name || 'Iné'}
              </span>
              <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-150 px-2 py-0.5 rounded-lg">
                +{selectedTask.xpReward} XP bodov odmena
              </span>
            </div>

            <h3 className="text-base font-extrabold text-neutral-950 tracking-tight leading-snug">
              {selectedTask.title}
            </h3>
          </div>

          {/* CREATOR CARD */}
          <div className="bg-neutral-50 p-2.5 rounded-xl flex items-center justify-between border">
            <div className="flex items-center gap-2.5">
              <img src={selectedTask.creatorAvatar} className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-xs" alt="" />
              <div>
                <p className="text-xs font-extrabold text-neutral-900">{selectedTask.creatorName}</p>
                <p className="text-[9px] text-neutral-400 font-mono">ZADÁVATEĽ SYSTÉMU • ★ 4.90</p>
              </div>
            </div>
            
            <div className="text-right text-[10px] font-mono text-neutral-500">
              <span className="block font-bold">LOKALITA:</span>
              <span>{selectedTask.location}</span>
            </div>
          </div>

          {/* REWARD DETAILED TILE */}
          {selectedTask.category === 'garden_surplus' ? (
            <div className="bg-gradient-to-r from-emerald-50/40 to-green-50/40 p-3.5 rounded-2xl border border-emerald-250 flex flex-col gap-2 animate-fadeIn">
              <span className="text-[9px] font-bold text-emerald-800 uppercase tracking-widest font-mono">Typ záhradného prebytku:</span>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${
                    selectedTask.surplusType === 'gift' ? 'bg-emerald-100 text-emerald-900 border-emerald-350' :
                    selectedTask.surplusType === 'exchange' ? 'bg-indigo-100 text-indigo-900 border-indigo-250' :
                    'bg-amber-100 text-amber-900 border-amber-250'
                  }`}>
                    {selectedTask.surplusType === 'gift' ? '🎁 DARUJEM (BEZPLATNE)' :
                     selectedTask.surplusType === 'exchange' ? '🔄 VYMENÍM (ZA INÉ PLODINY)' :
                     '💶 PREDÁM (SYMBOLICKÁ CENA)'}
                  </span>
                </div>
                <span className="font-extrabold text-xs text-neutral-950 font-mono bg-white px-3 py-1 rounded-lg border shadow-3xs">
                  {selectedTask.price}
                </span>
              </div>
              <p className="text-[9.5px] text-emerald-900/80 leading-normal font-sans italic">
                🌱 Tento inzerát slúži na rýchle susedské zdieľanie nespotrebovanej úrody, sadeníc alebo kvetov priamo z blízkych záhradiek. Platba/odovzdanie prebieha priamo na mieste.
              </p>
            </div>
          ) : (
            <div className="bg-gradient-to-r from-yellow-50/30 to-amber-50/30 p-3 rounded-2xl border border-amber-200 flex flex-col gap-2">
              <span className="text-[9px] font-bold text-amber-800 uppercase tracking-widest font-mono">Finančná / Materiálna odmena:</span>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                    selectedTask.rewardType === 'free' ? 'bg-blue-100 text-blue-800 border border-blue-250' :
                    selectedTask.rewardType === 'symbolic' ? 'bg-amber-100 text-amber-800 border border-amber-250' :
                    'bg-emerald-100 text-emerald-800 border border-emerald-250'
                  }`}>
                    {selectedTask.rewardType === 'free' ? 'Bezplatná (susedská výpomoc)' :
                     selectedTask.rewardType === 'symbolic' ? 'Symbolická odmena' :
                     'Plná finančná odmena'}
                  </span>
                </div>
                <span className="font-extrabold text-xs text-neutral-950 font-mono bg-white px-3 py-1 rounded-lg border shadow-3xs">
                  {selectedTask.price}
                </span>
              </div>
              <p className="text-[9.5px] text-neutral-400 leading-normal font-sans italic">
                📢 Platby prebiehajú priamo medzi používateľmi mimo platformy. BusyBee v tejto fáze neúčtuje žiadne provízie.
              </p>
            </div>
          )}

          {/* FULL DESCRIPTION */}
          <div className="space-y-1 text-xs">
            <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest block font-mono">Podrobnosti požiadavky:</span>
            <p className="text-neutral-600 leading-relaxed bg-neutral-50/50 p-3 rounded-xl border border-neutral-150">
              {selectedTask.description}
            </p>
          </div>

          {/* DATE & DETAILS SPEC */}
          <div className="grid grid-cols-2 gap-3 pt-1 text-[11px]">
            <div className="bg-neutral-50 p-2 rounded-xl border border-neutral-150 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-neutral-400 flex-shrink-0" />
              <div>
                <p className="font-bold text-neutral-800 text-[10px]">POTREBNÝ ČAS:</p>
                <p className="text-neutral-500 text-[10px]">{selectedTask.neededDate}</p>
              </div>
            </div>
            <div className="bg-neutral-50 p-2 rounded-xl border border-neutral-150 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-neutral-400 flex-shrink-0" />
              <div>
                <p className="font-bold text-neutral-800 text-[10px]">MIESTO STRETNUTIA:</p>
                <p className="text-neutral-500 text-[10px]">{selectedTask.location}</p>
              </div>
            </div>
          </div>

          {/* STATUS INTEGRATION INTERACTION CONTROLS */}
          <div className="border border-neutral-200 rounded-2xl overflow-hidden shadow-2xs">
            {/* Header portion */}
            <div className={`p-3 text-xs font-bold flex items-center justify-between ${getStatusDetails(selectedTask.status).badgeColor}`}>
              <span className="flex items-center gap-1.5">
                <span className="text-sm">{getStatusDetails(selectedTask.status).icon}</span>
                <span>STAV: {getStatusDetails(selectedTask.status).label} ({getStatusDetails(selectedTask.status).slovak})</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider font-mono font-bold opacity-80">
                Workflow Krok {
                  selectedTask.status === 'open' ? '1/6' :
                  selectedTask.status === 'assigned' ? '2/6' :
                  selectedTask.status === 'in_progress' ? '3/6' :
                  selectedTask.status === 'completed' ? '4/6' :
                  selectedTask.status === 'review_pending' ? '5/6' : '6/6'
                }
              </span>
            </div>

            <div className="p-4 bg-neutral-50/50 space-y-4 text-neutral-800">
              
              {/* 1. OPEN STATE */}
              {selectedTask.status === 'open' && (
                <div className="space-y-3">
                  {selectedTask.creatorId === currentUser.id ? (
                    <div className="space-y-2">
                      <p className="text-xs text-neutral-600 leading-normal">
                        🔍 Vaša požiadavka je verejná. Čakáme na reakcie miestnych včielok a susedov, ktorí môžu ponúknuť pomoc. Ponuky uvidíte nižšie.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <h4 className="font-bold text-xs text-neutral-800 flex items-center gap-1">
                        🐝 Chcete s týmto inzerátom pomôcť?
                      </h4>
                      <p className="text-[10.5px] text-neutral-500 leading-normal">
                        Pošlite ponuku susedovi. Zadávateľ uvidí vašu úroveň <strong>{currentUser.level}</strong> a <strong>★ {currentUser.rating.toFixed(2)}</strong> hodnotenie.
                      </p>

                      <form onSubmit={handleOfferSubmit} className="flex gap-2">
                        <input
                          type="text"
                          required
                          value={offerText}
                          onChange={(e) => setOfferText(e.target.value)}
                          placeholder="Napr. Ahoj! Rád ti pomôžem v sobotu o 14:00..."
                          className="bg-white border border-neutral-250 rounded-xl p-2 px-3 text-xs flex-1 text-neutral-800 focus:outline-none focus:border-yellow-400 font-medium font-sans"
                        />
                        <button
                          type="submit"
                          className="bg-neutral-900 hover:bg-neutral-850 text-white font-bold p-2.5 px-4 rounded-xl text-xs transition cursor-pointer flex-shrink-0"
                        >
                          <Send className="w-4 h-4 text-yellow-400" />
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {/* 2. ASSIGNED STATE */}
              {selectedTask.status === 'assigned' && (
                <div className="space-y-3 text-center py-1">
                  <p className="text-xs font-medium text-neutral-700 leading-relaxed">
                    🤝 Pre túto úlohu bol vybraný pomocník: <strong className="text-neutral-900">{selectedTask.assignedBeeName}</strong>.
                  </p>
                  
                  {selectedTask.assignedBeeId === currentUser.id ? (
                    <div className="bg-yellow-50 p-3 rounded-xl border border-yellow-250 space-y-2">
                      <p className="text-[11px] text-yellow-900 leading-normal">
                        Boli ste vybraný ako pomocník pre túto úlohu! Keď sa pustíte do práce, nezabudnite to oznámiť kliknutím na tlačidlo nižšie.
                      </p>
                      <button
                        type="button"
                        onClick={() => transitionTaskStatus(selectedTask, 'in_progress')}
                        className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-bold py-2 rounded-xl text-xs transition flex items-center justify-center gap-1.5 font-sans cursor-pointer shadow-sm"
                      >
                        ⚡ Začať prácu na úlohe (Start Work)
                      </button>
                    </div>
                  ) : selectedTask.creatorId === currentUser.id ? (
                    <p className="text-[11.5px] italic text-neutral-500">
                      Čaká sa na pomocníka ({selectedTask.assignedBeeName}), kým odštartuje prácu na úlohe...
                    </p>
                  ) : (
                    <p className="text-[11px] italic text-neutral-500">
                      Túto pomoc už prevzal iný vybraný pomocník.
                    </p>
                  )}
                </div>
              )}

              {/* 3. IN PROGRESS STATE */}
              {selectedTask.status === 'in_progress' && (
                <div className="space-y-3 text-center py-1">
                  <p className="text-xs font-semibold text-neutral-800 leading-normal">
                    🚧 Práca na úlohe momentálne usilovne prebieha!
                  </p>
                  
                  {selectedTask.assignedBeeId === currentUser.id ? (
                    <div className="bg-yellow-50 p-3 rounded-xl border border-yellow-250 space-y-2">
                      <p className="text-[11px] text-yellow-905 leading-normal">
                        Máte rozpracovanú túto požiadavku. Po dokončení všetkých dohodnutých úkonov kliknite na tlačidlo dokončenia nižšie.
                      </p>
                      <button
                        type="button"
                        onClick={() => transitionTaskStatus(selectedTask, 'completed')}
                        className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 rounded-xl text-xs transition flex items-center justify-center gap-1.5 font-sans cursor-pointer shadow-sm"
                      >
                        🎉 Označiť ako dokončené (Mark as Completed)
                      </button>
                    </div>
                  ) : selectedTask.creatorId === currentUser.id ? (
                    <p className="text-[11.5px] italic text-neutral-600">
                      Pomocník <strong>{selectedTask.assignedBeeName}</strong> práve pracuje na vašej požiadavke. Obaja vidíte tento stav v reálnom čase.
                    </p>
                  ) : (
                    <p className="text-[11px] italic text-neutral-500">
                      Táto úloha je momentálne v stave riešenia vybraným susedom.
                    </p>
                  )}
                </div>
              )}

              {/* 4. COMPLETED STATE */}
              {selectedTask.status === 'completed' && (
                <div className="space-y-3 text-center py-1">
                  <p className="text-xs font-semibold text-neutral-800">
                    🏁 Pomocník úspešne dokončil prácu!
                  </p>
                  
                  {selectedTask.creatorId === currentUser.id ? (
                    <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-250 space-y-2 text-emerald-900">
                      <p className="text-[11px] text-emerald-700 leading-normal">
                        Sused <strong>{selectedTask.assignedBeeName}</strong> označil prácu za hotovú. Potvrďte úspešné dokončenie práce, čím pripíšete pomocníkovi skúsenosti XP a prejdete na vzájomné hodnotenie.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onCompleteTask(selectedTask);
                        }}
                        className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 rounded-xl text-xs transition flex items-center justify-center gap-1 cursor-pointer shadow-sm"
                      >
                        ⭐ Potvrdiť a ohodnotiť (Approve & Rate) &rarr;
                      </button>
                    </div>
                  ) : selectedTask.assignedBeeId === currentUser.id ? (
                    <p className="text-[11px] italic text-neutral-500">
                      Oznámili ste dokončenie. Čaká sa na zadávateľa, kým potvrdí prevzatie a udelí vám zaslúžené XP body!
                    </p>
                  ) : (
                    <p className="text-[11px] italic text-neutral-500">
                      Táto úloha bola vyriešená a čaká na schválenie zadávateľom.
                    </p>
                  )}
                </div>
              )}

              {/* 5. REVIEW PENDING STATE */}
              {selectedTask.status === 'review_pending' && (
                <div className="space-y-3 py-1">
                  <p className="text-xs font-semibold text-neutral-800 text-center">
                    ⭐ Čaká sa na vzájomné hodnotenia a recenzie!
                  </p>
                  
                  {/* Inline Ratings and Comments Review */}
                  <div className="bg-white p-3.5 rounded-xl border border-neutral-200 mt-2 space-y-3 text-left">
                    <h5 className="font-extrabold text-[11px] text-neutral-900 flex items-center gap-1.5 uppercase font-mono tracking-wider">
                      📝 Zanechať susedskú recenziu
                    </h5>
                    <p className="text-[10px] text-neutral-400 leading-tight">
                      {selectedTask.creatorId === currentUser.id 
                        ? `Ohodnoťte prácu a ochotu pomocníka: ${selectedTask.assignedBeeName}`
                        : `Ohodnoťte férovosť a komunikáciu zadávateľa: ${selectedTask.creatorName}`}
                    </p>

                    <div className="flex gap-2 items-center py-1">
                      <span className="text-[10px] font-mono font-bold text-neutral-500">Hodnotenie:</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setLocalReviewRating(num)}
                            className="text-xl cursor-pointer transition hover:scale-110"
                          >
                            <span className={num <= localReviewRating ? 'text-yellow-400' : 'text-neutral-200'}>★</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <textarea
                        rows={2}
                        value={localReviewComment}
                        onChange={(e) => setLocalReviewComment(e.target.value)}
                        placeholder="Napr. Pomoc bola skvelá, precízna a priateľská, vrelo odporúčam!..."
                        className="w-full bg-neutral-100 border border-neutral-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-yellow-400 font-medium text-neutral-800"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const targetUserLabel = selectedTask.creatorId === currentUser.id 
                          ? selectedTask.assignedBeeName || 'Pomocníkovi' 
                          : selectedTask.creatorName || 'Zadávateľovi';
                        
                        const newRevObj = {
                          id: `rev_inline_${Date.now()}`,
                          authorName: currentUser.name,
                          authorAvatar: currentUser.avatar,
                          rating: localReviewRating,
                          comment: localReviewComment.trim() || 'Skvelá susedská spolupráca, ochota a spoľahlivosť!',
                          date: 'Teraz',
                          taskId: selectedTask.id,
                          taskTitle: selectedTask.title,
                          beeId: selectedTask.creatorId === currentUser.id ? selectedTask.assignedBeeId : selectedTask.creatorId
                        };

                        createReview(newRevObj)
                          .then(() => {
                            // notify
                            const completeNot: AppNotification = {
                              id: `not_rev_complete_${Date.now()}`,
                              title: '⭐ Hodnotenie úspešne uložené!',
                              body: `Vaša recenzia pre ${targetUserLabel} bola natrvalo zaznamenaná.`,
                              type: 'info',
                              timestamp: 'Teraz',
                              read: false
                            };
                            setAllNotifs(prev => [completeNot, ...prev]);
                            
                            // Go to CLOSED state
                            transitionTaskStatus(selectedTask, 'closed', {
                              additionalTimelineNote: `Sused ${currentUser.name} odovzdal svoje slovné hodnotenie (${localReviewRating} ★).`
                            });

                            setLocalReviewComment('');
                          })
                          .catch(e => console.error(e));
                      }}
                      className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-bold py-2 rounded-xl text-xs transition cursor-pointer"
                    >
                      Odoslať recenziu & Uzavrieť ponuku (Close Offer)
                    </button>
                  </div>
                </div>
              )}

              {/* 6. CLOSED STATE */}
              {selectedTask.status === 'closed' && (
                <div className="space-y-2 text-center py-1">
                  <p className="text-xs font-semibold text-neutral-800">
                    📦 Táto požiadavka bola úspešne dokončená, ohodnotená a uzavretá!
                  </p>
                  <p className="text-[10px] text-neutral-400 leading-tight">
                    Presunula sa do archívu susedskej histórie. Ďakujeme vám obom za podporu silnejšej komunity v úli BusyABee!
                  </p>
                </div>
              )}

              {/* COMPLETED / DELETED OR CANCELLED STATUS MESSAGE */}
              {selectedTask.status === 'cancelled' && (
                <div className="space-y-1 text-center py-2">
                  <p className="text-xs font-bold text-rose-700">❌ Tento inzerát bol zrušený.</p>
                  <p className="text-[10.5px] text-neutral-400">Táto výmena bola zadávateľom odvolaná.</p>
                </div>
              )}

            </div>
          </div>

          {/* STATUS PROGRESS TIMELINE VISUAL */}
          <div className="bg-neutral-50/70 p-4 rounded-2xl border border-neutral-150 space-y-3">
            <span className="text-[10px] font-extrabold text-neutral-500 uppercase tracking-widest block font-mono">
              📋 Časová os postupu (Status Timeline)
            </span>
            
            <div className="space-y-4 relative pl-4 border-l border-neutral-200 ml-2 mt-2">
              {ALL_STAGES.map((stage, idx) => {
                const currentStageIndex = ALL_STAGES.findIndex(s => s.key === selectedTask.status);
                const isPast = idx < currentStageIndex;
                const isCurrent = idx === currentStageIndex;
                const isUpcoming = idx > currentStageIndex;
                
                // Try to find matching timeline logger
                const timelineLog = selectedTask.statusTimeline?.find(item => item.status === stage.key);
                const recordedTime = timelineLog?.timestamp;
                const recordedUpdater = timelineLog?.updaterName;

                return (
                  <div key={stage.key} className="relative text-xs">
                    {/* Circle Node */}
                    <span className={`absolute -left-[23px] top-0.5 w-[14px] h-[14px] rounded-full border-2 flex items-center justify-center ${
                      isPast ? 'bg-yellow-400 border-yellow-400 text-neutral-950 font-black' :
                      isCurrent ? 'bg-yellow-105 border-yellow-400 animate-pulse' :
                      'bg-white border-neutral-250'
                    }`}>
                      {isPast && <Check className="w-2 h-2 text-neutral-905 stroke-[4px]" />}
                      {isCurrent && <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full" />}
                    </span>
                    
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className={`font-extrabold font-sans ${isCurrent ? 'text-neutral-950 font-black' : isUpcoming ? 'text-neutral-400' : 'text-neutral-600'}`}>
                          {stage.label}
                        </span>
                        <span className={`text-[9px] font-bold ${isCurrent ? 'text-yellow-600 bg-yellow-50 border border-yellow-200 px-1.5 py-0.2 rounded-md' : 'text-neutral-400'}`}>
                          {stage.slovak}
                        </span>
                      </div>
                      
                      {(recordedTime || isPast || isCurrent) && (
                        <p className="text-[10px] text-neutral-400 font-mono">
                          {recordedTime ? `Aktualizované: ${recordedTime}` : idx === 0 ? 'Úloha založená v úli' : 'Dokončené'}
                          {recordedUpdater && ` • ${recordedUpdater}`}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* OFFERS LIST FROM LOCAL BEES */}
          {selectedTask.creatorId === currentUser.id && selectedTask.status === 'open' && (
            <div className="space-y-2.5">
              <span className="text-[9px] font-bold text-neutral-400 uppercase font-mono block">Aktívne ponuky od susedov ({selectedTask.offers.length}):</span>
              
              {selectedTask.offers.length === 0 ? (
                <p className="text-[10.5px] italic text-neutral-400 text-center py-2">Čaká sa na reakcie miestnych včielok...</p>
              ) : (
                selectedTask.offers.map(off => (
                  <div key={off.id} className="bg-neutral-50 p-3 rounded-xl border border-neutral-200 space-y-2.5 text-[11px]">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <img src={off.beeAvatar} className="w-8 h-8 rounded-full object-cover border" alt="" />
                        <div>
                          <p className="font-bold text-neutral-800">{off.beeName}</p>
                          <p className="text-[9px] text-neutral-400 font-mono">{off.beeLevel} • ★ {off.beeRating.toFixed(2)}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          transitionTaskStatus(selectedTask, 'assigned', {
                            assignedBeeId: off.beeId,
                            assignedBeeName: off.beeName,
                            additionalTimelineNote: `Vybraný pomocník: ${off.beeName}`
                          });
                        }}
                        className="bg-neutral-900 hover:bg-neutral-800 text-white font-bold py-1 px-2.5 rounded-lg text-[10px] transition cursor-pointer"
                      >
                        Prijať pomoc s úlohou
                      </button>
                    </div>

                    <p className="bg-white p-2 rounded border italic text-neutral-600 leading-relaxed text-[10.5px]">
                      "{off.message}"
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

        </div>
      )}

      {/* VIEW 3: CREATE TASK FORM */}
      {taskView === 'create' && (
        <form onSubmit={handleCreateSubmit} className="bg-white border border-neutral-200 rounded-2xl p-4.5 text-left space-y-4 animate-scaleUp">
          <div className="flex justify-between items-center pb-2 border-b border-neutral-100">
            <h3 className="font-extrabold text-neutral-950 text-sm">💡 Nová požiadavka o výpomoc</h3>
            <button
              type="button"
              onClick={() => setTaskView('list')}
              className="p-1.5 px-3 text-xs font-black text-neutral-800 hover:text-neutral-950 bg-amber-100 hover:bg-yellow-400 border border-amber-200 rounded-xl flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Späť
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Názov požiadavky *</label>
              <input
                type="text"
                required
                maxLength={60}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Napr. Pomoc s odvozom starej práčky, Pokosiť záhradu..."
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs focus:outline-none focus:border-yellow-400 text-neutral-800 font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Kategória *</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 text-xs focus:outline-none text-neutral-700 font-medium"
                >
                  {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Ponúkané XP za splnenie *</label>
                <select
                  value={xpReward}
                  onChange={(e) => setXpReward(Number(e.target.value))}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 text-xs focus:outline-none text-neutral-700 font-mono font-bold"
                >
                  <option value={50}>50 XP (Bežná drobnosť)</option>
                  <option value={80}>80 XP (1-2 hodiny práce)</option>
                  <option value={120}>120 XP (Ťažšie sťahovanie, náročné)</option>
                  <option value={150}>150 XP (Poldňová veľká brigáda)</option>
                </select>
              </div>
            </div>

            {/* SURPLUS TYPE CONTROL FOR CREATE FORM */}
            {newCategory === 'garden_surplus' && (
              <div className="bg-emerald-50/40 border border-emerald-200 p-3 rounded-xl space-y-2.5 animate-fadeIn">
                <label className="text-[10px] font-bold text-emerald-900 block font-mono uppercase">
                  🌱 Možnosti záhradného prebytku *
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { val: 'gift', label: '🎁 Darujem', desc: 'Prebytok ponúkam susedom úplne zadarmo' },
                    { val: 'exchange', label: '🔄 Vymením', desc: 'Chcem vymeniť za iné plody/džem' },
                    { val: 'sell', label: '💶 Predám', desc: 'Symbolická predajná cena' },
                  ].map(item => (
                    <button
                      type="button"
                      key={item.val}
                      onClick={() => {
                        setNewSurplusType(item.val as any);
                        if (item.val === 'gift') {
                          setNewPrice('Zadarmo (Darujem)');
                          setNewRewardType('free');
                        } else if (item.val === 'exchange') {
                          setNewPrice('Výmenou za iné plodiny');
                          setNewRewardType('symbolic');
                        } else {
                          setNewPrice('Symbolická cena 2 €');
                          setNewRewardType('full');
                        }
                      }}
                      className={`p-2 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        newSurplusType === item.val
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-3xs font-black'
                          : 'bg-white hover:bg-neutral-50 text-neutral-700 border-neutral-200'
                      }`}
                    >
                      <span className="text-xs font-bold">{item.label}</span>
                      <span className="text-[8.5px] opacity-85 leading-snug hidden sm:block">{item.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* REWARD / FINANCES FIELD FOR CREATION */}
            <div className="bg-amber-50/20 p-3 rounded-xl border border-yellow-200/60 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Typ odmeny *</label>
                <select
                  value={newRewardType}
                  onChange={(e) => {
                    const val = e.target.value as 'free' | 'symbolic' | 'full';
                    setNewRewardType(val);
                    if (val === 'free') {
                      setNewPrice('Bezplatná (Susedská výpomoc)');
                    } else if (val === 'symbolic') {
                      setNewPrice('Symbolická odmena (napr. čokoláda)');
                    } else {
                      setNewPrice('10 € / hodina');
                    }
                  }}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 text-xs focus:outline-none text-neutral-700 font-medium"
                >
                  <option value="free">💙 Bezplatná (Susedská výpomoc)</option>
                  <option value="symbolic">🎁 Za symbolickú odmenu</option>
                  <option value="full">💶 Za plnú finančnú odmenu</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Dohodnutá cena / Odmena v inzeráte *</label>
                <input
                  type="text"
                  required
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="Napr. 15 €, Za fľašu vína, Dohodou..."
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-yellow-400 text-neutral-800 font-medium"
                />
              </div>
              <p className="md:col-span-2 text-[9.5px] text-neutral-400 leading-normal italic font-sans">
                ⚠️ Cena práce musí byť stanovená a uvedená v inzeráte pred prijatím pomoci. Platba prebieha priamou dohodou mimo nášho systému.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Potrebný termín *</label>
                <input
                  type="text"
                  required
                  value={neededDate}
                  onChange={(e) => setNeededDate(e.target.value)}
                  placeholder="Napr. Táto sobota dopoludnia, Súrne dnes..."
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-yellow-400 text-neutral-800"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Úroveň súrnosti *</label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as 'flexible' | 'today' | 'urgent')}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 text-xs focus:outline-none text-neutral-700 font-bold"
                >
                  <option value="flexible">🟢 Flexibilné (bez tlaku na termín)</option>
                  <option value="today">🟠 Potrebné dnes (Dnes / zajtra ráno)</option>
                  <option value="urgent">🔴 Veľmi Súrne! (Vyžaduje okamžitú reakciu)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Štvrť / Lokalita *</label>
                <input
                  type="text"
                  required
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="Napr. Bratislava - Ružinov, Petržalka..."
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-yellow-400 text-neutral-800"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Podrobný opis práce *</label>
              <textarea
                required
                rows={4}
                maxLength={400}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Podrobne vysvetlite čo presne potrebujete urobiť, či máte vlastné náradie alebo pomôcky, aké sú prístupové podmienky..."
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs focus:outline-none focus:border-yellow-400 text-neutral-800 text-left leading-relaxed"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-yellow-400 hover:bg-yellow-500 text-neutral-950 font-bold py-3 rounded-2xl text-xs transition cursor-pointer"
          >
            Pridať susedskú požiadavku do Lobby &rarr;
          </button>
        </form>
      )}

      {/* VIEW 4: EDIT TASK FORM */}
      {taskView === 'edit' && (
        <form onSubmit={handleEditSubmit} className="bg-white border border-neutral-200 rounded-2xl p-4.5 text-left space-y-4 animate-scaleUp">
          <div className="flex justify-between items-center pb-2 border-b border-neutral-100">
            <h3 className="font-extrabold text-neutral-950 text-sm">✏️ Úprava požiadavky</h3>
            <button
              type="button"
              onClick={() => setTaskView('list')}
              className="p-1.5 px-3 text-xs font-black text-neutral-800 hover:text-neutral-950 bg-amber-100 hover:bg-yellow-400 border border-amber-200 rounded-xl flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Späť
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Názov požiadavky</label>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Názov..."
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-neutral-800 font-medium"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Kategória</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 text-xs text-neutral-700 font-medium"
                >
                  {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Súrnosť úlohy</label>
                <select
                  value={editUrgency}
                  onChange={(e) => setEditUrgency(e.target.value as 'flexible' | 'today' | 'urgent')}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 text-xs text-neutral-750 font-bold"
                >
                  <option value="flexible">🟢 Flexibilné</option>
                  <option value="today">🟠 Vyžaduje sa dnes</option>
                  <option value="urgent">🔴 Veľmi Súrne!</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Odmena XP</label>
                <select
                  value={editXpReward}
                  onChange={(e) => setEditXpReward(Number(e.target.value))}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 text-xs text-neutral-750 font-mono font-bold"
                >
                  <option value={50}>50 XP</option>
                  <option value={80}>80 XP</option>
                  <option value={120}>120 XP</option>
                  <option value={150}>150 XP</option>
                </select>
              </div>
            </div>

            {/* SURPLUS TYPE CONTROL FOR EDIT FORM */}
            {editCategory === 'garden_surplus' && (
              <div className="bg-emerald-50/40 border border-emerald-200 p-3 rounded-xl space-y-2.5 animate-fadeIn">
                <label className="text-[10px] font-bold text-emerald-900 block font-mono uppercase">
                  🌱 Možnosti záhradného prebytku *
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { val: 'gift', label: '🎁 Darujem', desc: 'Prebytok ponúkam susedom úplne zadarmo' },
                    { val: 'exchange', label: '🔄 Vymením', desc: 'Chcem vymeniť za iné plody/džem' },
                    { val: 'sell', label: '💶 Predám', desc: 'Symbolická predajná cena' },
                  ].map(item => (
                    <button
                      type="button"
                      key={item.val}
                      onClick={() => {
                        setEditSurplusType(item.val as any);
                        if (item.val === 'gift') {
                          setEditPrice('Zadarmo (Darujem)');
                          setEditRewardType('free');
                        } else if (item.val === 'exchange') {
                          setEditPrice('Výmenou za iné plodiny');
                          setEditRewardType('symbolic');
                        } else {
                          setEditPrice('Symbolická cena 2 €');
                          setEditRewardType('full');
                        }
                      }}
                      className={`p-2 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        editSurplusType === item.val
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-3xs font-black'
                          : 'bg-white hover:bg-neutral-50 text-neutral-700 border-neutral-200'
                      }`}
                    >
                      <span className="text-xs font-bold">{item.label}</span>
                      <span className="text-[8.5px] opacity-85 leading-snug hidden sm:block">{item.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* REWARD / FINANCES FIELD FOR EDITING */}
            <div className="bg-amber-50/20 p-3 rounded-xl border border-yellow-200/60 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Typ odmeny</label>
                <select
                  value={editRewardType}
                  onChange={(e) => {
                    const val = e.target.value as 'free' | 'symbolic' | 'full';
                    setEditRewardType(val);
                    if (val === 'free') {
                      setEditPrice('Bezplatná (Susedská výpomoc)');
                    }
                  }}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 text-xs focus:outline-none text-neutral-700 font-medium"
                >
                  <option value="free">💙 Bezplatná (Susedská výpomoc)</option>
                  <option value="symbolic">🎁 Za symbolickú odmenu</option>
                  <option value="full">💶 Za plnú finančnú odmenu</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Cena / Odmena v inzeráte</label>
                <input
                  type="text"
                  required
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-yellow-400 text-neutral-800 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-neutral-400 block mb-1 font-mono uppercase">Podrobný opis práce</label>
              <textarea
                required
                rows={4}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs text-neutral-800 leading-relaxed"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-yellow-400 hover:bg-yellow-500 text-neutral-950 font-bold py-3 rounded-2xl text-xs transition cursor-pointer"
          >
            Uložiť vykonané zmeny &rarr;
          </button>
        </form>
      )}

    </div>
  );
}
