import { DEFAULT_PORTFOLIO_DATA } from '@/data/defaultPortfolio';
import { MIME_TO_EXTENSION, verifyFileMagicBytes } from '@/lib/security';
import {
  isSupabaseConfigured,
  STORAGE_BUCKET,
  supabase,
  supabaseAnonKey,
  supabaseConfigError,
  supabaseUrl,
} from '@/lib/supabase';
import type {
  Certification,
  ContactMessage,
  EducationItem,
  Experience,
  PortfolioData,
  Profile,
  Project,
  Skill,
  SocialLink,
} from '@/types/portfolio';

// ============================================================================
// ERROR HANDLING & CROSS-TAB DATA SYNCHRONIZATION
// ============================================================================

export class SupabaseServiceError extends Error {
  code?: string;
  isAuthError: boolean;
  isPermissionError: boolean;

  constructor(
    message: string,
    options?: { code?: string; isAuthError?: boolean; isPermissionError?: boolean },
  ) {
    super(message);
    this.name = 'SupabaseServiceError';
    this.code = options?.code;
    this.isAuthError = Boolean(options?.isAuthError);
    this.isPermissionError = Boolean(options?.isPermissionError);
  }
}

interface PostgrestLikeError {
  message?: string;
  code?: string;
  details?: string;
  hint?: string;
  status?: number;
}

export function formatSupabaseError(
  error: unknown,
  fallbackMessage: string,
  scope: 'public' | 'admin' = 'admin',
): SupabaseServiceError {
  if (error instanceof SupabaseServiceError) {
    return error;
  }

  const err = (error ?? {}) as PostgrestLikeError;
  const rawMessage = typeof err.message === 'string' ? err.message : '';
  const code = typeof err.code === 'string' ? err.code : undefined;

  if (
    rawMessage.includes('Failed to fetch') ||
    rawMessage.includes('NetworkError') ||
    rawMessage.includes('Load failed')
  ) {
    return new SupabaseServiceError(
      'Unable to reach Supabase. Check your internet connection and verify VITE_SUPABASE_URL.',
      { code: 'NETWORK_ERROR' },
    );
  }

  if (
    rawMessage.includes('Invalid API key') ||
    rawMessage.includes('invalid api key') ||
    rawMessage.includes('No API key found')
  ) {
    return new SupabaseServiceError(
      'Invalid Supabase API credentials. Verify VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.',
      { code: 'INVALID_CREDENTIALS', isAuthError: true },
    );
  }

  if (
    rawMessage.toLowerCase().includes('jwt expired') ||
    rawMessage.toLowerCase().includes('invalid jwt') ||
    rawMessage.toLowerCase().includes('session_not_found') ||
    code === 'PGRST301'
  ) {
    return new SupabaseServiceError(
      'Your administrator session has expired. Please sign in again.',
      { code: 'SESSION_EXPIRED', isAuthError: true },
    );
  }

  if (
    code === '42501' ||
    rawMessage.toLowerCase().includes('row-level security') ||
    rawMessage.toLowerCase().includes('permission denied')
  ) {
    if (scope === 'public') {
      return new SupabaseServiceError(
        'Public portfolio data is currently blocked by database permissions. Please try again shortly.',
        { code: 'PUBLIC_PERMISSION_DENIED', isPermissionError: true },
      );
    }
    return new SupabaseServiceError(
      'Permission denied by Supabase Row Level Security. Verify that your account is listed in public.admin_users.',
      { code: 'RLS_DENIED', isPermissionError: true },
    );
  }

  if (
    code === '42P01' ||
    code === 'PGRST205' ||
    rawMessage.toLowerCase().includes('does not exist') ||
    rawMessage.toLowerCase().includes('could not find the table')
  ) {
    return new SupabaseServiceError(
      'Required Supabase database table is missing. Run all SQL migrations in supabase/migrations/ first.',
      { code: 'MISSING_TABLE' },
    );
  }

  if (code === '23505') {
    return new SupabaseServiceError(
      'A record with this unique identifier (such as URL slug) already exists.',
      { code: 'DUPLICATE_KEY' },
    );
  }

  if (code === '23514') {
    return new SupabaseServiceError(
      'Submitted values did not pass database validation constraints. Please check your input.',
      { code: 'CHECK_VIOLATION' },
    );
  }

  if (rawMessage.toLowerCase().includes('bucket not found')) {
    return new SupabaseServiceError(
      'Storage bucket "portfolio-media" was not found. Run supabase/migrations/002_storage_setup.sql.',
      { code: 'MISSING_BUCKET' },
    );
  }

  return new SupabaseServiceError(rawMessage || fallbackMessage, { code });
}

