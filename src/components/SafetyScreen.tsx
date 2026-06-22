/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { COMMUNITY_GUIDELINES, FAQ_ITEMS } from '../mockData';
import { ShieldCheck, AlertTriangle, Check, BookOpen, Clock, Heart, LifeBuoy } from 'lucide-react';

interface SafetyScreenProps {
  onAddTicket: (subject: string, desc: string, category: string) => void;
  onAddReport: (reportedName: string, reason: string, details: string) => void;
}

export default function SafetyScreen({ onAddTicket, onAddReport }: SafetyScreenProps) {
  const [safetyTab, setSafetyTab] = useState<'guidelines' | 'faq' | 'support' | 'report'>('guidelines');
  
  // Support state
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');
  const [ticketCat, setTicketCat] = useState('Technická chyba');
  const [ticketSuccess, setTicketSuccess] = useState(false);

  // Violations state
  const [reportedName, setReportedName] = useState('');
  const [reportReason, setReportReason] = useState('Komerčná reklama / MLM');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketDesc.trim()) return;

    onAddTicket(ticketSubject.trim(), ticketDesc.trim(), ticketCat);
    setTicketSubject('');
    setTicketDesc('');
    setTicketSuccess(true);
    setTimeout(() => setTicketSuccess(false), 3000);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportedName.trim() || !reportDetails.trim()) return;

    onAddReport(reportedName.trim(), reportReason, reportDetails.trim());
    setReportedName('');
    setReportDetails('');
    setReportSuccess(true);
    setTimeout(() => setReportSuccess(false), 3000);
  };

  return (
    <div className="space-y-4 text-neutral-800 text-left animate-fadeIn">
      
      {/* SHIELD HEADER */}
      <div className="bg-neutral-900 text-white rounded-2xl p-4 flex items-center gap-3 border shadow-sm relative overflow-hidden">
        <div className="absolute right-0 bottom-0 text-7xl opacity-5 select-none font-sans">🛡️</div>
        
        <div className="p-2 bg-yellow-400 text-black rounded-xl flex-shrink-0 animate-pulse">
          <ShieldCheck className="w-5 h-5 text-neutral-950" />
        </div>
        <div>
          <h3 className="font-extrabold text-sm text-white font-display">Bezpečnostný štít & Podpora</h3>
          <p className="text-[10px] text-neutral-400 leading-tight">Udržujeme našu susedskú sieť bezpečnú, čistú a férovú.</p>
        </div>
      </div>

      {/* FILTER BUTTONS */}
      <div className="bg-neutral-100 p-1.5 rounded-xl grid grid-cols-4 gap-1.5 text-center text-[10.5px] font-bold">
        {[
          { id: 'guidelines', label: '📖 Kódex' },
          { id: 'faq', label: '❓ Otázky' },
          { id: 'support', label: '🛠️ Podpora' },
          { id: 'report', label: '🚨 Nahlásiť' }
        ].map(btn => (
          <button
            key={btn.id}
            onClick={() => setSafetyTab(btn.id as any)}
            className={`p-2 rounded-lg cursor-pointer transition ${
              safetyTab === btn.id ? 'bg-white shadow-xs text-neutral-950' : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* SUB-VIEW 1: GUIDELINES (Susedský Kódex) */}
      {safetyTab === 'guidelines' && (
        <div className="space-y-3">
          {COMMUNITY_GUIDELINES.map((guide, i) => (
            <div key={i} className="bg-white p-3.5 rounded-2xl border border-neutral-150 space-y-1.5 text-left">
              <h4 className="font-extrabold text-xs text-neutral-950 flex items-center gap-1.5 font-display">
                {guide.title}
              </h4>
              <p className="text-[10.5px] text-neutral-500 leading-relaxed font-sans">{guide.desc}</p>
            </div>
          ))}
          
          <div className="bg-yellow-50 text-[10px] text-yellow-850 p-3 rounded-xl border leading-relaxed flex gap-2 items-start shadow-2xs font-mono">
            <span>💡</span>
            <p className="leading-normal">
              <strong>Prehrešky voči pravidlám:</strong> Spam, drahé komerčné ponuky a neslušné správanie vedú k zníženiu kredibility suseda až k trvalému zabanovaniu (zrušeniu registrácie).
            </p>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: FAQ SYSTEM */}
      {safetyTab === 'faq' && (
        <div className="space-y-3 text-left">
          {FAQ_ITEMS.map((faq, i) => (
            <div key={i} className="bg-white p-3.5 border rounded-2xl space-y-1.5 shadow-2xs">
              <h4 className="font-extrabold text-xs text-neutral-950 font-display flex items-start gap-1">
                <span>🐝</span>
                <span>{faq.q}</span>
              </h4>
              <p className="text-[10.5px] text-neutral-500 font-sans leading-relaxed pt-1 border-t border-neutral-100 italic pl-5">
                "{faq.a}"
              </p>
            </div>
          ))}
        </div>
      )}

      {/* SUB-VIEW 3: SUPPORT TICKET CREATION */}
      {safetyTab === 'support' && (
        <form onSubmit={handleSupportSubmit} className="bg-white border rounded-2xl p-4 space-y-4 text-xs font-sans">
          <div>
            <h4 className="font-extrabold text-neutral-950 text-sm font-display pb-2 border-b">
              🛠️ Odoslanie požiadavky na podporu
            </h4>
            <p className="text-[10px] text-neutral-400 mt-1">Nezrovnalosti, otázky, technické výpadky alebo požiadavky na administrátora.</p>
          </div>

          {ticketSuccess && (
            <div className="p-3 bg-emerald-50 text-emerald-800 text-[10.5px] font-bold rounded-xl border border-emerald-200 text-center flex items-center justify-center gap-1.5 animate-pulse">
              <Check className="w-4 h-4" /> Vaša požiadavka bola zaznamenaná! Odpovieme vám v správach.
            </div>
          )}

          <div className="space-y-3 text-neutral-800">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] font-bold font-mono uppercase text-neutral-400 block mb-1">Kategória prehrešku</label>
                <select
                  value={ticketCat}
                  onChange={(e) => setTicketCat(e.target.value)}
                  className="bg-neutral-50 border rounded-xl p-2.5 w-full text-xs font-semibold focus:outline-none"
                >
                  <option value="Technická chyba">Technická chyba</option>
                  <option value="Návrh na vylepšenie">Návrh na vylepšenie</option>
                  <option value="Otázka k úrovniam">Otázka k úrovniam</option>
                  <option value="Iné">Iné</option>
                </select>
              </div>

              <div>
                <label className="text-[9px] font-bold font-mono uppercase text-neutral-400 block mb-1">Predmet požiadavky</label>
                <input
                  type="text"
                  required
                  placeholder="Napr. Preklep v názve lokality..."
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="bg-neutral-50 border rounded-xl p-2.5 w-full text-xs focus:outline-none focus:border-yellow-400"
                />
              </div>
            </div>

            <div>
              <label className="text-[9px] font-bold font-mono uppercase text-neutral-400 block mb-1">Podrobný opis chyby</label>
              <textarea
                required
                rows={3}
                placeholder="Popíšte situáciu tak podrobne, ako je možné..."
                value={ticketDesc}
                onChange={(e) => setTicketDesc(e.target.value)}
                className="bg-neutral-50 border rounded-xl p-3 w-full text-xs focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-neutral-900 hover:bg-neutral-850 text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer"
          >
            Odoslať nahlásenie chyby &rarr;
          </button>
        </form>
      )}

      {/* SUB-VIEW 4: ABUSE REPORT VIOLATION */}
      {safetyTab === 'report' && (
        <form onSubmit={handleReportSubmit} className="bg-white border text-xs rounded-2xl p-4 space-y-4 font-sans">
          <div>
            <h4 className="font-extrabold text-neutral-950 text-sm font-display pb-2 border-b flex items-center gap-1 text-rose-600">
              <AlertTriangle className="w-4 h-4 fill-rose-650 text-rose-500 animate-bounce" /> Nahlásiť nevhodné správanie
            </h4>
            <p className="text-[10px] text-neutral-400 mt-1">Nahláste inzerát alebo susedský profil, ktorý porušuje pravidlá siete.</p>
          </div>

          {reportSuccess && (
            <div className="p-3 bg-rose-50 text-rose-800 text-[10.5px] font-bold rounded-xl border border-rose-200 text-center flex items-center justify-center gap-1.5 animate-pulse">
              <Check className="w-4 h-4" /> Nahlásenie bolo úspešne odovzdané moderátorom! Ďakujeme za ochranu úľa.
            </div>
          )}

          <div className="space-y-3 text-neutral-800">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] font-bold font-mono uppercase text-neutral-400 block mb-1">Meno užívateľa / inzerát</label>
                <input
                  type="text"
                  required
                  placeholder="Napr. Peter K., Inzerát sťahovanie..."
                  value={reportedName}
                  onChange={(e) => setReportedName(e.target.value)}
                  className="bg-neutral-50 border rounded-xl p-2.5 w-full text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold font-mono uppercase text-neutral-400 block mb-1">Hlavný dôvod žaloby</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="bg-neutral-50 border rounded-xl p-2.5 w-full text-xs font-semibold focus:outline-none"
                >
                  <option value="Komerčná reklama / MLM">Komerčná reklama / MLM</option>
                  <option value="Urážlivé správanie pod kapotou">Urážlivé správanie</option>
                  <option value="Podvodná / podivná výmena">Podvodná výmena</option>
                  <option value="Iné hrozby">Iné hrozby / Hazard</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[9px] font-bold font-mono uppercase text-neutral-400 block mb-1">Dôkazy predložené moderátorom</label>
              <textarea
                required
                rows={3}
                placeholder="Uveďte presné textové fragmenty z chatu alebo podrobné okolnosti správania pomocníka..."
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                className="bg-neutral-50 border rounded-xl p-3 w-full text-xs focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1"
          >
            Nahlásiť porušenie kódexu
          </button>
        </form>
      )}

    </div>
  );
}
