import { useEffect, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { verifyAdminSession } from '@/lib/portfolioService';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

interface AdminProtectedRouteProps {
  children: ReactNode;
}

type GuardState =
  | { status: 'checking' }
  | { status: 'authorized' }
  | { status: 'redirect'; reason: 'unauthenticated' | 'expired' | 'unauthorized' };

export function AdminProtectedRoute({ children }: AdminProtectedRouteProps) {
  const location = useLocation();
  const [guard, setGuard] = useState<GuardState>({ status: 'checking' });

  useEffect(() => {
    let active = true;

    const check = async () => {
      if (!isSupabaseConfigured) {
        if (active) setGuard({ status: 'redirect', reason: 'unauthenticated' });
        return;
      }

      const result = await verifyAdminSession();
      if (!active) return;

      if (result.authenticated && result.isAdmin) {
        setGuard({ status: 'authorized' });
      } else if (result.sessionExpired) {
        setGuard({ status: 'redirect', reason: 'expired' });
      } else if (result.authenticated && !result.isAdmin) {
        setGuard({ status: 'redirect', reason: 'unauthorized' });
      } else {
        setGuard({ status: 'redirect', reason: 'unauthenticated' });
      }
    };

    void check();

    const { data: listener } = supabase?.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        if (active) setGuard({ status: 'redirect', reason: 'unauthenticated' });
        return;
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        void check();
      }
    }) ?? { data: null };

    return () => {
      active = false;
      listener?.subscription.unsubscribe();
    };
  }, []);

  if (guard.status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F6F7] px-5">
        <div className="border border-[#E4E6E9] bg-white px-8 py-6 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#666666]">
            Verifying Administrator Access…
          </p>
        </div>
      </div>
    );
  }

  if (guard.status === 'redirect') {
    const query = guard.reason === 'unauthenticated' ? '' : `?reason=${guard.reason}`;
    return (
      <Navigate
        to={`/admin/login${query}`}
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return <>{children}</>;
}