function requireSupabase() {
  if (!supabase || !isSupabaseConfigured) {
    throw new SupabaseServiceError(
      supabaseConfigError ||
        'Supabase is not configured. Copy .env.example to .env and provide VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      { code: 'NOT_CONFIGURED' },
    );
  }
  return supabase;
}

const SYNC_CHANNEL_NAME = 'ebuka-portfolio-sync';
const SYNC_STORAGE_KEY = 'ebuka-portfolio-last-updated';

export function notifyPortfolioUpdated(): void {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.postMessage({ type: 'portfolio-updated', timestamp: Date.now() });
      channel.close();
    }
    window.localStorage.setItem(SYNC_STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage/channel errors in restricted contexts
  }
}

export function subscribePortfolioUpdates(onUpdate: () => void): () => void {
  let channel: BroadcastChannel | null = null;

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.onmessage = () => onUpdate();
    }
  } catch {
    channel = null;
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === SYNC_STORAGE_KEY) {
      onUpdate();
    }
  };

  window.addEventListener('storage', handleStorage);

  return () => {
    channel?.close();
    window.removeEventListener('storage', handleStorage);
  };
}

// ============================================================================
// PUBLIC PORTFOLIO QUERIES (Single source of truth from Supabase when connected)
// ============================================================================

