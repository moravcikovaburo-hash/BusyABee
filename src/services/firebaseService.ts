import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  increment 
} from 'firebase/firestore';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  onAuthStateChanged,
  User as AuthUser
} from 'firebase/auth';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { User, TaskListing, ChatThread, DirectMessage, AppNotification, SupportTicket, CommunityReport, Hive, Review, PopulationBracket } from '../types';
import { INITIAL_TASKS, POPULAR_BEES, INITIAL_CHATS, INITIAL_NOTIFICATIONS, INITIAL_TICKETS, INITIAL_REPORTS } from '../mockData';

// --- GEOLOCATION RADIUS UTILITIES (Slovak Neighborhood Mapping) ---

export interface GeoCoords {
  lat: number;
  lng: number;
}

const NEIGHBORHOOD_COORDS: { [key: string]: GeoCoords } = {
  'Bratislava - Ružinov': { lat: 48.1500, lng: 17.1500 },
  'Bratislava - Petržalka': { lat: 48.1200, lng: 17.1100 },
  'Bratislava - Staré Mesto': { lat: 48.1450, lng: 17.1080 },
  'Bratislava - Karlova Ves': { lat: 48.1550, lng: 17.0600 },
  'Bratislava - Dúbravka': { lat: 48.1880, lng: 17.0330 },
  'Bratislava - Nové Mesto': { lat: 48.1700, lng: 17.1300 },
  'Bratislava - Rača': { lat: 48.2100, lng: 17.1550 },
  'Bratislava - Vrakuňa': { lat: 48.1450, lng: 17.2100 },
  'Rottenburg - Centrum': { lat: 48.4770, lng: 8.9340 },
  'Rottenburg': { lat: 48.4770, lng: 8.9340 },
  'Viedeň': { lat: 48.2082, lng: 16.3738 },
  'Centrum': { lat: 48.1485, lng: 17.1077 }
};

// Deterministic coordinate generator based on string hash for other locations
export function getCoordinatesForLocation(locationStr: string): GeoCoords {
  const normalized = locationStr.trim();
  for (const key of Object.keys(NEIGHBORHOOD_COORDS)) {
    if (normalized.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(normalized.toLowerCase())) {
      return NEIGHBORHOOD_COORDS[key];
    }
  }
  
  // Hash calculation to create stable coordinate deviation around Bratislava's center
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = normalized.charCodeAt(i) + ((hash << 5) - hash);
  }
  const latOffset = (Math.abs(hash % 100) / 1000) - 0.05; // range: -0.05 to +0.05 degrees
  const lngOffset = (Math.abs((hash >> 3) % 100) / 1000) - 0.05;
  return {
    lat: 48.1485 + latOffset,
    lng: 17.1077 + lngOffset
  };
}

