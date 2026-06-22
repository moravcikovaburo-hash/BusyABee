/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Elegant SVG renderer for original BusyBee avatars.
 * Supports standard URLs (uploads/unsplash) as fallback.
 */

import React from 'react';

export interface BusyBeePreset {
  id: string;
  name: string;
  desc: string;
  emoji: string;
  color: 'amber' | 'emerald' | 'blue';
  gradient: string;
}

export const BUSYBEE_PRESETS: BusyBeePreset[] = [
  { id: 'helper', name: '🐝 Pomocník', desc: 'Susedské drobné pomoci, nákupy doručenie balíkov a nosenie potravín.', emoji: '🐝', color: 'blue', gradient: 'from-blue-300 to-teal-205' },
  { id: 'neighbor', name: '🏡 Sused', desc: 'Aktívny sused vo vchode, stará sa o poriadok a spoločné komunitné bývanie.', emoji: '🏡', color: 'emerald', gradient: 'from-teal-300 to-yellow-250' },
  { id: 'garden', name: '🌱 Záhradník', desc: 'Kosenie trávnika, starostlivosť o záhradu, výsadba a prebytky.', emoji: '🌱', color: 'emerald', gradient: 'from-emerald-400 via-teal-300 to-yellow-250' },
  { id: 'handy', name: '🔧 Majster', desc: 'Drobné domáce práce, sťahovanie nábytku, vŕtanie a technické opravy.', emoji: '🔧', color: 'blue', gradient: 'from-blue-400 via-sky-300 to-amber-300' },
  { id: 'elite', name: '⭐ Aktívny Bee', desc: 'Skúsený a neúnavný pomocník s tými najlepšími susedskými hodnoteniami.', emoji: '⭐', color: 'amber', gradient: 'from-yellow-400 via-amber-300 to-yellow-500' }
];

interface BeeAvatarProps {
  avatarIdOrUrl: string;
  size?: number;
  className?: string;
  onClick?: () => void;
}

export default function BeeAvatarRenderer({
  avatarIdOrUrl,
  size = 64,
  className = '',
  onClick
}: BeeAvatarProps) {
  // If it's a URL, return image
  const isUrl = avatarIdOrUrl.startsWith('http') || avatarIdOrUrl.startsWith('data:') || avatarIdOrUrl.includes('/');
  
  if (isUrl) {
    return (
      <img
        src={avatarIdOrUrl}
        alt="Susedský profil"
        onClick={onClick}
        referrerPolicy="no-referrer"
        style={{ width: size, height: size }}
        className={`rounded-full object-cover shadow-sm bg-white border border-neutral-200 shrink-0 ${onClick ? 'cursor-pointer hover:opacity-90 active:scale-95 transition' : ''} ${className}`}
      />
    );
  }

  // Otherwise treat as preset ID
  const preset = BUSYBEE_PRESETS.find(p => p.id === avatarIdOrUrl) || BUSYBEE_PRESETS[13]; // fallback to neighbor bee
  
  // Custom colors for backgrounds matching three main groups
  let bgGradient = 'bg-gradient-to-br from-blue-105 via-sky-200 to-slate-105 border-blue-400';
  if (preset.color === 'amber') {
    bgGradient = 'bg-gradient-to-br from-amber-250 via-yellow-200 to-orange-200 border-amber-400';
  } else if (preset.color === 'emerald') {
    bgGradient = 'bg-gradient-to-br from-emerald-100 via-teal-200 to-emerald-205 border-emerald-400';
  }

  return (
    <div
      onClick={onClick}
      style={{ width: size, height: size }}
      className={`relative rounded-full aspect-square flex items-center justify-center shrink-0 border-2 select-none overflow-hidden ${bgGradient} ${onClick ? 'cursor-pointer hover:opacity-95 active:scale-95 hover:scale-103 transition' : ''} ${className}`}
      title={preset.name}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-[90%] h-[90%]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Antennas */}
        <path d="M42 22C40 16 34 14 34 14" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="34" cy="14" r="2.5" fill="#1E293B" />
        <path d="M58 22C60 16 66 14 66 14" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="66" cy="14" r="2.5" fill="#1E293B" />

        {/* Wings */}
        <ellipse cx="32" cy="36" rx="13" ry="7" transform="rotate(-30 32 36)" fill="#E0F2FE" fillOpacity="0.85" stroke="#38BDF8" strokeWidth="1.5" />
        <ellipse cx="68" cy="36" rx="13" ry="7" transform="rotate(30 68 36)" fill="#E0F2FE" fillOpacity="0.85" stroke="#38BDF8" strokeWidth="1.5" />

        {/* Bee body (stripes) */}
        <circle cx="50" cy="56" r="23" fill="#FBBF24" stroke="#1E293B" strokeWidth="2.5" />
        {/* Curved Stripes */}
        <path d="M33 46C41 50 59 50 67 46" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M29 56C39 61 61 61 71 56" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <path d="M33 66C41 71 59 71 67 66" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" fill="none" />

        {/* Cute Head */}
        <circle cx="50" cy="34" r="15" fill="#FBBF24" stroke="#1E293B" strokeWidth="2.5" />

        {/* Eyes */}
        <circle cx="45" cy="32" r="2" fill="#1E293B" />
        <circle cx="55" cy="32" r="2" fill="#1E293B" />

        {/* Happy Cheeks blushing */}
        <circle cx="41" cy="36" r="2" fill="#F87171" fillOpacity="0.7" />
        <circle cx="59" cy="36" r="2" fill="#F87171" fillOpacity="0.7" />

        {/* Tiny sweet smile */}
        <path d="M47 37C48.5 39 51.5 39 53 37" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        
        {/* Mini customized role hat or detail */}
        {preset.id === 'queen' && (
          <path d="M43 21 L50 14 L57 21" stroke="#D97706" strokeWidth="2.5" fill="#FBBF24" strokeLinejoin="round" />
        )}
      </svg>

      {/* Elegant overlay badge inside container indicating their profession/character icon */}
      <span className="absolute bottom-0.5 right-0.5 bg-white border border-neutral-250 shadow-3xs rounded-full w-4.5 h-4.5 flex items-center justify-center text-[9px] font-bold">
        {preset.emoji}
      </span>
    </div>
  );
}
