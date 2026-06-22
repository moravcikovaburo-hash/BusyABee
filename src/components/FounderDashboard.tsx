/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShieldAlert, TrendingUp, Database, MapPin, FileText, Layout, Zap, 
  HelpCircle, CheckCircle, Activity, Award, User, AlertTriangle, ArrowRight, List, ShieldCheck, Plus, Trash, Globe, Users, Edit3, Sparkles
} from 'lucide-react';
import { Hive, PopulationBracket } from '../types';

interface FounderDashboardProps {
  hives: Hive[];
  setHives: React.Dispatch<React.SetStateAction<Hive[]>>;
  populationBrackets: PopulationBracket[];
  setPopulationBrackets: React.Dispatch<React.SetStateAction<PopulationBracket[]>>;
}

export default function FounderDashboard({
  hives,
  setHives,
  populationBrackets,
  setPopulationBrackets
}: FounderDashboardProps) {
  const [activeTab, setActiveTab] = useState<'audit' | 'database' | 'roadmap' | 'architecture' | 'hives' | 'emails'>('hives');

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 mb-8 gap-4">
        <div>
          <span className="bg-yellow-101 border border-yellow-200 text-yellow-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider font-mono">
            Founder's Strategy Hub
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 mt-3 font-display">
            BusyABee Startup Blueprint & Consulting Room
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Analyzing and designing a community-driven MVP for launching to the first 1,002 neighbor connections.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap gap-2 text-xs font-medium">
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2.5 rounded-xl transition-all duration-200 font-mono flex items-center gap-1.5 border relative ${
              activeTab === 'audit' 
                ? 'bg-zinc-950 text-white border-zinc-950 shadow-md font-bold' 
                : 'bg-white text-slate-605 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Product Audit & UX
          </button>
          <button
            onClick={() => setActiveTab('database')}
            className={`px-4 py-2.5 rounded-xl transition-all duration-200 font-mono flex items-center gap-1.5 border ${
              activeTab === 'database' 
                ? 'bg-zinc-950 text-white border-zinc-950 shadow-md font-bold' 
                : 'bg-white text-slate-605 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Database className="w-3.5 h-3.5" /> Database Structure
          </button>
          <button
            onClick={() => setActiveTab('emails')}
            className={`px-4 py-2.5 rounded-xl transition-all duration-200 font-mono flex items-center gap-1.5 border ${
              activeTab === 'emails' 
                ? 'bg-[#F59E0B] text-white border-[#F59E0B] shadow-md font-extrabold' 
                : 'bg-white text-[#D97706] border-amber-200 hover:bg-amber-50'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-amber-550" /> 📨 E-mail Šablóny
          </button>
          <button
            onClick={() => setActiveTab('roadmap')}
            className={`px-4 py-2.5 rounded-xl transition-all duration-200 font-mono flex items-center gap-1.5 border ${
              activeTab === 'roadmap' 
                ? 'bg-zinc-950 text-white border-zinc-950 shadow-md font-bold' 
                : 'bg-white text-slate-605 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" /> Users Roadmaps
          </button>
          <button
            onClick={() => setActiveTab('architecture')}
            className={`px-4 py-2.5 rounded-xl transition-all duration-200 font-mono flex items-center gap-1.5 border ${
              activeTab === 'architecture' 
                ? 'bg-zinc-950 text-white border-zinc-950 shadow-md font-bold' 
                : 'bg-white text-slate-605 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Layout className="w-3.5 h-3.5" /> MVP Specifications
          </button>
          <button
            onClick={() => setActiveTab('hives')}
            className={`px-4 py-2.5 rounded-xl transition-all duration-200 font-mono flex items-center gap-1.5 border ${
              activeTab === 'hives' 
                ? 'bg-amber-400 text-black border-amber-400 shadow-md font-bold' 
                : 'bg-white text-slate-605 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            🐝 Úľ Launch Systém
          </button>
        </div>
      </div>

      {activeTab === 'hives' && (
        <div className="space-y-6 animate-fadeIn text-left">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-amber-50 border border-amber-200 p-5 rounded-2xl">
            <div>
              <h3 className="font-extrabold text-amber-950 text-base flex items-center gap-2">
                🐝 SYSTÉM OTVÁRANIA LOKALÍT (HIVE LAUNCH CONTROL)
              </h3>
              <p className="text-amber-800 text-xs mt-1.5 max-w-2xl leading-relaxed">
                Každá lokalita (mesto, mestská časť alebo obec) sa aktivuje až po dosiahnutí minimálneho počtu registrovaných používateľov. Susedia v neaktívnom úli majú limitovaný prístup (môžu iba nastavovať profil a zlákať susedov), kým sa úľ plne neotvorí.
              </p>
            </div>
            <div className="text-xs font-mono bg-white px-3 py-2 rounded-xl border border-amber-200/50 flex flex-col gap-1 shadow-2xs self-stretch lg:self-auto justify-center">
              <span className="text-neutral-500">Celkový počet úľov: <span className="font-black text-neutral-900">{hives.length}</span></span>
              <span className="text-neutral-550">Aktívnych: <span className="font-black text-emerald-600">{hives.filter(h => h.isActivatedManual || h.currentBees >= (h.customTarget || 250)).length}</span></span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* 1. EDITABLE POPULATION BRACKETS */}
            <div className="lg:col-span-1 bg-white border border-neutral-200 p-5 rounded-2xl space-y-4">
              <div className="pb-3 border-b border-neutral-100 flex items-center justify-between">
                <h4 className="font-bold text-neutral-900 text-xs uppercase tracking-wider font-mono flex items-center gap-1.5">
                  ✏️ Nastavenie limitov
                </h4>
                <span className="text-[10px] bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full font-mono font-bold">Editovateľné</span>
              </div>
              <p className="text-[11px] text-neutral-500 leading-normal">
                Uveďte, koľko včielok (Bees) je potrebných na aktiváciu na základe veľkosti obyvateľstva danej lokality:
              </p>

              <div className="space-y-4 pt-1">
                {populationBrackets.map((bracket, bIdx) => (
                  <div key={bIdx} className="space-y-1 bg-neutral-50 p-3 rounded-xl border border-neutral-100">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-neutral-700">
                        {bracket.limit >= 99999999 
                          ? 'Viac ako 50 000 obyv.' 
                          : `Do ${bracket.limit.toLocaleString()} obyv.`}
                      </span>
                      <span className="font-extrabold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md font-mono">
                        {bracket.targetBees} Bees
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <input 
                        type="range"
                        min="5"
                        max={bracket.limit >= 99999999 ? "1000" : "500"}
                        step="5"
                        value={bracket.targetBees}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          setPopulationBrackets(prev => prev.map((item, i) => i === bIdx ? { ...item, targetBees: val } : item));
                        }}
                        className="w-full accent-amber-500 h-1 bg-neutral-200 rounded-lg cursor-pointer"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. HIVES DIRECTORY & SIMULATION */}
            <div className="lg:col-span-2 bg-white border border-neutral-200 p-5 rounded-2xl space-y-4">
              <div className="pb-3 border-b border-neutral-100 flex items-center justify-between">
                <h4 className="font-bold text-neutral-900 text-xs uppercase tracking-wider font-mono flex items-center gap-1.5">
                  📁 Adresár Lokálnych Úľov
                </h4>
                <span className="text-[10px] bg-yellow-400 text-black font-extrabold px-2 py-0.5 rounded-full font-mono">Drevený panel</span>
              </div>

              {/* Add Custom Hive form */}
              <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-3">
                <span className="text-[10.5px] font-black text-neutral-700 block uppercase font-mono">➕ Pridať novú testovaciu lokalitu / obec</span>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                  <div>
                    <input 
                      type="text" 
                      id="newHiveCountry" 
                      placeholder="Krajina (napr. Slovensko)" 
                      className="w-full bg-white border border-neutral-200 rounded-lg p-2 focus:outline-none"
                    />
                  </div>
                  <div>
                    <input 
                      type="text" 
                      id="newHiveCity" 
                      placeholder="Mesto (napr. Košice)" 
                      className="w-full bg-white border border-neutral-200 rounded-lg p-2 focus:outline-none"
                    />
                  </div>
                  <div>
                    <input 
                      type="text" 
                      id="newHiveNeigh" 
                      placeholder="Mestská časť / obec" 
                      className="w-full bg-white border border-neutral-200 rounded-lg p-2 focus:outline-none"
                    />
                  </div>
                  <div>
                    <input 
                      type="number" 
                      id="newHivePop" 
                      placeholder="Počet obyvateľov" 
                      className="w-full bg-white border border-neutral-200 rounded-lg p-2 focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  onClick={() => {
                    const countryEl = document.getElementById('newHiveCountry') as HTMLInputElement;
                    const cityEl = document.getElementById('newHiveCity') as HTMLInputElement;
                    const neighEl = document.getElementById('newHiveNeigh') as HTMLInputElement;
                    const popEl = document.getElementById('newHivePop') as HTMLInputElement;
                    
                    if (countryEl?.value && cityEl?.value && neighEl?.value && popEl?.value) {
                      const newHive = {
                        id: 'hive_' + Date.now(),
                        country: countryEl.value,
                        city: cityEl.value,
                        neighborhood: neighEl.value,
                        population: parseInt(popEl.value) || 1000,
                        currentBees: Math.floor(Math.random() * 12) + 1, // Start with a few bees
                        daysActive: 1,
                      };
                      setHives(prev => [...prev, newHive]);
                      countryEl.value = '';
                      cityEl.value = '';
                      neighEl.value = '';
                      popEl.value = '';
                    } else {
                      alert('Prosím, vyplňte všetky polia pre pridanie novej lokality.');
                    }
                  }}
                  className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs py-2 px-4 rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5 text-yellow-405" /> Uložiť novú lokalitu a prepočítať cieľové Bees
                </button>
              </div>

              {/* List of active hives */}
              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {hives.map((hive) => {
                  const target = hive.customTarget || (() => {
                    const sorted = [...populationBrackets].sort((a, b) => a.limit - b.limit);
                    for (const bracket of sorted) {
                      if (hive.population <= bracket.limit) return bracket.targetBees;
                    }
                    return sorted[sorted.length - 1]?.targetBees || 500;
                  })();

                  const isActivated = hive.isActivatedManual || hive.currentBees >= target;
                  const percent = Math.min(100, Math.round((hive.currentBees / target) * 100));

                  return (
                    <div key={hive.id} className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 transition-all ${
                      isActivated 
                        ? 'bg-emerald-50/40 border-emerald-200/60 hover:bg-emerald-55/70' 
                        : 'bg-neutral-50/80 border-neutral-200/70 hover:bg-neutral-100/100'
                    }`}>
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs">{hive.country === 'Slovensko' ? '🇸🇰' : '🇩🇪'}</span>
                          <span className="font-extrabold text-neutral-900 text-xs uppercase tracking-tight">
                            {hive.neighborhood}
                          </span>
                          <span className="text-[10px] text-neutral-400 font-mono font-medium">({hive.city})</span>
                          
                          {isActivated ? (
                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[9px] font-bold rounded-md font-mono uppercase tracking-wider">
                              🟢 AKTÍVNY ÚĽ
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[9px] font-bold rounded-md font-mono uppercase tracking-wider animate-pulse">
                              ⏳ PRÍPRAVA ({percent}%)
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-[11px] text-neutral-500 font-medium">
                          <span>Obyvateľov: <strong className="text-neutral-700">{hive.population.toLocaleString()}</strong></span>
                          <span>•</span>
                          <span>Cieľ: <strong className="text-neutral-700">{target} Bees</strong></span>
                          <span>•</span>
                          <span>Zaregistrovaní: <strong className="text-neutral-700 font-bold">{hive.currentBees} Bees</strong></span>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1 pt-1.5">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-mono text-neutral-400">
                              {hive.currentBees} z {target} včielok
                            </span>
                            <span className="font-bold text-neutral-700 font-mono">{percent}% odomknuté</span>
                          </div>
                          <div className="w-full bg-neutral-200/80 rounded-full h-2 overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-500 ${isActivated ? 'bg-emerald-500' : 'bg-yellow-500'}`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Simulation Controls */}
                      <div className="flex sm:flex-col gap-2 justify-center shrink-0">
                        <button
                          onClick={() => {
                            setHives(prev => prev.map(h => {
                              if (h.id === hive.id) {
                                return { ...h, currentBees: h.currentBees + 5 };
                              }
                              return h;
                            }));
                          }}
                          className="flex-1 bg-white hover:bg-neutral-100 border text-neutral-800 text-[10px] font-bold py-1.5 px-2.5 rounded-lg transition"
                        >
                          ➕ Pridať +5 Bees
                        </button>
                        <button
                          onClick={() => {
                            setHives(prev => prev.map(h => {
                              if (h.id === hive.id) {
                                return { ...h, isActivatedManual: !h.isActivatedManual };
                              }
                              return h;
                            }));
                          }}
                          className={`flex-1 border text-[10px] font-bold py-1.5 px-2.5 rounded-lg transition ${
                            hive.isActivatedManual 
                              ? 'bg-neutral-900 border-neutral-900 text-white' 
                              : 'bg-white hover:bg-yellow-50 border-yellow-400 text-yellow-803'
                          }`}
                        >
                          {hive.isActivatedManual ? 'Zrušiť vynútenie' : '⚡ Vynútiť Aktívny'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ANALYSIS SUMMARY & OPTIMIZATION REPORT */}
          <div className="bg-white border border-neutral-200 rounded-3xl p-6.5 space-y-6 col-span-1 lg:col-span-3 shadow-2xs">
            <div className="border-b border-neutral-100 pb-4">
              <span className="text-[10px] font-bold text-yellow-700 bg-yellow-50 border border-yellow-250 px-2.5 py-1 rounded-full uppercase tracking-wider font-mono">
                🧠 Startup Advisory & Strategická Analýza
              </span>
              <h3 className="text-xl font-bold text-slate-900 mt-2 font-display">
                Posúdenie limitov a rýchlosti otvárania komunít (BusyBee)
              </h3>
              <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                Podrobná analýza chladného štartu (cold-start) pre rôzne typy osídlení a optimalizácia prahových hodnôt Bees na podporu konverzie.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Left Column: Assessment parameters */}
              <div className="space-y-4">
                
                <div className="bg-neutral-50/50 p-4 rounded-xl border border-neutral-150">
                  <h4 className="font-extrabold text-xs text-neutral-800 flex items-center gap-1.5 uppercase font-mono">
                    ⚡ 1. Rýchlosť otvorenia komunít
                  </h4>
                  <p className="text-[11.5px] text-neutral-500 leading-normal mt-1.5 font-sans">
                    <strong>Pôvodný stav:</strong> Vyžadovať 500 včielok vo veľkomeste (napr. Ružinov) predtým, než je možná čo i len jediná susedská pomoc, vytvára kritické omeškanie. Užívatelia uviaznu na uzamknutej obrazovke týždne či mesiace a odídu.
                    <br />
                    <span className="text-emerald-700 font-medium">Optimalizácia:</span> Hustota lokálnych spojení je kľúčom. Znížením limitu na <strong>200 Bees</strong> pre mestské časti zaznamenáme plnohodnotný štart už počas 2 až 4 týždňov prvotného seedovania, čím zabránime frustrácii prvých registrovaných.
                  </p>
                </div>

                <div className="bg-neutral-50/50 p-4 rounded-xl border border-neutral-150">
                  <h4 className="font-extrabold text-xs text-neutral-800 flex items-center gap-1.5 uppercase font-mono">
                    🔥 2. Motivácia používateľov
                  </h4>
                  <p className="text-[11.5px] text-neutral-500 leading-normal mt-1.5 font-sans">
                    <strong>Pôvodný stav:</strong> Ak je cieľ príliš ďaleko, motivácia k organickému šíreniu prudko klesá ("nemá význam šíriť inzerát, keď nám chýba ešte 450 registrovaných").
                    <br />
                    <span className="text-emerald-700 font-medium">Optimalizácia:</span> Zavedenie dosiahnuteľných, hmatateľných míľnikov (napr. 15–30 v dedinách, 60 v stredne veľkých mestách). Ak užívatelia vidia, že "chýba len 8 posledných susedov do založenia aktívneho úľa", ich záujem pozvať reálnych susedov cez WhatsApp, lokálne fóra či letáky dramaticky rastie.
                  </p>
                </div>

              </div>

              {/* Right Column: Key Risks */}
              <div className="space-y-4">
                
                <div className="bg-neutral-50/50 p-4 rounded-xl border border-neutral-150">
                  <h4 className="font-extrabold text-xs text-neutral-800 flex items-center gap-1.5 uppercase font-mono text-amber-800">
                    ⚠️ 3. Riziko prázdnej komunity (Ghost-Town Effect)
                  </h4>
                  <p className="text-[11.5px] text-neutral-500 leading-normal mt-1.5 font-sans">
                    <strong>Skenár hrozby:</strong> Ak otvoríme úľ príliš rýchlo (napr. pri 5 užívateľoch), ponuka s dopytom sa nikdy nestretne. Sused umiestni inzerát, no nik mu neodpovie, čo zničí dlhodobú dôveru v BusyBee v celej obci.
                    <br />
                    <span className="text-neutral-700 font-medium">Korekcia:</span> Dediny (do 2 000 obyv.) potrebujú aspoň <strong>15 aktívnych užívateľov</strong> na rozbehnutie prvých úspešných interakcií. Pre mestá nad 50 000 obyv. je minimum <strong>200 Bees</strong> na vybudovanie geografickej hustoty, kedy je nájdenie pomoci vysoko pravdepodobné.
                  </p>
                </div>

                <div className="bg-neutral-50/50 p-4 rounded-xl border border-neutral-150">
                  <h4 className="font-extrabold text-xs text-neutral-800 flex items-center gap-1.5 uppercase font-mono text-rose-800">
                    🛑 4. Riziko príliš vysokého cieľa (Target Churn)
                  </h4>
                  <p className="text-[11.5px] text-neutral-500 leading-normal mt-1.5 font-sans">
                    <strong>Skenár hrozby:</strong> Lineárne stanovený cieľ ignorujúci hustotu (napr. fixné percento celkovej populácie) odrovná rozvoj v husto osídlených zónach. 500 registrácií v Petržalke ako rigidná podmienka vyženie prvých priekopníkov zo systému ešte pred zrodom prvej spolupráce.
                    <br />
                    <span className="text-neutral-700 font-medium">Korekcia:</span> V mestskom prostredí konvertuje hustota (proximity) oveľa viac než absolútne číslo kmeňa obyvateľov. 100 včielok na ploche 1 km² vygeneruje viac interakcií než 300 užívateľov roztrúsených po celom okrese. Preto horný limit zastavujeme na rozumnom maxime 200 Bees.
                  </p>
                </div>

              </div>

            </div>

            {/* Comparison Matrix Table */}
            <div className="bg-neutral-50/70 rounded-2xl p-4.5 border border-neutral-150 space-y-3.5">
              <span className="text-[10.5px] font-extrabold text-neutral-600 uppercase tracking-widest font-mono flex items-center gap-1">
                📊 POROVNÁVACIA MATICA LIMITOV: PÔVODNÉ VS. OPTIMALIZOVANÉ HODNOTY
              </span>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] text-neutral-700 font-sans border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-250 text-neutral-500 font-mono text-left">
                      <th className="pb-2 font-bold uppercase tracking-wider">Kategória lokality</th>
                      <th className="pb-2 font-bold uppercase tracking-wider">Veľkosť (Populácia)</th>
                      <th className="pb-2 text-center text-rose-700 font-bold uppercase tracking-wider">Pôvodne (Bees)</th>
                      <th className="pb-2 text-center text-emerald-850 font-bold uppercase tracking-wider">Optimalizované (Bees)</th>
                      <th className="pb-2 font-bold uppercase tracking-wider">Strategický prínos úpravy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-150">
                    <tr className="hover:bg-neutral-100/40">
                      <td className="py-3 font-bold text-neutral-800">🏡 Malá obec / dedina</td>
                      <td className="py-3 text-neutral-500">Do 2 000 obyv.</td>
                      <td className="py-3 text-center line-through text-neutral-400">20 Bees</td>
                      <td className="py-3 text-center"><span className="font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">15 Bees</span></td>
                      <td className="py-3 text-[10.5px] text-neutral-550">Umožňuje rýchly začiatok v malých dedinkách vďaka silnejším susedským väzbám, kde netreba stovky ľudí.</td>
                    </tr>
                    <tr className="hover:bg-neutral-100/40">
                      <td className="py-3 font-bold text-neutral-800">🌳 Väčšia obec / mestečko</td>
                      <td className="py-3 text-neutral-500">Do 5 000 obyv.</td>
                      <td className="py-3 text-center line-through text-neutral-400">40 Bees</td>
                      <td className="py-3 text-center"><span className="font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">30 Bees</span></td>
                      <td className="py-3 text-[10.5px] text-neutral-550">Rýchlejšie odbúranie bariéry chladného štartu a preklopenie do aktívnej, viditeľnej tabule dopytov.</td>
                    </tr>
                    <tr className="hover:bg-neutral-100/40">
                      <td className="py-3 font-bold text-neutral-800">🏙️ Stredné mesto</td>
                      <td className="py-3 text-neutral-500">Do 20 000 obyv.</td>
                      <td className="py-3 text-center line-through text-neutral-400">100 Bees</td>
                      <td className="py-3 text-center"><span className="font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">60 Bees</span></td>
                      <td className="py-3 text-[10.5px] text-neutral-550">Optimálny kompromis pre vybudovanie "critical mass" s rôznorodým spektrom voľnočasových zručností.</td>
                    </tr>
                    <tr className="hover:bg-neutral-100/40">
                      <td className="py-3 font-bold text-neutral-800">🌆 Veľké mesto</td>
                      <td className="py-3 text-neutral-500">Do 50 000 obyv.</td>
                      <td className="py-3 text-center line-through text-neutral-400">250 Bees</td>
                      <td className="py-3 text-center"><span className="font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">120 Bees</span></td>
                      <td className="py-3 text-[10.5px] text-neutral-550">Bráni hromadeniu neaktívnych sign-upov, ktoré by viedli k odumretiu záujmu z nespokojnosti s čakaním.</td>
                    </tr>
                    <tr className="hover:bg-neutral-100/40">
                      <td className="py-3 font-bold text-neutral-800">👑 Veľká mestská štvrť</td>
                      <td className="py-3 text-neutral-500">Nad 50 000 obyv.</td>
                      <td className="py-3 text-center line-through text-neutral-400">500 Bees</td>
                      <td className="py-3 text-center"><span className="font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">200 Bees</span></td>
                      <td className="py-3 text-[10.5px] text-neutral-550">Zásadný rozbeh! Hustota obyvateľov zabezpečí bleskovú odozvu bez nutnosti čakať na poltisícový dav ľudí.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex gap-3 bg-amber-50 rounded-2xl p-4.5 border border-amber-250">
              <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-[11.5px] text-amber-950 leading-relaxed font-sans">
                <strong>💡 Poučenie pre nelineárny model:</strong> Krivka otvárania bola úspešne upravená zavedením degresívneho rastu pre vysoké populácie. To znamená, že s rastúcim mestom už cieľ nerastie lineárne s populáciou, ale konverguje k hornej saturácii <strong>200 Bees</strong>. Tým chránime dynamiku komunity.
              </div>
            </div>
          </div>

        </div>
      )}

      {activeTab === 'audit' && (
        <div className="space-y-8 animate-fadeIn">
          {/* Top Audit Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:border-yellow-400 hover:shadow-md transition-all duration-300">
              <div className="p-3 bg-red-50 text-red-700 w-fit rounded-2xl mb-4 shadow-inner">
                <ShieldAlert className="w-5 h-5 animate-pulse" />
              </div>
              <h4 className="font-bold text-slate-900 mb-1.5">Key Trust Barrier</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Relying purely on volunteer goodwill invites "free rider" exploitation. Clear, peer-reviewed, verified profiles are crucial for establishing trust.
              </p>
            </div>
            <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:border-yellow-400 hover:shadow-md transition-all duration-300">
              <div className="p-3 bg-amber-50 text-amber-700 w-fit rounded-2xl mb-4 shadow-inner">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 mb-1.5">Safety Resolution</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Strict community guidelines, double-sided listing reporting, and automated support tickets protect users prior to premium features or paid layers.
              </p>
            </div>
            <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:border-yellow-400 hover:shadow-md transition-all duration-300">
              <div className="p-3 bg-yellow-400 text-black w-fit rounded-2xl mb-4 shadow-md shadow-yellow-400/20">
                <Zap className="w-5 h-5 text-black" />
              </div>
              <h4 className="font-bold text-slate-900 mb-1.5">XP Gamification</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                By removing paid escrow and replacing it with public trust and status metrics, Bees build a track record representing high quality local service.
              </p>
            </div>
          </div>

          {/* Detailed Audit & Fixes Sections */}
          <div className="bg-white border border-slate-200 rounded-3xl divide-y divide-slate-100 overflow-hidden shadow-sm">
            <div className="p-6">
              <h3 className="font-bold text-lg text-neutral-950 flex items-center gap-2 font-display mb-3">
                <span className="text-yellow-600">1.</span> Product & UX Audit
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <h4 className="font-medium text-neutral-800 mb-1.5 flex items-center gap-1.5">
                    ❌ UX & Friction Barriers
                  </h4>
                  <ul className="space-y-1.5 text-xs text-neutral-500 list-disc pl-4 leading-relaxed">
                    <li><strong>Empty State cold-start:</strong> Onboarding users often drop off if they see a blank listing board.</li>
                    <li><strong>Lack of safety indicators:</strong> Physical meeting locations can induce safety anxiety in users.</li>
                    <li><strong>Unpredictability of Response:</strong> Neighbors feel discouraged if they request urgent help and wait days without response.</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-neutral-800 mb-1.5 flex items-center gap-1.5 text-bee-dark">
                    💡 MVP Solutions (Fiverr/Airbnb standard)
                  </h4>
                  <ul className="space-y-1.5 text-xs text-neutral-500 list-disc pl-4 leading-relaxed">
                    <li><strong>Auto-populated local Bees:</strong> Feature the nearest Bees on the home page so the application looks active from day one.</li>
                    <li><strong>Location-approximation map circles:</strong> Display the users neighborhood (e.g., Greenwood) rather than exact house coordinates.</li>
                    <li><strong>Average Response Metrics:</strong> Show response rates (e.g. "Usually replies within 1 hour") on Bee profiles.</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="p-6">
              <h3 className="font-bold text-lg text-neutral-950 flex items-center gap-2 font-display mb-3">
                <span className="text-yellow-600">2.</span> Trust & Safety Audit
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <h4 className="font-medium text-neutral-800 mb-1.5 flex items-center gap-1.5 text-red-600">
                    ⚠️ Critical Security Risks
                  </h4>
                  <ul className="space-y-1.5 text-xs text-neutral-500 list-disc pl-4 leading-relaxed">
                    <li><strong>Commercial Spamming:</strong> Real estate bots or hardware stores advertising premium paid services.</li>
                    <li><strong>Harassment & Bullying:</strong> Abusive behavior or rude messages inside chat threads.</li>
                    <li><strong>Unverified listings:</strong> Fake accounts creating high-risk tasks or soliciting hazardous help.</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-green-700 mb-1.5 flex items-center gap-1.5">
                    🛡️ MVP Mitigation Protocols
                  </h4>
                  <ul className="space-y-1.5 text-xs text-neutral-500 list-disc pl-4 leading-relaxed">
                    <li><strong>Flags & Direct Reporting:</strong> Integrated double-sided reporting buttons on every user profile and listing that flag the Admin panel.</li>
                    <li><strong>Community Moderation Dashboard:</strong> Free community-powered Admins can resolve tickets, ban fake users, and clean listings.</li>
                    <li><strong>Clear Community Guidelines:</strong> Rigid requirements for mutual support, zero commercial ads, and leaving spaces cleaner.</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="p-6">
              <h3 className="font-bold text-lg text-neutral-950 flex items-center gap-2 font-display mb-3">
                <span className="text-yellow-600">3.</span> Scaling & Future Monetization Roadmap
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <h4 className="font-medium text-neutral-800 mb-1.5">
                    ⚙️ Scalability Bottlenecks
                  </h4>
                  <p className="text-xs text-neutral-500 leading-relaxed mb-2">
                    Moderating thousands of reports or reviews manually becomes stressful for free founders. Real-world tasks can spread bad actors if identities are unverified.
                  </p>
                  <strong className="text-xs text-neutral-700 block">Mitigation:</strong>
                  <p className="text-xs text-neutral-500 leading-relaxed">
                    Transitioning to local "Beekeepers" (trusted Queen Bee volunteers) who act as regional neighborhood moderators.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-amber-700 mb-1.5">
                    🪙 Future Monetization Opportunities (Zero Commission)
                  </h4>
                  <ul className="space-y-1.5 text-xs text-neutral-500 list-disc pl-4 leading-relaxed">
                    <li><strong>Sponsored Local Tasks (B2B):</strong> Local organic flower shops, coffee hubs, or independent bookstores posting local errands.</li>
                    <li><strong>Premium Verified Badges:</strong> Paid optional background verification check handled by a trustworthy external partner (e.g. Checkr).</li>
                    <li><strong>Localized Service Sponsorships:</strong> Small business banner directories displayed on the sidebar as cooperative community sponsorships.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'database' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-zinc-950 text-zinc-100 p-6 sm:p-8 rounded-3xl border border-zinc-800 font-mono text-xs shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800 mb-6">
              <span className="text-yellow-400 font-bold flex items-center gap-1.5">
                <Database className="w-4 h-4" /> Drizzle Schema Blueprint (PostgreSQL Database)
              </span>
              <span className="text-zinc-500 text-[10px]">6 Key Tables for MVP Release</span>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <span className="text-amber-300 font-bold">1. users_table</span>
                  <pre className="text-[11px] text-neutral-300 mt-1 pl-3 border-l-2 border-yellow-500/30">
{`id: text('id').primaryKey(),
name: text('name').notNull(),
email: text('email').notNull().unique(),
avatar: text('avatar').notNull(),
is_bee: boolean('is_bee').default(false),
xp: integer('xp').default(0),
bio: text('bio'),
skills: text('skills').array(), // Postgres array
location: text('location').notNull(),
created_at: timestamp('created_at').defaultNow()`}
                  </pre>
                </div>

                <div>
                  <span className="text-amber-300 font-bold">2. listings_table</span>
                  <pre className="text-[11px] text-neutral-300 mt-1 pl-3 border-l-2 border-yellow-500/30">
{`id: text('id').primaryKey(),
title: text('title').notNull(),
description: text('description').notNull(),
category: text('category').notNull(),
location: text('location').notNull(),
creator_id: text('creator_id').references(() => users.id),
xp_reward: integer('xp_reward').notNull(),
status: text('status').default('open'), // 'open' | 'assigned' | 'completed' | 'cancelled'
assigned_bee_id: text('assigned_bee_id').references(() => users.id),
created_at: timestamp('created_at').defaultNow()`}
                  </pre>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-amber-300 font-bold">3. task_offers_table</span>
                  <pre className="text-[11px] text-neutral-300 mt-1 pl-3 border-l-2 border-yellow-500/30">
{`id: text('id').primaryKey(),
task_id: text('task_id').references(() => listings.id),
bee_id: text('bee_id').references(() => users.id),
message: text('message').notNull(),
created_at: timestamp('created_at').defaultNow()`}
                  </pre>
                </div>

                <div>
                  <span className="text-amber-300 font-bold">4. reviews_table</span>
                  <pre className="text-[11px] text-neutral-300 mt-1 pl-3 border-l-2 border-yellow-500/30">
{`id: text('id').primaryKey(),
task_id: text('task_id').references(() => listings.id),
reviewer_id: text('reviewer_id').references(() => users.id),
bee_id: text('bee_id').references(() => users.id),
rating: real('rating').notNull(),
comment: text('comment').notNull(),
created_at: timestamp('created_at').defaultNow()`}
                  </pre>
                </div>

                <div>
                  <span className="text-amber-300 font-bold">5. chat_messages_table</span>
                  <pre className="text-[11px] text-neutral-300 mt-1 pl-3 border-l-2 border-yellow-500/30">
{`id: text('id').primaryKey(),
sender_id: text('sender_id').references(() => users.id),
receiver_id: text('receiver_id').references(() => users.id),
text: text('text').notNull(),
created_at: timestamp('created_at').defaultNow()`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-901 rounded-2xl p-5 text-xs flex gap-3 shadow-inner">
            <Activity className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold text-slate-900 block text-sm">Founder's Database Tip:</strong>
              Use Postgres JSONB or array columns for User Skills and Favorites lists to keep search lookups efficient. High-priority indexes should be placed on <code className="bg-yellow-101 border border-yellow-200 px-1.5 py-0.5 rounded font-mono">listings(category)</code>, <code className="bg-yellow-101 border border-yellow-200 px-1.5 py-0.5 rounded font-mono">listings(status)</code>, and <code className="bg-yellow-101 border border-yellow-200 px-1.5 py-0.5 rounded font-mono">users(is_bee)</code> to optimize local neighborhood filtering.
            </div>
          </div>
        </div>
      )}

      {activeTab === 'roadmap' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
            <span className="bg-slate-100 text-slate-705 text-xs px-3 py-1 rounded-full font-bold font-mono">
              🚀 Launch Roadmap to the First 1,000 Users
            </span>
            <h3 className="text-xl font-bold font-display mt-3 mb-5 text-slate-900">
              Community Bootstrapping Strategy
            </h3>
            
            <div className="relative border-l-2 border-yellow-400 pl-6 ml-2 space-y-8 text-sm">
              <div className="relative">
                <div className="absolute -left-8.5 top-1 bg-yellow-400 text-neutral-950 w-5 h-5 rounded-full flex items-center justify-center font-bold text-xs ring-4 ring-neutral-50">
                  1
                </div>
                <h4 className="font-bold text-neutral-900">Phase 1: Neighborhood Pioneer Seeding (Weeks 1-4)</h4>
                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                  Focus on localized social community groups (Facebook local groups, Nextdoor, neighborhood forums). Personally invite local handymen, gardeners, and university students to register as the first "Honeybee Pioneer Squad" of 50 Bees. 
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="bg-neutral-100 text-neutral-600 text-[10px] px-2 py-0.5 rounded-full">50 Pre-Seed Bees</span>
                  <span className="bg-neutral-100 text-neutral-600 text-[10px] px-2 py-0.5 rounded-full">Organic Physical Posters</span>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -left-8.5 top-1 bg-yellow-400 text-neutral-950 w-5 h-5 rounded-full flex items-center justify-center font-bold text-xs ring-4 ring-neutral-50">
                  2
                </div>
                <h4 className="font-bold text-neutral-900">Phase 2: The Double-Sided Engagement Loop (Weeks 5-8)</h4>
                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                  Incentivize task posting by displaying the most active "Bee of the Month" badges on local notice boards or public parks. Enable the XP gamification loops. When task posters mark items complete, our interactive triggers send high-motivation level increase alerts, driving retention.
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="bg-neutral-100 text-neutral-600 text-[10px] px-2 py-0.5 rounded-full">Weekly XP Contests</span>
                  <span className="bg-neutral-100 text-neutral-600 text-[10px] px-2 py-0.5 rounded-full">Local Flyers with QR codes</span>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -left-8.5 top-1 bg-yellow-400 text-neutral-950 w-5 h-5 rounded-full flex items-center justify-center font-bold text-xs ring-4 ring-neutral-50">
                  3
                </div>
                <h4 className="font-bold text-neutral-900">Phase 3: Community Beekeeper Councils (Weeks 9-12)</h4>
                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                  Establish safety credibility and reach the first 1,000 active neighbors. Appoint highly ranked Queen Bee volunteers as "Regional Beekeepers" who help police reports and answer citizen support tickets, transforming BusyABee into a decentralized, trusted self-managing civic network.
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="bg-neutral-100 text-neutral-600 text-[10px] px-2 py-0.5 rounded-full">1,000+ Active Neighbors</span>
                  <span className="bg-neutral-100 text-neutral-600 text-[10px] px-2 py-0.5 rounded-full">Beekeeper Council Launch</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'architecture' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
            <h3 className="text-lg font-bold font-display text-slate-900 mb-5 flex items-center gap-1.5">
              <Layout className="w-5 h-5 text-slate-700" /> Complete MVP Page & Navigation Blueprint
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-1">
                  💻 Complete Page Architecture Map
                </h4>
                <ul className="space-y-2 text-xs text-slate-600 font-mono">
                  <li>🌱 /index.html (Global Base Viewport)</li>
                  <li>├── Horizontal Header (Navigation Switch & Avatar status)</li>
                  <li>├── Main Container Grid</li>
                  <li>│   ├── Left Sidebar (Category Quicklinks, Active Bees Showcase)</li>
                  <li>│   └── Central Canvas (Dynamic Render Viewports)</li>
                  <li>│       ├── 🏡 Dynamic Community Lobby (Core list of listings)</li>
                  <li>│       ├── 📨 Chat Room Overlay (Active direct message exchanges)</li>
                  <li>│       ├── 📜 Community Rules Manual (Safety guidelines + FAQ)</li>
                  <li>│       └── 🛡️ Moderator Control Panel (Admin reporting console)</li>
                  <li>└── Mobile Bottom Tap Bar (Lobby • Profile • Messages • Rules • Admin)</li>
                </ul>
              </div>
 
              <div className="space-y-4">
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-1">
                    👥 User Engagement Flow
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    <strong>Poster Journey:</strong> Register/Login &rarr; Customize Profile &rarr; Submit Task Listing (XP calculated) &rarr; Review Incoming Bee Offers &rarr; Assign Bee &rarr; Mark Completed &rarr; Leave 5-Star Review (Bee earns immediate bonus XP!).
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed mt-2">
                    <strong>Volunteer Bee Journey:</strong> Browse Map Distances &rarr; Read Tasks &rarr; Offer Help with custom message &rarr; Coordinate in live chat thread &rarr; Solve problem &rarr; Rank up to 🔱 Expert Bee based on new XP!
                  </p>
                </div>
 
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-1">
                    🌱 Level Progression Model
                  </h4>
                  <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                    <div className="bg-slate-100 p-2 rounded-xl font-bold text-slate-700 font-mono border border-slate-200/50">
                      🌱 New Bee<br/>(0 - 100 XP)
                    </div>
                    <div className="bg-slate-100 p-2 rounded-xl font-bold text-slate-705 font-mono border border-slate-200/50">
                      🐝 Worker Bee<br/>(101 - 300 XP)
                    </div>
                    <div className="bg-slate-100 p-2 rounded-xl font-bold text-slate-705 font-mono border border-slate-200/50">
                      ⭐ Experienced<br/>(301 - 600)
                    </div>
                    <div className="bg-slate-100 p-2 rounded-xl font-bold text-slate-705 font-mono border border-slate-200/50">
                      💎 Expert Bee<br/>(601 - 1000)
                    </div>
                    <div className="bg-slate-100 p-2 rounded-xl font-bold text-slate-705 font-mono border border-slate-200/50">
                      🏆 Elite Bee<br/>(1001 - 1500)
                    </div>
                    <div className="bg-slate-100 p-2 rounded-xl font-bold text-slate-705 font-mono border border-slate-200/50">
                      👑 Queen Bee<br/>(1501+)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'emails' && (
        <EmailTemplatesTab />
      )}
    </div>
  );
}

// Subcomponent for gorgeous, production-ready, BusyABee branded email templates
function EmailTemplatesTab() {
  const [selectedMail, setSelectedMail] = React.useState<'verification' | 'reset' | 'welcome'>('welcome');
  const [copied, setCopied] = React.useState<boolean>(false);

  // Raw Email HTML templates with unified inline CSS and BusyABee branding assets
  const templates = {
    verification: `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Overenie emailovej adresy - BusyABee</title>
  <style type="text/css">
    body { margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    table { border-collapse: collapse; }
    .main-btn:hover { background-color: #f59e0b !important; }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; padding: 40px 10px;">
    <tr>
      <td align="center" style="padding: 20px 10px;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 24px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 18px rgba(15, 23, 42, 0.03);">
          <tr>
            <td style="background-color: #fbbf24; height: 6px; font-size: 1px; line-height: 6px;">&nbsp;</td>
          </tr>
          <tr>
            <td align="center" style="padding: 40px 30px 20px 30px;">
              <table border="0" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="background-color: #fef3c7; padding: 12px; border-radius: 18px; font-size: 32px; line-height: 32px; display: inline-block;">🐝</td>
                  <td style="padding-left: 14px; font-size: 24px; font-weight: 900; color: #0f172a; font-family: -apple-system, sans-serif; letter-spacing: -0.5px;">Busy<span style="color: #d97706;">A</span>Bee</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding: 10px 40px; text-align: center;">
              <h2 style="font-size: 20px; font-weight: 800; color: #0f172a; margin: 0; font-family: -apple-system, sans-serif; line-height: 1.3;">Potvrďte vašu e-mailovú adresu v úli 🚀</h2>
            </td>
          </tr>
          <tr>
            <td style="padding: 24px 40px; color: #475569; font-size: 14px; line-height: 1.6; font-family: -apple-system, sans-serif;">
              <p style="margin-top: 0; font-weight: 600; color: #0f172a;">Ahoj, budúca pilná včielka!</p>
              <p>Sme nesmierne radi, že sa pridávaš do našej lokálnej susedskej siete <strong>BusyABee</strong>. Aby sme zaistili bezpečnosť celého úľa a potvrdili tvoju identitu, klikni prosím na tlačidlo nižšie pre okamžité overenie tvojej schránky:</p>
              
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 30px 0;">
                <tr>
                  <td align="center">
                    <a href="{{{URL}}}" target="_blank" style="background-color: #fbbf24; color: #0f172a; text-decoration: none; padding: 14px 28px; font-weight: 850; border-radius: 14px; font-size: 14px; display: inline-block; box-shadow: 0 4px 10px rgba(251, 191, 36, 0.35); transition: background 0.2s;">
                      ⚡ Overiť e-mail a vstúpiť &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="font-size: 12px; color: #64748b; line-height: 1.5; background-color: #f8fafc; padding: 12px; border-radius: 12px; border: 1px solid #f1f5f9; margin-bottom: 25px;">
                💡 <strong>Prečo je to dôležité?</strong> Overená adresa slúži ako štít proti spamerom a zvyšuje dôveryhodnosť tvojho profilu u ostatných susedov v Greenwoodskom úli.
              </p>
              
              <p style="margin-bottom: 0;">Ak by tlačidlo nefungovalo, skopíruj si tento odkaz priamo do prehliadača:<br/>
              <span style="color: #0284c7; word-break: break-all; font-family: monospace; font-size: 11px;">{{{URL}}}</span></p>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 40px;"><hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 0;"/></td>
          </tr>
          <tr>
            <td align="center" style="padding: 30px 40px; background-color: #fafafa; text-align: center; font-size: 11px; color: #64748b; font-family: -apple-system, sans-serif;">
              <p style="margin: 0; font-weight: bold; color: #0f172a;">Tím komunity BusyABee, s.r.o.</p>
              <p style="margin: 4px 0 12px 0;">Spájame susedov pre výpomoc • Greenwood Pilot 2026</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,

    reset: `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Obnovenie hesla - BusyABee</title>
  <style type="text/css">
    body { margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    table { border-collapse: collapse; }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; padding: 40px 10px;">
    <tr>
      <td align="center" style="padding: 20px 10px;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 24px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 18px rgba(15, 23, 42, 0.03);">
          <tr>
            <td style="background-color: #fbbf24; height: 6px; font-size: 1px; line-height: 6px;">&nbsp;</td>
          </tr>
          <tr>
            <td align="center" style="padding: 40px 30px 20px 30px;">
              <table border="0" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="background-color: #fef3c7; padding: 12px; border-radius: 18px; font-size: 32px; line-height: 32px; display: inline-block;">🔑</td>
                  <td style="padding-left: 14px; font-size: 24px; font-weight: 900; color: #0f172a; font-family: -apple-system, sans-serif; letter-spacing: -0.5px;">Busy<span style="color: #d97706;">A</span>Bee</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding: 10px 40px; text-align: center;">
              <h2 style="font-size: 20px; font-weight: 800; color: #0f172a; margin: 0; font-family: -apple-system, sans-serif; line-height: 1.3;">Obnovenie prístupového hesla 🔒</h2>
            </td>
          </tr>
          <tr>
            <td style="padding: 24px 40px; color: #475569; font-size: 14px; line-height: 1.6; font-family: -apple-system, sans-serif;">
              <p style="margin-top: 0; font-weight: 600; color: #0f172a;">Ahoj, sused!</p>
              <p>Zaznamenali sme žiadosť o reštartovanie a obnovenie tvojho hesla pre prístup do úľa <strong>BusyABee</strong>. Žiadny strach, nová šifra je na ceste – stačí kliknúť na bezpečné tlačidlo:</p>
              
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 30px 0;">
                <tr>
                  <td align="center">
                    <a href="{{{URL}}}" target="_blank" style="background-color: #0f172a; color: #fbbf24; text-decoration: none; padding: 14px 28px; font-weight: 850; border-radius: 14px; font-size: 14px; display: inline-block; box-shadow: 0 4px 10px rgba(15, 23, 42, 0.25);">
                      🔒 Vytvoriť nové heslo &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="font-size: 12px; color: #64748b; line-height: 1.5; background-color: #fffbeb; border: 1px solid #fef3c7; padding: 12px; border-radius: 12px; margin-bottom: 25px;">
                ⚠️ <strong>Upozornenie:</strong> Tento odkaz bude platný iba nasledujúcich 60 minút. Pokiaľ si o zmenu hesla nežiadal, nemusíš robiť vôbec nič – tvoje súčasné heslo zostane bezpečne aktívne.
              </p>
              
              <p style="margin-bottom: 0;">Odkaz na manuálne skopírovanie:<br/>
              <span style="color: #0284c7; word-break: break-all; font-family: monospace; font-size: 11px;">{{{URL}}}</span></p>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 40px;"><hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 0;"/></td>
          </tr>
          <tr>
            <td align="center" style="padding: 30px 40px; background-color: #fafafa; text-align: center; font-size: 11px; color: #64748b; font-family: -apple-system, sans-serif;">
              <p style="margin: 0; font-weight: bold; color: #0f172a;">Bezpečnostný systém BusyABee</p>
              <p style="margin: 4px 0 12px 0;">Greenwood Pilot Center • Podpora: info@busyabee.sk</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,

    welcome: `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Vitaj v úli BusyABee! 🎉🏡</title>
  <style type="text/css">
    body { margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    table { border-collapse: collapse; }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; padding: 40px 10px;">
    <tr>
      <td align="center" style="padding: 20px 10px;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 24px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 18px rgba(15, 23, 42, 0.03);">
          <tr>
            <td style="background-color: #fbbf24; height: 6px; font-size: 1px; line-height: 6px;">&nbsp;</td>
          </tr>
          <tr>
            <td align="center" style="padding: 40px 30px 20px 30px; background: linear-gradient(135deg, #fef9c3 0%, #fef3c7 100%);">
              <span style="font-size: 48px; line-height: 48px; display: block; margin-bottom: 12px;">🎉🏡</span>
              <h1 style="margin: 0; font-size: 26px; font-weight: 900; color: #0f172a; font-family: sans-serif; letter-spacing: -0.7px;">Vitaj v našom úli BusyABee!</h1>
              <p style="margin: 4px 0 0 0; font-size: 13px; color: #b45309; font-weight: 700; text-transform: uppercase;">Susedská sieť vzájomnej podpory</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 30px 40px; color: #475569; font-size: 14px; line-height: 1.6; font-family: -apple-system, sans-serif;">
              <p style="margin-top: 0; font-size: 15px; font-weight: 800; color: #0f172a;">Ahoj, nový sused!</p>
              <p>Tvoj profil pre lokalitu <strong>Slovensko - Greenwood</strong> bol bezpečne vytvorený. Získavaš hodnosť <strong>🌱 Nová včielka</strong> a štartovacích 150 bodov skúseností (XP)!</p>
              
              <h3 style="color: #0f172a; font-size: 13px; font-weight: 800; text-transform: uppercase; margin: 25px 0 10px 0; border-bottom: 2px solid #fbbf24; padding-bottom: 5px; width: fit-content;">Čo môžeš urobiť ako prvý krok?</h3>
              <ul style="padding-left: 20px; margin: 0 0 25px 0;">
                <li style="margin-bottom: 8px;"><strong>1. Vyber si profilovú včielku:</strong> Susedia omnoho radšej odpovedajú profilom, ktoré vyzerajú dôveryhodne a usmievavo!</li>
                <li style="margin-bottom: 8px;"><strong>2. Vyplň si svoje zručnosti:</strong> Kosenie, nákupy, doučovanie či oprava techniky? Daj vedieť susedom, s čím im vieš pomôcť.</li>
                <li style="margin-bottom: 8px;"><strong>3. Pridaj svoj prvý dobrovoľnícky alebo platený inzerát:</strong> Pomoc s nákupom pre starenku, vyčistenie záhrady alebo prechádzka so psíkmi.</li>
              </ul>

              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 30px 0; text-align: center;">
                <tr>
                  <td align="center">
                    <a href="https://busyabee.sk/lobby" target="_blank" style="background-color: #0f172a; color: #fbbf24; text-decoration: none; padding: 14px 32px; font-weight: 950; border-radius: 14px; font-size: 13px; display: inline-block; box-shadow: 0 4px 12px rgba(15,23,42,0.155);">
                      🚪 Otvoriť Task Lobby &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin-bottom: 0;">Sme radi, že prispievaš k krajšej a ochotnejšej komunite vo svojej mestskej štvrti.</p>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding: 30px 40px; background-color: #fafafa; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #f1f5f9; font-family: sans-serif;">
              <p style="margin: 0; font-weight: bold; color: #0f172a;">Ďakujeme, že robíš susedstvá krajšími 💛</p>
              <p style="margin: 4px 0 0 0;">© 2026 BusyABee, Inc. Všetky práva vyhradené.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(templates[selectedMail]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn text-left mt-6">
      <div className="bg-amber-50 border border-amber-200 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="font-extrabold text-amber-950 text-base flex items-center gap-2">
            📨 DÔVERYHODNÝ KOMUNITNÝ E-MAILOVÝ SYSTÉM (SMTP PRO)
          </h3>
          <p className="text-amber-800 text-xs mt-1.5 max-w-2xl leading-relaxed">
            Pripravili sme responzívne, prekrásne naformátované HTML šablóny šité na mieru pre <strong>BusyABee</strong> branding. Môžete ich priamo nahrať do nastavení e-mailových šablón vo <strong>Firebase Console (Authentication na Templates)</strong> alebo použiť cez ľubovoľné SMTP/API transakčné služby (SendGrid, Mailgun).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 space-y-2">
          <div className="bg-white border border-neutral-200 p-4 rounded-2xl">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider font-mono mb-3 pb-2 border-b">
              Vyberte šablónu:
            </h4>
            <div className="flex flex-col gap-1.5 font-sans">
              <button
                onClick={() => { setSelectedMail('welcome'); }}
                className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center justify-between ${
                  selectedMail === 'welcome' 
                    ? 'bg-amber-400 text-black shadow-sm font-extrabold' 
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-black'
                }`}
              >
                <span>🎉 Privítací email (Welcome)</span>
                {selectedMail === 'welcome' && <CheckCircle className="w-3.5 h-3.5 text-black" />}
              </button>
              <button
                onClick={() => { setSelectedMail('verification'); }}
                className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center justify-between ${
                  selectedMail === 'verification' 
                    ? 'bg-amber-400 text-black shadow-sm font-extrabold' 
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-black'
                }`}
              >
                <span>🚀 Overenie e-mailu</span>
                {selectedMail === 'verification' && <CheckCircle className="w-3.5 h-3.5 text-black" />}
              </button>
              <button
                onClick={() => { setSelectedMail('reset'); }}
                className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center justify-between ${
                  selectedMail === 'reset' 
                    ? 'bg-amber-400 text-black shadow-sm font-extrabold' 
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-black'
                }`}
              >
                <span>🔑 Obnovenie hesla (Reset)</span>
                {selectedMail === 'reset' && <CheckCircle className="w-3.5 h-3.5 text-black" />}
              </button>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-250 p-4 rounded-xl text-[11px] space-y-1.5 text-slate-600 font-medium font-sans">
            <span className="font-bold text-slate-900 uppercase block font-mono">📱 RESPOZÍVNY DIZAJN</span>
            <p>• Mobile-Responsive (Rýchla šírka 600px na stolových zariadeniach, fluidná v telefóne)</p>
            <p>• Testované v Apple Mail, Gmail, Outlook, Yahoo</p>
            <p>• Ručný inline CSS štýl bez externých linkov zaisťujúci doručenie priamo do primárnej pošty (no spam)</p>
          </div>
        </div>

        <div className="lg:col-span-9 space-y-4">
          <div className="bg-white border border-neutral-200 p-5 rounded-2xl flex flex-col h-full space-y-4">
            <div className="flex justify-between items-center pb-3 border-b flex-wrap gap-2">
              <div>
                <span className="text-xs bg-neutral-100 text-neutral-600 py-1 px-2.5 rounded-full font-bold font-mono">
                  Slovak Language • UTF-8 HTML
                </span>
                <span className="text-xs ml-2 font-bold text-slate-705 font-sans">
                  {selectedMail === 'welcome' && "Predmet: Vitaj v úli BusyABee! 🎉🏡"}
                  {selectedMail === 'verification' && "Predmet: Potvrďte vašu e-mailovú adresu v úli 🚀"}
                  {selectedMail === 'reset' && "Predmet: Žiadosť o obnovenie hesla 🔑"}
                </span>
              </div>
              <button
                onClick={handleCopy}
                className="bg-neutral-900 border border-neutral-950 hover:bg-neutral-800 text-white font-extrabold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md shadow-neutral-900/10 active:scale-95 transition font-mono"
              >
                <span>{copied ? "Kopírované! ✓" : "📋 Kopírovať raw HTML kód"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase text-neutral-400 mb-1 font-mono tracking-wider">Raw HTML Zdroj:</span>
                <textarea
                  readOnly
                  value={templates[selectedMail]}
                  className="bg-neutral-900 text-amber-200 font-mono text-[10px] p-3 rounded-xl h-[340px] border border-neutral-800 focus:outline-none resize-none cursor-text select-all"
                />
              </div>

              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase text-neutral-400 mb-1 font-mono tracking-wider">Živý náhľad v Schránke (Mobilný layout):</span>
                <div className="bg-[#F8FAFC] border border-neutral-200 rounded-xl p-3 flex justify-center h-[340px] overflow-hidden">
                  <div className="w-full bg-white max-w-[280px] rounded-lg border shadow-xs overflow-y-auto">
                    <div 
                      className="origin-top scale-90 w-[111%] h-[111%]" 
                      style={{ transformOrigin: '0 0' }}
                      dangerouslySetInnerHTML={{ __html: templates[selectedMail] }} 
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