export async function fetchPublicPortfolio(): Promise<PortfolioData> {
  if (!supabase || !isSupabaseConfigured) {
    return DEFAULT_PORTFOLIO_DATA;
  }

  const [
    profileRes,
    projectsRes,
    experiencesRes,
    skillsRes,
    educationRes,
    certificationsRes,
    socialLinksRes,
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select('*')
      .eq('is_published', true)
      .order('updated_at', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('projects')
      .select('*')
      .eq('is_published', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('experiences')
      .select('*')
      .eq('is_published', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('skills')
      .select('*')
      .eq('is_published', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('education')
      .select('*')
      .eq('is_published', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('certifications')
      .select('*')
      .eq('is_published', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('social_links')
      .select('*')
      .eq('is_published', true)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
  ]);

  const firstError =
    profileRes.error ||
    projectsRes.error ||
    experiencesRes.error ||
    skillsRes.error ||
    educationRes.error ||
    certificationsRes.error ||
    socialLinksRes.error;

  if (firstError) {
    throw formatSupabaseError(firstError, 'Failed to load published portfolio content.', 'public');
  }

  return {
    profile: (profileRes.data as Profile | null) ?? DEFAULT_PORTFOLIO_DATA.profile,
    projects: (projectsRes.data as Project[]) ?? [],
    experiences: (experiencesRes.data as Experience[]) ?? [],
    skills: (skillsRes.data as Skill[]) ?? [],
    education: (educationRes.data as EducationItem[]) ?? [],
    certifications: (certificationsRes.data as Certification[]) ?? [],
    socialLinks: (socialLinksRes.data as SocialLink[]) ?? [],
    source: 'supabase',
  };
}

export async function fetchProjectBySlug(slug: string): Promise<Project | null> {
  if (!supabase || !isSupabaseConfigured) {
    return DEFAULT_PORTFOLIO_DATA.projects.find((p) => p.slug === slug) ?? null;
  }

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) {
    throw formatSupabaseError(error, 'Failed to load project details.', 'public');
  }

  return (data as Project | null) ?? null;
}

export interface ContactSubmissionInput {
  full_name: string;
  email: string;
  subject: string;
  message: string;
}

export async function submitContactMessage(input: ContactSubmissionInput): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('contact_messages').insert([
    {
      full_name: input.full_name.trim(),
      email: input.email.trim().toLowerCase(),
      subject: input.subject.trim(),
      message: input.message.trim(),
      is_read: false,
      is_archived: false,
    },
  ]);

  if (error) {
    throw formatSupabaseError(error, 'Unable to send your message right now.', 'public');
  }
}

// ============================================================================
// ADMIN AUTHENTICATION, PASSWORD RESET & AUTHORIZATION
// ============================================================================

export interface AdminSessionStatus {
  authenticated: boolean;
  isAdmin: boolean;
  email: string | null;
  userId: string | null;
  role: string | null;
  sessionExpired: boolean;
  error: string | null;
}

export async function verifyAdminSession(): Promise<AdminSessionStatus> {
  if (!supabase || !isSupabaseConfigured) {
    return {
      authenticated: false,
      isAdmin: false,
      email: null,
      userId: null,
      role: null,
      sessionExpired: false,
      error: supabaseConfigError,
    };
  }

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) {
    return {
      authenticated: false,
      isAdmin: false,
      email: null,
      userId: null,
      role: null,
      sessionExpired: true,
      error: formatSupabaseError(sessionError, 'Unable to verify session.').message,
    };
  }

  if (!session) {
    return {
      authenticated: false,
      isAdmin: false,
      email: null,
      userId: null,
      role: null,
      sessionExpired: false,
      error: null,
    };
  }

  // Validate token server-side so revoked or expired sessions are never trusted
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    await supabase.auth.signOut();
    return {
      authenticated: false,
      isAdmin: false,
      email: null,
      userId: null,
      role: null,
      sessionExpired: true,
      error: 'Your session expired. Please sign in again.',
    };
  }

  // Verify explicit database-level administrator membership in public.admin_users
  const { data: adminRecord, error: adminError } = await supabase
    .from('admin_users')
    .select('user_id, role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (adminError) {
    return {
      authenticated: true,
      isAdmin: false,
      email: user.email ?? null,
      userId: user.id,
      role: null,
      sessionExpired: false,
      error: formatSupabaseError(adminError, 'Failed to verify admin permissions.').message,
    };
  }

  if (!adminRecord) {
    return {
      authenticated: true,
      isAdmin: false,
      email: user.email ?? null,
      userId: user.id,
      role: null,
      sessionExpired: false,
      error: null,
    };
  }

  return {
    authenticated: true,
    isAdmin: true,
    email: user.email ?? null,
    userId: user.id,
    role: (adminRecord as { role: string }).role,
    sessionExpired: false,
    error: null,
  };
}

export async function signInAdmin(email: string, password: string): Promise<AdminSessionStatus> {
  const client = requireSupabase();
  const { error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    throw formatSupabaseError(error, 'Invalid email or password.');
  }

  const status = await verifyAdminSession();
  if (!status.isAdmin) {
    await client.auth.signOut();
    throw new SupabaseServiceError(
      status.error ||
        'This account is authenticated but not authorized as an administrator in public.admin_users.',
      { code: 'NOT_ADMIN', isPermissionError: true },
    );
  }

  return status;
}

export async function signOutAdmin(): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw formatSupabaseError(error, 'Unable to sign out cleanly.');
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  const client = requireSupabase();
  const siteBase = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '');
  const redirectTo = `${siteBase}/admin/reset-password`;

  const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
  });

  if (error) {
    throw formatSupabaseError(error, 'Unable to send password reset email.');
  }
}

export async function updateAdminPassword(newPassword: string): Promise<void> {
  const client = requireSupabase();
  if (newPassword.length < 8) {
    throw new SupabaseServiceError('Password must be at least 8 characters long.');
  }

  const { error } = await client.auth.updateUser({ password: newPassword });
  if (error) {
    throw formatSupabaseError(error, 'Unable to update password.');
  }
}

