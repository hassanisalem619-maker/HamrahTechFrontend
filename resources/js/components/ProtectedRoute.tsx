import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from './PageLoader';

export const ProtectedRoute: React.FC<{ children: React.ReactNode; role?: 'admin' }> = ({ children, role }) => {
  const { status, isAuthenticated, isAdmin, refreshUser } = useAuth();
  const { language } = useApp();
  const location = useLocation();
  const isPersian = language !== 'en';

  if (status === 'loading') return <PageLoader />;

  if (status === 'unavailable') {
    return (
      <main dir={isPersian ? 'rtl' : 'ltr'} className="grid min-h-screen place-items-center bg-[#F8F9FF] px-5 text-[#0B1F3A] dark:bg-[#0B1F3A] dark:text-white">
        <section className="w-full max-w-md rounded-3xl border border-[#D1DBE5] bg-white p-8 text-center shadow-xl dark:border-[#1A365D] dark:bg-[#0E2442]">
          <h1 className="text-xl font-black">{isPersian ? 'اتصال به سرویس ورود ممکن نیست' : 'Authentication service unavailable'}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-300">{isPersian ? 'پنل مدیریت تا زمان اتصال موفق به API در دسترس نیست.' : 'The admin panel stays locked until the authentication API is available.'}</p>
          <button onClick={() => void refreshUser()} className="mt-6 rounded-xl bg-[#0B1F3A] px-5 py-3 text-sm font-bold text-white dark:bg-[#00BFA5] dark:text-[#0B1F3A]">
            {isPersian ? 'تلاش دوباره' : 'Try again'}
          </button>
        </section>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role === 'admin' && !isAdmin) {
    return (
      <main dir={isPersian ? 'rtl' : 'ltr'} className="grid min-h-screen place-items-center bg-[#F8F9FF] px-5 text-[#0B1F3A] dark:bg-[#0B1F3A] dark:text-white">
        <section className="w-full max-w-md rounded-3xl border border-[#D1DBE5] bg-white p-8 text-center shadow-xl dark:border-[#1A365D] dark:bg-[#0E2442]">
          <h1 className="text-xl font-black">{isPersian ? 'دسترسی مجاز نیست' : 'Access denied'}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-300">{isPersian ? 'این حساب اجازه ورود به پنل مدیریت را ندارد.' : 'This account does not have the administrator role.'}</p>
          <Link to="/" className="mt-6 inline-flex rounded-xl bg-[#0B1F3A] px-5 py-3 text-sm font-bold text-white dark:bg-[#00BFA5] dark:text-[#0B1F3A]">
            {isPersian ? 'بازگشت به سایت' : 'Return to website'}
          </Link>
        </section>
      </main>
    );
  }

  return <>{children}</>;
};
