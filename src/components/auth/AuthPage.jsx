import { useState } from 'react';
import {
  CalendarDots,
  CloudCheck,
  Eye,
  EyeSlash,
  Moon,
  Sun,
} from '@phosphor-icons/react';
import { supabaseService, translateAuthError } from '../../services/supabaseService';

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function AuthPage({ theme, onToggleTheme, onContinueLocal }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const isIosStandalone =
    typeof window !== 'undefined' &&
    /iphone|ipad|ipod/i.test(window.navigator.userAgent || '') &&
    (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Vui lòng nhập địa chỉ email.');
      return;
    }

    if (mode === 'forgot') {
      setLoading(true);
      try {
        await supabaseService.resetPassword(cleanEmail);
        setInfoMessage('Đã gửi liên kết đặt lại mật khẩu vào hộp thư của bạn.');
      } catch (err) {
        setError(translateAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('Mật khẩu cần có ít nhất 6 ký tự.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await supabaseService.signInWithEmail(cleanEmail, password);
      } else {
        const res = await supabaseService.signUpWithEmail(cleanEmail, password);
        if (!res.session) {
          setInfoMessage(
            'Đăng ký thành công! Vui lòng mở email để xác nhận tài khoản rồi đăng nhập lại.'
          );
          setMode('login');
        }
      }
    } catch (err) {
      setError(translateAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setInfoMessage('');
    setGoogleLoading(true);
    try {
      await supabaseService.signInWithGoogle();
    } catch (err) {
      setError(translateAuthError(err));
      setGoogleLoading(false);
    }
  };

  return (
    <div className="pt-safe pb-safe flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-8 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        {/* Theme switcher safely positioned inside card top-right */}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
          className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {theme === 'dark' ? (
            <Sun size={19} weight="duotone" className="text-amber-400" aria-hidden="true" />
          ) : (
            <Moon size={19} weight="duotone" aria-hidden="true" />
          )}
        </button>
        {/* Brand */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm dark:bg-blue-600">
            <CalendarDots size={26} weight="duotone" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-950 dark:text-white">
            Thu Chi Hằng Ngày
          </h1>
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <CloudCheck size={15} weight="duotone" className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>Đồng bộ bảo mật giữa máy tính & điện thoại</span>
          </p>
        </div>

        {/* Mode Switcher */}
        {mode !== 'forgot' && (
          <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setInfoMessage('');
              }}
              className={`h-10 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-white text-slate-950 shadow-2xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
                setInfoMessage('');
              }}
              className={`h-10 cursor-pointer rounded-lg text-xs font-semibold transition-colors ${
                mode === 'signup'
                  ? 'bg-white text-slate-950 shadow-2xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              Đăng ký tài khoản
            </button>
          </div>
        )}

        {/* Google OAuth Button */}
        {mode !== 'forgot' && (
          <div className="mt-5">
            <button
              type="button"
              disabled={googleLoading || loading}
              onClick={handleGoogleLogin}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <GoogleLogo />
              <span>{googleLoading ? 'Đang chuyển tới Google...' : 'Tiếp tục với Google'}</span>
            </button>

            {isIosStandalone && (
              <p className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-[11px] leading-relaxed text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-200">
                <strong>Mẹo giữ đăng nhập trên iPhone:</strong> Hãy đăng nhập bằng <strong>Email + Mật khẩu</strong> bên dưới để iPhone tự nhớ tài khoản vĩnh viễn (đăng nhập Google trên app màn hình chính bị iOS tách khỏi Safari).
              </p>
            )}

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                hoặc dùng email
              </span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        )}

        {/* Email + Password Form */}
        <form onSubmit={handleSubmit} className={mode === 'forgot' ? 'mt-6 space-y-4' : 'space-y-4'}>
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          {infoMessage && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              {infoMessage}
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.com"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="auth-password" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Mật khẩu
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError('');
                      setInfoMessage('');
                    }}
                    className="cursor-pointer text-xs font-semibold text-blue-700 hover:underline dark:text-blue-400"
                  >
                    Quên mật khẩu?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ít nhất 6 ký tự"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-11 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  {showPassword ? (
                    <EyeSlash size={18} aria-hidden="true" />
                  ) : (
                    <Eye size={18} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="h-11 w-full cursor-pointer rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {loading
              ? 'Đang xử lý...'
              : mode === 'login'
                ? 'Đăng nhập'
                : mode === 'signup'
                  ? 'Tạo tài khoản'
                  : 'Gửi email khôi phục'}
          </button>

          {mode === 'forgot' && (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setInfoMessage('');
              }}
              className="h-10 w-full cursor-pointer rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Quay lại đăng nhập
            </button>
          )}
        </form>

        {/* Local offline fallback button */}
        {onContinueLocal && (
          <div className="mt-6 border-t border-slate-100 pt-4 text-center dark:border-slate-800">
            <button
              type="button"
              onClick={onContinueLocal}
              className="cursor-pointer text-xs font-semibold text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-slate-200"
            >
              Tiếp tục dùng cục bộ trên máy này (không đồng bộ)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