// ============================================================================
// ADMIN HEALTH CHECK & CRUD OPERATIONS (Enforced server-side by RLS is_admin())
// ============================================================================

export interface SupabaseHealthStatus {
  databaseConnected: boolean;
  adminVerified: boolean;
  adminEmail: string | null;
  storageReady: boolean;
  checkedAt: string;
}

export async function checkSupabaseHealth(): Promise<SupabaseHealthStatus> {
  const client = requireSupabase();
  const sessionStatus = await verifyAdminSession();

  const [dbCheck, storageCheck] = await Promise.all([
    client.from('profiles').select('id').limit(1),
    client.storage.from(STORAGE_BUCKET).list('', { limit: 1 }),
  ]);

  return {
    databaseConnected: !dbCheck.error,
    adminVerified: sessionStatus.isAdmin,
    adminEmail: sessionStatus.email,
    storageReady: !storageCheck.error,
    checkedAt: new Date().toISOString(),
  };
}

export async function fetchAdminDashboardData() {
  const client = requireSupabase();
  const [
    profileRes,
    projectsRes,
    experiencesRes,
    skillsRes,
    educationRes,
    certificationsRes,
    messagesRes,
    socialLinksRes,
  ] = await Promise.all([
    client
      .from('profiles')
      .select('*')
      .order('updated_at', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    client
      .from('projects')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    client
      .from('experiences')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    client
      .from('skills')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    client
      .from('education')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    client
      .from('certifications')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
    client.from('contact_messages').select('*').order('created_at', { ascending: false }),
    client
      .from('social_links')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: true }),
  ]);

  const firstError =
    profileRes.error ||
    projectsRes.error ||
    experiencesRes.error ||
    skillsRes.error ||
    educationRes.error ||
    certificationsRes.error ||
    messagesRes.error ||
    socialLinksRes.error;

  if (firstError) {
    throw formatSupabaseError(firstError, 'Failed to load admin records.');
  }

  return {
    profile: (profileRes.data as Profile | null) ?? null,
    projects: (projectsRes.data as Project[]) ?? [],
    experiences: (experiencesRes.data as Experience[]) ?? [],
    skills: (skillsRes.data as Skill[]) ?? [],
    education: (educationRes.data as EducationItem[]) ?? [],
    certifications: (certificationsRes.data as Certification[]) ?? [],
    messages: (messagesRes.data as ContactMessage[]) ?? [],
    socialLinks: (socialLinksRes.data as SocialLink[]) ?? [],
  };
}

export async function saveProfile(profile: Partial<Profile> & { id?: string }): Promise<Profile> {
  const client = requireSupabase();
  const { id: requestedId, created_at: _c, updated_at: _u, ...rest } = profile;
  void _c;
  void _u;
  const payload = omitUndefined(rest);

  let targetId =
    requestedId && requestedId !== 'default-profile' ? requestedId : undefined;

  // Guard against creating duplicate profile rows if an existing profile is already in the database
  if (!targetId) {
    const { data: existing, error: lookupError } = await client
      .from('profiles')
      .select('id')
      .order('updated_at', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (lookupError) {
      throw formatSupabaseError(lookupError, 'Unable to check existing profile record.');
    }
    targetId = (existing as { id: string } | null)?.id;
  }

  if (targetId) {
    const { data, error } = await client
      .from('profiles')
      .update(payload)
      .eq('id', targetId)
      .select()
      .single();
    if (error) throw formatSupabaseError(error, 'Unable to update profile.');
    notifyPortfolioUpdated();
    return data as Profile;
  }

  const { data, error } = await client.from('profiles').insert([payload]).select().single();
  if (error) throw formatSupabaseError(error, 'Unable to create profile.');
  notifyPortfolioUpdated();
  return data as Profile;
}

function omitUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined),
  ) as Partial<T>;
}

