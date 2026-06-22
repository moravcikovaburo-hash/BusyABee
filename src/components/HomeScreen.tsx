import React, { useState } from 'react';
import { User, TaskListing } from '../types';
import Mascot from './Mascot';
import { LEVEL_RANGES } from '../mockData';
import BeeAvatarRenderer from './BeeAvatarRenderer';
import { Sparkles, Calendar, Award, ArrowRight, Zap, Target, Flame, CheckCircle, Clock, MapPin, ShieldCheck, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';

interface HomeScreenProps {
  currentUser: User;
  onNavigate: (screen: 'lobby' | 'profile' | 'messages' | 'directory' | 'faq' | 'admin' | 'settings') => void;
  allTasks: TaskListing[];
  onSelectTask: (task: TaskListing) => void;
  activeBees: User[];
  onOpenDirectChat: (bee: User) => void;
}

export default function HomeScreen({ 
  currentUser, 
  onNavigate, 
  allTasks, 
  onSelectTask,
  activeBees,
  onOpenDirectChat
}: HomeScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showHowItWorks, setShowHowItWorks] = useState<boolean>(true); // Open by default for clarity

  // Get active range info
  const activeLevelRange = LEVEL_RANGES.find(r => currentUser.level === r.name) || LEVEL_RANGES[0];
  const nextLevelRange = LEVEL_RANGES[LEVEL_RANGES.indexOf(activeLevelRange) + 1] || activeLevelRange;
  
  // Calculate percentage of XP
  const xpInCurrentRange = currentUser.xp - activeLevelRange.min;
  const rangeXpTotal = nextLevelRange.min - activeLevelRange.min;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((xpInCurrentRange / (rangeXpTotal || 1)) * 100))
  );

  // Filter tasks in current location context & category
  const openTasks = allTasks.filter(t => t.status === 'open');
  
  const filteredTasks = openTasks.filter(t => {
    if (selectedCategory === 'all') return true;
    return t.category === selectedCategory;
  });

  // Nearby bees looking for work today
  const nearbyBees = activeBees
    .filter(b => b.id !== currentUser.id)
    .map((b, idx) => ({
      ...b,
      // Simulate distances and availability for visual realism
      distance: `${(0.4 + (idx * 0.3)).toFixed(1)} km`,
      isAvailableToday: idx % 2 === 0,
    }));

  return (
    <div className="space-y-5 pb-8 animate-fadeIn text-neutral-800">
      
      {/* 1. PROFESSIONAL STARTUP HERO SECTION */}
      <div className="bg-gradient-to-br from-neutral-900 via-neutral-950 to-amber-950 text-white rounded-3xl p-6 relative overflow-hidden shadow-xl border border-neutral-800">
        <div className="absolute -right-16 -bottom-16 w-56 h-56 bg-yellow-400 rounded-full blur-3xl opacity-10"></div>
        <div className="absolute -left-16 -top-16 w-56 h-56 bg-amber-500 rounded-full blur-3xl opacity-10"></div>
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center relative z-10 text-left">
          
          {/* Hero text & CTA section */}
          <div className="md:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-400/10 text-yellow-300 border border-yellow-400/20 text-[10px] font-extrabold rounded-full uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-yellow-400 fill-yellow-400" /> Susedstvo {currentUser.location?.split(' - ')[0] || "Ružinov"}
            </div>
            
            <h1 className="text-2xl md:text-3xl font-black font-display tracking-tight text-white leading-tight">
              Pomoc je bližšie, než si myslíš.
            </h1>
            
            <p className="text-xs md:text-sm text-neutral-300 leading-relaxed font-sans font-medium">
              BusyABee spája susedov, ktorí potrebujú pomoc, s ľuďmi vo svojom okolí, ktorí majú čas pomôcť.
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('lobby')}
                className="px-6 py-3 bg-yellow-400 hover:bg-yellow-500 text-neutral-950 text-xs font-black rounded-xl transition-all duration-150 transform active:scale-98 cursor-pointer shadow-md shadow-yellow-500/10 flex items-center justify-center gap-1.5"
              >
                🐝 Staň sa Bee <span className="text-[10px] opacity-75">(Ponúknuť pomoc)</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('lobby')}
                className="px-6 py-3 bg-neutral-800 hover:bg-neutral-750 text-white text-xs font-black rounded-xl transition-all duration-150 transform active:scale-98 cursor-pointer border border-neutral-700/60 shadow-md flex items-center justify-center gap-1.5"
              >
                🔍 Nájdi pomoc <span className="text-[10px] opacity-75">(Zadať požiadavku)</span>
              </button>
            </div>
          </div>

          {/* Interactive illustration section on the right */}
          <div className="md:col-span-5 relative w-full h-[220px] bg-neutral-950/40 rounded-2xl border border-neutral-800/80 p-4 overflow-hidden flex items-center justify-center">
            {/* SVG Flight stream trailing behind */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M 60,140 C 90,40 140,40 180,110 S 240,150 280,105"
                fill="none"
                stroke="#facc15"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                className="opacity-60"
              />
            </svg>

            {/* left: Person needs help */}
            <div className="absolute left-3 bottom-4 w-[120px] bg-neutral-900/90 border border-neutral-800 p-2.5 rounded-xl text-left space-y-1 z-10 shadow-lg animate-fadeIn">
              <div className="flex items-center gap-1.5">
                <span className="text-sm">👩‍🌾</span>
                <span className="font-extrabold text-[9px] text-white">Mária V.</span>
              </div>
              <span className="inline-block text-[8px] px-1 py-0.2 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded uppercase font-black uppercase tracking-wide">
                Záhrada 🥀
              </span>
              <p className="text-[8px] text-neutral-400 italic leading-normal">
                "Nestíham pokosiť pred dažďom..."
              </p>
            </div>

            {/* right: Helper helps */}
            <div className="absolute right-3 top-3 w-[125px] bg-neutral-900/95 border border-yellow-500/30 p-2.5 rounded-xl text-left space-y-1 z-10 shadow-lg animate-fadeIn">
              <div className="flex items-center gap-1.5">
                <span className="text-sm">🔧</span>
                <span className="font-extrabold text-[9px] text-yellow-400">Michal H.</span>
              </div>
              <span className="inline-block text-[8px] px-1 py-0.2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded uppercase font-black uppercase tracking-wide">
                Včielka 🐝
              </span>
              <p className="text-[8px] text-neutral-300 italic leading-normal">
                "Rád prídem s vlastnou kosačkou!"
              </p>
            </div>

            {/* BusyBee Mascot natural connection */}
            <div className="absolute left-[46%] top-[31%] -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center">
              <div className="animate-bounce" style={{ animationDuration: '3s' }}>
                <Mascot size="sm" chatBubble={false} />
              </div>
              <span className="text-[7.5px] font-black font-mono tracking-widest text-yellow-400 bg-neutral-950/80 p-0.5 px-1.5 rounded-lg border border-yellow-400/20 uppercase mt-1">
                BusyABee
              </span>
            </div>
            
            {/* Soft decorative background circles */}
            <div className="absolute left-10 top-6 w-3 h-3 rounded-full bg-emerald-500/20 blur-xs"></div>
            <div className="absolute right-12 bottom-10 w-4 h-4 rounded-full bg-amber-500/20 blur-xs"></div>
          </div>

        </div>
      </div>

      {/* 2. EXPLANATION PANEL: WHAT IS BUSYBEE, HOW IT WORKS, TRUST (USER REQUEST) */}
      <div className="bg-white border border-yellow-150 rounded-2xl shadow-2xs overflow-hidden transition-all duration-300">
        <button
          onClick={() => setShowHowItWorks(!showHowItWorks)}
          className="w-full p-4 flex justify-between items-center bg-yellow-50/50 hover:bg-yellow-50 text-left cursor-pointer border-none outline-none focus:outline-none"
        >
          <div className="flex items-center gap-2">
            <span className="text-base">💡</span>
            <div>
              <h3 className="font-extrabold text-xs text-neutral-950 font-display uppercase tracking-tight">
                Sprievodca BusyBee: Dôvera a Pomoc
              </h3>
              <p className="text-[10px] text-neutral-500 font-semibold">Naučte sa, ako fungujú miestne výmeny a ako požiadať o pomoc.</p>
            </div>
          </div>
          {showHowItWorks ? <ChevronUp className="w-4 h-4 text-neutral-500" /> : <ChevronDown className="w-4 h-4 text-neutral-500" />}
        </button>

        {showHowItWorks && (
          <div className="p-4 border-t border-yellow-100 space-y-4 text-left text-xs animate-slideDown">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              
              <div className="p-3 bg-neutral-50 rounded-xl space-y-1 border border-neutral-205">
                <span className="text-lg">🤝</span>
                <h4 className="font-bold text-neutral-900 text-[11px] uppercase font-mono text-yellow-700">1. Čo je BusyBee?</h4>
                <p className="text-[10px] text-neutral-500 leading-relaxed">
                  BusyBee je teplá susedská sieť zameraná na vzájomnú výpomoč na báze dôvery. Spájame ľudí, ktorí nemajú čas, s ochotnými susedmi v ich okolí, ktorí radi prispejú svojimi zručnosťami.
                </p>
              </div>

              <div className="p-3 bg-neutral-50 rounded-xl space-y-1 border border-neutral-205">
                <span className="text-lg">👩‍🌾</span>
                <h4 className="font-bold text-neutral-900 text-[11px] uppercase font-mono text-yellow-700">2. Ako sa stať Bee?</h4>
                <p className="text-[10px] text-neutral-500 leading-relaxed">
                  Jednoducho prejdite do záložky "Hľadať pomoc" (Pracovný pult) a reagujte na inzeráty susedov. Za každú splnenú pomoc získate body skúseností (XP), uznanie, hviezdičky a posúvate sa po špeciálnych úrovniach.
                </p>
              </div>

              <div className="p-3 bg-neutral-50 rounded-xl space-y-1 border border-neutral-205">
                <span className="text-lg">🛠️</span>
                <h4 className="font-bold text-neutral-900 text-[11px] uppercase font-mono text-yellow-700">3. Ako zadať pomoc?</h4>
                <p className="text-[10px] text-neutral-500 leading-relaxed">
                  Kliknite v spodnom menu na tlačidlo "Zadať" a napíšte, s čím potrebujete pomôcť (upratovanie, stráženie včielok, oprava poličky). Susedia vám pošlú ponuky a vy si vyberiete tú najlepšiu.
                </p>
              </div>

            </div>

            <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-start gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h5 className="font-bold text-emerald-900 text-[11px] uppercase font-mono">🔒 Bezpečnosť na prvom mieste</h5>
                <p className="text-[10px] text-neutral-600 leading-relaxed">
                  Všetky konverzácie a finančné dohody sú chránené priamo v aplikácii BusyBee. Máte k dispozícii recenzie a hodnotenia každého suseda, takže vždy vopred viete, koho oslovujete.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. QUICK CATEGORY SELECTOR CHIPS */}
      <div className="space-y-1.5 text-left">
        <span className="text-[9px] font-black font-mono text-neutral-400 uppercase tracking-widest block">🔏 Vyhľadať podľa kategórie</span>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: '🗄️ Všetko' },
            { id: 'cleaning', label: '🧹 Upratovanie' },
            { id: 'pets', label: '🐕 Miláčikovia' },
            { id: 'tutoring', label: '📚 Doučovanie' },
            { id: 'repairs', label: '🛠️ Opravy' },
            { id: 'garden', label: '🏡 Záhradka' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`p-1.5 px-3 rounded-full text-[10.5px] font-bold border transition duration-150 cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-yellow-400 border-yellow-500 text-neutral-950 shadow-3xs'
                  : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4. DYNAMIC SHOW: TASKS NEARBY (USER REQUEST) */}
      <div className="space-y-2.5">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-black font-mono uppercase text-neutral-400 tracking-wider">
            📍 Úlohy v okolí (Pomocníci sú pripravení)
          </h3>
          <button
            onClick={() => onNavigate('lobby')}
            className="text-[10px] font-extrabold text-amber-500 hover:text-amber-600 hover:underline flex items-center gap-0.5 bg-amber-500/10 px-2.5 py-1 rounded-lg"
          >
            Všetky inzeráty <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="bg-white border rounded-2xl p-6 text-center text-xs text-neutral-400 font-medium">
            Momentálne nie sú v tejto kategórii žiadne otvorené úlohy.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.slice(0, 3).map((task, idx) => (
              <div
                key={task.id}
                onClick={() => onSelectTask(task)}
                className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-2xs hover:border-yellow-450 transition cursor-pointer text-left space-y-3 relative overflow-hidden group"
              >
                {/* Simulated distance absolute badge */}
                <span className="absolute top-3 right-4 text-[9px] font-bold font-mono text-yellow-600 bg-yellow-100/60 p-0.5 px-2 rounded-full">
                  📍 {idx === 0 ? '0.3' : idx === 1 ? '1.1' : '1.7'} km od teba
                </span>

                <div className="flex items-center gap-2">
                  <span className="text-[9px] bg-amber-100 text-amber-955 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                    {task.category === 'cleaning' ? '🧹 Upratovanie' : 
                     task.category === 'pets' ? '🐕 Miláčikovia' : 
                     task.category === 'tutoring' ? '📚 Doučovanie' : 
                     task.category === 'repairs' ? '🛠️ Opravy' : '🏡 Záhradníctvo'}
                  </span>
                  
                  <span className="text-[9.5px] font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.2 rounded">
                    +{task.xpReward} XP
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="font-extrabold text-neutral-950 text-sm group-hover:text-yellow-600 transition tracking-tight">
                    {task.title}
                  </h4>
                  <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                    {task.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-[10px] text-neutral-400 font-mono">
                  <span className="flex items-center gap-1 font-bold text-neutral-600">
                    <MapPin className="w-3 h-3 text-amber-500" /> {task.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-neutral-400" /> {task.neededDate}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. DYNAMIC SHOW: BEES NEARBY LOOKING FOR WORK TODAY (USER REQUEST) */}
      <div className="space-y-2.5 text-left">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-black font-mono uppercase text-neutral-400 tracking-wider">
            ⚡ Včielky na blízku pripravené pomáhať (Dnes)
          </h3>
          <button
            onClick={() => onNavigate('directory')}
            className="text-[10px] font-extrabold text-yellow-600 hover:text-yellow-700 hover:underline flex items-center gap-0.5 bg-yellow-405/10 bg-yellow-400/10 px-2.5 py-1 rounded-lg"
          >
            Adresár <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {nearbyBees.slice(0, 3).map((bee) => (
            <div
              key={bee.id}
              className="bg-white border rounded-2xl p-3 shadow-3xs flex justify-between items-start hover:border-yellow-350 transition relative overflow-hidden"
            >
              {/* Distance tracking */}
              <div className="absolute top-2.5 right-3 text-[8px] font-mono font-bold text-neutral-400 uppercase tracking-widest">
                📍 {bee.distance} od teba
              </div>

              <div className="flex items-center gap-2.5">
                <BeeAvatarRenderer avatarIdOrUrl={bee.avatar} size={40} />
                
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-extrabold text-xs text-neutral-900">{bee.name}</span>
                    <span className="text-[7.5px] font-mono font-bold bg-yellow-105 bg-yellow-100 text-yellow-800 px-1 rounded uppercase">
                      {bee.level}
                    </span>
                    {bee.isFoundingBee && (
                      <span className="text-[7.5px] bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 font-extrabold text-white px-1.5 py-0.2 rounded font-mono shadow-[0_0_6px_rgba(245,158,11,0.4)] border border-amber-300 animate-pulse" title="🏆 Founding Bee 'Patrí medzi zakladajúce včielky tejto komunity.'">
                        🏆 Founding Bee
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-[9.5px] font-mono text-neutral-500">
                    <span className="text-yellow-600 font-bold">★ {bee.rating.toFixed(1)}</span>
                    <span>•</span>
                    <span>{bee.reviewCount} pomocou</span>
                  </div>
                  {/* Skills tags */}
                  <p className="text-[9px] text-neutral-450 line-clamp-1">
                    {bee.skills.slice(0, 2).join(', ')}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 flex-shrink-0 justify-between h-full pt-4">
                <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-700 font-bold font-mono text-[8.5px] px-1.5 py-0.2 rounded-full border border-emerald-100 shadow-3xs">
                  ⚡ Dnes voľný/á
                </span>
                <button
                  type="button"
                  onClick={() => onOpenDirectChat(bee)}
                  className="p-1 px-2.5 bg-neutral-900 hover:bg-neutral-850 text-white font-extrabold text-[8.5px] rounded-lg transition mt-2 cursor-pointer flex items-center gap-1"
                >
                  <MessageSquare className="w-2.5 h-2.5 text-yellow-300" /> Napísať
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. DYNAMIC GAMIFIED REGISTRATION PROGRESS - LEVEL & XP (ODMENY) */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[9px] font-bold text-neutral-400 font-mono uppercase block">Susedské Odmeny a Úroveň 🎁</span>
            <div className="flex items-center gap-1.5">
              <span className="text-lg">{activeLevelRange.icon}</span>
              <span className="font-extrabold text-neutral-900 text-sm font-display">{activeLevelRange.name}</span>
              <span className="text-[10px] bg-neutral-100 font-bold px-2 py-0.5 rounded-full text-neutral-500 font-mono">
                {currentUser.xp} XP
              </span>
            </div>
          </div>

          <div className="text-right text-xs">
            <span className="text-[9px] font-mono font-bold text-neutral-400 block uppercase">Nasledujúca Odmena</span>
            <span className="font-bold text-neutral-700 text-xs">
              {nextLevelRange.name !== activeLevelRange.name ? nextLevelRange.name : 'Max Odmeny Dosiahnuté! 👑'}
            </span>
          </div>
        </div>

        {/* ProgressBar */}
        <div className="space-y-1">
          <div className="w-full bg-neutral-100 h-3 rounded-full overflow-hidden border border-neutral-200 p-0.5">
            <div
              style={{ width: `${progressPercent}%` }}
              className="bg-yellow-400 h-full rounded-full transition-all duration-500 shadow-inner relative"
            >
              <div className="absolute right-0 top-0 bottom-0 w-2 bg-white/20 animate-pulse"></div>
            </div>
          </div>
          <div className="flex justify-between text-[9px] font-mono text-neutral-400">
            <span>{activeLevelRange.min} XP</span>
            <span>Do ďalšej úrovne chýba {nextLevelRange.min - currentUser.xp} XP ({progressPercent}%)</span>
            <span>{nextLevelRange.min} XP</span>
          </div>
        </div>

        {/* Badges and streaks mini display */}
        <div className="pt-2 border-t border-neutral-100 grid grid-cols-3 gap-2 text-center">
          <div className="bg-orange-50/50 p-2 rounded-xl flex flex-col items-center justify-center">
            <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
            <span className="text-[10px] font-bold text-neutral-800 mt-1">Susedská aktivita</span>
            <span className="text-[9px] text-orange-700 font-mono font-bold">5 dní v radu! </span>
          </div>
          <div className="bg-yellow-50/50 p-2 rounded-xl flex flex-col items-center justify-center">
            <Award className="w-4 h-4 text-yellow-600" />
            <span className="text-[10px] font-bold text-neutral-800 mt-1">Uznanie susedov</span>
            <span className="text-[9px] text-yellow-800 font-mono font-bold">4.88 ★ ({currentUser.reviewCount}x)</span>
          </div>
          <div className="bg-emerald-50/50 p-2 rounded-xl flex flex-col items-center justify-center">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <span className="text-[10px] font-bold text-neutral-800 mt-1">Odznaky</span>
            <span className="text-[9px] text-emerald-700 font-mono font-bold">3 odomknuté</span>
          </div>
        </div>
      </div>

      {/* 7. DAILY CHALLENGE (DENNÁ VÝZVA) */}
      <div className="bg-gradient-to-r from-amber-400 to-yellow-300 text-neutral-950 p-4 rounded-2xl shadow-sm border border-yellow-400 flex items-start gap-3 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 text-7xl opacity-10 select-none">🎯</div>
        <div className="p-2 bg-neutral-950 text-yellow-400 rounded-xl flex-shrink-0 shadow-sm mt-0.5">
          <Target className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider font-mono text-neutral-900 bg-white/50 px-1.5 py-0.5 rounded-md">
              Dnešná výzva
            </span>
            <span className="text-[10px] font-bold text-yellow-950 flex items-center gap-0.5">
              <Zap className="w-3 h-3 fill-yellow-950" /> Bonus +25 XP
            </span>
          </div>
          <h4 className="font-extrabold text-xs">Komunitný rozkvet záhrad</h4>
          <p className="text-[10px] text-neutral-900/80 leading-relaxed">
            Pomôžte dnes aspoň jednému susedovi v kategórii <strong>🏡 Záhradníctvo</strong> pod kapotou Ružinova a odomknite okamžitý víkendový bonus.
          </p>
        </div>
      </div>

      {/* 8. QUICK ACTIONS GRID */}
      <div>
        <h3 className="text-xs font-black font-mono uppercase text-neutral-400 tracking-wider mb-2">Rýchle Akcie</h3>
        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={() => onNavigate('settings')}
            className="bg-white border hover:border-yellow-400 p-3 rounded-2xl flex flex-col items-center justify-center text-center transition shadow-xs gap-1 group cursor-pointer"
          >
            <span className="text-lg group-hover:scale-110 transition-transform">⚙️</span>
            <span className="text-[9px] font-bold text-neutral-800">Nastavenia</span>
          </button>
          
          <button
            onClick={() => onNavigate('directory')}
            className="bg-white border hover:border-yellow-400 p-3 rounded-2xl flex flex-col items-center justify-center text-center transition shadow-xs gap-1 group cursor-pointer"
          >
            <span className="text-lg group-hover:scale-110 transition-transform">👥</span>
            <span className="text-[9px] font-bold text-neutral-800">Susedia</span>
          </button>

          <button
            onClick={() => onNavigate('faq')}
            className="bg-white border hover:border-yellow-400 p-3 rounded-2xl flex flex-col items-center justify-center text-center transition shadow-xs gap-1 group cursor-pointer"
          >
            <span className="text-lg group-hover:scale-110 transition-transform">🛡️</span>
            <span className="text-[9px] font-bold text-neutral-800">Bezpečnosť</span>
          </button>

          <button
            onClick={() => onNavigate('profile')}
            className="bg-white border hover:border-yellow-400 p-3 rounded-2xl flex flex-col items-center justify-center text-center transition shadow-xs gap-1 group cursor-pointer"
          >
            <span className="text-lg group-hover:scale-110 transition-transform">👤</span>
            <span className="text-[9px] font-bold text-neutral-800">Profil</span>
          </button>
        </div>
      </div>

      {/* 9. COMMUNITY HIGHLIGHTS & TRUSTED FEEDS */}
      <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-3.5 space-y-2 text-left">
        <span className="text-[8px] font-bold text-neutral-400 font-mono uppercase tracking-wider block">⚡ Komunitný Prehľad Ružinov</span>
        <div className="space-y-2 divide-y divide-neutral-150">
          <div className="flex items-start gap-2.5 pt-1">
            <span className="text-base">👑</span>
            <div className="text-[10.5px]">
              <p className="font-bold text-neutral-900">Peter Blaha (Úroveň: Kráľovná)</p>
              <p className="text-neutral-500 mt-0.5">Dokončil montáž vešiaka pre Juraja K. a dosiahol úctihodných 48 susedských recenzií. Skvelá práca!</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 pt-2.5">
            <span className="text-base">🎁</span>
            <div className="text-[10.5px]">
              <p className="font-bold text-neutral-900">Nové Včielky na obzore</p>
              <p className="text-neutral-500 mt-0.5">Tento týždeň sa do úľa v Bratislave pripojilo ďalších 12 susedov hľadajúcich a ponúkajúcich pomoc.</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
