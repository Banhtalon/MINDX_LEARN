'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  IconLock,
  IconShield,
  IconAlertCircle,
  IconCheckCircle,
  IconRefreshCw,
} from '@/components/icons';

export default function SetupPasswordPage() {
  const router = useRouter();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (newPassword.length < 8) {
      setErrorMessage('Mật khẩu mới phải có độ dài tối thiểu 8 ký tự.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không khớp với mật khẩu mới.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/m2/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          newPassword,
        }),
      });

      const data = await res.json();
      setIsLoading(false);

      setNewPassword('');
      setConfirmPassword('');

      if (res.ok && data.success) {
        setSuccessMessage(
          'Thiết lập mật khẩu mới thành công! Phiên cũ đã được thu hồi an toàn. Đang chuyển tới trang Đăng nhập...'
        );
        setTimeout(() => {
          router.push('/login');
        }, 1500);
      } else {
        setErrorMessage(data.message || 'Không thể cập nhật mật khẩu. Vui lòng thử lại.');
      }
    } catch {
      setIsLoading(false);
      setErrorMessage('Lỗi kết nối máy chủ khi cập nhật mật khẩu. Vui lòng thử lại sau.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-180px)] flex flex-col justify-center items-center py-8 px-4 mindx-enter">
      <div className="w-full max-w-[440px] bg-white rounded-3xl shadow-[0_12px_36px_rgba(24,28,36,0.06)] border border-[#CBD5E1] p-7 sm:p-9">
        <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-[#E8F0FE] border border-[#BBD0FA] flex items-center justify-center text-[#2F54C6]">
          <IconLock className="w-5 h-5" />
        </div>

        <h1 className="text-xl font-extrabold text-[#0F172A] text-center tracking-tight">
          Thiết lập Mật khẩu Mới
        </h1>
        <p className="text-xs text-[#475569] text-center mt-1.5 mb-6">
          Dành cho Giáo viên / Quản trị viên thiết lập mật khẩu an toàn
        </p>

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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="setup-new-password"
              className="block text-xs font-bold text-[#0F172A] uppercase tracking-wider mb-1.5"
            >
              Mật khẩu mới (Tối thiểu 8 ký tự)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#9CA3AF] pointer-events-none">
                <IconLock className="w-4 h-4" />
              </span>
              <input
                id="setup-new-password"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nhập mật khẩu mới an toàn"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#F1F5F9] focus:bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/15 text-[#0F172A] placeholder:text-[#9CA3AF] min-h-[44px] transition-all"
                autoComplete="new-password"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="setup-confirm-password"
              className="block text-xs font-bold text-[#0F172A] uppercase tracking-wider mb-1.5"
            >
              Xác nhận mật khẩu mới
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#9CA3AF] pointer-events-none">
                <IconShield className="w-4 h-4" />
              </span>
              <input
                id="setup-confirm-password"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#F1F5F9] focus:bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/15 text-[#0F172A] placeholder:text-[#9CA3AF] min-h-[44px] transition-all"
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className="p-3.5 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1] text-xs text-[#334155] space-y-1">
            <div className="font-bold text-[#0F172A] flex items-center gap-1.5">
              <IconShield className="w-4 h-4 text-[#2F54C6]" />
              <span>Lưu ý bảo mật</span>
            </div>
            <div>• Mật khẩu do chính bạn tự nhập trực tiếp, không dùng mật khẩu mặc định.</div>
            <div>• Sau khi lưu, hệ thống tự động thu hồi phiên cũ và chuyển về trang đăng nhập.</div>
          </div>

          <button
            type="submit"
            disabled={isLoading || Boolean(successMessage)}
            className="w-full min-h-[44px] py-3 px-4 bg-[#1F2430] hover:bg-[#11151C] disabled:opacity-50 text-white font-semibold rounded-xl text-sm shadow-[0_2px_8px_rgba(31,36,48,0.16)] transition-all active:scale-[0.99] flex items-center justify-center gap-2 mt-4"
          >
            {isLoading ? (
              <>
                <IconRefreshCw className="w-4 h-4 animate-spin" />
                <span>Đang cập nhật mật khẩu...</span>
              </>
            ) : (
              <span>Lưu mật khẩu &amp; Hoàn tất</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
