/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface MascotProps {
  className?: string;
  text?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  chatBubble?: boolean;
}

export default function Mascot({ className = '', text, size = 'md', chatBubble = true }: MascotProps) {
  // Generated mascot image path
  const mascotUrl = '/src/assets/images/busybee_new_mascot_1781805246470.jpg';

  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-20 h-20',
    lg: 'w-32 h-32 md:w-36 md:h-36',
    xl: 'w-44 h-44 md:w-48 md:h-48'
  };

  // Fun slovak bee wisdom quotes if text is not provided
  const beeWisdom = [
    "Usilovná včelička sladký medík dáva!",
    "Spolu dokážeme postaviť ten najkrajší úľ v okolí.",
    "Potrebujete s niečím helfnúť? Naši susedia sú tu pre vás!",
    "Malá pomoc pre druhého je veľkým darom pre celú komunitu.",
    "Bzučíme radosťou, keď si susedia pomáhajú bez provízií!"
  ];

  const randomQuote = React.useMemo(() => {
    const idx = Math.floor(Math.random() * beeWisdom.length);
    return beeWisdom[idx];
  }, []);

  const message = text || randomQuote;

  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`}>
      <div className="relative group">
        {/* Glow effect */}
        <div className="absolute inset-0 bg-yellow-400 rounded-full blur-md opacity-20 group-hover:opacity-40 transition-all duration-300"></div>
        <img
          src={mascotUrl}
          alt="BusyBee Mascot"
          className={`${sizeClasses[size]} rounded-full object-cover border-4 border-yellow-400 shadow-xl relative z-10 hover:scale-105 transition-transform duration-300`}
          onError={(e) => {
            // Fallback to high quality vector cartoon emoji stylized representation if image fails
            e.currentTarget.style.display = 'none';
            const fallback = e.currentTarget.nextElementSibling as HTMLElement;
            if (fallback) fallback.style.display = 'flex';
          }}
        />
        {/* SVG Fallback */}
        <div
          style={{ display: 'none' }}
          className={`${sizeClasses[size]} rounded-full bg-amber-100 border-4 border-yellow-400 items-center justify-center text-5xl relative z-10 shadow-xl`}
        >
          🐝
        </div>
      </div>

      {chatBubble && (
        <div className="mt-3 relative max-w-xs bg-amber-50 border border-yellow-300 rounded-2xl p-3 shadow-sm animate-fadeIn">
          {/* Bubble peak */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-amber-50 border-t border-l border-yellow-300 rotate-45"></div>
          <p className="text-xs text-amber-900 font-medium font-sans relative z-10 leading-relaxed italic">
            "{message}"
          </p>
        </div>
      )}
    </div>
  );
}
