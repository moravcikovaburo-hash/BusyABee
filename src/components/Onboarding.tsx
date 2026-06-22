/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, BeeLevel, Hive, PopulationBracket } from '../types';
import { auth } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification, signInAnonymously, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getUserProfile, saveUserProfile, saveHive } from '../services/firebaseService';
import Mascot from './Mascot';
import { Sparkles, ArrowRight, Check, MapPin, User as UserIcon, BookOpen, Heart, ArrowLeft, Lightbulb, Globe, Building } from 'lucide-react';
import busybeeMascot from '../assets/images/busybee_mascot_1781800838878.jpg';
import busybeeNewMascot from '../assets/images/busybee_new_mascot_1781805246470.jpg';

// Import our beautiful custom-generated bee profile presets 
import beeAvatar1 from '../assets/images/cute_bee_worker_1781885678575.jpg';
import beeAvatar2 from '../assets/images/cute_bee_happy_1781885694645.jpg';
import beeAvatar3 from '../assets/images/cute_bee_queen_1781885710111.jpg';
import beeAvatar4 from '../assets/images/cute_bee_intelligent_1781885726820.jpg';
import beeAvatar5 from '../assets/images/cute_bee_pilot_1781885867623.jpg';
import beeAvatar6 from '../assets/images/cute_bee_builder_1781885885575.jpg';
import beeAvatar7 from '../assets/images/cute_bee_gardener_1781885899683.jpg';
import beeAvatar8 from '../assets/images/cute_bee_baker_1781885913451.jpg';

// Gentle custom Web Audio API synthesizer for the bee buzzing sound
export const playBeeBuzzSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // Create nodes
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const biquadFilter = ctx.createBiquadFilter();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(135, ctx.currentTime); // base pitch of big cozy bumblebee (135Hz)
    osc.frequency.exponentialRampToValueAtTime(175, ctx.currentTime + 0.6); // slight sweep upward
    
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(137, ctx.currentTime); // detuned second harmonic
    osc2.frequency.exponentialRampToValueAtTime(177, ctx.currentTime + 0.6);
    
    // Lowpass filter for warm, safe muffled buzzer sound
    biquadFilter.type = 'lowpass';
    biquadFilter.frequency.setValueAtTime(260, ctx.currentTime);
    biquadFilter.frequency.linearRampToValueAtTime(320, ctx.currentTime + 0.3);
    biquadFilter.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.6);
    
    // Volume envelope (fade-in, tremolo wing flutters, fade-out)
    gainNode.gain.setValueAtTime(0.001, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.12);
    
    // Quick wing flutter gain modulator
    const modGain = ctx.createGain();
    const modOsc = ctx.createOscillator();
    modOsc.frequency.value = 26; // 26 wingflaps per sec tremolo
    modGain.gain.value = 0.05;
    modOsc.connect(modGain);
    modGain.connect(gainNode.gain);
    modOsc.start();
    
    gainNode.gain.setValueAtTime(0.12, ctx.currentTime + 0.45);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    
    // Connections
    osc.connect(biquadFilter);
    osc2.connect(biquadFilter);
    biquadFilter.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    // Start & stop schedule
    osc.start();
    osc2.start();
    osc.stop(ctx.currentTime + 0.65);
    osc2.stop(ctx.currentTime + 0.65);
    
    setTimeout(() => {
      ctx.close();
    }, 800);
  } catch (e) {
    console.log('Audio Context playback bypassed:', e);
  }
};

interface OnboardingProps {
  onComplete: (user: User) => void;
  hives: Hive[];
  setHives: React.Dispatch<React.SetStateAction<Hive[]>>;
  populationBrackets: PopulationBracket[];
}

const PRESET_AVATARS = [
  beeAvatar1,
  beeAvatar2,
  beeAvatar3,
  beeAvatar4,
  beeAvatar5,
  beeAvatar6,
  beeAvatar7,
  beeAvatar8
];

const BRATISLAVA_NEIGHBORHOODS = [
  'Bratislava - Ružinov',
  'Bratislava - Petržalka',
  'Bratislava - Staré Mesto',
  'Bratislava - Karlova Ves',
  'Bratislava - Dúbravka',
  'Bratislava - Nové Mesto',
  'Bratislava - Rača',
  'Bratislava - Vrakuňa'
];

