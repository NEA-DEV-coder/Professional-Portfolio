import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { domAnimation, LazyMotion } from 'framer-motion';
import { AdminProtectedRoute } from '@/components/admin/AdminProtectedRoute';
import { PortfolioProvider } from '@/context/PortfolioContext';
import { useSupabasePreconnect } from '@/lib/seo';
import { HomePage } from '@/pages/HomePage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { CvPage } from '@/pages/CvPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

// Lazy-load admin routes so public visitors don't pay for CMS bundle size
const AdminLoginPage = lazy(() =>
  import('@/pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const AdminResetPasswordPage = lazy(() =>
  import('@/pages/admin/AdminResetPasswordPage').then((m) => ({
    default: m.AdminResetPasswordPage,
  })),
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#666666]">Loading…</p>
    </div>
  );
}

export function App() {
  useSupabasePreconnect();

  return (
    <LazyMotion features={domAnimation} strict>
      <PortfolioProvider>
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/cv" element={<CvPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />
              <Route
                path="/admin"
                element={
                  <AdminProtectedRoute>
                    <AdminDashboardPage />
                  </AdminProtectedRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </PortfolioProvider>
    </LazyMotion>
  );
}

export default App;