export async function upsertProject(
  project: Omit<Project, 'id' | 'created_at' | 'updated_at'> & { id?: string },
): Promise<Project> {
  const client = requireSupabase();
  const { id, ...rest } = project;
  const payload = omitUndefined(rest);

  if (id) {
    const { data, error } = await client
      .from('projects')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw formatSupabaseError(error, 'Unable to update project.');
    notifyPortfolioUpdated();
    return data as Project;
  }

  const { data, error } = await client.from('projects').insert([payload]).select().single();
  if (error) throw formatSupabaseError(error, 'Unable to create project.');
  notifyPortfolioUpdated();
  return data as Project;
}

export async function patchProject(
  id: string,
  updates: Partial<Pick<Project, 'is_published' | 'is_featured' | 'display_order'>>,
): Promise<Project> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('projects')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw formatSupabaseError(error, 'Unable to update project.');
  notifyPortfolioUpdated();
  return data as Project;
}

export async function deleteProject(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('projects').delete().eq('id', id);
  if (error) throw formatSupabaseError(error, 'Unable to delete project.');
  notifyPortfolioUpdated();
}

export async function upsertExperience(
  experience: Omit<Experience, 'id' | 'created_at' | 'updated_at'> & { id?: string },
): Promise<Experience> {
  const client = requireSupabase();
  const { id, ...rest } = experience;
  const payload = omitUndefined(rest);

  if (id) {
    const { data, error } = await client
      .from('experiences')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw formatSupabaseError(error, 'Unable to update experience.');
    notifyPortfolioUpdated();
    return data as Experience;
  }

  const { data, error } = await client.from('experiences').insert([payload]).select().single();
  if (error) throw formatSupabaseError(error, 'Unable to create experience.');
  notifyPortfolioUpdated();
  return data as Experience;
}

export async function deleteExperience(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('experiences').delete().eq('id', id);
  if (error) throw formatSupabaseError(error, 'Unable to delete experience.');
  notifyPortfolioUpdated();
}

export async function upsertSkill(
  skill: Omit<Skill, 'id' | 'created_at' | 'updated_at'> & { id?: string },
): Promise<Skill> {
  const client = requireSupabase();
  const { id, ...rest } = skill;
  const payload = omitUndefined(rest);

  if (id) {
    const { data, error } = await client
      .from('skills')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw formatSupabaseError(error, 'Unable to update skill.');
    notifyPortfolioUpdated();
    return data as Skill;
  }

  const { data, error } = await client.from('skills').insert([payload]).select().single();
  if (error) throw formatSupabaseError(error, 'Unable to create skill.');
  notifyPortfolioUpdated();
  return data as Skill;
}

export async function deleteSkill(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('skills').delete().eq('id', id);
  if (error) throw formatSupabaseError(error, 'Unable to delete skill.');
  notifyPortfolioUpdated();
}

export async function upsertEducation(
  item: Omit<EducationItem, 'id' | 'created_at' | 'updated_at'> & { id?: string },
): Promise<EducationItem> {
  const client = requireSupabase();
  const { id, ...rest } = item;
  const payload = omitUndefined(rest);

  if (id) {
    const { data, error } = await client
      .from('education')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw formatSupabaseError(error, 'Unable to update education.');
    notifyPortfolioUpdated();
    return data as EducationItem;
  }

  const { data, error } = await client.from('education').insert([payload]).select().single();
  if (error) throw formatSupabaseError(error, 'Unable to create education.');
  notifyPortfolioUpdated();
  return data as EducationItem;
}

export async function deleteEducation(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('education').delete().eq('id', id);
  if (error) throw formatSupabaseError(error, 'Unable to delete education.');
  notifyPortfolioUpdated();
}

export async function upsertCertification(
  item: Omit<Certification, 'id' | 'created_at' | 'updated_at'> & { id?: string },
): Promise<Certification> {
  const client = requireSupabase();
  const { id, ...rest } = item;
  const payload = omitUndefined(rest);

  if (id) {
    const { data, error } = await client
      .from('certifications')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw formatSupabaseError(error, 'Unable to update certification.');
    notifyPortfolioUpdated();
    return data as Certification;
  }

  const { data, error } = await client.from('certifications').insert([payload]).select().single();
  if (error) throw formatSupabaseError(error, 'Unable to create certification.');
  notifyPortfolioUpdated();
  return data as Certification;
}

