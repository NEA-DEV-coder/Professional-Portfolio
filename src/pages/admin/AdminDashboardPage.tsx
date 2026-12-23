import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Award,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  ShieldCheck,
  User,
  Wrench,
} from 'lucide-react';
import { ProjectsPanel } from '@/components/admin/panels/ProjectsPanel';
import { ExperiencePanel } from '@/components/admin/panels/ExperiencePanel';
import { SkillsPanel } from '@/components/admin/panels/SkillsPanel';
import { EducationPanel } from '@/components/admin/panels/EducationPanel';
import { CertificationsPanel } from '@/components/admin/panels/CertificationsPanel';
import { MessagesPanel } from '@/components/admin/panels/MessagesPanel';
import { ProfilePanel } from '@/components/admin/panels/ProfilePanel';
import { usePortfolio } from '@/context/usePortfolio';
import {
  checkSupabaseHealth,
  fetchAdminDashboardData,
  signOutAdmin,
  SupabaseServiceError,
  type SupabaseHealthStatus,
} from '@/lib/portfolioService';
import { usePageMeta } from '@/lib/seo';
import type {
  Certification,
  ContactMessage,
  EducationItem,
  Experience,
  Profile,
  Project,
  Skill,
  SocialLink,
} from '@/types/portfolio';

type AdminTab =
  | 'overview'
  | 'projects'
  | 'experience'
  | 'skills'
  | 'education'
  | 'certifications'
  | 'messages'
  | 'profile';

interface DashboardState {
  profile: Profile | null;
  projects: Project[];
  experiences: Experience[];
  skills: Skill[];
  education: EducationItem[];
  certifications: Certification[];
  messages: ContactMessage[];
  socialLinks: SocialLink[];
}

