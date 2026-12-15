'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { IconFileText } from '@/components/icons';
import {
  IconGraduationCap,
  IconPresentationBoard,
  IconBlocksGrid,
  IconCodeBrackets,
  IconRocket,
  IconArrowRight,
} from '@/components/home-icons';

export default function HomePage() {
  const { currentUser, switchDemoUser, isLiveMode } = useStore();

  const primaryWorkspaceHref =
    currentUser?.role === 'student'
      ? '/student'
      : currentUser?.role === 'teacher' || currentUser?.role === 'admin'
      ? '/manage'
      : '/login';

  const primaryWorkspaceLabel =
    currentUser?.role === 'student'
      ? 'Vào lớp học của bạn'
      : currentUser?.role === 'teacher'
      ? 'Không gian giảng dạy'
      : currentUser?.role === 'admin'
      ? 'Vào trang quản trị'
      : 'Vào lớp học';

  const primaryCtaStyle =
    currentUser?.role === 'teacher'
      ? 'bg-[#3B62D6] hover:bg-[#2F50B5] shadow-[0_2px_8px_rgba(59,98,214,0.22)]'
      : currentUser?.role === 'admin'
      ? 'bg-[#1F2430] hover:bg-[#11151C] shadow-[0_2px_8px_rgba(31,36,48,0.18)]'
      : 'bg-[#B83227] hover:bg-[#9E2A21] shadow-[0_2px_8px_rgba(184,50,39,0.22)]';

  const studentGatewayHref =
    currentUser?.role === 'student' ? '/student' : '/login?tab=student';

  const teacherGatewayHref =
    currentUser?.role === 'teacher' || currentUser?.role === 'admin'
      ? '/manage'
      : '/login?tab=staff';

  return (
    <div className="space-y-12 sm:space-y-14 pt-2 sm:pt-4 pb-8 mindx-enter">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Copy & CTA */}
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#B83227]">
            KHÔNG GIAN HỌC TẬP CÔNG NGHỆ
          </p>

          <h1 className="mt-3.5 text-[36px] sm:text-[44px] font-extrabold tracking-[-0.025em] leading-[1.14]">
            <span className="text-[#181C24]">Học hôm nay.</span>{' '}
            <span className="text-[#B83227]">Sáng tạo ngày mai.</span>
          </h1>

          <p className="mt-4 text-[15px] sm:text-base text-[#525866] leading-relaxed max-w-md">
            Khám phá lập trình, chinh phục thử thách và tạo ra những sản phẩm của riêng bạn.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {currentUser && isLiveMode ? (
              <>
                <Link
                  href={primaryWorkspaceHref}
                  className={`${primaryCtaStyle} text-white font-semibold rounded-xl px-6 py-3.5 text-sm hover:-translate-y-0.5 active:scale-[0.98] transition-all inline-flex items-center gap-2`}
                >
                  <span>{primaryWorkspaceLabel}</span>
                  <IconArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/account"
                  className="px-4 py-3.5 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#F6F7F9] text-[#525866] hover:text-[#181C24] font-semibold text-sm transition-all inline-flex items-center gap-2"
                >
                  <IconFileText className="w-4 h-4" />
                  <span>Hồ sơ tài khoản</span>
                </Link>
              </>
            ) : (
              <Link
                href={currentUser ? primaryWorkspaceHref : '/login'}
                className={`${
                  currentUser ? primaryCtaStyle : 'bg-[#B83227] hover:bg-[#9E2A21] shadow-[0_2px_8px_rgba(184,50,39,0.22)]'
                } text-white font-semibold rounded-xl px-6 py-3.5 text-sm hover:-translate-y-0.5 active:scale-[0.98] transition-all inline-flex items-center gap-2`}
              >
                <span>{currentUser ? primaryWorkspaceLabel : 'Vào lớp học'}</span>
                <IconArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {/* Compact Demo Role Switcher Strip (Offline Demo Mode only) */}
          {!isLiveMode && (
            <div className="mt-5 p-3.5 rounded-2xl bg-[#F6F7F9] border border-[#E5E7EB] max-w-md">
              <div className="text-[11px] font-bold text-[#525866] uppercase tracking-wider mb-2">
                Chuyển nhanh vai trò thử nghiệm
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => switchDemoUser('admin')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    currentUser?.role === 'admin'
                      ? 'bg-[#1F2430] text-white shadow-sm'
                      : 'bg-white text-[#181C24] border border-[#E5E7EB] hover:border-[#D1D5DB]'
                  }`}
                >
                  Quản trị viên (Admin)
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoUser('teacher')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    currentUser?.role === 'teacher'
                      ? 'bg-[#3B62D6] text-white shadow-sm'
                      : 'bg-white text-[#181C24] border border-[#E5E7EB] hover:border-[#CBD9FA]'
                  }`}
                >
                  Giáo viên
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoUser('student')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    currentUser?.role === 'student'
                      ? 'bg-[#B83227] text-white shadow-sm'
                      : 'bg-white text-[#181C24] border border-[#E5E7EB] hover:border-[#F5CFCB]'
                  }`}
                >
                  Học sinh
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Hero Visual Studio Frame (Zero caption below image) */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl bg-[#F3F4F6] border border-[#E5E7EB]/70 overflow-hidden aspect-[4/3] sm:aspect-[16/13]">
            <img
              src="/images/hero-robot.png"
              alt="Minh họa robot học lập trình cùng MINDX LEARN"
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.02]"
            />
          </div>
        </div>
      </section>

      {/* Role Gateway Panel (shown when unauthenticated or in offline demo mode) */}
      {(!isLiveMode || !currentUser) && (
        <section className="rounded-3xl bg-[#F6F7F9] border border-[#ECEEF2] p-6 sm:p-9">
          <h2 className="text-xl sm:text-[22px] font-bold text-[#181C24] text-center mb-6 tracking-tight">
            Bắt đầu hành trình của bạn
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Học sinh Card */}
            <Link
              href={studentGatewayHref}
              className="group block bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-7 hover:border-[#F5CFCB] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(24,28,36,0.06)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83227]/30"
            >
              <div className="w-11 h-11 rounded-xl bg-[#FDF2F1] text-[#B83227] flex items-center justify-center mb-4">
                <IconGraduationCap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#181C24]">Học sinh</h3>
              <p className="text-sm text-[#525866] mt-1.5 mb-5 leading-relaxed">
                Học bài, làm quiz và nộp sản phẩm.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B83227]">
                <span>Vào lớp học</span>
                <IconArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>

            {/* Giáo viên Card */}
            <Link
              href={teacherGatewayHref}
              className="group block bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-7 hover:border-[#CBD9FA] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(24,28,36,0.06)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B62D6]/30"
            >
              <div className="w-11 h-11 rounded-xl bg-[#EEF3FE] text-[#3B62D6] flex items-center justify-center mb-4">
                <IconPresentationBoard className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-[#181C24]">Giáo viên</h3>
              <p className="text-sm text-[#525866] mt-1.5 mb-5 leading-relaxed">
                Quản lý lớp, chấm bài và theo dõi học sinh.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B62D6]">
                <span>Không gian giảng dạy</span>
                <IconArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>
        </section>
      )}

      {/* Minimalist Learning Track Overview: Basic -> Advanced -> Intensive */}
      <section id="lo-trinh" className="scroll-mt-24">
        <h2 className="text-xl sm:text-[22px] font-bold text-[#181C24] mb-5 tracking-tight">
          Lộ trình học tập
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Basic */}
          <div className="bg-[#EBF3FD] border border-[#D6E6FB]/80 rounded-2xl p-6 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(46,90,136,0.08)] transition-all">
            <IconBlocksGrid className="w-6 h-6 text-[#2E5A88] mb-4" />
            <h3 className="text-lg font-bold text-[#181C24]">Basic</h3>
            <p className="text-sm text-[#525866] mt-1">Khởi đầu</p>
            <div className="text-sm font-semibold text-[#2E5A88] mt-3">14 buổi học</div>
          </div>

          {/* Advanced */}
          <div className="bg-[#FDF3D7] border border-[#F6E3AD]/80 rounded-2xl p-6 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(138,94,20,0.08)] transition-all">
            <IconCodeBrackets className="w-6 h-6 text-[#8A5E14] mb-4" />
            <h3 className="text-lg font-bold text-[#181C24]">Advanced</h3>
            <p className="text-sm text-[#525866] mt-1">Nâng cao</p>
            <div className="text-sm font-semibold text-[#8A5E14] mt-3">14 buổi học</div>
          </div>

          {/* Intensive */}
          <div className="bg-[#EFEAFD] border border-[#DDD3FA]/80 rounded-2xl p-6 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(91,56,181,0.08)] transition-all">
            <IconRocket className="w-6 h-6 text-[#5B38B5] mb-4" />
            <h3 className="text-lg font-bold text-[#181C24]">Intensive</h3>
            <p className="text-sm text-[#525866] mt-1">Chuyên sâu</p>
            <div className="text-sm font-semibold text-[#5B38B5] mt-3">14 buổi học</div>
          </div>
        </div>
      </section>
    </div>
  );
}
