
export interface Language {
  code: string;
  name: string;
  flag: string;
  voiceName?: string; // Default fallback
}

export interface Voice {
  id: string;
  name: string;
  gender: 'MALE' | 'FEMALE'; // Removed ROBOT to ensure only realistic voices
  geminiName: string; // Maps to 'Kore', 'Fenrir', etc.
  description: string;
}

export const VOICES: Voice[] = [
  { id: 'v1', name: 'Sarah', gender: 'FEMALE', geminiName: 'Kore', description: 'Calm & Professional (US)' },
  { id: 'v2', name: 'Emily', gender: 'FEMALE', geminiName: 'Puck', description: 'Energetic & Clear (US)' },
  { id: 'v3', name: 'Michael', gender: 'MALE', geminiName: 'Fenrir', description: 'Deep & Authoritative (US)' },
  { id: 'v4', name: 'David', gender: 'MALE', geminiName: 'Zephyr', description: 'Soft Storyteller (US)' },
  { id: 'v5', name: 'James', gender: 'MALE', geminiName: 'Charon', description: 'Deep Narrator (UK)' },
];

export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇧🇷' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
  { code: 'bn', name: 'Bengali', flag: '🇧🇩' },
];

export enum AppState {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface ProcessedResult {
  originalVideoUrl: string;
  dubbedAudioUrl: string; // Blob URL
  language: Language;
}

// PlanType is now a string to support dynamic plans, but we keep the core enum keys for legacy checks
export type PlanType = 'FREE' | 'PRO' | 'BUSINESS' | string;

export interface UserUsage {
  date: string; // YYYY-MM-DD
  count: number;
  plan: PlanType;
}

export type PaymentMethodType = 'MOBILE_BANKING' | 'CRYPTO';

export interface PaymentMethodConfig {
  id: string;
  name: string; // e.g. 'BKASH', 'NAGAD', 'USDT', 'BTC'
  type: PaymentMethodType;
  value: string; // The phone number or wallet address
  isVisible: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar?: string; // URL
  plan: PlanType;
  joinedAt: string;
  isPinned?: boolean;
  isBanned?: boolean;
}

export interface AdminSession {
    id: string;
    deviceId: string; // Unique ID for blocking
    deviceName: string;
    loginTime: string;
    isBlocked: boolean;
    isCurrent: boolean;
}

export interface VideoHistoryItem {
  id: string;
  date: string;
  fileName: string;
  language: string;
}

export interface Transaction {
  id: string;
  userId: string;
  userName: string;
  plan: PlanType;
  amount: string;
  method: string; // e.g., 'BKASH' or 'USDT'
  trxId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  date: string;
  rejectionReason?: string;
}

export interface PlanDetails {
  id: string;
  name: string;
  priceUSD: string;
  priceBDT: string;
  limit: number;
  features: string[];
  duration: string; // 'Monthly', 'Yearly', etc.
}

export interface ChatMessage {
  id: string;
  sender: 'USER' | 'ADMIN';
  userId: string; // The user communicating
  userName?: string;
  text: string;
  image?: string; // Base64
  timestamp: string;
  read: boolean;
}

export interface GlobalSettings {
  freeDailyLimit: number; // Keep for legacy, but plans.FREE.limit is preferred
  newsTitle: string;
  newsContent: string;
  paymentMethods: PaymentMethodConfig[]; // New Dynamic Array
  socialLinks: {
    facebook: string;
    instagram: string;
    twitter: string;
    telegram: string;
  };
  textContent: {
    heroTitle: string;
    heroSubtitle: string;
    heroDescription: string;
    uploadText: string;
    footerText: string;
  };
  plans: PlanDetails[]; // Changed from object to array for dynamic plans
}
