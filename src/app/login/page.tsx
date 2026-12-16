'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import {
  IconLock,
  IconUser,
  IconShield,
  IconAlertCircle,
  IconCheckCircle,
  IconRefreshCw,
  IconX,
} from '@/components/icons';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, requestPasswordReset, logoutWarning } = useStore();

  const tabParam = searchParams.get('tab');
  const [tab, setTab] = useState<'student' | 'staff'>(
    tabParam === 'staff' ? 'staff' : 'student'
  );

  useEffect(() => {
    if (tabParam === 'staff') {
      setTab('staff');
    } else if (tabParam === 'student') {
      setTab('student');
    }
  }, [tabParam]);

  // Student form state
  const [studentCode, setStudentCode] = useState('');
  const [pin, setPin] = useState('');

  // Staff form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // UI status
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Forgot password modal
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStatus, setForgotStatus] = useState<string | null>(null);
  const [forgotSuccess, setForgotSuccess] = useState<boolean | null>(null);
  const [isForgotLoading, setIsForgotLoading] = useState(false);

  useEffect(() => {
    if (!forgotModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setForgotModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [forgotModalOpen]);

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      const result = await login({ studentCode, pin });
      setIsLoading(false);
      setPin('');

      if (result.success) {
        setSuccessMessage(result.message);
        setTimeout(() => router.push('/student'), 500);
      } else {
        setErrorMessage(result.message);
      }
    } catch {
      setIsLoading(false);
      setPin('');
      setErrorMessage('Lỗi kết nối máy chủ. Vui lòng thử lại sau.');
    }
  };

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      const result = await login({ email, password });
      setIsLoading(false);
      setPassword('');

      if (result.success) {
        setSuccessMessage(result.message);
        setTimeout(() => router.push('/manage'), 500);
      } else {
        setErrorMessage(result.message);
      }
    } catch {
      setIsLoading(false);
      setPassword('');
      setErrorMessage('Lỗi kết nối máy chủ. Vui lòng thử lại sau.');
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotStatus(null);
    setForgotSuccess(null);
    setIsForgotLoading(true);

    try {
      const res = await requestPasswordReset(forgotEmail);
      setIsForgotLoading(false);
      setForgotStatus(res.message);
      setForgotSuccess(res.success);
    } catch {
      setIsForgotLoading(false);
      setForgotStatus('Lỗi kết nối máy chủ. Vui lòng thử lại sau.');
      setForgotSuccess(false);
    }
  };

  const isStudentTab = tab === 'student';

  return (
    <>
      <div className="min-h-[calc(100vh-170px)] flex flex-col justify-center items-center py-8 px-4 mindx-enter">
        {/* Main Login Card */}
      <div className="w-full max-w-[440px] bg-white rounded-3xl border border-[#CBD5E1] shadow-[0_12px_36px_rgba(24,28,36,0.06)] p-7 sm:p-9">
        {/* Brand Shield Mark */}
        <div
          className={`w-12 h-12 mx-auto mb-4 rounded-2xl border flex items-center justify-center transition-colors ${
            isStudentTab
              ? 'bg-[#FEECEB] border-[#F5C2BE] text-[#B83227]'
              : 'bg-[#E8F0FE] border-[#BBD0FA] text-[#2F54C6]'
          }`}
        >
          <IconShield className="w-5 h-5" />
        </div>

        {/* Headings */}
        <h1 className="text-xl font-extrabold text-[#0F172A] text-center tracking-tight">
          Đăng nhập MINDX LEARN
        </h1>
        <p className="text-xs text-[#475569] text-center mt-1.5 mb-6 font-normal">
          Hệ thống học tập và quản lý lớp học
        </p>

        {/* Segmented Pill Switcher */}
        <div className="bg-[#F3F4F6] p-1 rounded-xl flex gap-1 mb-6 border border-[#CBD5E1]/80">
          <button
            type="button"
            onClick={() => {
              setTab('student');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all text-center min-h-[38px] ${
              isStudentTab
                ? 'bg-[#B83227] text-white shadow-[0_1px_4px_rgba(184,50,39,0.22)]'
                : 'text-[#334155] hover:text-[#0F172A]'
            }`}
          >
            Học sinh
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('staff');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all text-center min-h-[38px] ${
              !isStudentTab
                ? 'bg-[#1F2430] text-white shadow-[0_1px_4px_rgba(31,36,48,0.18)]'
                : 'text-[#334155] hover:text-[#0F172A]'
            }`}
          >
            Giáo viên / Admin
          </button>
        </div>

        {/* Status Alerts */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-[#FEECEB] border border-[#F5B7B1] text-[#A51D14] text-xs font-medium flex items-start gap-2">
            <IconAlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#A51D14]" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 rounded-xl bg-[#E8FAEF] border border-[#9EE0BC] text-[#0C5E3A] text-xs font-medium flex items-start gap-2">
            <IconCheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#0C5E3A]" />
            <span>{successMessage}</span>
          </div>
        )}

        {logoutWarning && !errorMessage && !successMessage && (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 p-3 rounded-xl bg-[#FEF3D6] border border-[#EFD07E] text-[#7D4E07] text-xs font-medium flex items-start gap-2"
          >
            <IconAlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#7D4E07]" />
            <span>{logoutWarning}</span>
          </div>
        )}

        {/* Student Form (UI-1 Screen 1) */}
        {isStudentTab ? (
          <form onSubmit={handleStudentLogin} className="space-y-4">
            <div>
              <label
                htmlFor="login-student-code"
                className="block text-xs font-bold text-[#0F172A] uppercase tracking-wider mb-1.5"
              >
                Mã học sinh
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#9CA3AF] pointer-events-none">
                  <IconUser className="w-4 h-4" />
                </span>
                <input
                  id="login-student-code"
                  type="text"
                  required
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value)}
                  placeholder="Ví dụ: HS_ROB_001"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#F1F5F9] focus:bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#B83227] focus:ring-2 focus:ring-[#B83227]/15 text-[#0F172A] placeholder:text-[#9CA3AF] min-h-[44px] transition-all"
                  autoComplete="off"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-student-pin"
                className="block text-xs font-bold text-[#0F172A] uppercase tracking-wider mb-1.5"
              >
                Mã PIN cá nhân
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#9CA3AF] pointer-events-none">
                  <IconLock className="w-4 h-4" />
                </span>
                <input
                  id="login-student-pin"
                  type="password"
                  required
                  maxLength={8}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="8 chữ số bảo mật (ví dụ: 88889999)"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#F1F5F9] focus:bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#B83227] focus:ring-2 focus:ring-[#B83227]/15 text-[#0F172A] placeholder:text-[#9CA3AF] font-mono tracking-wider min-h-[44px] transition-all"
                  autoComplete="new-password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[44px] py-2.5 px-4 bg-[#B83227] hover:bg-[#9E2A21] disabled:opacity-50 text-white font-semibold rounded-xl text-sm shadow-[0_2px_8px_rgba(184,50,39,0.22)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-6"
            >
              {isLoading ? (
                <>
                  <IconRefreshCw className="w-4 h-4 animate-spin" />
                  <span>Đang đăng nhập...</span>
                </>
              ) : (
                <span>Đăng nhập Học sinh</span>
              )}
            </button>

            <div className="text-center pt-2">
              <span className="text-xs text-[#475569] leading-relaxed">
                Bạn chưa có PIN hoặc quên PIN? Liên hệ Giáo viên / Admin
              </span>
            </div>
          </form>
        ) : (
          /* Staff Form (UI-1 Screen 3) */
          <form onSubmit={handleStaffLogin} className="space-y-4">
            <div>
              <label
                htmlFor="login-staff-email"
                className="block text-xs font-bold text-[#0F172A] uppercase tracking-wider mb-1.5"
              >
                Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#9CA3AF] pointer-events-none">
                  <IconUser className="w-4 h-4" />
                </span>
                <input
                  id="login-staff-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Nhập email của bạn"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#F1F5F9] focus:bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/15 text-[#0F172A] placeholder:text-[#9CA3AF] min-h-[44px] transition-all"
                  autoComplete="off"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-staff-password"
                  className="text-xs font-bold text-[#0F172A] uppercase tracking-wider"
                >
                  Mật khẩu
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotModalOpen(true);
                    setForgotStatus(null);
                    setForgotSuccess(null);
                    setForgotEmail(email);
                  }}
                  className="text-xs text-[#2F54C6] hover:text-[#2F50B5] hover:underline font-semibold"
                >
                  Quên mật khẩu?
                </button>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#9CA3AF] pointer-events-none">
                  <IconLock className="w-4 h-4" />
                </span>
                <input
                  id="login-staff-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#F1F5F9] focus:bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/15 text-[#0F172A] placeholder:text-[#9CA3AF] min-h-[44px] transition-all"
                  autoComplete="new-password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[44px] py-2.5 px-4 bg-[#1F2430] hover:bg-[#11151C] disabled:opacity-50 text-white font-semibold rounded-xl text-sm shadow-[0_2px_8px_rgba(31,36,48,0.16)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-6"
            >
              {isLoading ? (
                <>
                  <IconRefreshCw className="w-4 h-4 animate-spin" />
                  <span>Đang xác thực...</span>
                </>
              ) : (
                <span>Đăng nhập</span>
              )}
            </button>
          </form>
        )}
        </div>
      </div>

      {/* Forgot Password Modal (UI-1 Screen 2) — rendered outside .mindx-enter so fixed backdrop spans full viewport */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#181C24]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="forgot-modal-title"
            className="bg-white rounded-2xl max-w-[420px] w-full p-6 border border-[#CBD5E1] shadow-[0_24px_60px_rgba(15,23,42,0.18)] relative"
          >
            {/* Header row */}
            <div className="flex items-center justify-between pb-3.5 border-b border-[#D5DDE8]">
              <h2
                id="forgot-modal-title"
                className="text-base font-extrabold text-[#0F172A] tracking-tight"
              >
                Quên mật khẩu
              </h2>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                aria-label="Đóng"
                className="text-[#475569] hover:text-[#0F172A] p-1 rounded-lg border border-transparent hover:border-[#CBD5E1] hover:bg-[#F1F5F9] transition-colors"
              >
                <IconX className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#334155] mt-3.5 mb-4 leading-relaxed">
              Nhập email của bạn để nhận liên kết đặt lại mật khẩu.
            </p>

            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="forgot-password-email"
                  className="block text-xs font-bold text-[#0F172A] uppercase tracking-wider mb-1.5"
                >
                  Email đăng ký
                </label>
                <input
                  id="forgot-password-email"
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Nhập email của bạn..."
                  className="w-full py-2.5 px-3.5 text-sm bg-[#F1F5F9] focus:bg-white border border-[#CBD5E1] rounded-xl outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/15 text-[#0F172A] placeholder:text-[#9CA3AF] min-h-[44px] transition-all"
                  autoComplete="email"
                />
              </div>

              {forgotStatus && (
                <div
                  className={`p-3 rounded-xl text-xs leading-relaxed border ${
                    forgotSuccess
                      ? 'bg-[#E8FAEF] border-[#9EE0BC] text-[#0C5E3A]'
                      : 'bg-[#FEECEB] border-[#F5B7B1] text-[#A51D14]'
                  }`}
                >
                  {forgotStatus}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="px-4 py-2 min-h-[40px] text-xs font-semibold text-[#334155] hover:text-[#0F172A] bg-white border border-[#CBD5E1] hover:bg-[#F1F5F9] rounded-xl transition-colors"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={isForgotLoading}
                  className="px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-[#1F2430] hover:bg-[#11151C] disabled:opacity-50 rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
                >
                  {isForgotLoading ? (
                    <>
                      <IconRefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Đang gửi...</span>
                    </>
                  ) : (
                    <span>Gửi liên kết đặt lại</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function LoginPageFallback() {
  return (
    <div className="min-h-[calc(100vh-170px)] flex flex-col justify-center items-center py-8 px-4">
      <div className="w-full max-w-[440px] bg-white rounded-3xl border border-[#CBD5E1] shadow-[0_12px_36px_rgba(24,28,36,0.06)] p-7 sm:p-9 text-center">
        <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-[#FEECEB] border border-[#F5C2BE] flex items-center justify-center text-[#B83227]">
          <IconShield className="w-5 h-5" />
        </div>
        <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
          Đăng nhập MINDX LEARN
        </h1>
        <p className="text-xs text-[#475569] mt-1.5">Đang tải biểu mẫu đăng nhập...</p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginPageFallback />}>
      <LoginFormContent />
    </Suspense>
  );
}
