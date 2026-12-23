import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound } from 'lucide-react';
import { signOutAdmin, updateAdminPassword } from '@/lib/portfolioService';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { usePageMeta } from '@/lib/seo';

export function AdminResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(isSupabaseConfigured);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(
    isSupabaseConfigured ? '' : 'Supabase is not configured in this environment.',
  );
  const [done, setDone] = useState(false);

  usePageMeta({
    title: 'Set New Password — Ebuka Augustine',
    description: 'Complete administrator password recovery.',
    path: '/admin/reset-password',
    noIndex: true,
  });

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) {
      return;
    }

    let active = true;

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' || session) {
        setReady(true);
        setChecking(false);
      }
    });

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session) {
        setReady(true);
      }
      setChecking(false);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Enter a new password of at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await updateAdminPassword(password);
      await signOutAdmin();
      setDone(true);
      setTimeout(() => {
        navigate('/admin/login?reason=reset-success', { replace: true });
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F5F6F7] px-5 py-10 sm:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/admin/login"
          className="inline-flex min-h-10 items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#666666] hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Admin Sign In</span>
        </Link>
      </div>

      <main id="main-content" className="mx-auto my-8 w-full max-w-md">
        <div className="border border-[#111111] bg-white p-7 sm:p-9">
          <div className="flex items-center justify-between border-b border-[#E4E6E9] pb-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#666666]">
                Account Recovery
              </p>
              <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#111111]">
                Set New Password
              </h1>
            </div>
            <span className="flex h-10 w-10 items-center justify-center bg-[#111111] text-[#8CCFFF]">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>

          {checking ? (
            <p className="mt-6 font-mono text-xs uppercase tracking-[0.14em] text-[#666666]">
              Validating recovery token…
            </p>
          ) : done ? (
            <div className="mt-6 flex items-start gap-2.5 border border-[#111111] bg-[#8CCFFF]/25 p-4 text-sm text-[#111111]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Password updated. Redirecting to Admin Sign In…</span>
            </div>
          ) : !ready ? (
            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-2.5 border border-[#111111] bg-[#F5F6F7] p-4 text-xs leading-relaxed text-[#111111]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {error ||
                    'This password reset link is invalid or has expired. Request a new recovery email from Admin Sign In.'}
                </span>
              </div>
              <Link
                to="/admin/login"
                className="focus-on-dark inline-flex min-h-11 w-full items-center justify-center bg-[#111111] px-5 py-2.5 text-sm font-medium text-white"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form method="POST" onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="new-password"
                    className="block text-sm font-medium text-[#111111]"
                  >
                    New Password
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
                <p id="new-password-hint" className="mb-2 text-xs text-[#666666]">
                  Use at least 8 characters.
                </p>
                <input
                  id="new-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  aria-describedby="new-password-hint"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="editorial-input"
                  placeholder="Enter new password"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 border border-[#111111] bg-[#F5F6F7] p-3.5 text-xs text-[#111111]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="focus-on-dark inline-flex min-h-12 w-full items-center justify-center bg-[#111111] px-6 py-3 text-sm font-medium text-white disabled:opacity-60"
              >
                {submitting ? 'Updating Password…' : 'Update Password'}
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="mx-auto w-full max-w-md text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
        Ebuka Augustine · Portfolio CMS
      </footer>
    </div>
  );
}
