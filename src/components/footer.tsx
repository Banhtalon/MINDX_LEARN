'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { Modal } from './modal';

export function AppFooter() {
  const pathname = usePathname();
  const { currentUser } = useStore();
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const isLoginPage = pathname === '/login';

  if (isLoginPage) {
    return (
      <footer className="py-6 text-center text-xs font-medium text-[#6B7280] select-none">
        MINDX LEARN © 2026
      </footer>
    );
  }

  const manageHref =
    currentUser && (currentUser.role === 'admin' || currentUser.role === 'teacher')
      ? '/manage'
      : '/login?tab=staff';

  return (
    <>
      <footer className="w-full border-t border-[#E5E7EB] bg-white">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B7280]">
          <span className="font-medium">MINDX LEARN © 2026</span>
          <div className="flex items-center gap-2.5 font-medium">
            <button
              type="button"
              onClick={() => setIsHelpOpen(true)}
              className="text-[#6B7280] hover:text-[#181C24] transition-colors"
            >
              Hỗ trợ
            </button>
            <span aria-hidden="true" className="text-[#D1D5DB]">
              ·
            </span>
            <Link
              href={manageHref}
              className="text-[#6B7280] hover:text-[#181C24] transition-colors"
            >
              Quản trị
            </Link>
          </div>
        </div>
      </footer>

      <Modal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        title="Hỗ trợ MINDX LEARN"
        maxWidth="md"
      >
        <div className="space-y-4">
          <p className="text-[13px] text-[#525866] leading-relaxed">
            Nếu bạn gặp khó khăn khi đăng nhập hoặc truy cập lớp học, vui lòng xem hướng dẫn nhanh
            bên dưới theo đúng vai trò tài khoản:
          </p>

          <div className="rounded-xl bg-[#FDF2F1] border border-[#F5CFCB] p-4 space-y-1.5">
            <h4 className="text-xs font-bold text-[#B83227]">
              Học sinh — Quên mã PIN 8 chữ số
            </h4>
            <p className="text-xs text-[#525866] leading-relaxed">
              Tài khoản học sinh sử dụng <strong>Mã học sinh</strong> và{' '}
              <strong>Mã PIN 8 chữ số</strong> (không dùng email). Khi quên mã PIN hoặc cần cấp lại,
              vui lòng liên hệ <strong>Giáo viên phụ trách lớp</strong> hoặc{' '}
              <strong>Quản trị cơ sở MindX</strong> để được cấp mã PIN mới.
            </p>
          </div>

          <div className="rounded-xl bg-[#EEF3FE] border border-[#CBD9FA] p-4 space-y-1.5">
            <h4 className="text-xs font-bold text-[#3B62D6]">
              Giáo viên / Quản trị viên — Quên mật khẩu
            </h4>
            <p className="text-xs text-[#525866] leading-relaxed">
              Vui lòng mở trang{' '}
              <Link
                href="/login?tab=staff"
                onClick={() => setIsHelpOpen(false)}
                className="font-semibold text-[#3B62D6] hover:underline"
              >
                Đăng nhập (Giáo viên / Admin)
              </Link>{' '}
              và chọn mục <strong>“Quên mật khẩu”</strong> để nhận liên kết đặt lại mật khẩu qua
              email đã đăng ký.
            </p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => setIsHelpOpen(false)}
              className="px-4 py-2 bg-[#1F2430] hover:bg-[#11151C] text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98]"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
