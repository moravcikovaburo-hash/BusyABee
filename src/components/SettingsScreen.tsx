/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User } from '../types';
import { Settings, Bell, Lock, Volume2, Globe, Heart, Trash2, Check } from 'lucide-react';

interface SettingsScreenProps {
  currentUser: User;
  setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
  onSignOut: () => void;
  onToggleMode?: () => void;
}

export default function SettingsScreen({ currentUser, setCurrentUser, onSignOut, onToggleMode }: SettingsScreenProps) {
  const [notifSound, setNotifSound] = useState(true);
  const [notifMessage, setNotifMessage] = useState(true);
  const [notifXP, setNotifXP] = useState(true);
  const [notifBadge, setNotifBadge] = useState(true);
  const [privacyProfile, setPrivacyProfile] = useState(false); // Privatna včielka
  
  const [themeMode, setThemeMode] = useState<'light' | 'yellow' | 'dark'>('yellow');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [editName, setEditName] = useState(currentUser.name);
  const [editEmail, setEditEmail] = useState(currentUser.email);
  const [editLocation, setEditLocation] = useState(currentUser.location);

  // New password state
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Password requirements checks
  const hasMinLength = newPassword.length >= 8;
  const hasDigit = /[0-9]/.test(newPassword);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':",\.\\/<>\?|]/.test(newPassword);
  const isPasswordValid = !newPassword || (hasMinLength && hasDigit && hasSpecial);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPasswordValid) {
      setPasswordError('Heslo nespĺňa bezpečnostné požiadavky.');
      return;
    }
    
    setCurrentUser(prev => ({
      ...prev,
      name: editName,
      email: editEmail,
      location: editLocation
    }));
    setNewPassword(''); // Clear after saving
    setPasswordError('');
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  return (
    <div className="space-y-4 text-neutral-800 text-left animate-fadeIn">
      
      <div className="bg-white border rounded-2xl p-4 space-y-4 shadow-3xs">
        <h3 className="font-extrabold text-sm text-neutral-950 font-display pb-2 border-b flex items-center gap-2">
          <Settings className="w-4 h-4 text-neutral-500 animate-spin" /> Nastavenia Aplikácie BusyABee
        </h3>

        {saveSuccess && (
          <div className="p-2.5 bg-emerald-50 text-emerald-800 text-[10.5px] font-bold rounded-xl border border-emerald-200 text-center flex items-center justify-center gap-1.5 animate-pulse">
            <Check className="w-4.5 h-4.5" /> Zmeny boli úspešne uložené do vášho profilu!
          </div>
        )}

        <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
          
          {/* LOCALITY / LOKALITA */}
          <div>
            <label className="text-[9px] font-bold font-mono uppercase text-neutral-400 block mb-1">Moja Mestská Časť (Lokalita)</label>
            <input
              type="text"
              required
              value={editLocation}
              onChange={(e) => setEditLocation(e.target.value)}
              className="w-full bg-neutral-50 border rounded-xl p-2.5 text-xs text-neutral-800 font-medium focus:outline-none focus:border-yellow-400"
              placeholder="Napr. Bratislava - Ružinov, Petržalka..."
            />
          </div>

          {/* PERSONAL INFO / OSOBNÉ ÚDAJE */}
          <div className="space-y-2">
            <span className="text-[9px] font-bold font-mono uppercase text-neutral-400 block pb-1 border-b">
              👤 Osobné údaje
            </span>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] font-bold font-mono uppercase text-neutral-400 block mb-1">Celé Meno / Prezývka</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-neutral-50 border rounded-xl p-2.5 text-xs text-neutral-800 font-semibold focus:outline-none focus:border-yellow-400"
                />
              </div>

              <div>
                <label className="text-[9px] font-bold font-mono uppercase text-neutral-400 block mb-1">E-mailová adresa</label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-neutral-50 border rounded-xl p-2.5 text-xs text-neutral-805 focus:outline-none focus:border-yellow-400"
                />
              </div>
            </div>
          </div>

          {/* SECURE PASSWORD CHANGE / ZMENA HESLA */}
          <div className="space-y-2">
            <span className="text-[9px] font-bold font-mono uppercase text-neutral-400 block pb-1 border-b">
              🛡️ Bezpečné heslo (Zmena prístupu)
            </span>

            <div>
              <label className="text-[9.5px] font-bold text-neutral-600 block mb-1">Zadajte nové, silnejšie heslo</label>
              <input
                type="password"
                placeholder="Ponechajte prázdne pre zachovanie"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-neutral-50 border rounded-xl p-2.5 text-xs text-neutral-800 focus:outline-none focus:border-yellow-400"
              />
            </div>

            {newPassword && (
              <div className="bg-amber-50/20 p-2.5 rounded-xl border border-yellow-200/50 space-y-1.5 animate-fadeIn">
                <p className="text-[8.5px] font-black font-mono text-amber-700 uppercase">Kontrola zabezpečenia hesla:</p>
                <div className="space-y-1 text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs">{hasMinLength ? '✅' : '❌'}</span>
                    <span className={hasMinLength ? 'text-emerald-700 font-bold' : 'text-neutral-500 font-medium'}>
                      Minimálne 8 znakov (teraz: {newPassword.length})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs">{hasDigit ? '✅' : '❌'}</span>
                    <span className={hasDigit ? 'text-emerald-700 font-bold' : 'text-neutral-500 font-medium'}>
                      Aspoň jedno číslo (0-9)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs">{hasSpecial ? '✅' : '❌'}</span>
                    <span className={hasSpecial ? 'text-emerald-700 font-bold' : 'text-neutral-500 font-medium'}>
                      Aspoň jeden špeciálny znak (!@#$%^&*)
                    </span>
                  </div>
                </div>
              </div>
            )}

            {passwordError && (
              <p className="text-rose-600 text-[10px] font-bold animate-pulse">{passwordError}</p>
            )}
          </div>

          {/* OZNÁMENIA ACCORDION */}
          <div className="space-y-2">
            <span className="text-[9px] font-bold font-mono uppercase text-neutral-400 block pb-1 border-b">
              🔔 Nastavenia Notifikácií
            </span>

            <div className="space-y-2.5">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-bold text-neutral-800 text-[11px]">Susedské nové správy</p>
                  <p className="text-[9px] text-neutral-400">Doručiť upozornenie hneď, ako mi niekto napíše do chatu.</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifMessage}
                  onChange={(e) => setNotifMessage(e.target.checked)}
                  className="w-4 h-4 text-yellow-500 rounded focus:ring-yellow-400"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-bold text-neutral-800 text-[11px]">Pripísanie bodov (XP)</p>
                  <p className="text-[9px] text-neutral-400">Oznam o udelení alebo odobratí bodov skúseností od susedov.</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifXP}
                  onChange={(e) => setNotifXP(e.target.checked)}
                  className="w-4 h-4 text-yellow-500 rounded focus:ring-yellow-400"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-bold text-neutral-800 text-[11px]">Získané odznaky</p>
                  <p className="text-[9px] text-neutral-400">Oznámenie o odomknutí nových achievementov a medailí dňa.</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifBadge}
                  onChange={(e) => setNotifBadge(e.target.checked)}
                  className="w-4 h-4 text-yellow-500 rounded focus:ring-yellow-400"
                />
              </label>
            </div>
          </div>

          {/* SYSTEM PREFERENCES */}
          <div className="space-y-2">
            <span className="text-[9px] font-bold font-mono uppercase text-neutral-400 block pb-1 border-b">
              🔊 Systémové predvoľby
            </span>

            <div className="space-y-2.5">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-bold text-neutral-800 text-[11px]">Zvukové efekty včielok</p>
                  <p className="text-[9px] text-neutral-400">Prehrávať jemné bzučanie a zvuky pri úspešných výmenách.</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifSound}
                  onChange={(e) => setNotifSound(e.target.checked)}
                  className="w-4 h-4 text-yellow-500 rounded focus:ring-yellow-400"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-bold text-neutral-800 text-[11px]">Súkromná vizitka (Anonymná Včela)</p>
                  <p className="text-[9px] text-neutral-400">Skryť môj profil z verejného susedského adresára.</p>
                </div>
                <input
                  type="checkbox"
                  checked={privacyProfile}
                  onChange={(e) => setPrivacyProfile(e.target.checked)}
                  className="w-4 h-4 text-yellow-500 rounded"
                />
              </label>
            </div>
          </div>

          {/* VZHLAD PALETTE */}
          <div className="space-y-2">
            <span className="text-[9px] font-bold font-mono uppercase text-neutral-400 block pb-1 border-b">
              🎨 Vzhľad / Farebná Téma Úľa
            </span>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setThemeMode('yellow')}
                className={`p-2 rounded-xl text-center border text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  themeMode === 'yellow' ? 'bg-yellow-105 border-yellow-400 text-yellow-950 font-black ring-2 ring-yellow-400/25' : 'bg-neutral-50 text-neutral-600'
                }`}
              >
                <span>🐝</span>
                BusyABee Žltá
              </button>

              <button
                type="button"
                onClick={() => setThemeMode('light')}
                className={`p-2 rounded-xl text-center border text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  themeMode === 'light' ? 'bg-white border-neutral-400 text-neutral-900 font-extrabold shadow-3xs' : 'bg-neutral-50 text-neutral-600'
                }`}
              >
                <span>⚪</span>
                Smerná Svetlá
              </button>

              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                className={`p-2 rounded-xl text-center border text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  themeMode === 'dark' ? 'bg-neutral-900 border-neutral-950 text-white font-extrabold shadow-3xs' : 'bg-neutral-50 text-neutral-600'
                }`}
              >
                <span>⚫</span>
                Tmavá Nočná
              </button>
            </div>
          </div>

          {/* JAZYK */}
          <div className="bg-neutral-50 p-3 rounded-xl border flex items-center justify-between text-neutral-500">
            <div className="flex items-center gap-2">
              <Globe className="w-4.5 h-4.5 text-neutral-400" />
              <div>
                <p className="font-bold text-[10.5px] text-neutral-700">Domyseľný jazyk prekladov</p>
                <p className="text-[8.5px] text-neutral-450">Všetky inzeráty a texty sú zamerané na slovenskú komunitu.</p>
              </div>
            </div>
            
            <span className="text-[10px] font-bold text-neutral-800 bg-neutral-200 px-2 py-0.5 rounded-full">
              Slovensky (SK)
            </span>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              type="submit"
              disabled={!isPasswordValid || !editName || !editEmail}
              className="w-full bg-yellow-400 hover:bg-yellow-500 disabled:opacity-40 disabled:cursor-not-allowed text-neutral-950 font-bold py-2.5 rounded-xl text-xs transition cursor-pointer"
            >
              Uložiť nastavenia účtu
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="w-full bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold py-2 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Odhlásiť sa a Vyčistiť cache
            </button>

            {onToggleMode && (
              <button
                type="button"
                onClick={onToggleMode}
                className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-2 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5 mt-1"
              >
                <span>💡</span> Otvoriť Co-Founder Workbench
              </button>
            )}
          </div>

        </form>

      </div>

    </div>
  );
}