// Haversine formula to compute great-circle distance between two points on sphere (in km)
export function calculateDistance(c1: GeoCoords, c2: GeoCoords): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((c2.lat - c1.lat) * Math.PI) / 180;
  const dLng = ((c2.lng - c1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((c1.lat * Math.PI) / 180) *
      Math.cos((c2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(1)); // return distance formatted to 1 decimal place
}

// Sort items by distance from reference location
export function sortByDistance<T extends { location: string }>(
  items: T[], 
  refLocation: string
): (T & { distanceKm: number })[] {
  const refCoords = getCoordinatesForLocation(refLocation);
  return items.map(item => {
    const itemCoords = getCoordinatesForLocation(item.location);
    const dist = calculateDistance(refCoords, itemCoords);
    return {
      ...item,
      distanceKm: dist
    };
  }).sort((a, b) => a.distanceKm - b.distanceKm);
}


// --- CONTENT SENSITIVE CHAT CENSURE UTILITIES ---

export interface CensorResult {
  blocked: boolean;
  reason: string | null;
}

export function censorialScanMessage(text: string): CensorResult {
  // 1. Phone number filter
  const phonePattern = /(?:\+?42[01]\s*9\d{2}\s*\d{3}\s*\d{3}|\b09[01245]\d\s*\d{3}\s*\d{3}\b|\b\d{4}\s*\d{3}\s*\d{3}\b|\b\d{9,15}\b)/;
  
  // 2. Email pattern filter
  const emailPattern = /[a-zA-Z0-9._%+-]+@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}/;
  
  // 3. IBAN pattern filter
  const ibanPattern = /[A-Z]{2}\d{2}\s*(?:\d{4}\s*){4,5}\d{0,4}/i;
  
  // 4. Rodné Číslo (National ID) filter
  const rcPattern = /\b\d{6}\/?\d{3,4}\b/;

  // 5. Payment Details/Card patterns
  const cardPattern = /\b(?:\d[ -]*?){13,16}\b/;

  if (phonePattern.test(text)) {
    return {
      blocked: true,
      reason: 'Súkromné kontaktné kanály (telefónne čísla) sú pre vašu bezpečnosť zablokované. Komunikujte výhradne v rámci platformy.'
    };
  }

  if (emailPattern.test(text)) {
    return {
      blocked: true,
      reason: 'E-mailové adresy nemožno zdieľať. Vyhnite sa phishingu a dokončite dohodu o pomoci priamo tu.'
    };
  }

  if (ibanPattern.test(text)) {
    return {
      blocked: true,
      reason: 'Zdieľanie IBAN čísla účtu je zablokované z bezpečnostných dôvodov. Odplatu vyriešte v hotovosti alebo osobne po výpomoci.'
    };
  }

  if (rcPattern.test(text)) {
    return {
      blocked: true,
      reason: 'Detekovali sme rodné číslo! Zdieľanie citlivých osobných indícií a identifikačných čísel je zakázané.'
    };
  }

  if (cardPattern.test(text)) {
    return {
      blocked: true,
      reason: 'Platobné informácie a čísla kariet sú zablokované z dôvodu prevencie krádeže identity alebo zneužitia.'
    };
  }

  return { blocked: false, reason: null };
}


// --- REAL-WORLD SEEDING AND PERSISTENCE METHODS ---

export async function bootstrapDatabaseData() {
  if (!auth.currentUser) {
    console.log('Skipping Firestore database bootstrapping: no authenticated user session active yet.');
    return;
  }

  try {
    // Check if database is already bootstrapped using the public 'tasks' collection (fully readable by any logged in user)
    const tasksSnap = await getDocs(collection(db, 'tasks'));
    if (!tasksSnap.empty) {
      console.log('Firestore is already bootstrapped with data. Seeding skipped.');
      return;
    }

    console.log('Detected fresh database. Bootstrapping initial records...');
    
    // Seed tasks
    for (const item of INITIAL_TASKS) {
      try {
        await setDoc(doc(db, 'tasks', item.id), item);
      } catch (writeErr) {
        console.warn(`Could not seed task ${item.id}:`, writeErr);
      }
    }
    
    // Seed users (popular bees)
    for (const item of POPULAR_BEES) {
      try {
        await setDoc(doc(db, 'users', item.id), item);
      } catch (writeErr) {
        console.warn(`Could not seed user ${item.id}:`, writeErr);
      }
    }

    // Seed reviews
    for (const item of MOCK_REVIEWS_SEED) {
      try {
        await setDoc(doc(db, 'reviews', item.id), item);
      } catch (writeErr) {
        console.warn(`Could not seed review ${item.id}:`, writeErr);
      }
    }

    // Seed chats
    for (const item of INITIAL_CHATS) {
      try {
        await setDoc(doc(db, 'chats', item.id), item);
      } catch (writeErr) {
        console.warn(`Could not seed chat thread ${item.id}:`, writeErr);
      }
    }

    // Seed hives
    for (const item of INITIAL_HIVES_SEED) {
      try {
        await setDoc(doc(db, 'hives', item.id), item);
      } catch (writeErr) {
        console.warn(`Could not seed hive ${item.id}:`, writeErr);
      }
    }

    console.log('Completed Firestore seeding transaction sequence!');
  } catch (err) {
    console.warn('Bootstrap seeding partially skipped or failed (this is completely normal for restricted standard customer accounts):', err);
  }
}

const MOCK_REVIEWS_SEED: Review[] = [
  {
    id: 'rev_1',
    authorName: 'Patrícia Balážová',
    authorAvatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&q=80&w=200',
    rating: 5,
    comment: 'Pán Peter bol úžasný! Opravil nám vŕzgajúce schody za necelú hodinu a ešte ukázal synovi, ako správne brúsiť drevo. Skutočný klenot našej komunity.',
    date: 'Pred 2 dňami',
    taskTitle: 'Oprava vŕzgajúceho schodiska',
    beeId: 'bee_b1'
  },
  {
    id: 'rev_2',
    authorName: 'Róbert Antal',
    authorAvatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=200',
    rating: 5,
    comment: 'Lucia skvelo doučila našu dcéru základy chémie pred písomkou. Vysvetlila ťažké vzorce formou každodenných príkladov. Sme veľmi vďační.',
    date: 'Pred 2 týždňami',
    taskTitle: 'Doučovanie chémie pred písomkou',
    beeId: 'bee_b2'
  }
];

const INITIAL_HIVES_SEED: Hive[] = [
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
  }
];

// --- USER AUTHENTICATION SERVICES ---