const EMPTY_STATE: DashboardState = {
  profile: null,
  projects: [],
  experiences: [],
  skills: [],
  education: [],
  certifications: [],
  messages: [],
  socialLinks: [],
};

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { refresh: refreshPublicPortfolio } = usePortfolio();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<DashboardState>(EMPTY_STATE);
  const [health, setHealth] = useState<SupabaseHealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'Admin Dashboard — Ebuka Augustine',
    description: 'Protected portfolio administration dashboard.',
    path: '/admin',
    noIndex: true,
  });

  const handleServiceError = useCallback(
    (err: unknown) => {
      if (err instanceof SupabaseServiceError && err.isAuthError) {
        navigate('/admin/login?reason=expired', { replace: true });
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to load dashboard records.');
    },
    [navigate],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [result, healthResult] = await Promise.all([
        fetchAdminDashboardData(),
        checkSupabaseHealth(),
      ]);
      setData(result);
      setHealth(healthResult);
      setInitialLoaded(true);
      await refreshPublicPortfolio();
    } catch (err) {
      handleServiceError(err);
    } finally {
      setLoading(false);
    }
  }, [refreshPublicPortfolio, handleServiceError]);

  useEffect(() => {
    let active = true;
    void Promise.all([fetchAdminDashboardData(), checkSupabaseHealth()])
      .then(([result, healthResult]) => {
        if (active) {
          setData(result);
          setHealth(healthResult);
          setInitialLoaded(true);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          handleServiceError(err);
          setInitialLoaded(true);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [handleServiceError]);

  const handleSignOut = async () => {
    try {
      await signOutAdmin();
    } finally {
      navigate('/admin/login', { replace: true });
    }
  };

  const unreadCount = data.messages.filter((m) => !m.is_read).length;

  const tabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'skills', label: 'Skills', icon: Wrench },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'certifications', label: 'Certifications', icon: Award },
    { id: 'messages', label: 'Messages', icon: Inbox, badge: unreadCount || undefined },
    { id: 'profile', label: 'Profile & Links', icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#F5F6F7] text-[#111111]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E4E6E9] bg-white">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-7 w-7 items-center justify-center bg-[#111111] font-mono text-[11px] font-medium text-white">
              EA
            </span>
            <div>
              <p className="font-display text-sm font-bold text-[#111111]">Portfolio Admin</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                {health?.adminEmail ? health.adminEmail : 'Supabase RLS Protected'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void loadData()}
              aria-label="Refresh data"
              className="inline-flex min-h-10 items-center gap-1.5 border border-[#E4E6E9] bg-white px-3 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 border border-[#E4E6E9] bg-white px-3 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]"
            >
              <span>View Site</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="focus-on-dark inline-flex min-h-10 items-center gap-1.5 bg-[#111111] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#111111]/90"
            >
              <LogOut className="h-3.5 w-3.5 text-[#8CCFFF]" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-5 py-8 sm:px-8 lg:grid-cols-12">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav aria-label="Admin sections" className="border border-[#E4E6E9] bg-white p-2">
            <ul className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <li key={tab.id}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-11 w-full items-center justify-between px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                        active
                          ? 'bg-[#111111] text-white'
                          : 'text-[#666666] hover:bg-[#F5F6F7] hover:text-[#111111]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${active ? 'text-[#8CCFFF]' : 'text-[#666666]'}`}
                          aria-hidden="true"
                        />
                        <span>{tab.label}</span>
                      </span>
                      {tab.badge !== undefined && (
                        <span className="bg-[#8CCFFF] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#111111]">
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Main Content Workspace */}
        <main id="main-content" className="lg:col-span-9">
          {error && (
            <div
              role="alert"
              className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-[#111111] bg-white p-4 text-sm text-[#111111]"
            >
              <span className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </span>
              <button
                type="button"
                onClick={() => void loadData()}
                className="min-h-9 border border-[#111111] px-3 py-1.5 text-xs font-medium text-[#111111] hover:bg-[#8CCFFF]/25"
              >
                Retry
              </button>
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="border-b border-[#E4E6E9] pb-5">
                <h1 className="font-display text-2xl font-bold text-[#111111]">
                  Dashboard Overview
                </h1>
                <p className="mt-1 text-sm text-[#666666]">
                  Live summary of your Supabase-backed portfolio content and incoming messages.
                </p>
              </div>

              {/* Supabase System Diagnostics */}
              {health && (
                <div className="grid grid-cols-1 gap-3 border border-[#E4E6E9] bg-white p-5 sm:grid-cols-3">
                  <div className="flex items-center gap-2.5 text-xs">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#111111]">PostgreSQL Database</p>
                      <p className="text-[#666666]">
                        {health.databaseConnected ? 'Connected' : 'Connection error'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#111111]">RLS Admin Verification</p>
                      <p className="text-[#666666]">
                        {health.adminVerified ? 'Verified in admin_users' : 'Unverified'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[#111111]">Storage (portfolio-media)</p>
                      <p className="text-[#666666]">
                        {health.storageReady ? 'Bucket ready' : 'Check 002_storage_setup.sql'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Projects', value: data.projects.length, sub: `${data.projects.filter((p) => p.is_published).length} published` },
                  { label: 'Technical Skills', value: data.skills.length, sub: '3 categories' },
                  { label: 'Certifications', value: data.certifications.length, sub: 'Manageable credentials' },
                  { label: 'Unread Messages', value: unreadCount, sub: `${data.messages.length} total inquiries` },
                ].map((stat) => (
                  <div key={stat.label} className="border border-[#E4E6E9] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                        {stat.label}
                      </p>
                      <span className="h-2 w-2 bg-[#8CCFFF]" aria-hidden="true" />
                    </div>
                    <p className="mt-3 font-display text-3xl font-bold text-[#111111]">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs text-[#666666]">{stat.sub}</p>
                  </div>
                ))}
              </div>

              <div className="border border-[#E4E6E9] bg-white p-6">
                <div className="flex items-center justify-between border-b border-[#E4E6E9] pb-4">
                  <h2 className="font-display text-lg font-bold text-[#111111]">
                    Recent Contact Submissions
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('messages')}
                    className="text-xs font-medium text-[#111111] underline decoration-[#8CCFFF] decoration-2 underline-offset-4"
                  >
                    Open Inbox
                  </button>
                </div>

                {data.messages.length === 0 ? (
                  <p className="mt-4 text-sm text-[#666666]">No contact messages yet.</p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#E4E6E9]">
                    {data.messages.slice(0, 5).map((msg) => (
                      <li key={msg.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                        <div>
                          <span className="font-semibold text-[#111111]">{msg.full_name}</span>
                          <span className="mx-2 text-[#666666]">·</span>
                          <span className="text-[#666666]">{msg.subject}</span>
                        </div>
                        <span className="font-mono text-xs text-[#666666]">
                          {new Date(msg.created_at).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <ProjectsPanel
              projects={data.projects}
              profileId={data.profile?.id ?? null}
              onRefresh={loadData}
            />
          )}

          {activeTab === 'experience' && (
            <ExperiencePanel
              experiences={data.experiences}
              profileId={data.profile?.id ?? null}
              onRefresh={loadData}
            />
          )}

          {activeTab === 'skills' && (
            <SkillsPanel
              skills={data.skills}
              profileId={data.profile?.id ?? null}
              onRefresh={loadData}
            />
          )}

          {activeTab === 'education' && (
            <EducationPanel
              education={data.education}
              profileId={data.profile?.id ?? null}
              onRefresh={loadData}
            />
          )}

          {activeTab === 'certifications' && (
            <CertificationsPanel
              certifications={data.certifications}
              profileId={data.profile?.id ?? null}
              onRefresh={loadData}
            />
          )}

          {activeTab === 'messages' && (
            <MessagesPanel messages={data.messages} onRefresh={loadData} />
          )}

          {activeTab === 'profile' &&
            (initialLoaded ? (
              <ProfilePanel
                key={data.profile?.updated_at ?? data.profile?.id ?? 'default'}
                profile={data.profile}
                socialLinks={data.socialLinks}
                onRefresh={loadData}
              />
            ) : (
              <div className="border border-[#E4E6E9] bg-white p-8 font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
                Loading profile from Supabase…
              </div>
            ))}
        </main>
      </div>
    </div>
  );
}