const SKILL_OPTIONS = [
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

const INTERESTS = [
  { id: 'help', label: 'Hľadám pomoc od susedov', desc: 'Mám prácu alebo drobné úlohy, s ktorými potrebujem pomôcť.' },
  { id: 'volunteer', label: 'Chcem pomáhať a zarobiť si v okolí', desc: 'Chcem ponúknuť svoje zručnosti susedom - bezplatne, za symbolickú či plnú odmenu.' },
  { id: 'swap', label: 'Mám záujem o rôznorodé služby', desc: 'Chcem ponúkať aj prijímať miestne služby na základe priamej dohody.' },
  { id: 'other', label: 'Iné', desc: 'Chcem zadať vlastný dôvod alebo záujmy.' }
];

export function getFriendlyAuthError(err: any): string {
  if (!err) return 'Neznáma chyba.';
  console.error('[Auth Diagnostic]', err);
  const code = err.code || '';
  const msg = err.message || '';
  
  if (code === 'auth/email-already-in-use') {
    return 'Tento e-mail sa už v úli používa. Ak je váš, prejdite na prihlásenie.';
  }
  if (code === 'auth/weak-password') {
    return 'Zadané heslo je príliš slabé. Musí mať aspoň 6 znakov a spĺňať podmienky s veľkým písmenom a číslom.';
  }
  if (code === 'auth/invalid-email') {
    return 'Neplatný formát e-mailovej adresy (skontrolujte chýbajúci zavináč alebo preklep).';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Metóda prihlásenia e-mailom a heslom nie je zapnutá vo vašej Firebase konzole. Pre nápravu: 1. Otvorte Firebase Console -> 2. V sekcii Authentication prejdite na "Sign-in method" -> 3. Kliknite na "Add new provider" -> 4. Vyberte "Email/Password" -> 5. Povoľte ho a kliknite na "Save". Akonáhle to spravíte, registrácia aj prihlásenie budú okamžite fungovať.';
  }
  if (code === 'auth/user-disabled') {
    return 'Tento účet bol zablokovaný správcom úľa.';
  }
  if (code === 'auth/user-not-found') {
    return 'Účet s týmto e-mailom v úli neexistuje. Skontrolujte preklep alebo zvoľte verziu "Pridať sa" a vytvorte si nový účet.';
  }
  if (code === 'auth/wrong-password') {
    return 'Zadané heslo nie je správne pre tento e-mail.';
  }
  if (code === 'auth/invalid-credential') {
    return 'Nesprávna e-mailová adresa alebo heslo. Skontrolujte preklep, veľké písmená v hesle a skúste znova.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Chyba sieťového pripojenia. Skontrolujte prosím, či ste pripojený k internetu.';
  }
  
  return `Technická informácia o chybe: ${msg || code || 'Chyba servera'}. Skontrolujte svoje pripojenie a skúste to neskôr.`;
}

export default function Onboarding({ onComplete, hives, setHives, populationBrackets }: OnboardingProps) {
  const [step, setStep] = useState<number>(1);
  const [authMode, setAuthMode] = useState<'welcome' | 'register' | 'login'>('welcome');
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [localUid, setLocalUid] = useState<string | null>(null);
  const [resetSuccessMessage, setResetSuccessMessage] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(false);

  // Form State
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0]);
  const [location, setLocation] = useState(BRATISLAVA_NEIGHBORHOODS[0]);
  const [customLocation, setCustomLocation] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [customInterestText, setCustomInterestText] = useState('');
  const [bio, setBio] = useState('Sused z miestnej komunity, ktorý rád prispeje k vzájomnej výpomoci!');

  // Country, City, Neighborhood specific selections
  const [country, setCountry] = useState<'Slovensko' | 'Nemecko' | 'Rakúsko'>('Slovensko');
  const [citySelection, setCitySelection] = useState<string>('Bratislava');
  const [neighborhoodSelection, setNeighborhoodSelection] = useState<string>('Bratislava - Ružinov');
  const [locationPopulation, setLocationPopulation] = useState<number>(80000);
  const [isCityCustom, setIsCityCustom] = useState<boolean>(false);
  const [isNeighCustom, setIsNeighCustom] = useState<boolean>(false);
  const [customCityInput, setCustomCityInput] = useState<string>('');
  const [customNeighInput, setCustomNeighInput] = useState<string>('');

  // New production-grade fields (No-Demo, Live PSČ, GDPR)
  const [psc, setPsc] = useState<string>('');
  const [gdprAccepted, setGdprAccepted] = useState<boolean>(false);

  // Onboarding password strength checks
  const regMinLength = password.length >= 8;
  const regUppercase = /[A-Z]/.test(password);
  const regLowercase = /[a-z]/.test(password);
  const regDigit = /[0-9]/.test(password);
  const isRegPasswordValid = authMode === 'login' ? password.length >= 6 : (regMinLength && regUppercase && regLowercase && regDigit);

  const handleToggleSkill = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter(s => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const handleToggleInterest = (interestId: string) => {
    if (selectedInterests.includes(interestId)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interestId));
    } else {
      setSelectedInterests([...selectedInterests, interestId]);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsAuthLoading(true);
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      const userCred = await signInWithPopup(auth, provider);
      const user = userCred.user;
      
      const profile = await getUserProfile(user.uid);
      if (profile) {
        onComplete(profile);
      } else {
        setEmail(user.email || '');
        setNickname(user.displayName || 'Pracovná Včielka');
        setStep(3);
      }
    } catch (err: any) {
      console.error(err);
      setAuthError(getFriendlyAuthError(err));
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleFinish = async () => {
    // 1. Determine final location string based on structured picks
    let finalCountry = country;
    let finalCity = isCityCustom ? customCityInput.trim() : citySelection;
    if (!finalCity) finalCity = 'Bratislava';
    
    let finalNeigh = isNeighCustom ? customNeighInput.trim() : (citySelection === 'Bratislava' ? neighborhoodSelection : 'Centrum');
    if (!finalNeigh) finalNeigh = 'Centrum';
    
    const cleanPsc = psc.replace(/\s+/g, '').trim();
    const finalLocation = cleanPsc 
      ? `${finalCity} - ${finalNeigh} (PSČ ${cleanPsc})` 
      : `${finalCity} - ${finalNeigh}`;

    // 3. Collect interests including 'other' option field
    const finalInterests = [...selectedInterests];
    if (selectedInterests.includes('other') && customInterestText.trim()) {
      finalInterests.push(customInterestText.trim());
    }

    setIsAuthLoading(true);
    setAuthError(null);

    try {
      const uid = auth.currentUser?.uid || localUid;
      if (!uid) {
        throw new Error("No authenticated user session active to save profile.");
      }

      const finalUser: User & { psc?: string; emailVerified?: boolean } = {
        id: uid,
        name: nickname.trim() || 'Pracovná Včielka',
        email: email.trim() || 'demo.test@busyabee.sk',
        avatar: selectedAvatar,
        isBee: true,
        xp: 150, // Onboarding done bonus
        level: '🐝 Robotníčka',
        rating: 5.0,
        reviewCount: 0,
        bio: bio.trim(),
        skills: selectedSkills.length > 0 ? selectedSkills : ['Drobné susedské práce'],
        location: finalLocation,
        joinedDate: 'Dnes',
        favoriteUserIds: [],
        favoriteTaskIds: [],
        interests: finalInterests,
        psc: cleanPsc,
        emailVerified: auth.currentUser?.emailVerified || false,
        isFoundingBee: (() => {
          const match = hives.find(h => h.neighborhood.toLowerCase() === finalNeigh.toLowerCase() && h.city.toLowerCase() === finalCity.toLowerCase());
          const beesCount = match ? match.currentBees : 0;
          return beesCount < 50; 
        })()
      };

      // Save user profile permanently to Firestore (or locally if bypass)
      try {
        if (!uid.startsWith('local_')) {
          await saveUserProfile(finalUser);
        } else {
          localStorage.setItem(`user_profile_${uid}`, JSON.stringify(finalUser));
        }
      } catch (saveErr) {
        console.warn("Firestore save skipped/failed, using local storage fallback", saveErr);
        localStorage.setItem(`user_profile_${uid}`, JSON.stringify(finalUser));
      }

      // Register Bee in local Hive
      setHives(prevHives => {
        const match = prevHives.find(h => h.neighborhood.toLowerCase() === finalNeigh.toLowerCase() && h.city.toLowerCase() === finalCity.toLowerCase());
        if (match) {
          const updatedHive = { ...match, currentBees: match.currentBees + 1 };
          saveHive(updatedHive).catch(e => console.error(e));
          return prevHives.map(h => h.id === match.id ? updatedHive : h);
        } else {
          const sorted = [...populationBrackets].sort((a, b) => a.limit - b.limit);
          let targetBees = 500;
          for (const bracket of sorted) {
            if (locationPopulation <= bracket.limit) {
              targetBees = bracket.targetBees;
              break;
            }
          }
          const newHive: Hive = {
            id: `hive_${Date.now()}`,
            neighborhood: finalNeigh,
            city: finalCity,
            country: finalCountry,
            population: locationPopulation,
            currentBees: Math.floor(Math.random() * 5) + 3,
            daysActive: 0,
            customTarget: targetBees,
            isActivatedManual: false
          };
          saveHive(newHive).catch(e => console.error(e));
          return [...prevHives, newHive];
        }
      });

      onComplete(finalUser);
    } catch (err: any) {
      console.error(err);
      let SlovakErr = 'Chyba pri ukladaní Vášho profilu. Skontrolujte pripojenie na internet.';
      setAuthError(SlovakErr);
      setStep(4); // kick-back to step 4 to allow correction
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Skip / quick demo bypass
  const handleQuickDemo = (demoType: 'default' | 'expert' | 'senior') => {
    let demoUser: User;
    if (demoType === 'expert') {
      demoUser = {
        id: 'bee_b5',
        name: 'Zuzana Melcerová',
        email: 'zuzka.melcer@azet.sk',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200',
        isBee: true,
        xp: 1550,
        level: '🏆 Majsterka',
        rating: 4.95,
        reviewCount: 34,
        bio: 'IT inžinierka s veľkou chuťou poradiť a pomôcť u vás doma. Opravy technológií, rýchla Wi-Fi siete, bezpečnosť routerov.',
        skills: ['Diagnostika Wi-Fi', 'Vyčistenie PC', 'Zapojenie tlačiarní', 'Nastavenie TV boxov'],
        location: 'Bratislava - Nové Mesto',
        joinedDate: 'Júl 2024',
        favoriteUserIds: [],
        favoriteTaskIds: []
      };
    } else if (demoType === 'senior') {
      demoUser = {
        id: 'bee_b1',
        name: 'Peter Blaha',
        email: 'peter.blaha@post.sk',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
        isBee: true,
        xp: 2450,
        level: '👑 Kráľovná',
        rating: 4.98,
        reviewCount: 48,
        bio: 'Dôchodca s veľkou dielňou. Rád montujem nábytok a pomáham s úpravou záhrady v okolí Petržalky.',
        skills: ['Domáce opravy', 'Záhradníctvo', 'Drobné stolárstvo'],
        location: 'Bratislava - Petržalka',
        joinedDate: 'Máj 2024',
        favoriteUserIds: [],
        favoriteTaskIds: []
      };
    } else {
      demoUser = {
        id: 'user_u1',
        name: 'Matej Horváth',
        email: 'matej.kb@busybee.sk',
        avatar: PRESET_AVATARS[0],
        isBee: true,
        xp: 130,
        level: '🐝 Robotníčka',
        rating: 4.88,
        reviewCount: 4,
        bio: 'Ahoj! Som sused z Ružinova, ktorý rád pomáha s montážou IKEA nábytku, nastavovaním routrov a občasným venčením psov. Vždy s úsmevom!',
        skills: ['Montáž nábytku', 'Nastavenie Wi-Fi', 'Kosenie trávnika', 'Doučovanie'],
        location: 'Bratislava - Ružinov',
        joinedDate: 'Október 2025',
        favoriteUserIds: [],
        favoriteTaskIds: []
      };
    }
    onComplete(demoUser);
  };

  React.useEffect(() => {
    // Gentle buzzing sound effect for a brief moment upon opening the onboarding
    const timer = setTimeout(() => {
      playBeeBuzzSound();
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div 
      className="flex-1 flex flex-col justify-between text-neutral-800 transition-all duration-300 bg-gradient-to-b from-[#FEF9C3] via-[#FFFBEB] to-[#FEF3C7] relative p-0"
    >
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(12deg); }
        }
        @keyframes floatFast {
          0%, 100% { transform: translateY(0px) rotate(0deg) scaleX(1); }
          50% { transform: translateY(-16px) rotate(-8deg) scaleX(-1); }
        }
        .animate-float-slow {
          animation: floatSlow 6s ease-in-out infinite;
        }
        .animate-float-fast {
          animation: floatFast 4.5s ease-in-out infinite;
        }
      `}} />

      {/* HEADER PROGRESS INDICATOR */}
      {step > 1 && (
        <div className="flex items-center justify-between mb-1 mt-3 px-4 relative z-20">
          <button 
            type="button" 
            onClick={() => setStep(prev => prev - 1)}
            className="p-1.5 px-3 text-[10px] font-bold text-neutral-600 hover:text-neutral-950 border border-yellow-200 bg-white hover:bg-neutral-50 rounded-full flex items-center gap-1 transition shadow-3xs cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-amber-500" /> Naspäť
          </button>
          
          <div className="flex gap-1">
            {[2, 3, 4, 5, 6, 7].map((s) => (
              <div 
                key={s} 
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  step === s ? 'w-5 bg-amber-500' : step > s ? 'w-2 bg-amber-400' : 'w-2 bg-neutral-300/60'
                }`}
              />
            ))}
          </div>
          <span className="text-[10px] font-extrabold text-amber-800 bg-yellow-100/85 border border-yellow-250/50 px-2 py-0.5 rounded-full font-mono">
            Krok {step - 1} z 6
          </span>
        </div>
      )}

      {/* STEP 1: HIGH-FIDELITY WELCOME LANDING SCREEN MATCHING SCREENSHOT */}
      {step === 1 && (
        <div className="flex-1 flex flex-col justify-between py-0 px-5 animate-fadeIn">
          
          {/* TOP HEADER NAVIGATION */}
          <div className="flex items-center justify-between py-4 border-b border-yellow-250/50 shrink-0">
            <div className="flex items-center gap-1.5">
              <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center border border-amber-600 shadow-sm shrink-0">
                <span className="text-sm">🐝</span>
              </div>
              <span className="font-extrabold text-sm tracking-tight text-neutral-950 font-display">
                Busy<span className="text-amber-600 font-black">A</span>Bee
              </span>
            </div>

            <div className="h-4 w-[1px] bg-neutral-300 mx-1"></div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setStep(2);
                }}
                className="px-3 py-1.5 border border-neutral-300/80 rounded-full text-[10px] font-bold text-neutral-800 bg-white/90 hover:bg-white transition"
              >
                Prihlásiť sa
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setStep(2);
                }}
                className="px-3 py-1.5 bg-[#FBBF24] hover:bg-[#F59E0B] border border-amber-500/80 rounded-full text-[10px] font-black text-neutral-900 shadow-3xs flex items-center gap-1 transition"
              >
                <span>🐝</span> Pridať sa
              </button>
            </div>
          </div>

          {/* MAIN HERO CONTENT */}
          <div className="space-y-5 pt-6 text-left">
            
            {/* GREEN DOT ACTIVE BADGE */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-neutral-200 text-[10px] sm:text-[10.5px] font-bold rounded-full text-neutral-700 shadow-3xs relative">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Teraz bzučíme vo vašej štvrti</span>
            </div>

            {/* GRAND HEADLINE */}
            <h1 className="text-[34px] font-black text-neutral-950 tracking-tight leading-[1.08] font-display">
              Potrebuješ <br />
              pomoc? <br />
              <span className="relative inline">
                Nájdi Bee
                <span className="absolute left-0 right-0 -bottom-1 h-1.5 bg-[#FBBF24] rounded-full opacity-90"></span>
              </span>
              .
            </h1>

            {/* GRAND CHEERFUL BEE COMMUNITY HERO BANNER */}
            <div 
              role="button"
              onClick={playBeeBuzzSound}
              className="relative rounded-[24px] overflow-hidden border-2 border-yellow-400 bg-amber-100 shadow-md transition-all duration-300 hover:scale-[1.02] hover:shadow-lg active:scale-95 cursor-pointer group"
              title="Klikni a počuj veselé bzučanie včielok! 🐝"
            >
              <img 
                src={busybeeNewMascot} 
                alt="Zohraný včelí úľ BusyBee" 
                className="w-full h-36 object-cover object-center group-hover:scale-105 transition-transform duration-500" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/60 via-transparent to-transparent flex items-end p-2.5">
                <div className="flex justify-between items-center w-full">
                  <span className="text-[9px] font-extrabold text-white bg-amber-500/90 border border-amber-600 px-2 py-0.5 rounded-full shadow-3xs flex items-center gap-1">
                    <span>🐝</span> Naša bzučiaca komunita
                  </span>
                  <div className="flex items-center gap-1 bg-white/95 text-neutral-950 font-bold text-[9px] px-2 py-0.5 rounded-full shadow-3xs hover:bg-white animate-pulse">
                    <span>🔊</span> Bzzz!
                  </div>
                </div>
              </div>
            </div>

            {/* DESCRIPTION */}
            <p className="text-[12px] text-neutral-600 leading-relaxed font-semibold">
              BusyABee prepája ľudí, ktorí potrebujú pomoc, s ľuďmi, ktorí majú čas a chcú zarobiť. Priateľsky, dôveryhodne, hneď za rohom.
            </p>

            {/* DUAL CTA BUTTONS */}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedInterests(['help']);
                  setAuthMode('register');
                  setStep(2);
                }}
                className="flex-1 bg-neutral-950 hover:bg-neutral-850 text-white font-extrabold text-[11px] py-3 rounded-full flex items-center justify-center gap-1.5 shadow-md shadow-neutral-900/10 transition active:scale-95 cursor-pointer text-center"
              >
                <span>🔍</span> Nájdi Bee
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setSelectedInterests(['volunteer']);
                  setAuthMode('register');
                  setStep(2);
                }}
                className="flex-1 bg-[#FBBF24] hover:bg-[#F59E0B] border border-amber-400 text-neutral-950 font-black text-[11px] py-3 rounded-full flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10 transition active:scale-95 cursor-pointer text-center"
              >
                <span>🐝</span> Staň sa Bee
              </button>
            </div>

            {/* LINK FOR LOGIN */}
            <div className="text-center pt-1 animate-fadeIn">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setStep(2);
                }}
                className="text-[11px] text-amber-700 hover:text-amber-900 font-extrabold underline decoration-amber-400/40 hover:decoration-amber-500 hover:scale-[1.01] transition duration-200 cursor-pointer flex items-center justify-center gap-1.5 mx-auto"
              >
                <span>🔑</span> Už máte vytvorený účet? Prihláste sa tu
              </button>
            </div>

            {/* STATS */}
            <div className="flex gap-8 border-t border-yellow-200/50 pt-4">
              <div>
                <span className="text-xl font-black text-neutral-950 block font-display tracking-tight">12k+</span>
                <span className="text-[8.5px] font-extrabold text-neutral-400 uppercase tracking-widest font-mono">Aktívnych Bee</span>
              </div>
              <div>
                <span className="text-xl font-black text-neutral-950 block font-display tracking-tight flex items-center gap-0.5">
                  4.9 <span className="text-amber-500 text-base">★</span>
                </span>
                <span className="text-[8.5px] font-extrabold text-neutral-400 uppercase tracking-widest font-mono">Avg Hodnotenie</span>
              </div>
            </div>

            {/* FLOATING DARK NOTIFICATION */}
            <div className="bg-neutral-950 border border-neutral-900 p-3 rounded-2xl flex items-center gap-3 shadow-lg text-left animate-slideUp">
              <div className="w-8 h-8 rounded-full bg-[#FBBF24] flex items-center justify-center text-xs shrink-0 shadow-sm">
                🧹
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[9px] font-bold text-amber-400 block tracking-wider uppercase font-mono flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span> Nová úloha pridaná
                </span>
                <h4 className="font-extrabold text-white text-xs mt-0.5 truncate font-sans">
                  Deep clean a 2BR apartment
                </h4>
                <p className="text-[9.5px] text-neutral-400 font-medium font-mono mt-0.5">
                  Petržalka • <span className="text-emerald-400 font-bold">70 €</span> • Ešte dnes
                </p>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* STEP 2: CREATING NICKNAME & PASSWORD */}
      {step === 2 && (
        <div className="flex-1 flex flex-col justify-between text-left p-5 m-4 bg-white/95 border border-yellow-150 rounded-[28px] shadow-sm relative z-20 animate-fadeIn">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-yellow-400 shadow-3xs flex-shrink-0 bg-amber-50">
                <img src={busybeeMascot} alt="Mascot" className="w-full h-full object-cover" />
              </div>
              <div>
                <h3 className="font-extrabold text-neutral-950 text-base leading-tight">
                  {authMode === 'login' ? 'Prihlásenie do úľa' : 'Vytvorenie konta'}
                </h3>
                <p className="text-[11px] text-neutral-500 font-semibold">Zadajte prístupové údaje pre vstup do siete.</p>
              </div>
            </div>

            <div className="space-y-3 mt-4">
              <div>
                <label className="text-[10px] font-extrabold text-neutral-500 block mb-1 uppercase tracking-wider">E-mailová adresa *</label>
                <input
                  type="email"
                  required
                  placeholder="napr. matej@susedstva.sk"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs focus:outline-none focus:border-yellow-405 text-neutral-800 font-semibold"
                />
              </div>

              {authMode === 'register' && (
                <div>
                  <label className="text-[10px] font-extrabold text-neutral-500 block mb-1 uppercase tracking-wider">Celé Meno / Prezývka *</label>
                  <input
                    type="text"
                    required
                    placeholder="napr. Matej Horváth"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs focus:outline-none focus:border-yellow-405 text-neutral-800 font-semibold"
                  />
                </div>
              )}

              <div>
                <label className="text-[10px] font-extrabold text-neutral-500 block mb-1 uppercase tracking-wider">Bezpečnostné heslo *</label>
                <input
                  type="password"
                  required
                  placeholder={authMode === 'register' ? "Zadajte silné heslo..." : "Zadajte prístupové heslo..."}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs focus:outline-none focus:border-yellow-405 text-neutral-800"
                />
              </div>

              {authMode === 'login' && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!email) {
                        setAuthError('Zadajte najprv svoju e-mailovú adresu pre resetovanie hesla.');
                        return;
                      }
                      try {
                        setIsAuthLoading(true);
                        setAuthError(null);
                        await sendPasswordResetEmail(auth, email.trim());
                        setResetSuccessMessage('Odkaz na obnovenie hesla bol odoslaný! Skontrolujte si schránku doručenej pošty a tiež priečinok SPAM alebo NEVYŽIADANÁ POŠTA.');
                      } catch (err: any) {
                        console.error(err);
                        setAuthError(getFriendlyAuthError(err));
                      } finally {
                        setIsAuthLoading(false);
                      }
                    }}
                    className="text-[11px] font-bold text-amber-600 hover:text-amber-800 hover:underline transition"
                  >
                    Pozabudli ste prístupové heslo?
                  </button>
                </div>
              )}

              {authError && (
                <div className="space-y-3 animate-fadeIn">
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-xl text-xs font-semibold leading-relaxed flex items-start gap-1.5">
                    <span>⚠️</span>
                    <span className="flex-1">{authError}</span>
                  </div>

                  <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-200/60 space-y-2 text-neutral-800">
                    <p className="text-[10px] text-amber-950 leading-normal font-semibold">
                      <strong>💡 Rýchle testovacie riešenie (Bypass):</strong> Ak si chcete aplikáciu iba nezáväzne otestovať bez zložitého nastavovania Firebase, môžete pokračovať hneď v <strong>bezpečnom lokálnom hosťovskom režime</strong> so zadaným menom.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAuthLoading(true);
                        setAuthError(null);
                        const mockUid = 'local_' + Math.random().toString(36).substring(2, 9);
                        setLocalUid(mockUid);
                        if (!nickname.trim()) {
                          setNickname('Simona');
                        }
                        setTimeout(() => {
                          setStep(3); // Prechod na výber avataru!
                          setIsAuthLoading(false);
                        }, 500);
                      }}
                      className="w-full bg-yellow-400 hover:bg-yellow-500 text-neutral-950 font-extrabold py-2 px-3 rounded-xl text-[10.5px] transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs border border-yellow-500/30"
                    >
                      ⚡ Pokračovať s menom "{nickname.trim() || 'Simona'}" (Ako hosť)
                    </button>
                  </div>
                </div>
              )}

              {resetSuccessMessage && (
                <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 p-3 rounded-xl text-xs font-semibold leading-relaxed flex items-start gap-1.5 animate-fadeIn">
                  <span>✅</span>
                  <span>{resetSuccessMessage}</span>
                </div>
              )}

              {authMode === 'register' && password && (
                <div className="bg-[#FEF9C3]/50 p-2.5 rounded-xl border border-yellow-200/50 space-y-1 mt-1 animate-fadeIn">
                  <p className="text-[8.5px] font-black font-mono text-amber-800 uppercase">Bezpečnostné pravidlá pre registráciu:</p>
                  <div className="space-y-0.5 text-[10px]">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs">{regMinLength ? '✅' : '❌'}</span>
                      <span className={regMinLength ? 'text-emerald-700 font-bold' : 'text-neutral-500 font-medium'}>
                        Minimálne 8 znakov (vaše: {password.length})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs">{regUppercase ? '✅' : '❌'}</span>
                      <span className={regUppercase ? 'text-emerald-700 font-bold' : 'text-neutral-500 font-medium'}>
                        Aspoň jedno veľké písmeno (A-Z)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs">{regLowercase ? '✅' : '❌'}</span>
                      <span className={regLowercase ? 'text-emerald-700 font-bold' : 'text-neutral-500 font-medium'}>
                        Aspoň jedno malé písmeno (a-z)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs">{regDigit ? '✅' : '❌'}</span>
                      <span className={regDigit ? 'text-emerald-700 font-bold' : 'text-neutral-500 font-medium'}>
                        Aspoň jedno číslo (0-9)
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {authMode === 'register' && (
                <div className="flex items-start gap-2.5 mt-2 bg-neutral-50 border border-neutral-200 p-3 rounded-xl animate-fadeIn">
                  <input
                    type="checkbox"
                    id="gdpr-checkbox"
                    checked={gdprAccepted}
                    onChange={(e) => setGdprAccepted(e.target.checked)}
                    className="mt-0.5 w-4 h-4 text-yellow-600 focus:ring-yellow-450 border-neutral-300 rounded cursor-pointer accent-yellow-400"
                  />
                  <label htmlFor="gdpr-checkbox" className="text-[10px] text-neutral-600 leading-normal font-medium cursor-pointer select-none">
                    Súhlasím so spracovaním osobných údajov (GDPR) a podmienkami používania. Susedská sieť <strong>BusyABee</strong> bezpečne chráni vaše meno, heslá, lokalitu a profilovú fotku. Nikdy žiadne údaje neuniknú tretím stranám.
                  </label>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={isAuthLoading}
            onClick={async () => {
              setAuthError(null);
              setResetSuccessMessage(null);

              const trimmedEmail = email.trim();
              if (!trimmedEmail) {
                setAuthError('Zadajte prosím e-mailovú adresu.');
                return;
              }
              const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
              if (!emailRegex.test(trimmedEmail)) {
                setAuthError('Zadaná e-mailová adresa nemá správny formát (napr. meno@domena.sk).');
                return;
              }

              if (authMode === 'register') {
                if (!nickname.trim()) {
                  setAuthError('Zadajte prosím vaše celé meno alebo prezývku.');
                  return;
                }
                const isRegPasswordValid = regMinLength && regUppercase && regLowercase && regDigit;
                if (!password) {
                  setAuthError('Zadajte bezpečnostné heslo.');
                  return;
                }
                if (!isRegPasswordValid) {
                  setAuthError('Vaše heslo nesplňuje zadané bezpečnostné kritériá (aspoň 8 znakov, jedno veľké, jedno malé písmeno a jedno číslo).');
                  return;
                }
                if (!gdprAccepted) {
                  setAuthError('Pre registráciu musíte označiť súhlas so spracovaním osobných údajov (začiarknite políčko GDPR).');
                  return;
                }
              } else if (authMode === 'login') {
                if (!password) {
                  setAuthError('Zadajte prístupové heslo.');
                  return;
                }
                if (password.length < 6) {
                  setAuthError('Heslo musí mať aspoň 6 znakov.');
                  return;
                }
              }

              if (authMode === 'login') {
                setIsAuthLoading(true);
                try {
                  const userCred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
                  // Load real profile from Firestore
                  const profile = await getUserProfile(userCred.user.uid);
                  if (profile) {
                    onComplete(profile);
                  } else {
                    // Failover mock profile integration
                    const fallbackProfile: User = {
                      id: userCred.user.uid,
                      name: email.split('@')[0],
                      email: trimmedEmail,
                      avatar: PRESET_AVATARS[0],
                      isBee: true,
                      xp: 150,
                      level: '🐝 Robotníčka',
                      rating: 5.0,
                      reviewCount: 0,
                      bio: 'Nový skvelý sused v komunitnom úli BusyBee!',
                      skills: ['Drobné susedské pomoci'],
                      location: 'Bratislava - Ružinov',
                      joinedDate: 'Dnes',
                      favoriteUserIds: [],
                      favoriteTaskIds: []
                    };
                    await saveUserProfile(fallbackProfile);
                    onComplete(fallbackProfile);
                  }
                } catch (err: any) {
                  console.error(err);
                  setAuthError(getFriendlyAuthError(err));
                } finally {
                  setIsAuthLoading(false);
                }
              } else {
                setIsAuthLoading(true);
                try {
                  const userCred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
                  const uid = userCred.user.uid;
                  
                  // Send Firebase Verification email
                  try {
                    await sendEmailVerification(userCred.user);
                    console.log('Verification email dispatched to:', trimmedEmail);
                  } catch (verifErr) {
                    console.error('Verification dispatch failed:', verifErr);
                  }

                  const initialUser: User = {
                    id: uid,
                    name: nickname.trim() || 'Pracovná Včielka',
                    email: trimmedEmail,
                    avatar: PRESET_AVATARS[0],
                    isBee: true,
                    xp: 150,
                    level: '🐝 Robotníčka',
                    rating: 5.0,
                    reviewCount: 0,
                    bio: 'Nový skvelý sused v komunitnom úli BusyBee!',
                    skills: ['Drobné susedské pomoci'],
                    location: 'Bratislava - Ružinov',
                    joinedDate: 'Dnes',
                    favoriteUserIds: [],
                    favoriteTaskIds: []
                  };

                  await saveUserProfile(initialUser);
                  setStep(3);
                } catch (err: any) {
                  console.error(err);
                  setAuthError(getFriendlyAuthError(err));
                } finally {
                  setIsAuthLoading(false);
                }
              }
            }}
            className="w-full bg-yellow-400 hover:bg-yellow-500 disabled:opacity-40 disabled:cursor-not-allowed text-neutral-950 font-extrabold py-3 rounded-2xl text-xs transition cursor-pointer mt-6 flex items-center justify-center gap-1.5 shadow-2xs"
          >
            {isAuthLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4.5 h-4.5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></span>
                Spracovávam...
              </span>
            ) : authMode === 'login' ? (
              'Prihlásiť sa do úľa'
            ) : (
              'Pokračovať k profilovej fotke'
            )} 
            {!isAuthLoading && <ArrowRight className="w-4 h-4" />}
          </button>

          <div className="relative my-4 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-100"></div>
            </div>
            <span className="relative bg-white px-3 text-[9px] font-bold text-neutral-400 uppercase tracking-widest font-mono select-none">ALEBO VHODNEJŠIE</span>
          </div>

          <button
            type="button"
            disabled={isAuthLoading}
            onClick={handleGoogleSignIn}
            className="w-full bg-white border border-neutral-200 hover:neutral-50 text-neutral-800 font-extrabold py-3 rounded-2xl text-xs transition cursor-pointer flex items-center justify-center gap-2 shadow-2xs active:scale-98"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
            </svg>
            <span>Pokračovať cez Google (Aktivované) ⚡</span>
          </button>
        </div>
      )}

      {/* STEP 3: CHOOSE AVATAR PRESET */}
      {step === 3 && (
        <div className="flex-1 flex flex-col justify-between text-left p-5 m-4 bg-white/95 border border-yellow-150 rounded-[28px] shadow-sm relative z-20 animate-fadeIn">
          <div className="space-y-4">
            <h3 className="font-extrabold text-neutral-950 text-base flex items-center gap-2 font-display">
              📸 Výber profilovej fotografie
            </h3>
            <p className="text-[11px] text-neutral-550 leading-relaxed font-semibold">
              Susedia si dôverujú omnoho viac, ak vidia s kým komunikujú. Vyberte si jednu z predvolieb alebo pokračujte.
            </p>

            <div className="flex flex-col items-center py-1.5 space-y-3">
              <div className="relative">
                <img 
                  src={selectedAvatar} 
                  alt="Avatar preview" 
                  className="w-18 h-18 rounded-full object-cover border-4 border-yellow-400 shadow-md"
                />
                <span className="absolute bottom-0 right-0 bg-neutral-900 text-white p-1 rounded-full text-[9px] shadow-md">🐝</span>
              </div>

              {/* TABS / GROUPS OF PRESETS */}
              <div className="w-full space-y-2.5">
                <div>
                  <p className="text-[9px] font-extrabold text-amber-800 uppercase tracking-wider block font-mono mb-1">Môžeš vybrať veselú včielku 🐝</p>
                  <div className="flex gap-1.5 justify-center bg-[#FEF3C7]/40 p-1.5 rounded-2xl border border-amber-200">
                    {PRESET_AVATARS.slice(0, 4).map((url, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => setSelectedAvatar(url)}
                        className={`w-9 h-9 rounded-full overflow-hidden border-2 transition flex-shrink-0 ${
                          selectedAvatar === url ? 'border-yellow-500 scale-110 shadow-md' : 'border-neutral-200'
                        }`}
                      >
                        <img src={url} alt={`Včielka ${idx+1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[9px] font-extrabold text-amber-800 uppercase tracking-wider block font-mono mb-1">Alebo pracovitú včielku s povolávaním 🛠️</p>
                  <div className="flex gap-1.5 justify-center bg-[#FEF3C7]/40 p-1.5 rounded-2xl border border-amber-200">
                    {PRESET_AVATARS.slice(4).map((url, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => setSelectedAvatar(url)}
                        className={`w-9 h-9 rounded-full overflow-hidden border-2 transition flex-shrink-0 ${
                          selectedAvatar === url ? 'border-yellow-500 scale-110 shadow-md' : 'border-neutral-200'
                        }`}
                      >
                        <img src={url} alt={`Včielka ${idx+5}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[9px] font-extrabold text-neutral-500 uppercase tracking-wider block font-mono mb-1.5 text-center">Alebo pridajte vlastnú fotografiu z mobilu / PC 📸</p>
                  <label className="w-full bg-white border border-neutral-300 hover:border-yellow-400 text-neutral-700 font-extrabold py-2 px-3 rounded-xl text-[10px] flex items-center justify-center gap-1.5 cursor-pointer transition shadow-3xs hover:bg-neutral-50 text-center">
                    <span>✨ Vybrať vlastnú fotografiu...</span>
                    <input
                      type="file"
                      id="custom-avatar-upload"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            if (typeof reader.result === 'string') {
                              setSelectedAvatar(reader.result);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-extrabold text-neutral-500 block mb-1 uppercase tracking-wider font-sans">Krátka biografia (O mne) *</label>
              <textarea
                placeholder="Napíšte susedom niečo o sebe, svojich zručnostiach a o tom, ako chcete pomôcť..."
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-[#f8fafc] border border-neutral-200 rounded-xl p-3 text-xs text-neutral-800 font-medium focus:outline-none focus:border-yellow-400"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(4)}
            className="w-full bg-yellow-400 hover:bg-yellow-500 text-neutral-950 font-extrabold py-3 rounded-2xl text-xs transition cursor-pointer mt-4 flex items-center justify-center gap-1.5 shadow-2xs"
          >
            Nastaviť lokalitu a úľ <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 4: CHOOSE NEIGHBORHOOD LOCATION WITH PSČ INTEGRATION */}
      {step === 4 && (
        <div className="flex-1 flex flex-col justify-between text-left p-5 m-4 bg-white/95 border border-yellow-150 rounded-[28px] shadow-sm relative z-20 animate-fadeIn max-h-[580px] overflow-y-auto">
          <div className="space-y-3.5">
            <h3 className="font-extrabold text-[#0a0a0a] text-base flex items-center gap-2 font-display">
              📍 Pridajte sa do vášho Súradnicového Úľa
            </h3>
            <p className="text-[10px] text-neutral-500 leading-normal font-semibold">
              Platforma BusyABee spája lokálne štvrte. Aktivácia Susedstva prebehne hneď, ako dosiahne reálny cieľový počet registrovaných včielok vo vašej komunite.
            </p>

            {/* 1. COUNTRY SELECTION */}
            <div className="space-y-1">
              <label className="text-[9px] font-black font-mono text-neutral-450 uppercase block tracking-wider">1. Krajina (Country)</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Slovensko', 'Nemecko', 'Rakúsko'] as const).map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setCountry(c);
                      setIsCityCustom(true);
                      setCitySelection('');
                    }}
                    className={`p-2 rounded-xl text-xs font-bold font-sans border text-center transition ${
                      country === c 
                        ? 'bg-yellow-100 text-yellow-950 border-yellow-300 shadow-3xs' 
                        : 'bg-white hover:bg-neutral-50 text-neutral-600 border-neutral-200'
                    }`}
                  >
                    <span>{c === 'Slovensko' ? '🇸🇰' : c === 'Nemecko' ? '🇩🇪' : '🇦🇹'}</span> {c}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. POSTAL CODE (PSČ) */}
            <div className="space-y-1">
              <label className="text-[9px] font-black font-mono text-neutral-450 uppercase block tracking-wider">2. Poštové smerové číslo (PSČ) *</label>
              <input
                type="text"
                maxLength={6}
                placeholder="Napr. 82102 (Slovensko)"
                value={psc}
                onChange={(e) => {
                  const val = e.target.value;
                  setPsc(val);
                  
                  // Simple local sizing lookup helper
                  const digits = val.replace(/\D/g, '');
                  if (digits) {
                    const first = digits[0];
                    let estPop = 4500;
                    if (first === '8') {
                      estPop = 450000;
                      if (country === 'Slovensko') {
                        setCitySelection('Bratislava');
                        setIsCityCustom(false);
                      }
                    } else if (digits.startsWith('040') || digits.startsWith('044')) {
                      estPop = 240000;
                      if (country === 'Slovensko') {
                        setCitySelection('Košice');
                        setIsCityCustom(false);
                      }
                    } else if (first === '0') {
                      estPop = 85000;
                    } else if (first === '9') {
                      estPop = 65000;
                    }
                    setLocationPopulation(estPop);
                  }
                }}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs focus:outline-none focus:border-yellow-405 text-neutral-800 font-bold"
              />
            </div>

            {/* 3. CITY SELECTION */}
            <div className="space-y-1">
              <label className="text-[9px] font-black font-mono text-neutral-450 uppercase block tracking-wider">3. Mesto / Obec (City) *</label>
              <input
                type="text"
                required
                placeholder="Napr. Bratislava, Prešov, Nitra..."
                value={isCityCustom ? customCityInput : citySelection}
                onChange={(e) => {
                  setIsCityCustom(true);
                  setCustomCityInput(e.target.value);
                }}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs focus:outline-none focus:border-yellow-405 text-neutral-800 font-bold"
              />
            </div>

            {/* 4. NEIGHBORHOOD SELECTION */}
            <div className="space-y-1">
              <label className="text-[9px] font-black font-mono text-neutral-450 uppercase block tracking-wider">4. Mestská časť / Susedská štvrť *</label>
              <input
                type="text"
                required
                placeholder="Napr. Ružinov, Chrenová, Sekčov, Centrum..."
                value={isNeighCustom ? customNeighInput : neighborhoodSelection}
                onChange={(e) => {
                  setIsNeighCustom(true);
                  setCustomNeighInput(e.target.value);
                }}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 text-xs focus:outline-none focus:border-yellow-405 text-neutral-800 font-bold"
              />
            </div>

            {/* LIVE SCALE & REQUIREMENTS REPORT */}
            {psc && (
              <div className="bg-amber-50/60 border border-amber-200 p-3 rounded-2xl space-y-1.5 text-left text-xs text-neutral-700 animate-fadeIn">
                <span className="font-extrabold text-[8.5px] text-amber-800 uppercase font-mono tracking-wider block">📊 Vyhodnotenie lokality:</span>
                {(() => {
                  const digits = psc.replace(/\D/g, '');
                  let label = 'Menšie mesto / Susedská obec';
                  let tBees = 3;
                  const first = digits ? digits[0] : '';
                  if (first === '8') {
                    label = 'Slovenské Veľkomesto';
                    tBees = 12;
                  } else if (digits.startsWith('040') || digits.startsWith('044')) {
                    label = 'Slovenské Krajské Mesto';
                    tBees = 10;
                  } else if (first === '0') {
                    label = 'Okresné / Krajské Mesto (Severné/Východné SK)';
                    tBees = 8;
                  } else if (first === '9') {
                    label = 'Okresné Mesto (Západné / Stredné SK)';
                    tBees = 6;
                  }
                  return (
                    <div className="space-y-1 text-[11px]">
                      <p>Odhadovaný typ: <strong>{label}</strong></p>
                      <div className="flex justify-between items-center text-[10.5px] bg-white p-1.5 border rounded-lg font-mono">
                        <span>Odhad obyv. miesta:</span>
                        <span className="font-bold text-amber-800">{locationPopulation.toLocaleString()} obyv.</span>
                      </div>
                      <div className="flex justify-between items-center text-[10.5px] bg-white p-1.5 border rounded-lg font-mono">
                        <span>Cieľ pre aktiváciu:</span>
                        <span className="font-bold text-emerald-700">{tBees} včielok</span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

          </div>

          <button
            type="button"
            disabled={!psc || !(isCityCustom ? customCityInput : citySelection) || !(isNeighCustom ? customNeighInput : neighborhoodSelection)}
            onClick={() => {
              const digits = psc.replace(/\D/g, '');
              const first = digits ? digits[0] : '';
              let tBees = 3;
              if (first === '8') tBees = 12;
              else if (digits.startsWith('040') || digits.startsWith('044')) tBees = 10;
              else if (first === '0') tBees = 8;
              else if (first === '9') tBees = 6;

              if (isCityCustom && customCityInput) {
                setCitySelection(customCityInput.trim());
              }
              if (isNeighCustom && customNeighInput) {
                setNeighborhoodSelection(customNeighInput.trim());
              }
              setStep(5);
            }}
            className="w-full bg-yellow-400 hover:bg-yellow-500 disabled:opacity-45 disabled:cursor-not-allowed text-neutral-950 font-extrabold py-3 rounded-2xl text-xs transition cursor-pointer mt-5 flex items-center justify-center gap-1.5 shadow-2xs shrink-0"
          >
            Uložiť lokáciu a pokračovať <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 5: CHOOSE SKILLS */}
      {step === 5 && (
        <div className="flex-1 flex flex-col justify-between text-left p-5 m-4 bg-white/95 border border-yellow-150 rounded-[28px] shadow-sm relative z-20 animate-fadeIn">
          <div className="space-y-4">
            <h3 className="font-extrabold text-neutral-950 text-lg flex items-center gap-2 font-display">
              🛠️ Aké zručnosti viete ponúknuť?
            </h3>
            <p className="text-[11px] text-neutral-555 leading-relaxed font-semibold">
              Vyberte si oblasti, v ktorých by ste vedeli a chceli nezištne pomôcť susedom. Zručnosti môžete kedykoľvek neskôr upraviť.
            </p>

            <div className="flex flex-wrap gap-1.5 max-h-[180px] overflow-y-auto p-2 border rounded-2xl bg-neutral-50/50 text-neutral-800 mt-2">
              {SKILL_OPTIONS.map((sk) => {
                const isSelected = selectedSkills.includes(sk);
                return (
                  <button
                    type="button"
                    key={sk}
                    onClick={() => handleToggleSkill(sk)}
                    className={`text-[10px] px-2.5 py-1.5 rounded-full border transition flex items-center gap-1 font-bold ${
                      isSelected
                        ? 'bg-yellow-405 bg-yellow-400 border-yellow-450 text-neutral-950 shadow-3xs'
                        : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    {isSelected ? <Check className="w-3 h-3 text-neutral-950 font-extrabold" /> : '+'}
                    {sk}
                  </button>
                );
              })}
            </div>
            
            <div className="text-[9px] text-neutral-400 italic font-medium leading-normal">
              * Tieto označenia sa zobrazia vo vašom susedskom profile, aby ostatní vedeli, na čo sa pýtať.
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(6)}
            className="w-full bg-yellow-400 hover:bg-yellow-500 text-neutral-950 font-extrabold py-3 rounded-2xl text-xs transition cursor-pointer mt-6 flex items-center justify-center gap-1.5 shadow-2xs"
          >
            Vybrať záujmy <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 6: CHOOSE INTERESTS */}
      {step === 6 && (
        <div className="flex-1 flex flex-col justify-between text-left p-5 m-4 bg-white/95 border border-yellow-150 rounded-[28px] shadow-sm relative z-20 animate-fadeIn">
          <div className="space-y-4">
            <h3 className="font-extrabold text-neutral-950 text-lg flex items-center gap-2 font-display">
              💡 Čo na platforme hľadáte?
            </h3>
            <p className="text-[11px] text-neutral-555 leading-relaxed font-semibold">
              Nastavíme vaše domovské prostredie tak, aby vyhovovalo vašej povahe pomoci. Označte všetky správne možnosti.
            </p>

            <div className="space-y-2 mt-3">
              {INTERESTS.map((col) => {
                const isSelected = selectedInterests.includes(col.id);
                return (
                  <div key={col.id} className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleInterest(col.id)}
                      className={`w-full p-3 rounded-2xl text-left border transition flex items-start gap-3 ${
                        isSelected
                          ? 'bg-amber-50/50 border-amber-300 text-neutral-950 shadow-3xs'
                          : 'bg-neutral-50 hover:bg-neutral-100 border-neutral-200 text-neutral-700'
                      }`}
                    >
                      <div className={`mt-0.5 w-4 h-4 rounded-lg border flex items-center justify-center flex-shrink-0 ${
                        isSelected ? 'bg-yellow-405 bg-yellow-450 text-neutral-950' : 'bg-white border-neutral-300'
                      }`}>
                        {isSelected && <Check className="w-3 h-3 text-neutral-950 font-extrabold" />}
                      </div>
                      <div>
                        <p className="text-xs font-bold">{col.label}</p>
                        <p className="text-[10px] text-neutral-450 font-semibold mt-1 leading-normal">{col.desc}</p>
                      </div>
                    </button>

                    {col.id === 'other' && isSelected && (
                      <div className="bg-[#FAF9F6] p-2.5 rounded-xl border border-dashed border-neutral-300 space-y-1 mt-1 animate-fadeIn">
                        <label className="text-[8.5px] font-black font-mono text-neutral-500 uppercase block">Upresnite vaše iné záujmy / dôvod:</label>
                        <input
                          type="text"
                          required
                          placeholder="Napr. Pomoc starším ľuďom, maľovanie plotov..."
                          value={customInterestText}
                          onChange={(e) => setCustomInterestText(e.target.value)}
                          className="w-full bg-white border border-neutral-200 rounded-lg p-2 text-xs focus:outline-none focus:border-yellow-405 text-neutral-800 font-bold"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(7)}
            className="w-full bg-yellow-400 hover:bg-yellow-500 text-neutral-950 font-extrabold py-3 rounded-2xl text-xs transition cursor-pointer mt-6 flex items-center justify-center gap-1.5 shadow-2xs"
          >
            Vstúpiť do tutoriálu <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 7: DYNAMIC TUTORIAL FEATURING MASCOT */}
      {step === 7 && (
        <div className="flex-1 flex flex-col justify-between text-center p-5 m-4 bg-white/95 border border-yellow-150 rounded-[28px] shadow-sm relative z-20 animate-fadeIn">
          <div className="space-y-3 my-auto">
            <Mascot size="md" text="Úle sú prepojené! Ako Včielka získavaš za každé pomôženie body skúseností (XP), ktoré určujú tvoj rešpekt a úroveň." />
            
            <div className="space-y-1">
              <h3 className="font-extrabold text-neutral-950 text-[17px] font-display">
                Ako to u nás funguje?
              </h3>
              <p className="text-[11px] text-neutral-550 leading-relaxed font-semibold">
                Krátky sprievodca herným systémom a odmenami v aplikácii:
              </p>
            </div>

            {/* Levels presentation summary */}
            <div className="bg-neutral-50/50 border border-neutral-2xl border-neutral-200/50 p-3 rounded-2xl text-left text-xs space-y-2 max-w-sm mx-auto shadow-3xs">
              <span className="font-bold text-[8.5px] text-amber-800 font-mono uppercase block tracking-wider">HERNÝ SYSTÉM ÚROVNÍ A XP:</span>
              
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                <div className="flex items-center gap-1.5 p-1 px-1.5 bg-white rounded-xl border border-neutral-200/50">
                  <span className="text-sm">🐝</span>
                  <div>
                    <p className="font-bold text-neutral-800">1. Robotníčka</p>
                    <p className="text-[8px] text-neutral-400 font-medium">Začiatočnícky let</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 p-1 px-1.5 bg-white rounded-xl border border-neutral-200/50">
                  <span className="text-sm">🌸</span>
                  <div>
                    <p className="font-bold text-neutral-800">2. Pomocníčka</p>
                    <p className="text-[8px] text-neutral-400 font-medium">Získajte 150+ XP</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 p-1 px-1.5 bg-white rounded-xl border border-neutral-200/50">
                  <span className="text-sm">🛠️</span>
                  <div>
                    <p className="font-bold text-neutral-800">3. Staviteľka</p>
                    <p className="text-[8px] text-neutral-400 font-medium">Získajte 400+ XP</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 p-1 px-1.5 bg-white rounded-xl border border-amber-200 text-yellow-950">
                  <span className="text-sm">👑</span>
                  <div>
                    <p className="font-bold text-neutral-850">6. Kráľovná</p>
                    <p className="text-[8px] text-amber-700 font-bold">Status 2200+ XP</p>
                  </div>
                </div>
              </div>

              <div className="p-2 bg-yellow-50 text-[10px] text-yellow-900 rounded-xl flex gap-1.5 items-start mt-1 border border-yellow-205">
                <Lightbulb className="w-3.5 h-3.5 text-yellow-600 flex-shrink-0" />
                <p className="leading-tight font-medium">
                  Za každé úspešné splnenie chores alebo sťahovania v okolí <strong>získate 50-200 XP</strong> a reálne 5★ recenzie od susedov!
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleFinish}
            className="w-full bg-neutral-950 hover:bg-neutral-850 text-white font-extrabold py-3.5 rounded-2xl text-xs transition cursor-pointer mt-5 shadow-md flex items-center justify-center gap-2"
          >
            Rozumiem, poďme na to! ✨ <Check className="w-4 h-4 text-yellow-405 text-[#F59E0B]" />
          </button>
        </div>
      )}

    </div>
  );
}
