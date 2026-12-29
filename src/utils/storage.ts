export interface StoredContactInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export type SessionSport = 'Rowing' | 'Basketball' | 'Sailing';

export interface StoredAthleteSession {
  id: string;
  appSlug: string;
  appName: string;
  sport: SessionSport;
  athlete: string;
  club: string;
  summaryLine: string;
  primaryStat: string;
  aiScore: number;
  // Rowing-specific fields (optional)
  cadenceSpm?: number;
  powerW?: number;
  speedKmh?: number;
  splitTime?: string;
  // Sailing-specific fields (optional)
  avgSpeedKts?: number;
  sailAngleDeg?: number;
  stabilityPct?: number;
  regattaPoints?: number;
  // Basketball-specific fields (optional)
  format?: string;
  shotAccuracyPct?: number;
  createdAt: string;
}

const CONTACT_KEY = 'motionai_contact_inquiries_v1';
const SESSIONS_KEY = 'motionai_saved_sessions_v1';

export const SESSIONS_UPDATED_EVENT = 'motionai:sessions-updated';
export const CONTACTS_UPDATED_EVENT = 'motionai:contacts-updated';

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

// --- Contact Inquiries ---

export function getContactInquiries(): StoredContactInquiry[] {
  const items = safeReadJson<StoredContactInquiry[]>(CONTACT_KEY, []);
  return Array.isArray(items) ? items : [];
}

export function saveContactInquiry(
  input: Omit<StoredContactInquiry, 'id' | 'createdAt'>
): StoredContactInquiry {
  const entry: StoredContactInquiry = {
    id: makeId('inq'),
    name: input.name.trim(),
    email: input.email.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
  };
  const next = [entry, ...getContactInquiries()].slice(0, 50);
  safeWriteJson(CONTACT_KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CONTACTS_UPDATED_EVENT));
  }
  return entry;
}

export function deleteContactInquiry(id: string): StoredContactInquiry[] {
  const next = getContactInquiries().filter((item) => item.id !== id);
  safeWriteJson(CONTACT_KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CONTACTS_UPDATED_EVENT));
  }
  return next;
}

// --- Saved Athlete / Race Sessions ---

export function getSavedSessions(): StoredAthleteSession[] {
  const items = safeReadJson<StoredAthleteSession[]>(SESSIONS_KEY, []);
  return Array.isArray(items) ? items : [];
}

export function saveAthleteSession(
  input: Omit<StoredAthleteSession, 'id' | 'createdAt'>
): StoredAthleteSession {
  const entry: StoredAthleteSession = {
    ...input,
    id: makeId('ses'),
    athlete: input.athlete.trim() || 'Athlete',
    club: input.club.trim() || 'MOTION AI Lab',
    createdAt: new Date().toISOString(),
  };
  const next = [entry, ...getSavedSessions()].slice(0, 100);
  safeWriteJson(SESSIONS_KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SESSIONS_UPDATED_EVENT));
  }
  return entry;
}

export function deleteSavedSession(id: string): StoredAthleteSession[] {
  const next = getSavedSessions().filter((item) => item.id !== id);
  safeWriteJson(SESSIONS_KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SESSIONS_UPDATED_EVENT));
  }
  return next;
}

export function clearSavedSessions(): void {
  safeWriteJson<StoredAthleteSession[]>(SESSIONS_KEY, []);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SESSIONS_UPDATED_EVENT));
  }
}
