/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { User, ChatThread, DirectMessage } from '../types';
import { Send, Image, Smile, Trash, Paperclip, MessageSquare, Heart, ThumbsUp, Star, HelpCircle, ShieldCheck, ArrowLeft } from 'lucide-react';
import { saveChatThread } from '../services/firebaseService';

interface ChatSystemProps {
  currentUser: User;
  activeChats: ChatThread[];
  setActiveChats: React.Dispatch<React.SetStateAction<ChatThread[]>>;
  onNavigateToTask: (taskId: string) => void;
  blockedUserIds: string[];
  onToggleBlockUser: (userId: string) => void;
  mutedUserIds: string[];
  onToggleMuteUser: (userId: string) => void;
  onSubmitReport: (reportedName: string, targetId: string, reason: string, details: string) => void;
}

export default function ChatSystem({ 
  currentUser, 
  activeChats, 
  setActiveChats, 
  onNavigateToTask,
  blockedUserIds,
  onToggleBlockUser,
  mutedUserIds,
  onToggleMuteUser,
  onSubmitReport
}: ChatSystemProps) {
  const [selectedThread, setSelectedThread] = useState<ChatThread | null>(null);
  const [inputText, setInputText] = useState('');
  const [mockAttachment, setMockAttachment] = useState<{ name: string; type: string; url: string } | null>(null);
  const [censorWarning, setCensorWarning] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // States for safety controls
  const [showSafetyMenu, setShowSafetyMenu] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('Nedodržiavanie komunitných pravidiel');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);

  // Checks if message contains Slovak/CZ/International mobile numbers or bank accounts/IBAN codes
  const detectPhoneOrBank = (text: string): { blocked: boolean; reason: string | null } => {
    // Matches standard Slovak/Czech formats e.g. +421 9xx xxx xxx, 09xx xxx xxx, or raw sequence of 9-13 digits
    const phoneRegex = /(?:\+?42[01]\s*9\d{2}\s*\d{3}\s*\d{3}|\b09[01245]\d\s*\d{3}\s*\d{3}\b|\b\d{4}\s*\d{3}\s*\d{3}\b|\b\d{9,15}\b)/;
    
    // Matches standard Slovak format IBAN, e.g. SKxx xxxx xxxx xxxx xxxx or classical bank account fraction suffixes like 12345/0900
    const ibanRegex = /(?:[A-Z]{2}\d{2}\s*(?:\d{4}\s*){4,5}\d{0,4}|\b\d{4,10}[-\/]\d{4}\b)/i;

    if (phoneRegex.test(text)) {
      return { blocked: true, reason: 'Zdieľanie telefónnych čísiel je zakázané. Na bezpečných podmienkach a mieste práce sa dohodnite priamo cez chat!' };
    }
    if (ibanRegex.test(text)) {
      return { blocked: true, reason: 'Zdieľanie bankových účtov a IBAN-ov je z bezpečnostných dôvodov zakázané. Platiť môžete v hotovosti alebo osobne po dokončení výpomoci.' };
    }

    return { blocked: false, reason: null };
  };

  // Auto-scroll to bottom on chat load
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedThread?.messages, selectedThread]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread) return;
    if (!inputText.trim() && !mockAttachment) return;

    // Validate if message contains phone or bank details
    const checkStatus = detectPhoneOrBank(inputText);
    if (checkStatus.blocked && checkStatus.reason) {
      setCensorWarning(checkStatus.reason);
      return; // Stops sending!
    }
    setCensorWarning(null); // Clear any old warnings

    const newMessage: DirectMessage = {
      id: `msg_${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      text: inputText.trim() + (mockAttachment ? ` 📎 [Príloha: ${mockAttachment.name}]` : ''),
      timestamp: 'Práve teraz'
    };

    const updatedMessages = [...selectedThread.messages, newMessage];
    
    // Create new updated thread object
    const updatedThread: ChatThread = {
      ...selectedThread,
      messages: updatedMessages,
      lastMessageText: newMessage.text,
      lastMessageTime: 'Práve teraz',
      unreadCount: 0
    };

    // Update state lists
    const updatedThreadsList = activeChats.map(c => 
      c.id === selectedThread.id ? updatedThread : c
    );
    
    setActiveChats(updatedThreadsList);
    setSelectedThread(updatedThread);
    saveChatThread(updatedThread).catch(e => console.error(e));
    
    const sentText = inputText;
    setInputText('');
    setMockAttachment(null);

    // Simulate reactive local response after a brief delay
    setTimeout(() => {
      let responseText = "Jasné, doručené! Teším sa na spoluprácu. 😊";
      const normalized = sentText.toLowerCase();

      if (normalized.includes('cesta') || normalized.includes('kde')) {
        responseText = "Práve odchádzam z domu, budem u teba zhruba o 15 minút! Mám aj to náradie.";
      } else if (normalized.includes('koho') || normalized.includes('pes') || normalized.includes('psi')) {
        responseText = "O psíkov sa starám odmalička, netreba sa ničoho báť. Bernard bude v bezpečí!";
      } else if (normalized.includes('cena') || normalized.includes('platba') || normalized.includes('peniaze')) {
        responseText = "Cena práce alebo typ kompenzácie (či už ide o bezplatnú výpomoc, fľašu sirupu alebo finančnú odmenu) je vždy uvedený priamo v inzeráte alebo v profile pomocníka. Susedské platby a dohody prebiehajú priamo medzi nami mimo platformy. BusyBee si neúčtuje žiadne provízie! 🤝";
      } else if (normalized.includes('dakujem') || normalized.includes('vďaka')) {
        responseText = "Niet za čo! Sme predsa susedia, musíme si v našom úli pomáhať.";
      }

      const botResponse: DirectMessage = {
        id: `msg_bot_${Date.now()}`,
        senderId: selectedThread.otherParticipantId,
        senderName: selectedThread.otherParticipantName,
        senderAvatar: selectedThread.otherParticipantAvatar,
        text: responseText,
        timestamp: 'Pred chvíľou'
      };

      const withBotMessages = [...updatedMessages, botResponse];
      
      const finalThread: ChatThread = {
        ...updatedThread,
        messages: withBotMessages,
        lastMessageText: responseText,
        lastMessageTime: 'Pred chvíľou'
      };

      const finalChatsList = updatedThreadsList.map(c => 
        c.id === selectedThread.id ? finalThread : c
      );

      setActiveChats(finalChatsList);
      saveChatThread(finalThread).catch(e => console.error(e));
      
      // Update local view if still in the same thread
      if (selectedThread && selectedThread.id === finalThread.id) {
        setSelectedThread(finalThread);
      }
    }, 1500);
  };

  const handleSimulateAttachment = () => {
    // Mock attaching a photo
    setMockAttachment({
      name: 'fotka_mesta_oprava.jpg',
      type: 'image',
      url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200'
    });
  };

  const handleMessageReaction = (msgId: string, emoji: string) => {
    if (!selectedThread) return;
    
    const updatedMessages = selectedThread.messages.map(m => {
      if (m.id === msgId) {
        // Simple mock of embedding reaction in text
        if (m.text.includes(emoji)) return m;
        return {
          ...m,
          text: `${m.text} ${emoji}`
        };
      }
      return m;
    });

    const finalThread = {
      ...selectedThread,
      messages: updatedMessages
    };

    setSelectedThread(finalThread);
    setActiveChats(activeChats.map(c => c.id === selectedThread.id ? finalThread : c));
  };

  return (
    <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm flex flex-col h-[520px] text-neutral-800 animate-fadeIn">
      
      {/* CHAT LISTING MODE */}
      {!selectedThread ? (
        <div className="flex-1 flex flex-col">
          <div className="p-4 border-b border-neutral-100 text-left bg-neutral-50/50">
            <h3 className="font-extrabold text-sm text-neutral-900 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-neutral-500" /> Moje Správy & Susedské Vlákna
            </h3>
            <p className="text-[10px] text-neutral-400 mt-0.5">Komunikujte bezpečne vo vnútri platformy BusyBee</p>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-neutral-100">
            {activeChats.filter(c => !blockedUserIds.includes(c.otherParticipantId)).length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <span className="text-3xl">💬</span>
                <p className="text-xs font-bold text-neutral-400">Žiadne aktívne nadviazané konverzácie</p>
                <p className="text-[10px] text-neutral-400 max-w-xs mx-auto">Vyberte si suseda v Lobby alebo Adresári a spustite rýchlu správu.</p>
              </div>
            ) : (
              activeChats
                .filter(c => !blockedUserIds.includes(c.otherParticipantId))
                .map(chat => {
                  const isMuted = mutedUserIds.includes(chat.otherParticipantId);
                  return (
                    <div
                      key={chat.id}
                      onClick={() => {
                        setSelectedThread(chat);
                        // Mark as read mock
                        setActiveChats(activeChats.map(c => c.id === chat.id ? { ...c, unreadCount: 0 } : c));
                        // Close safety menus
                        setShowSafetyMenu(false);
                        setShowReportForm(false);
                      }}
                      className="p-3 px-4 hover:bg-neutral-50 cursor-pointer flex items-center justify-between text-left transition duration-150"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img src={chat.otherParticipantAvatar} className="w-10 h-10 rounded-full object-cover border" alt="" />
                          {chat.unreadCount > 0 && !isMuted && (
                            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-yellow-400 border-2 border-white rounded-full animate-pulse"></span>
                          )}
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-extrabold text-xs text-neutral-900">{chat.otherParticipantName}</span>
                            {chat.otherParticipantTitle && (
                              <span className="text-[8px] bg-yellow-50 text-yellow-800 border px-1.5 py-0.2 rounded font-mono font-bold">
                                {chat.otherParticipantTitle}
                              </span>
                            )}
                            {isMuted && (
                              <span className="text-[10px] text-neutral-400 ml-1 inline-block" title="Upozornenia sú stlmené">🔇</span>
                            )}
                          </div>
                          <p className="text-[10.5px] text-neutral-500 line-clamp-1 mt-0.5">
                            {chat.lastMessageText}
                          </p>
                        </div>
                      </div>

                      <div className="text-right text-[9px] font-mono text-neutral-400 flex flex-col gap-1 shrink-0">
                        <span>{chat.lastMessageTime}</span>
                        {chat.unreadCount > 0 && !isMuted && (
                          <span className="bg-yellow-400 text-neutral-950 px-1 rounded-full text-[8.5px] font-bold self-end">
                            {chat.unreadCount}x
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      ) : (
        
        /* CHAT ACTIVE VIEW SYSTEM */
        <div className="flex-1 flex flex-col justify-between">
          
          {/* HEADER BAR */}
          <div className="p-3.5 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/50">
            <div className="flex items-center gap-2.5 text-left">
              <button
                onClick={() => {
                  setSelectedThread(null);
                  setShowSafetyMenu(false);
                  setShowReportForm(false);
                }}
                className="p-1 px-2 hover:bg-neutral-100 text-neutral-500 rounded-lg text-xs font-bold transition mr-1 animate-fadeIn"
              >
                &larr; Späť
              </button>

              <div className="relative">
                <img src={selectedThread.otherParticipantAvatar} className="w-9 h-9 rounded-full object-cover border" alt="" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border border-white rounded-full"></span>
              </div>
              <div>
                <p className="text-xs font-extrabold text-neutral-900 leading-tight">
                  {selectedThread.otherParticipantName}
                </p>
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-emerald-600 font-bold">● Online</span>
                  <span className="text-[8.5px] text-neutral-400 uppercase font-mono tracking-wider font-bold">• Susedská výpomoc</span>
                </div>
              </div>
            </div>

            {/* SAFETY dropdown toggle */}
            <div className="relative flex items-center gap-1.5 shrink-0">
              {mutedUserIds.includes(selectedThread.otherParticipantId) && (
                <span className="text-xs" title="Upozornenia stlmené">🔇</span>
              )}
              {blockedUserIds.includes(selectedThread.otherParticipantId) && (
                <span className="text-xs text-rose-500 font-bold" title="Používateľ zablokovaný">🚫</span>
              )}

              <button
                type="button"
                onClick={() => setShowSafetyMenu(!showSafetyMenu)}
                className="bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-[10px] font-black p-1.5 px-3 flex items-center gap-1 transition active:scale-95 cursor-pointer shadow-3xs uppercase tracking-wider"
              >
                Bezpečnosť 🛡️
              </button>

              {/* Float Safety Dropdown card */}
              {showSafetyMenu && (
                <div className="absolute right-0 top-full mt-1.5 w-48 bg-white border border-neutral-200 rounded-2xl p-2.5 shadow-md z-50 text-left space-y-1 animate-slideDown">
                  <span className="text-[8px] font-bold text-neutral-400 font-mono uppercase tracking-widest block px-1.5">🛡️ Ochrana chatu</span>
                  
                  {/* Mute trigger button */}
                  <button
                    type="button"
                    onClick={() => {
                      onToggleMuteUser(selectedThread.otherParticipantId);
                      setShowSafetyMenu(false);
                    }}
                    className="w-full text-left text-[11px] font-bold text-neutral-700 hover:bg-neutral-50 p-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                  >
                    {mutedUserIds.includes(selectedThread.otherParticipantId) ? '🔊 Zrušiť stlmenie' : '🔇 Stlmiť upozornenia'}
                  </button>

                  {/* Block trigger button */}
                  <button
                    type="button"
                    onClick={() => {
                      onToggleBlockUser(selectedThread.otherParticipantId);
                      setShowSafetyMenu(false);
                    }}
                    className={`w-full text-left text-[11px] font-bold p-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer ${
                      blockedUserIds.includes(selectedThread.otherParticipantId)
                        ? 'text-emerald-700 hover:bg-emerald-50'
                        : 'text-rose-700 hover:bg-rose-50'
                    }`}
                  >
                    {blockedUserIds.includes(selectedThread.otherParticipantId) ? '🔓 Odblokovať suseda' : '🚫 Zablokovať suseda'}
                  </button>

                  {/* Report form trigger button */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowReportForm(true);
                      setShowSafetyMenu(false);
                      setReportSuccess(false);
                      setReportDetails('');
                    }}
                    className="w-full text-left text-[11px] font-bold text-amber-700 hover:bg-amber-50 p-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                  >
                    🚩 Nahlásiť používateľa
                  </button>
                </div>
              )}
            </div>
          </div>
          {showReportForm ? (
            <div className="flex-1 p-5 bg-white space-y-4 text-left animate-fadeIn overflow-y-auto max-h-[380px]">
              <div className="flex justify-between items-center pb-2 border-b">
                <h4 className="font-extrabold text-sm text-neutral-900 flex items-center gap-1.5">
                  <span>🚩 Nahlásenie správania</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setShowReportForm(false)}
                  className="text-xs font-black text-rose-600 hover:text-rose-800"
                >
                  Zavrieť [x]
                </button>
              </div>

              {reportSuccess ? (
                <div className="bg-emerald-50 border border-emerald-200 p-4.5 rounded-2xl text-center space-y-3.5">
                  <span className="text-3xl block animate-bounce">🎉</span>
                  <h5 className="font-black text-emerald-900 text-xs">Nahlásenie bolo odoslané!</h5>
                  <p className="text-[10.5px] text-emerald-700 leading-normal font-semibold">
                    Ďakujeme. Podnet sme priradili na preskúmanie. Aktivita a správy používateľa <strong>{selectedThread.otherParticipantName}</strong> budú analyzované. V prípade overeného podvodu okamžite zablokujeme prístup do komunity BusyBee.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowReportForm(false);
                      setReportSuccess(false);
                    }}
                    className="bg-neutral-900 text-white font-bold px-4 py-2 rounded-xl text-[10px] text-center uppercase tracking-wide cursor-pointer"
                  >
                    Späť do chatu
                  </button>
                </div>
              ) : (
                <div className="space-y-4 text-[11px]">
                  <p className="text-neutral-500 font-semibold leading-normal">
                    Filtrujeme hlásenia manuálne. Nahlasujete používateľa <strong>{selectedThread.otherParticipantName}</strong>.
                  </p>

                  <div className="space-y-1">
                    <label className="font-bold text-neutral-450 block uppercase text-[8.5px] tracking-wide">Dôvod nahlásenia</label>
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-250 rounded-xl p-2.5 outline-none font-bold text-neutral-800"
                    >
                      <option value="Nedodržiavanie komunitných pravidiel">Nedodržiavanie komunitných pravidiel</option>
                      <option value="Žiada telefónne číslo / WhatsApp">Žiada telefónne číslo / WhatsApp</option>
                      <option value="Podvody s odplatou vopred">Podvody s odplatou vopred</option>
                      <option value="Nevhodné alebo urážlivé vyjadrovanie">Nevhodné alebo urážlivé vyjadrovanie</option>
                      <option value="Iné včelie spory">Iné včelie spory</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-neutral-450 block uppercase text-[8.5px] tracking-wide">Podrobnosti a opis incidentu</label>
                    <textarea
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      rows={3}
                      placeholder="Uveďte bližší dôvod podozrenia alebo kontext pre rýchlejšie posúdenie..."
                      className="w-full bg-neutral-50 border border-neutral-250 rounded-xl p-2.5 outline-none font-semibold text-neutral-800"
                    ></textarea>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowReportForm(false)}
                      className="flex-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-600 font-bold py-2.5 rounded-xl uppercase text-[9.5px] tracking-wider cursor-pointer"
                    >
                      Zrušiť
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSubmitReport(
                          selectedThread.otherParticipantName,
                          selectedThread.otherParticipantId,
                          reportReason,
                          reportDetails
                        );
                        setReportSuccess(true);
                      }}
                      disabled={!reportDetails.trim()}
                      className="flex-1 bg-neutral-900 disabled:opacity-50 hover:bg-neutral-850 text-white font-bold py-2.5 rounded-xl uppercase text-[9.5px] tracking-wider cursor-pointer"
                    >
                      Odoslať nahlásenie &rarr;
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-neutral-50/20 max-h-[340px]">
              {/* Persistent Safe Chat Notice Badge */}
              <div className="bg-amber-50/40 border border-amber-200/50 rounded-2xl p-3 text-left space-y-1 text-neutral-850 shadow-3xs">
                <div className="flex items-center gap-1.5 font-extrabold text-[10.5px] text-amber-900">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  Dohoda iba cez chat BusyBee 🤝
                </div>
                <p className="text-[9.5px] text-neutral-600 leading-normal font-semibold">
                  Na mieste výkonu a odplate sa dohodnite výhradne prostredníctvom tohto chatu. Vymieňanie telefónnych čísiel a bankových kontaktov (IBAN) je pre vašu ochranu zakázané.
                </p>
              </div>

              {selectedThread.messages.map((msg, i) => {
                const isMe = msg.senderId === currentUser.id;
                return (
                  <div key={msg.id} className={`flex items-start gap-2.5 ${isMe ? 'justify-end' : 'justify-start'}`}>
                    {!isMe && (
                      <img src={msg.senderAvatar} className="w-7 h-7 rounded-full object-cover border flex-shrink-0" alt="" />
                    )}

                    <div className="space-y-1 max-w-[70%]">
                      <div className={`p-3 rounded-2xl text-[11px] leading-relaxed relative ${
                        isMe 
                          ? 'bg-neutral-900 text-white rounded-tr-xs shadow-xs' 
                          : 'bg-white border rounded-tl-xs text-neutral-800 shadow-3xs'
                      }`}>
                        <p className="break-words">{msg.text}</p>
                        
                        {/* Micro reaction option */}
                        <div className="absolute -bottom-2 right-1 flex gap-0.5">
                          <button 
                            onClick={() => handleMessageReaction(msg.id, '👍')}
                            className="bg-white border hover:bg-neutral-50 text-[8px] h-4 w-4 rounded-full flex items-center justify-center shadow-3xs cursor-pointer"
                          >
                            👍
                          </button>
                          <button 
                            onClick={() => handleMessageReaction(msg.id, '❤️')}
                            className="bg-white border hover:bg-neutral-50 text-[8px] h-4 w-4 rounded-full flex items-center justify-center shadow-3xs cursor-pointer"
                          >
                            ❤️
                          </button>
                        </div>
                      </div>

                      <div className={`text-[8px] font-mono text-neutral-400 block px-1 ${isMe ? 'text-right' : 'text-left'}`}>
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* INPUT FORM WITH ACTIONS */}
          {blockedUserIds.includes(selectedThread.otherParticipantId) ? (
            <div className="p-4 bg-rose-50 border-t border-rose-200 text-center text-[10.5px] font-bold text-rose-800 flex items-center justify-center gap-1.5 animate-fadeIn">
              <span>🔒 Tento používateľ je zablokovaný. Nemôžete mu posielať správy.</span>
            </div>
          ) : !showReportForm && (
            <div className="p-3 border-t bg-white space-y-2">
              
              {/* Censor Warning Message Box */}
              {censorWarning && (
                <div className="bg-amber-100 border-2 border-amber-300 text-amber-950 p-2.5 rounded-xl text-[10px] font-bold leading-normal flex items-start gap-1.5 shadow-3xs animate-shake">
                  <span className="text-sm shrink-0">⚠️</span>
                  <div className="flex-1">
                    <span>{censorWarning}</span>
                    <button 
                      type="button" 
                      onClick={() => setCensorWarning(null)} 
                      className="ml-2 text-[9px] text-neutral-500 hover:text-neutral-900 border border-neutral-300 rounded px-1 cursor-pointer float-right uppercase tracking-wider"
                    >
                      Rozumiem
                    </button>
                  </div>
                </div>
              )}

              {/* Displaying mock attachment if loaded */}
              {mockAttachment && (
                <div className="bg-neutral-50 p-1.5 rounded-lg border flex items-center justify-between text-[10px]">
                  <span className="text-neutral-500 font-mono truncate flex items-center gap-1">
                    📎 {mockAttachment.name} (Priložené)
                  </span>
                  <button 
                    onClick={() => setMockAttachment(null)}
                    className="font-bold text-rose-500 hover:text-rose-700 px-1 font-mono uppercase text-[9px]"
                  >
                    Zrušiť
                  </button>
                </div>
              )}

              <form onSubmit={handleSend} className="flex gap-2 items-center">
                <button
                  type="button"
                  onClick={handleSimulateAttachment}
                  className="p-2 text-neutral-400 hover:text-neutral-700 bg-neutral-50 rounded-xl border border-neutral-200 cursor-pointer"
                  title="Priložiť fotku miesta"
                >
                  <Image className="w-4 h-4 text-neutral-500" />
                </button>

                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Napíšte správu pre suseda..."
                  className="bg-neutral-50 border border-neutral-250 rounded-xl p-2.5 text-xs flex-1 text-neutral-800 font-medium focus:outline-none focus:border-yellow-400"
                />

                <button
                  type="submit"
                  className="bg-yellow-400 hover:bg-yellow-500 text-neutral-950 font-bold p-2.5 px-3.5 rounded-xl text-xs transition cursor-pointer shadow-xs"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
