/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type BeeLevel = '🐝 Robotníčka' | '🌸 Pomocníčka' | '🛠️ Staviteľka' | '🔬 Expertka' | '🏆 Majsterka' | '👑 Kráľovná';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  isBee: boolean;
  xp: number;
  level: BeeLevel;
  rating: number;
  reviewCount: number;
  bio: string;
  skills: string[];
  location: string;
  joinedDate: string;
  favoriteUserIds: string[];
  favoriteTaskIds: string[];
  helperRewardType?: 'free' | 'symbolic' | 'full' | 'negotiable';
  helperPrice?: string;
  interests?: string[];
  isFoundingBee?: boolean;
}

export interface Review {
  id: string;
  authorName: string;
  authorAvatar: string;
  rating: number;
  comment: string;
  date: string;
  taskId?: string;
  taskTitle?: string;
  beeId?: string;
}

export interface TaskStatusTimelineItem {
  status: 'open' | 'assigned' | 'in_progress' | 'completed' | 'review_pending' | 'closed' | 'cancelled';
  timestamp: string;
  updaterId?: string;
  updaterName?: string;
  label: string;
}

export interface TaskListing {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  creatorId: string;
  creatorName: string;
  creatorAvatar: string;
  neededDate: string;
  xpReward: number;
  status: 'open' | 'assigned' | 'in_progress' | 'completed' | 'review_pending' | 'closed' | 'cancelled';
  assignedBeeId?: string;
  assignedBeeName?: string;
  offers: TaskOffer[];
  rewardType: 'free' | 'symbolic' | 'full';
  price: string;
  surplusType?: 'gift' | 'exchange' | 'sell';
  statusTimeline?: TaskStatusTimelineItem[];
  urgency?: 'flexible' | 'today' | 'urgent';
}

export interface TaskOffer {
  id: string;
  beeId: string;
  beeName: string;
  beeAvatar: string;
  beeLevel: BeeLevel;
  beeRating: number;
  message: string;
  createdDate: string;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
}

export interface ChatThread {
  id: string;
  otherParticipantId: string;
  otherParticipantName: string;
  otherParticipantAvatar: string;
  otherParticipantTitle?: string;
  messages: DirectMessage[];
  lastMessageText: string;
  lastMessageTime: string;
  unreadCount: number;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'info' | 'badge' | 'xp' | 'chat' | 'offer' | 'status';
  timestamp: string;
  read: boolean;
  actionPath?: string;
}

export interface SupportTicket {
  id: string;
  ticketId: string;
  subject: string;
  description: string;
  category: string;
  status: 'Open' | 'Resolved';
  createdDate: string;
}

export interface CommunityReport {
  id: string;
  reporterName: string;
  reportedName: string;
  reason: string;
  targetType: 'user' | 'listing';
  targetId: string;
  details: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdDate: string;
}

export interface Hive {
  id: string;
  country: string;
  city: string;
  neighborhood: string;
  population: number;
  currentBees: number;
  daysActive: number;
  isActivatedManual?: boolean;
  customTarget?: number;
}

export interface PopulationBracket {
  limit: number;
  targetBees: number;
}