export async function deleteCertification(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('certifications').delete().eq('id', id);
  if (error) throw formatSupabaseError(error, 'Unable to delete certification.');
  notifyPortfolioUpdated();
}

export async function updateContactMessageStatus(
  id: string,
  updates: Pick<Partial<ContactMessage>, 'is_read' | 'is_archived'>,
): Promise<ContactMessage> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('contact_messages')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw formatSupabaseError(error, 'Unable to update message status.');
  return data as ContactMessage;
}

export async function deleteContactMessage(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('contact_messages').delete().eq('id', id);
  if (error) throw formatSupabaseError(error, 'Unable to delete contact message.');
}

export async function upsertSocialLink(
  link: Omit<SocialLink, 'id' | 'created_at' | 'updated_at'> & { id?: string },
): Promise<SocialLink> {
  const client = requireSupabase();
  const { id, ...rest } = link;
  const payload = omitUndefined(rest);

  if (id) {
    const { data, error } = await client
      .from('social_links')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw formatSupabaseError(error, 'Unable to update social link.');
    notifyPortfolioUpdated();
    return data as SocialLink;
  }

  const { data, error } = await client.from('social_links').insert([payload]).select().single();
  if (error) throw formatSupabaseError(error, 'Unable to create social link.');
  notifyPortfolioUpdated();
  return data as SocialLink;
}

export async function deleteSocialLink(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('social_links').delete().eq('id', id);
  if (error) throw formatSupabaseError(error, 'Unable to delete social link.');
  notifyPortfolioUpdated();
}

// ============================================================================
// SUPABASE STORAGE (Progress-tracked uploads & safe orphan file cleanup)
// ============================================================================

export type MediaFolder = 'avatars' | 'projects' | 'certifications' | 'documents';

const ALLOWED_TYPES_BY_FOLDER: Record<MediaFolder, string[]> = {
  avatars: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  projects: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  certifications: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'],
  documents: ['application/pdf'],
};

export function extractStorageObjectPath(publicUrl: string | null | undefined): string | null {
  if (!publicUrl || !supabaseUrl) return null;
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1 || !publicUrl.startsWith(supabaseUrl)) return null;
  const rawPath = publicUrl.slice(idx + marker.length).split('?')[0];
  try {
    return decodeURIComponent(rawPath);
  } catch {
    return rawPath;
  }
}

export async function deletePortfolioMedia(publicUrl: string | null | undefined): Promise<void> {
  const objectPath = extractStorageObjectPath(publicUrl);
  if (!objectPath) return;

  const client = requireSupabase();
  const { error } = await client.storage.from(STORAGE_BUCKET).remove([objectPath]);
  if (error) {
    throw formatSupabaseError(error, 'Unable to delete file from Supabase Storage.');
  }
}

const MAX_IMAGE_DIMENSIONS: Record<MediaFolder, { width: number; height: number }> = {
  avatars: { width: 960, height: 1200 },
  projects: { width: 1600, height: 1200 },
  certifications: { width: 1400, height: 1400 },
  documents: { width: 1600, height: 1600 },
};

/**
 * Automatically resizes and compresses uploaded raster images to WebP in-browser
 * before uploading to Supabase Storage, dramatically improving LCP and Core Web Vitals.
 */
async function optimizeImageForUpload(file: File, folder: MediaFolder): Promise<File> {
  if (
    !file.type.startsWith('image/') ||
    file.type === 'image/svg+xml' ||
    typeof document === 'undefined' ||
    typeof createImageBitmap === 'undefined'
  ) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const bounds = MAX_IMAGE_DIMENSIONS[folder];
    const scale = Math.min(1, bounds.width / bitmap.width, bounds.height / bitmap.height);
    const targetWidth = Math.max(1, Math.round(bitmap.width * scale));
    const targetHeight = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return file;
    }

    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), 'image/webp', 0.84);
    });

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^/.]+$/, '') || 'image';
    return new File([blob], `${baseName}.webp`, { type: 'image/webp' });
  } catch {
    return file;
  }
}