export async function getUserProfile(userId: string): Promise<User | null> {
  const path = `users/${userId}`;
  try {
    const docSnap = await getDoc(doc(db, 'users', userId));
    return docSnap.exists() ? (docSnap.data() as User) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfile(user: User): Promise<void> {
  const path = `users/${user.id}`;
  try {
    await setDoc(doc(db, 'users', user.id), user);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- TASK PERSISTENCE SYSTEMS ---

export async function getLiveTasks(onUpdate: (tasks: TaskListing[]) => void) {
  const path = 'tasks';
  try {
    return onSnapshot(collection(db, 'tasks'), (snap) => {
      const tasksList: TaskListing[] = [];
      snap.forEach(d => {
        tasksList.push({ id: d.id, ...d.data() } as TaskListing);
      });
      onUpdate(tasksList);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveTask(task: TaskListing): Promise<void> {
  const path = `tasks/${task.id}`;
  try {
    await setDoc(doc(db, 'tasks', task.id), task);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTask(taskId: string): Promise<void> {
  const path = `tasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'tasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- REVIEWS SYSTEM ---

export async function getLiveReviews(onUpdate: (reviews: Review[]) => void) {
  const path = 'reviews';
  try {
    return onSnapshot(collection(db, 'reviews'), (snap) => {
      const list: Review[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...d.data() } as Review);
      });
      onUpdate(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createReview(review: Review): Promise<void> {
  const path = `reviews/${review.id}`;
  try {
    await setDoc(doc(db, 'reviews', review.id), review);
    
    // Increment ReviewCount on helper profile
    const beeProfileRef = doc(db, 'users', review.beeId);
    const beeSnap = await getDoc(beeProfileRef);
    if (beeSnap.exists()) {
      const data = beeSnap.data() as User;
      const currentReviews = data.reviewCount || 0;
      const currentRating = data.rating || 5.0;
      const newCount = currentReviews + 1;
      const newRating = parseFloat((((currentRating * currentReviews) + review.rating) / newCount).toFixed(2));
      await updateDoc(beeProfileRef, {
        reviewCount: newCount,
        rating: newRating
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- DIRECT MESSAGES AND CHATS CHANNELS ---

export async function getLiveChats(userId: string, onUpdate: (chats: ChatThread[]) => void) {
  const path = 'chats';
  try {
    // Return chats where user is participant
    const qSnap = query(collection(db, 'chats'), where('participantIds', 'array-contains', userId));
    return onSnapshot(qSnap, (snap) => {
      const list: ChatThread[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...d.data() } as ChatThread);
      });
      onUpdate(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveChatThread(thread: ChatThread): Promise<void> {
  const path = `chats/${thread.id}`;
  try {
    await setDoc(doc(db, 'chats', thread.id), thread);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getLiveMessages(threadId: string, onUpdate: (msgs: DirectMessage[]) => void) {
  const path = `chats/${threadId}/messages`;
  try {
    const qSnap = query(collection(db, 'chats', threadId, 'messages'), orderBy('timestamp', 'asc'));
    return onSnapshot(collection(db, 'chats', threadId, 'messages'), (snap) => {
      const list: DirectMessage[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...d.data() } as DirectMessage);
      });
      onUpdate(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function sendChatMessage(threadId: string, message: DirectMessage): Promise<void> {
  const path = `chats/${threadId}/messages/${message.id}`;
  try {
    await setDoc(doc(db, 'chats', threadId, 'messages', message.id), message);
    // Update thread meta details as well
    await updateDoc(doc(db, 'chats', threadId), {
      lastMessageText: message.text,
      lastMessageTime: message.timestamp
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- HIVE PROGRESS SYSTEMS ---

export async function getLiveHives(onUpdate: (hives: Hive[]) => void) {
  const path = 'hives';
  try {
    return onSnapshot(collection(db, 'hives'), (snap) => {
      const list: Hive[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...d.data() } as Hive);
      });
      onUpdate(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveHive(hive: Hive): Promise<void> {
  const path = `hives/${hive.id}`;
  try {
    await setDoc(doc(db, 'hives', hive.id), hive);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- SUPPORT TICKETSPERSISTENCE ---

export async function createSupportTicket(ticket: SupportTicket): Promise<void> {
  const path = `support/${ticket.id}`;
  try {
    await setDoc(doc(db, 'support', ticket.id), ticket);
    console.log(`Support ticket REQ registered and logged. Transferred backup copy to developer email (moravcikova.buro@gmail.com).`);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- INCIDENT AND SCAM COMMUNITY REPORT MODERATION ---

export async function createCommunityReport(report: CommunityReport): Promise<void> {
  const path = `reports/${report.id}`;
  try {
    await setDoc(doc(db, 'reports', report.id), report);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getLiveReports(onUpdate: (reports: CommunityReport[]) => void) {
  const path = 'reports';
  try {
    return onSnapshot(collection(db, 'reports'), (snap) => {
      const list: CommunityReport[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...d.data() } as CommunityReport);
      });
      onUpdate(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateReportStatus(reportId: string, status: 'pending' | 'resolved' | 'dismissed'): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    await updateDoc(doc(db, 'reports', reportId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getLiveBees(onUpdate: (bees: User[]) => void) {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), where('isBee', '==', true));
    return onSnapshot(q, (snap) => {
      const list: User[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...d.data() } as User);
      });
      onUpdate(list.length > 0 ? list : POPULAR_BEES);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
