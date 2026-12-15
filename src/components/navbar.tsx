'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import {
  IconUser,
  IconLogOut,
  IconAlertTriangle,
  IconAlertCircle,
} from './icons';

interface NavItem {
  href: string;
  label: string;
  active: boolean;
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, logout, qaState, isLiveMode, bootstrapError, retryBootstrap } = useStore();

  const isLoginPage = pathname === '/login';

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const getRoleBadge = () => {
    if (!currentUser) return null;
    switch (currentUser.role) {
      case 'admin':
        return (
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#F3F4F6] text-[#1F2430] border border-[#E5E7EB] rounded-full whitespace-nowrap">
            Quản trị viên
          </span>
        );
      case 'teacher':
        return (
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#EEF3FE] text-[#3B62D6] border border-[#CBD9FA] rounded-full whitespace-nowrap">
            Giáo viên
          </span>
        );
      case 'student':
        return (
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#FDF2F1] text-[#B83227] border border-[#F5CFCB] rounded-full whitespace-nowrap">
            Học sinh
          </span>
        );
    }
  };

  const getRoleNavItems = (): NavItem[] => {
    if (!currentUser) return [];

    const items: NavItem[] = [
      { href: '/', label: 'Trang chủ', active: pathname === '/' },
    ];

    if (currentUser.role === 'admin') {
      items.push(
        { href: '/manage', label: 'Tổng quan', active: pathname === '/manage' },
        { href: '/manage/classes', label: 'Lớp học & PIN', active: pathname === '/manage/classes' },
        {
          href: '/admin/courses',
          label: 'Khóa 14 Buổi',
          active: pathname.startsWith('/admin/courses') || pathname.startsWith('/admin/lessons'),
        },
        { href: '/admin/teachers', label: 'Giáo viên', active: pathname === '/admin/teachers' },
        { href: '/admin/sync', label: 'Đồng bộ Teaching', active: pathname === '/admin/sync' }
      );
    } else if (currentUser.role === 'teacher') {
      items.push(
        { href: '/manage', label: 'Lớp phụ trách', active: pathname === '/manage' },
        {
          href: '/manage/classes',
          label: 'Danh sách học sinh',
          active: pathname === '/manage/classes',
        },
        {
          href: '/teacher/submissions',
          label: 'Chấm bài thực hành',
          active: pathname === '/teacher/submissions',
        }
      );
    } else if (currentUser.role === 'student') {
      items.push(
        { href: '/student', label: 'Góc học tập', active: pathname === '/student' },
        {
          href: '/student/course',
          label: 'Lộ trình 14 Buổi',
          active: pathname.startsWith('/student/course') || pathname.startsWith('/student/lessons'),
        }
      );
    }

    return items;
  };

  const activeAccentClass = () => {
    switch (currentUser?.role) {
      case 'student':
        return 'border-[#B83227] text-[#B83227] font-bold';
      case 'teacher':
        return 'border-[#3B62D6] text-[#3B62D6] font-bold';
      case 'admin':
      default:
        return 'border-[#1F2430] text-[#181C24] font-bold';
    }
  };

  const desktopTabClass = (isActive: boolean) =>
    `h-[72px] inline-flex items-center px-0.5 border-b-2 text-xs transition-colors whitespace-nowrap ${
      isActive
        ? activeAccentClass()
        : 'border-transparent text-[#525866] hover:text-[#181C24] font-medium'
    }`;

  const mobileTabClass = (isActive: boolean) =>
    `inline-flex items-center py-2.5 px-1 border-b-2 text-xs transition-colors whitespace-nowrap shrink-0 ${
      isActive
        ? activeAccentClass()
        : 'border-transparent text-[#525866] hover:text-[#181C24] font-medium'
    }`;

  const accountButtonClass = () => {
    if (pathname !== '/account') {
      return 'border-[#E5E7EB] bg-white text-[#525866] hover:border-[#D1D5DB] hover:text-[#181C24] hover:bg-[#F6F7F9]';
    }
    if (currentUser?.role === 'student') {
      return 'border-[#F5CFCB] bg-[#FDF2F1] text-[#B83227]';
    }
    if (currentUser?.role === 'teacher') {
      return 'border-[#CBD9FA] bg-[#EEF3FE] text-[#3B62D6]';
    }
    return 'border-[#D1D5DB] bg-[#F3F4F6] text-[#181C24]';
  };

  const roleNavItems = getRoleNavItems();
  const isDenseRoleNav = roleNavItems.length > 4;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
      {/* Only show simulation banner in offline/demo mode */}
      {!isLiveMode && (
        <div className="bg-[#FEF7E6] text-[#8F5B0A] py-1.5 text-xs font-semibold border-b border-[#F6DF9F]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2">
            <IconAlertTriangle className="w-4 h-4 text-[#8F5B0A] shrink-0" />
            <span>Chế độ mô phỏng cục bộ (Offline Demo)</span>
            {qaState.scenario !== 'normal' && (
              <span className="ml-auto bg-[#1F2430] text-white px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider shrink-0">
                Kịch bản: {qaState.scenario.toUpperCase()}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Bootstrap Error Alert in Live Mode */}
      {isLiveMode && bootstrapError && (
        <div className="bg-[#FEF2F2] border-b border-[#F8C9C5] py-2 text-xs text-[#B42318]">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2.5">
            <IconAlertCircle className="w-4 h-4 text-[#B42318] shrink-0" />
            <span className="font-semibold flex-1">{bootstrapError}</span>
            <button
              type="button"
              onClick={() => retryBootstrap()}
              className="px-3 py-1 bg-[#B83227] hover:bg-[#9E2A21] text-white rounded-lg text-xs font-bold transition-colors shrink-0"
            >
              Thử lại
            </button>
          </div>
        </div>
      )}

      {/* Main Navigation Bar */}
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[72px] gap-4">
          {/* Left: Clean Brand Lockup + Desktop Role Tabs (xl+ so 1024px uses clean sub-nav) */}
          <div className={`flex items-center shrink-0 ${isDenseRoleNav ? 'gap-5' : 'gap-6 xl:gap-8'}`}>
            <Link href="/" className="flex flex-col justify-center shrink-0 group">
              <span className="text-[18px] sm:text-[20px] font-extrabold tracking-[-0.025em] leading-tight">
                <span className="text-[#B83227]">mindX</span>{' '}
                <span className="text-[#181C24]">LEARN</span>
              </span>
              <span className="text-[10.5px] sm:text-[11px] text-[#6B7280] font-medium leading-tight mt-0.5">
                Tech &amp; AI Learning Space
              </span>
            </Link>

            {!isLoginPage && currentUser && (
              <nav
                aria-label="Điều hướng chính"
                className={`hidden xl:flex items-center ${isDenseRoleNav ? 'gap-3.5' : 'gap-6'}`}
              >
                {roleNavItems.map((item) => (
                  <Link key={item.href} href={item.href} className={desktopTabClass(item.active)}>
                    {item.label}
                  </Link>
                ))}
              </nav>
            )}
          </div>

          {/* Right: Authenticated User Actions, Login Page Link, or Public Nav */}
          <div className="flex items-center gap-2.5 shrink-0">
            {currentUser && !isLoginPage ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex flex-col items-end mr-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      title={currentUser.name}
                      className={`text-xs font-bold text-[#181C24] truncate ${
                        isDenseRoleNav ? 'max-w-[124px]' : 'max-w-[160px]'
                      }`}
                    >
                      {currentUser.name}
                    </span>
                    {getRoleBadge()}
                  </div>
                  <span
                    title={currentUser.email || currentUser.studentCode || undefined}
                    className={`text-[11px] text-[#6B7280] font-mono truncate ${
                      isDenseRoleNav ? 'max-w-[208px]' : 'max-w-[220px]'
                    }`}
                  >
                    {currentUser.email || currentUser.studentCode}
                  </span>
                </div>

                <Link
                  href="/account"
                  className={`p-2 rounded-xl border transition-colors ${accountButtonClass()}`}
                  title="Hồ sơ tài khoản & Bảo mật"
                  aria-label="Hồ sơ tài khoản"
                >
                  <IconUser className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 rounded-xl border border-[#E5E7EB] bg-white text-[#525866] hover:text-[#B83227] hover:bg-[#FDF2F1] hover:border-[#F5CFCB] transition-colors"
                  title="Đăng xuất"
                  aria-label="Đăng xuất"
                >
                  <IconLogOut className="w-4 h-4" />
                </button>
              </div>
            ) : isLoginPage ? (
              <Link
                href="/"
                className="text-xs sm:text-[13px] font-medium text-[#525866] hover:text-[#181C24] px-3 py-1.5 rounded-xl hover:bg-[#F6F7F9] transition-colors"
              >
                Trang chủ
              </Link>
            ) : (
              <nav aria-label="Điều hướng công khai" className="flex items-center gap-4 sm:gap-6">
                <Link
                  href="/"
                  className={`hidden sm:inline-flex text-[13px] transition-colors whitespace-nowrap ${
                    pathname === '/'
                      ? 'text-[#181C24] font-semibold'
                      : 'text-[#525866] hover:text-[#181C24] font-medium'
                  }`}
                >
                  Trang chủ
                </Link>
                <Link
                  href="/#lo-trinh"
                  className="text-xs sm:text-[13px] font-medium text-[#525866] hover:text-[#181C24] transition-colors whitespace-nowrap"
                >
                  Lộ trình
                </Link>
                <Link
                  href="/login"
                  className="bg-[#1F2430] hover:bg-[#11151C] text-white rounded-xl px-4 py-2 text-xs font-bold transition-all active:scale-[0.98] whitespace-nowrap"
                >
                  Đăng nhập
                </Link>
              </nav>
            )}
          </div>
        </div>
      </div>

      {/* Compact Responsive Sub-Nav for Authenticated Mobile, Tablet & Compact Laptop (<1280px) Viewports */}
      {!isLoginPage && currentUser && (
        <div className="xl:hidden border-t border-[#ECEEF2] bg-[#FAFBFC]/90">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
            <nav
              aria-label="Điều hướng di động"
              className="flex items-center gap-5 overflow-x-auto no-scrollbar"
            >
              {roleNavItems.map((item) => (
                <Link key={item.href} href={item.href} className={mobileTabClass(item.active)}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
