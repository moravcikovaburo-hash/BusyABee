/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import FounderDashboard from './components/FounderDashboard';
import MobileAppSandbox from './components/MobileAppSandbox';
import { 
  INITIAL_USER, INITIAL_TASKS, POPULAR_BEES, INITIAL_CHATS, INITIAL_NOTIFICATIONS, INITIAL_TICKETS, INITIAL_REPORTS 
} from './mockData';
import { User, TaskListing, ChatThread, AppNotification, SupportTicket, CommunityReport, Hive, PopulationBracket } from './types';
import { Lightbulb, Smartphone, Info, Award, ShieldAlert, Sparkles, AlertCircle } from 'lucide-react';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { 
  bootstrapDatabaseData, 
  getUserProfile, 
  getLiveTasks, 
  getLiveHives, 
  getLiveReports, 
  getLiveChats, 
  getLiveBees 
} from './services/firebaseService';

export default function App() {
  const [currentMode, setCurrentMode] = useState<'founder' | 'app'>('app');

  // Unified reactive state nodes
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USER);
  const [allTasks, setAllTasks] = useState<TaskListing[]>(INITIAL_TASKS);
  const [activeBees, setActiveBees] = useState<User[]>(POPULAR_BEES);
  const [activeChats, setActiveChats] = useState<ChatThread[]>(INITIAL_CHATS);
  const [allNotifs, setAllNotifs] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [allTickets, setAllTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [allReports, setAllReports] = useState<CommunityReport[]>(INITIAL_REPORTS);

  // Hive Launch System states (Systém postupného otvárania miest)
  const [hives, setHives] = useState<Hive[]>([
    {
      id: 'hive_ruzinov',
      country: 'Slovensko',
      city: 'Bratislava',
      neighborhood: 'Bratislava - Ružinov',
      population: 80000,
      currentBees: 183,
      daysActive: 14,
    },
    {
      id: 'hive_petrzalka',
      country: 'Slovensko',
      city: 'Bratislava',
      neighborhood: 'Bratislava - Petržalka',
      population: 114000,
      currentBees: 512,
      daysActive: 30,
    },
    {
      id: 'hive_stare_mesto',
      country: 'Slovensko',
      city: 'Bratislava',
      neighborhood: 'Bratislava - Staré Mesto',
      population: 43000,
      currentBees: 258,
      daysActive: 25,
    },
    {
      id: 'hive_rottenburg',
      country: 'Nemecko',
      city: 'Rottenburg',
      neighborhood: 'Rottenburg - Centrum',
      population: 4300,
      currentBees: 43,
      daysActive: 8,
      customTarget: 50,
    }
  ]);

  const [populationBrackets, setPopulationBrackets] = useState<PopulationBracket[]>([
    { limit: 2000, targetBees: 15 },
    { limit: 5000, targetBees: 30 },
    { limit: 20000, targetBees: 60 },
    { limit: 50000, targetBees: 120 },
    { limit: 99999999, targetBees: 200 }
  ]);

  // 1. Auth state observer & automatic session restorer with responsive bootstrapping
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (authUser) => {
      setIsAuthLoading(true);
      if (authUser) {
        console.log(`Authenticated live Firebase user: ${authUser.uid}`);
        setIsAuthenticated(true);
        try {
          // Seeding database only occurs once we verified user is authorized to write
          await bootstrapDatabaseData();
          
          const profile = await getUserProfile(authUser.uid);
          if (profile) {
            setCurrentUser(profile);
          } else {
            console.warn(`No Firestore profile document existed yet for ID: ${authUser.uid}`);
          }
        } catch (e) {
          console.error(`Error loading state or bootstrapping for user ${authUser.uid}:`, e);
        }
      } else {
        console.log('No authenticated user session active. Serving default community guest mode.');
        setIsAuthenticated(false);
        setCurrentUser(INITIAL_USER);
      }
      setIsAuthLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setIsAuthenticated(false);
      setCurrentUser(INITIAL_USER);
    } catch (e) {
      console.error("Firebase Signout failed:", e);
    }
  };

  // 2. Live subscriptions to global databases (only when authenticated)
  useEffect(() => {
    if (!isAuthenticated) return;

    let unsubTasks: any;
    let unsubHives: any;
    let unsubBees: any;

    getLiveTasks((tasks) => setAllTasks(tasks))
      .then((unsub) => { unsubTasks = unsub; })
      .catch(e => console.error(e));

    getLiveHives((hivesList) => setHives(hivesList))
      .then((unsub) => { unsubHives = unsub; })
      .catch(e => console.error(e));

    getLiveBees((beesList) => setActiveBees(beesList))
      .then((unsub) => { unsubBees = unsub; })
      .catch(e => console.error(e));

    return () => {
      if (unsubTasks) unsubTasks();
      if (unsubHives) unsubHives();
      if (unsubBees) unsubBees();
    };
  }, [isAuthenticated]);

  // 4. Client chat subscription scoped to currentUser
  useEffect(() => {
    if (!isAuthenticated || !auth.currentUser) return;
    if (!currentUser || !currentUser.id || currentUser.id === INITIAL_USER.id) return;

    let unsubChats: any;
    getLiveChats(currentUser.id, (chatsList) => {
      setActiveChats(chatsList);
    })
      .then((unsub) => { unsubChats = unsub; })
      .catch(e => console.error(e));

    return () => {
      if (unsubChats) unsubChats();
    };
  }, [currentUser?.id]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans transition-colors duration-200">
      
      {/* CO-FOUNDER CONSOLE TOP NAVIGATION BAR */}
      <header className={`bg-zinc-950 text-white py-5 px-6 sm:px-8 border-b border-zinc-800 shadow-lg ${
        currentMode === 'app' ? 'hidden md:block' : ''
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 bg-yellow-400 rounded-2xl flex items-center justify-center text-3xl shadow-lg shadow-yellow-400/20 transform hover:scale-105 transition">
              🐝
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight font-display text-white">
                  BusyABee Inc.
                </h1>
                <div className="px-2.5 py-0.5 bg-yellow-400/10 text-yellow-400 text-[10px] font-bold rounded-full border border-yellow-400/20 uppercase tracking-wider font-mono">
                  CO-FOUNDER WORKBENCH
                </div>
              </div>
              <p className="text-zinc-400 text-xs mt-0.5">
                Connecting neighborly skill swaps and volunteer assistance.
              </p>
            </div>
          </div>

          {/* Toggle Switches */}
          <div className="bg-zinc-900 p-1.5 rounded-2xl border border-zinc-800 flex gap-2 w-full sm:w-auto">
            <button
              onClick={() => setCurrentMode('founder')}
              className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 font-mono ${
                currentMode === 'founder'
                  ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/15'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              <Lightbulb className="w-4 h-4" /> 💡 Founder Strategy Room
            </button>
            <button
              onClick={() => setCurrentMode('app')}
              className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 font-mono ${
                currentMode === 'app'
                  ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/15'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              <Smartphone className="w-4 h-4" /> 📱 Live MVP Sandbox
            </button>
          </div>
        </div>
      </header>

      {/* WORKSPACE AREA */}
      <main className={`flex-1 w-full mx-auto ${
        currentMode === 'app' 
          ? 'p-0 md:p-6 lg:p-8 space-y-0 md:space-y-8 max-w-none md:max-w-7xl' 
          : 'p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl'
      }`}>
        
        {/* Welcome Info Box */}
        <div className={`bg-white border border-slate-200 rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm animate-fadeIn ${
          currentMode === 'app' ? 'hidden md:flex' : ''
        }`}>
          <div className="flex items-start gap-3.5">
            <div className="p-3 bg-yellow-400 text-black rounded-2xl flex-shrink-0 shadow-md">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 font-display">
                Welcome to the BusyABee Startup Launchpad!
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed mt-1">
                You are currently previewing the <strong>complete prototype and specification manual</strong> designed for launching to Greenwood's first 1,000 citizens. Toggle between the strategic reports (audits, scaling formulas, PostgreSQL structures, roadmap timelines) and the live sandbox to experience how users complete chores and level up in real time.
              </p>
            </div>
          </div>

          <div className="flex gap-2 flex-shrink-0 w-full md:w-auto text-xs text-center font-mono">
            <span className="bg-yellow-50 border border-yellow-200 text-yellow-803 font-bold px-3 py-1.5 rounded-xl">
              👥 1,003 Pilot Neighbors
            </span>
            <span className="bg-yellow-50 border border-yellow-200 text-yellow-803 font-bold px-3 py-1.5 rounded-xl">
              ✨ Free & Paid Help
            </span>
          </div>
        </div>

        {currentMode === 'founder' ? (
          /* SECTION 1: BUSINESS AUDIT & SPECIFICATIONS DOCK */
          <div className="space-y-6">
            <FounderDashboard 
              hives={hives}
              setHives={setHives}
              populationBrackets={populationBrackets}
              setPopulationBrackets={setPopulationBrackets}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-2xl border border-neutral-200">
              <div className="space-y-3">
                <h4 className="font-bold font-display text-neutral-900 flex items-center gap-1.5 text-sm">
                  <Lightbulb className="w-4 h-4 text-yellow-600" /> Co-Founder Launch Action Formula
                </h4>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  BusyABee is designed around <strong>zero-commissions mutual support and helper compensation arrangements</strong>. By dropping expensive platform transaction fees and subscription walls, we remove the friction inherent in typical service apps. Neighbors feel safe to negotiate direct and fair compensation, establishing authentic community capital.
                </p>
                <div className="text-xs text-neutral-500 font-semibold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-yellow-400"></span> {hives.length} Aktívnych/Pripravovaných Úľov
                  <span className="w-2 h-2 rounded-full bg-yellow-400"></span> Peer-Reviewed Rating System Active
                </div>
              </div>

              <div className="space-y-3 border-t md:border-t-0 md:border-l border-neutral-200 pt-4 md:pt-0 md:pl-6">
                <h4 className="font-bold font-display text-neutral-900 flex items-center gap-1.5 text-sm">
                  <Smartphone className="w-4 h-4 text-yellow-500" /> Interactive Mobile-First Prototype Sandbox
                </h4>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  We have fully implemented BusyABee using a highly polished mobile-first viewport design. Switch to the <strong>MVP Sandbox</strong> to trigger active chats, post custom tasks, filter categories, submit support/violations tickets, and view the automated admin panel that maintains order on the platform.
                </p>
                
                <button
                  onClick={() => setCurrentMode('app')}
                  className="bg-neutral-900 text-white font-bold text-xs py-2 px-4 rounded-lg hover:bg-neutral-800 transition flex items-center gap-1 w-full justify-center"
                >
                  Launch Live Prototype Sandbox &rarr;
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* SECTION 2: INTERACTIVE PRODUCT SANDBOX (MOBILE FRAME) */
          <div className="space-y-0 md:space-y-6">
            <div className={`text-center space-y-1 ${currentMode === 'app' ? 'hidden md:block' : ''}`}>
              <h3 className="text-2xl font-bold font-display text-neutral-950">
                Live Chat & Chores Swap Simulator
              </h3>
              <p className="text-xs text-neutral-500 max-w-lg mx-auto">
                Test custom neighbor listings, toggle the moderator admin desk, submit user flags, or hit the complete chores button to rank Alex's experience points dynamically.
              </p>
            </div>

            <MobileAppSandbox
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
              allTasks={allTasks}
              setAllTasks={setAllTasks}
              activeBees={activeBees}
              setActiveBees={setActiveBees}
              activeChats={activeChats}
              setActiveChats={setActiveChats}
              allNotifs={allNotifs}
              setAllNotifs={setAllNotifs}
              allTickets={allTickets}
              setAllTickets={setAllTickets}
              allReports={allReports}
              setAllReports={setAllReports}
              hives={hives}
              setHives={setHives}
              populationBrackets={populationBrackets}
              setPopulationBrackets={setPopulationBrackets}
              onToggleMode={() => setCurrentMode('founder')}
              isAuthenticated={isAuthenticated}
              isAuthLoading={isAuthLoading}
              onSignOut={handleSignOut}
            />

            <div className={`bg-yellow-50 border border-yellow-200 rounded-xl p-4 max-w-lg mx-auto text-xs space-y-2 ${
              currentMode === 'app' ? 'hidden md:block' : ''
            }`}>
              <span className="font-bold text-neutral-900 block flex items-center gap-1">
                💡 Sandbox Features Cheat Sheet:
              </span>
              <ul className="list-disc pl-4 space-y-1 text-neutral-600">
                <li><strong>Try Leveling Up:</strong> Tap on any task in the "Task Lobby" and select "Approve Chores Completed" to award yourself XP instantly and recalculate your Bee Ranks!</li>
                <li><strong>Try Live Chats:</strong> Navigate to messages and tap "Marcus Chen". Write "Hey, how much does the chore cost?" to trigger automated neighborhood safety AI responses!</li>
                <li><strong>Try Reporting:</strong> Flag a listing violating rules. Then toggle to the **Admin** tab to dismiss, mock-ban, or resolve reports instantly.</li>
              </ul>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className={`bg-neutral-900 text-neutral-500 text-xs py-8 px-4 text-center border-t border-neutral-850 mt-12 ${
        currentMode === 'app' ? 'hidden md:block' : ''
      }`}>
        <div className="max-w-7xl mx-auto space-y-2">
          <div className="flex items-center justify-center gap-2 text-white">
            <span className="text-lg">🐝</span>
            <span className="font-display font-medium">BusyABee Inc. • Launching Greenwood Season MVP</span>
          </div>
          <p className="max-w-md mx-auto leading-relaxed">
            BusyABee is an eco-friendly neighbor connection platform. Developed using React 19, premium Tailwind CSS v4 components, and responsive Lucide icons.
          </p>
          <div className="pt-2 text-[10px] font-mono text-neutral-600">
            © 2026 BusyABee. All rights reserved. Built with pride for local communities.
          </div>
        </div>
      </footer>
    </div>
  );
}
