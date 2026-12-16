'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { IconCheckCircle, IconFileText } from '@/components/icons';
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
      ? 'bg-[#2F54C6] hover:bg-[#2443A3] shadow-[0_4px_12px_rgba(47,84,198,0.28)]'
      : currentUser?.role === 'admin'
      ? 'bg-[#1F2430] hover:bg-[#0F172A] shadow-[0_4px_12px_rgba(15,23,42,0.22)]'
      : 'bg-[#B83227] hover:bg-[#99251C] shadow-[0_4px_12px_rgba(184,50,39,0.28)]';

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
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEECEB] border border-[#F5C2BE] text-[#B83227] text-xs font-bold uppercase tracking-[0.06em]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B83227]" />
              <span>Không gian học tập công nghệ MindX</span>
            </span>
          </div>

          <h1 className="mt-4 text-[34px] sm:text-[42px] lg:text-[46px] font-extrabold tracking-[-0.025em] leading-[1.15]">
            <span className="block text-[#0F172A]">Học hôm nay.</span>
            <span className="block text-[#B83227]">Sáng tạo ngày mai.</span>
          </h1>

          <p className="mt-4 text-[15px] sm:text-base text-[#334155] leading-relaxed max-w-lg">
            Khám phá lập trình, chinh phục thử thách và tạo ra những sản phẩm của riêng bạn theo lộ
            trình 14 buổi học chuẩn MindX.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {currentUser && isLiveMode ? (
              <>
                <Link
                  href={primaryWorkspaceHref}
                  className={`${primaryCtaStyle} text-white font-bold rounded-xl px-6 py-3.5 text-sm hover:-translate-y-0.5 active:scale-[0.98] transition-all inline-flex items-center gap-2`}
                >
                  <span>{primaryWorkspaceLabel}</span>
                  <IconArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/account"
                  className="px-5 py-3.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] text-[#0F172A] font-semibold text-sm transition-all inline-flex items-center gap-2 shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
                >
                  <IconFileText className="w-4 h-4 text-[#475569]" />
                  <span>Hồ sơ tài khoản</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href={currentUser ? primaryWorkspaceHref : '/login'}
                  className={`${
                    currentUser
                      ? primaryCtaStyle
                      : 'bg-[#B83227] hover:bg-[#99251C] shadow-[0_4px_12px_rgba(184,50,39,0.28)]'
                  } text-white font-bold rounded-xl px-6 py-3.5 text-sm hover:-translate-y-0.5 active:scale-[0.98] transition-all inline-flex items-center gap-2`}
                >
                  <span>{currentUser ? primaryWorkspaceLabel : 'Vào lớp học'}</span>
                  <IconArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#lo-trinh"
                  className="px-5 py-3.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] text-[#0F172A] font-semibold text-sm transition-all inline-flex items-center gap-2 shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
                >
                  <span>Xem lộ trình 14 buổi</span>
                </a>
              </>
            )}
          </div>

          {/* Crisp Learning Value Strip */}
          <div className="mt-6 pt-5 border-t border-[#D5DDE8] flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-[#334155]">
            <span className="inline-flex items-center gap-1.5">
              <IconCheckCircle className="w-4 h-4 text-[#0C5E3A] shrink-0" />
              <span>14 buổi cố định / khóa</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <IconCheckCircle className="w-4 h-4 text-[#2F54C6] shrink-0" />
              <span>Trắc nghiệm chấm điểm ngay</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <IconCheckCircle className="w-4 h-4 text-[#B83227] shrink-0" />
              <span>Nộp bài thực hành trực tuyến</span>
            </span>
          </div>

          {/* Compact Demo Role Switcher Strip (Offline Demo Mode only) */}
          {!isLiveMode && (
            <div className="mt-5 p-3.5 rounded-2xl bg-[#F1F5F9] border border-[#CBD5E1] max-w-md">
              <div className="text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-2">
                Chuyển nhanh vai trò thử nghiệm
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => switchDemoUser('admin')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    currentUser?.role === 'admin'
                      ? 'bg-[#1F2430] text-white shadow-sm'
                      : 'bg-white text-[#0F172A] border border-[#CBD5E1] hover:border-[#94A3B8]'
                  }`}
                >
                  Quản trị viên (Admin)
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoUser('teacher')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    currentUser?.role === 'teacher'
                      ? 'bg-[#2F54C6] text-white shadow-sm'
                      : 'bg-white text-[#0F172A] border border-[#CBD5E1] hover:border-[#BBD0FA]'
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
                      : 'bg-white text-[#0F172A] border border-[#CBD5E1] hover:border-[#F5C2BE]'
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
          <div className="rounded-3xl bg-[#EEF2F6] border border-[#CBD5E1] shadow-[0_12px_32px_rgba(15,23,42,0.08)] overflow-hidden aspect-[4/3] sm:aspect-[16/13]">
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
        <section className="rounded-3xl bg-[#F1F5F9] border border-[#CBD5E1] p-6 sm:p-9">
          <div className="text-center mb-7">
            <h2 className="text-[22px] sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Bắt đầu hành trình của bạn
            </h2>
            <p className="text-sm text-[#475569] mt-1.5">
              Chọn đúng vai trò để đăng nhập vào lớp học hoặc không gian quản lý giảng dạy.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Học sinh Card */}
            <Link
              href={studentGatewayHref}
              className="group block bg-white rounded-2xl border border-[#CBD5E1] shadow-[0_2px_10px_rgba(15,23,42,0.06)] p-6 sm:p-7 hover:border-[#B83227]/60 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(184,50,39,0.1)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B83227]/40"
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-[#FEECEB] border border-[#F5C2BE] text-[#B83227] flex items-center justify-center shrink-0">
                  <IconGraduationCap className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#FEECEB] border border-[#F5C2BE] text-[#B83227] text-xs font-bold">
                  Mã HS + PIN 8 số
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-[#0F172A]">Học sinh</h3>
              <p className="text-[14px] text-[#334155] mt-2 mb-5 leading-relaxed">
                Xem bài giảng 14 buổi, làm trắc nghiệm (đạt từ 70%) và nộp bài thực hành trực tiếp
                ngay trong lớp.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B83227]">
                <span>Vào lớp học</span>
                <IconArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>

            {/* Giáo viên Card */}
            <Link
              href={teacherGatewayHref}
              className="group block bg-white rounded-2xl border border-[#CBD5E1] shadow-[0_2px_10px_rgba(15,23,42,0.06)] p-6 sm:p-7 hover:border-[#2F54C6]/60 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(47,84,198,0.1)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F54C6]/40"
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-[#E8F0FE] border border-[#BBD0FA] text-[#2F54C6] flex items-center justify-center shrink-0">
                  <IconPresentationBoard className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#E8F0FE] border border-[#BBD0FA] text-[#2F54C6] text-xs font-bold">
                  Email Giáo viên / Admin
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-[#0F172A]">Giáo viên</h3>
              <p className="text-[14px] text-[#334155] mt-2 mb-5 leading-relaxed">
                Quản lý lớp được phân công, theo dõi tiến độ X/14 buổi của học sinh và chấm duyệt
                bài thực hành.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2F54C6]">
                <span>Không gian giảng dạy</span>
                <IconArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>
        </section>
      )}

      {/* High-Clarity Learning Track Overview: Basic -> Advanced -> Intensive */}
      <section id="lo-trinh" className="scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-[22px] sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Lộ trình học tập
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              Chuẩn 3 cấp độ tăng dần áp dụng thống nhất cho các khóa Robotics và Lập trình tại
              MindX.
            </p>
          </div>
          <span className="inline-flex items-center self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] text-xs font-bold whitespace-nowrap">
            Basic → Advanced → Intensive
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Basic */}
          <div className="bg-[#E3EFFD] border-[1.5px] border-[#9EC5F8] rounded-2xl p-6 shadow-[0_2px_10px_rgba(30,78,140,0.07)] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(30,78,140,0.12)] transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-white/90 border border-[#B6D4FA] text-[#1E4E8C] flex items-center justify-center">
                  <IconBlocksGrid className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white/90 border border-[#B6D4FA] text-[#1E4E8C] text-xs font-bold">
                  Cấp 1 · Khởi đầu
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-[#0F172A] mt-4">Basic</h3>
              <p className="text-[13.5px] text-[#334155] mt-1.5 leading-relaxed">
                Làm quen tư duy lập trình, công cụ nền tảng và hoàn thành sản phẩm đầu tay.
              </p>
            </div>
            <div className="mt-5 pt-3.5 border-t border-[#9EC5F8]/80 flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-[#1E4E8C]">14 buổi học</span>
              <span className="text-xs font-bold text-[#1E4E8C]/90 font-mono">
                ROBB · JSB · CSB
              </span>
            </div>
          </div>

          {/* Advanced */}
          <div className="bg-[#FCEFC7] border-[1.5px] border-[#E4BE57] rounded-2xl p-6 shadow-[0_2px_10px_rgba(122,79,11,0.07)] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(122,79,11,0.12)] transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-white/90 border border-[#EBCE78] text-[#7A4F0B] flex items-center justify-center">
                  <IconCodeBrackets className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white/90 border border-[#EBCE78] text-[#7A4F0B] text-xs font-bold">
                  Cấp 2 · Nâng cao
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-[#0F172A] mt-4">Advanced</h3>
              <p className="text-[13.5px] text-[#334155] mt-1.5 leading-relaxed">
                Mở rộng thuật toán, tương tác giao diện hoặc cảm biến và tối ưu cấu trúc dự án.
              </p>
            </div>
            <div className="mt-5 pt-3.5 border-t border-[#E4BE57]/80 flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-[#7A4F0B]">14 buổi học</span>
              <span className="text-xs font-bold text-[#7A4F0B]/90 font-mono">
                ROBA · JSA · PTA
              </span>
            </div>
          </div>

          {/* Intensive */}
          <div className="bg-[#EAE2FD] border-[1.5px] border-[#BCA3F7] rounded-2xl p-6 shadow-[0_2px_10px_rgba(81,45,168,0.07)] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(81,45,168,0.12)] transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-white/90 border border-[#C9B6FA] text-[#512DA8] flex items-center justify-center">
                  <IconRocket className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white/90 border border-[#C9B6FA] text-[#512DA8] text-xs font-bold">
                  Cấp 3 · Chuyên sâu
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-[#0F172A] mt-4">Intensive</h3>
              <p className="text-[13.5px] text-[#334155] mt-1.5 leading-relaxed">
                Phát triển dự án tổng hợp hoàn chỉnh và tự tin thuyết trình bảo vệ cuối khóa.
              </p>
            </div>
            <div className="mt-5 pt-3.5 border-t border-[#BCA3F7]/80 flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-[#512DA8]">14 buổi học</span>
              <span className="text-xs font-bold text-[#512DA8]/90 font-mono">
                ROBI · JSI · PTI
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