export async function uploadPortfolioMedia(
  file: File,
  folder: MediaFolder,
  onProgress?: (percent: number) => void,
): Promise<string> {
  const client = requireSupabase();

  const maxSizeBytes = 5 * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    throw new SupabaseServiceError('File exceeds the 5 MB upload limit.');
  }

  const allowedTypes = ALLOWED_TYPES_BY_FOLDER[folder];
  if (!allowedTypes.includes(file.type)) {
    const allowedLabel =
      folder === 'documents'
        ? 'PDF'
        : folder === 'certifications'
          ? 'JPEG, PNG, WebP, AVIF, or PDF'
          : 'JPEG, PNG, WebP, or AVIF';
    throw new SupabaseServiceError(
      `Unsupported file format (${file.type || 'unknown'}). Please upload ${allowedLabel}.`,
    );
  }

  const hasValidSignature = await verifyFileMagicBytes(file);
  if (!hasValidSignature) {
    throw new SupabaseServiceError(
      'File content does not match its declared file type. Upload a valid JPEG, PNG, WebP, AVIF, or PDF file.',
    );
  }

  const uploadFile = await optimizeImageForUpload(file, folder);

  const extension = MIME_TO_EXTENSION[uploadFile.type];
  if (!extension) {
    throw new SupabaseServiceError('Unsupported upload file type.');
  }
  const safeBase = uploadFile.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .slice(0, 40);
  const path = `${folder}/${Date.now()}-${safeBase || 'asset'}.${extension}`;

  const {
    data: { session },
  } = await client.auth.getSession();

  if (!session?.access_token) {
    throw new SupabaseServiceError(
      'Your administrator session has expired. Sign in again before uploading files.',
      { code: 'SESSION_EXPIRED', isAuthError: true },
    );
  }

  onProgress?.(5);

  // Use authenticated XHR against Supabase Storage REST API for real byte-level upload progress
  const activeUrl = supabaseUrl;
  const activeAnonKey = supabaseAnonKey;
  if (activeUrl && activeAnonKey && typeof XMLHttpRequest !== 'undefined') {
    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const encodedPath = path
        .split('/')
        .map((seg) => encodeURIComponent(seg))
        .join('/');
      const endpoint = `${activeUrl}/storage/v1/object/${STORAGE_BUCKET}/${encodedPath}`;

      xhr.open('POST', endpoint, true);
      xhr.setRequestHeader('Authorization', `Bearer ${session.access_token}`);
      xhr.setRequestHeader('apikey', activeAnonKey);
      xhr.setRequestHeader('x-upsert', 'false');
      xhr.setRequestHeader('cache-control', '31536000');
      xhr.setRequestHeader('Content-Type', uploadFile.type);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          const pct = Math.min(99, Math.max(5, Math.round((event.loaded / event.total) * 100)));
          onProgress?.(pct);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress?.(100);
          resolve();
        } else {
          let message = `Upload failed (HTTP ${xhr.status}).`;
          try {
            const parsed = JSON.parse(xhr.responseText) as { message?: string; error?: string };
            if (parsed.message) message = parsed.message;
            else if (parsed.error) message = parsed.error;
          } catch {
            // Keep HTTP status message
          }
          reject(formatSupabaseError({ message, status: xhr.status }, 'Storage upload failed.'));
        }
      };

      xhr.onerror = () => {
        reject(
          new SupabaseServiceError(
            'Network error during upload. Check your connection and Supabase CORS/Storage settings.',
            { code: 'NETWORK_ERROR' },
          ),
        );
      };

      xhr.send(uploadFile);
    });
  } else {
    const { error: uploadError } = await client.storage.from(STORAGE_BUCKET).upload(path, uploadFile, {
      cacheControl: '31536000',
      upsert: false,
      contentType: uploadFile.type,
    });

    if (uploadError) {
      throw formatSupabaseError(uploadError, 'Storage upload failed.');
    }
    onProgress?.(100);
  }

  const { data } = client.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
