import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiRequestError } from '../API';
import { useAuth, hasAdminAccess } from '../context/AuthContext';
import logoImage from '../assets/images/logo.jpg';
import { SiteImage } from '../components/SiteImage';

interface LoginLocationState {
  from?: { pathname?: string };
}

export const LoginView: React.FC = () => {
  const { language, isRtl } = useApp();
  const { status, login, isAdmin, enterDevelopmentPreview } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const isPersian = language !== 'en';
  const copy = isPersian
    ? {
      eyebrow: 'دسترسی امن',
      title: 'ورود مدیران',
      subtitle: 'برای مدیریت محتوای همراه تک با حساب مدیر وارد شوید.',
      email: 'ایمیل کاری',
      password: 'رمز عبور',
      submit: 'ورود امن به پنل',
      submitting: 'در حال بررسی اطلاعات…',
      apiError: 'اتصال به سرویس ورود ممکن نیست. نشانی API و تنظیمات CORS را بررسی کنید.',
      genericError: 'ورود انجام نشد. اطلاعات حساب و دسترسی مدیر را بررسی کنید.',
      notAdmin: 'این حساب دسترسی مدیر ندارد؛ ورود فقط برای حساب‌های دارای نقش مدیر مجاز است.',
      return: 'بازگشت به سایت',
      protected: 'پنل مدیریت برای حساب‌های مدیر محافظت شده است.',
      unavailable: 'سرویس ورود فعلاً در دسترس نیست.',
      preview: 'دیدن داشبورد (پیش‌نمایش توسعه)',
      previewNotice: 'پیش‌نمایش محلی است؛ این ورود فقط در حالت توسعه فعال است و احراز هویت واقعی نیست.',
    }
    : {
      eyebrow: 'Secure access',
      title: 'Administrator sign in',
      subtitle: 'Sign in with an administrator account to manage Hamrah Tech content.',
      email: 'Work email',
      password: 'Password',
      submit: 'Sign in securely',
      submitting: 'Verifying your account…',
      apiError: 'Could not connect to the authentication API. Check the API URL and CORS settings.',
      genericError: 'Sign in failed. Check your credentials and administrator access.',
      notAdmin: 'This account does not have the administrator role.',
      return: 'Back to website',
      protected: 'The admin panel is restricted to administrator accounts.',
      unavailable: 'The authentication service is currently unavailable.',
      preview: 'Open dashboard (development preview)',
      previewNotice: 'Local preview only. This development-only session is not real authentication.',
    };

  const state = location.state as LoginLocationState | null;
  const requestedPath = state?.from?.pathname;
  const returnPath = requestedPath?.startsWith('/admin') ? requestedPath : '/admin';

  useEffect(() => {
    if (isAdmin) navigate(returnPath, { replace: true });
  }, [isAdmin, navigate, returnPath]);

  if (status === 'loading' && !submitting) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#F8F9FF] text-[#0B1F3A] dark:bg-[#0B1F3A] dark:text-white">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#00BFA5] border-t-transparent" aria-label={copy.submitting} />
      </main>
    );
  }

  if (status === 'authenticated' && isAdmin) return <Navigate to={returnPath} replace />;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      const user = await login(email.trim(), password);
      if (!hasAdminAccess(user)) {
        setErrorMessage(copy.notAdmin);
        return;
      }
      navigate(returnPath, { replace: true });
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 0) setErrorMessage(copy.apiError);
      else if (error instanceof ApiRequestError && error.status >= 500) setErrorMessage(copy.unavailable);
      else setErrorMessage(error instanceof ApiRequestError ? error.message : copy.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDevelopmentPreview = () => {
    if (!import.meta.env.DEV) return;
    enterDevelopmentPreview();
    navigate(returnPath, { replace: true });
  };

  return (
    <main dir={isRtl ? 'rtl' : 'ltr'} className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F8F9FF] px-4 py-12 text-[#0B1F3A] transition-colors dark:bg-[#08172B] dark:text-white sm:px-6">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#00BFA5]/10 blur-[120px]" />
      <Link to="/" className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-white hover:text-[#0B1F3A] dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white sm:left-8 sm:top-8">
        {isRtl ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}{copy.return}
      </Link>

      <section className="relative w-full max-w-[440px] rounded-[28px] border border-[#DCE5ED] bg-white/95 p-7 shadow-[0_30px_90px_-40px_rgba(11,31,58,0.35)] backdrop-blur-xl dark:border-white/10 dark:bg-[#0B1F3A]/95 sm:p-10">
        <div className="mx-auto mb-7 grid h-16 w-16 place-items-center overflow-hidden rounded-2xl border border-[#E6ECF1] bg-white p-2 shadow-lg dark:border-white/10 dark:bg-white/5">
          <SiteImage src={logoImage} alt="Hamrah Tech" className="h-full w-full object-contain" />
        </div>
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F8F5] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]"><ShieldCheck size={13} />{copy.eyebrow}</span>
          <h1 className="mt-4 text-2xl font-black tracking-tight">{copy.title}</h1>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-500 dark:text-slate-300">{copy.subtitle}</p>
        </div>

        <div className="mt-5 rounded-xl border border-[#DCE9FF] bg-[#F6F9FC] px-3.5 py-3 text-[11px] leading-5 text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
          {copy.protected}
        </div>

        {errorMessage && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold leading-5 text-red-700 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-200">{errorMessage}</p>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-start">
            <span className="mb-2 block text-xs font-extrabold">{copy.email}</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-[#DCE5ED] bg-[#F8FAFC] px-4 py-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#00BFA5] focus:ring-4 focus:ring-[#00BFA5]/10 dark:border-white/10 dark:bg-[#102B4D]"
              placeholder="admin@example.com"
            />
          </label>

          <label className="block text-start">
            <span className="mb-2 block text-xs font-extrabold">{copy.password}</span>
            <span className="relative block">
              <input
                type={passwordVisible ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={`w-full rounded-xl border border-[#DCE5ED] bg-[#F8FAFC] py-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#00BFA5] focus:ring-4 focus:ring-[#00BFA5]/10 dark:border-white/10 dark:bg-[#102B4D] ${isRtl ? 'pl-12 pr-4' : 'pl-4 pr-12'}`}
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setPasswordVisible((visible) => !visible)} aria-label={passwordVisible ? (isPersian ? 'پنهان‌کردن رمز' : 'Hide password') : (isPersian ? 'نمایش رمز' : 'Show password')} className={`absolute inset-y-0 grid place-items-center px-3 text-slate-400 hover:text-[#008F7D] ${isRtl ? 'left-0' : 'right-0'}`}>
                {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>

          <button type="submit" disabled={submitting} className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-[#0B1F3A]/15 transition hover:bg-[#14345B] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#00BFA5] dark:text-[#0B1F3A] dark:hover:bg-[#00D7BB]">
            <ShieldCheck size={17} />{submitting ? copy.submitting : copy.submit}
          </button>
        </form>

        {import.meta.env.DEV && status === 'unavailable' && (
          <div className="mt-5 border-t border-slate-100 pt-5 dark:border-white/10">
            <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[11px] leading-5 text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/5 dark:text-amber-100">{copy.previewNotice}</p>
            <button type="button" onClick={handleDevelopmentPreview} className="w-full rounded-xl border border-[#00BFA5] bg-[#E8F8F5] px-5 py-3.5 text-sm font-extrabold text-[#087A6D] transition hover:bg-[#D8F4EE] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB] dark:hover:bg-[#00BFA5]/20">
              {copy.preview}
            </button>
          </div>
        )}

        <p className="mt-6 text-center text-[10px] leading-5 text-slate-400">{isPersian ? 'احراز هویت و نقش مدیر باید توسط API تأیید شود.' : 'Authentication and administrator role are verified by the API.'}</p>
      </section>
    </main>
  );
};
