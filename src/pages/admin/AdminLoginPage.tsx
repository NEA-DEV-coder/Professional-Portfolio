import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import {
  requestPasswordReset,
  signInAdmin,
  verifyAdminSession,
} from '@/lib/portfolioService';
import { isSupabaseConfigured, supabaseConfigError } from '@/lib/supabase';
import { usePageMeta } from '@/lib/seo';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reason = searchParams.get('reason');

  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successNotice, setSuccessNotice] = useState(
    reason === 'reset-success'
      ? 'Your password has been updated. Sign in with your new password.'
      : '',
  );

  const emailRef = useRef<HTMLInputElement>(null);

  usePageMeta({
    title: 'Admin Sign In — Ebuka Augustine',
    description: 'Protected administrator authentication for portfolio management.',
    path: '/admin/login',
    noIndex: true,
  });

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void verifyAdminSession().then((res) => {
      if (res.authenticated && res.isAdmin) {
        navigate('/admin', { replace: true });
      }
    });
  }, [navigate]);

  const reasonBanner =
    reason === 'expired'
      ? 'Your session expired. Sign in again to continue managing your portfolio.'
      : reason === 'unauthorized'
        ? 'Your account does not have administrator privileges in public.admin_users.'
        : null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccessNotice('');

    if (!isSupabaseConfigured) {
      setError(
        supabaseConfigError ||
          'Supabase environment variables are not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.',
      );
      return;
    }

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError('Enter the administrator email address associated with your account.');
        emailRef.current?.focus();
        return;
      }

      setSubmitting(true);
      try {
        await requestPasswordReset(email);
        setSuccessNotice(
          'Password reset instructions have been sent. Check your inbox and open the recovery link to set a new password.',
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to send password reset instructions.',
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!email.trim() || !password) {
      setError('Enter both your administrator email and password.');
      emailRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await signInAdmin(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to sign in. Verify your credentials.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F5F6F7] px-5 py-10 sm:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="inline-flex min-h-10 items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#666666] transition-colors hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Return to Portfolio</span>
        </Link>
      </div>

      <main id="main-content" className="mx-auto my-8 w-full max-w-md">
        <div className="border border-[#111111] bg-white p-7 sm:p-9">
          <div className="flex items-center justify-between border-b border-[#E4E6E9] pb-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#666666]">
                Protected Console
              </p>
              <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#111111]">
                {mode === 'login' ? 'Admin Sign In' : 'Reset Password'}
              </h1>
            </div>
            <span className="flex h-10 w-10 items-center justify-center bg-[#111111] text-[#8CCFFF]">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>

          {!isSupabaseConfigured && (
            <div className="mt-6 border border-[#111111] bg-[#F5F6F7] p-4 text-xs leading-relaxed text-[#111111]">
              <p className="font-semibold">
                {supabaseConfigError ? 'Configuration Error' : 'Supabase Not Connected'}
              </p>
              <p className="mt-1 text-[#666666]">
                {supabaseConfigError || (
                  <>
                    Copy <code className="font-mono text-[#111111]">.env.example</code> to{' '}
                    <code className="font-mono text-[#111111]">.env</code>, run the SQL migrations in{' '}
                    <code className="font-mono text-[#111111]">supabase/migrations/</code>, create an Auth user, and add them to{' '}
                    <code className="font-mono text-[#111111]">public.admin_users</code>.
                  </>
                )}
              </p>
            </div>
          )}

          {reasonBanner && !error && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2.5 border border-[#111111] bg-[#F5F6F7] p-3.5 text-xs leading-relaxed text-[#111111]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{reasonBanner}</span>
            </div>
          )}

          <form method="POST" onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-sm font-medium text-[#111111]"
              >
                Email Address
              </label>
              <input
                ref={emailRef}
                id="admin-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                enterKeyHint={mode === 'login' ? 'next' : 'done'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="editorial-input"
                placeholder="admin@yourdomain.com"
              />
            </div>

            {mode === 'login' && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="admin-password"
                    className="block text-sm font-medium text-[#111111]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#666666] hover:text-[#111111]"
                  >
                    {showPassword ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Show</span>
                      </>
                    )}
                  </button>
                </div>
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  enterKeyHint="done"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="editorial-input"
                  placeholder="Enter your password"
                />
              </div>
            )}

            <div role="status" aria-live="polite" className="space-y-2">
              {error && (
                <div className="flex items-start gap-2.5 border border-[#111111] bg-[#F5F6F7] p-3.5 text-xs leading-relaxed text-[#111111]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}
              {successNotice && (
                <div className="flex items-start gap-2.5 border border-[#111111] bg-[#8CCFFF]/25 p-3.5 text-xs leading-relaxed text-[#111111]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{successNotice}</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="focus-on-dark inline-flex min-h-12 w-full items-center justify-center bg-[#111111] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#111111]/90 disabled:opacity-60"
            >
              {submitting
                ? mode === 'login'
                  ? 'Signing In…'
                  : 'Sending Reset Link…'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Send Reset Link'}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-xs">
            {mode === 'login' ? (
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setError('');
                  setSuccessNotice('');
                }}
                className="font-medium text-[#111111] underline decoration-[#8CCFFF] decoration-2 underline-offset-4 hover:decoration-[#111111]"
              >
                Forgot password?
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccessNotice('');
                }}
                className="font-medium text-[#111111] underline decoration-[#8CCFFF] decoration-2 underline-offset-4 hover:decoration-[#111111]"
              >
                Back to Sign In
              </button>
            )}
          </div>

          <p className="mt-6 border-t border-[#E4E6E9] pt-4 text-xs leading-relaxed text-[#666666]">
            Access is enforced server-side via Supabase Authentication and PostgreSQL Row Level Security (<code className="font-mono text-[#111111]">public.is_admin()</code>).
          </p>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-md text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
        Ebuka Augustine · Portfolio CMS
      </footer>
    </div>
  );
}
