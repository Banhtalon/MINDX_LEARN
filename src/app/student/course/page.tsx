'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import {
  IconArrowLeft,
  IconBookOpen,
  IconCheckCircle,
  IconAlertCircle,
  IconClock,
  IconExternalLink,
} from '@/components/icons';

export default function StudentCoursePage() {
  const router = useRouter();
  const { currentUser, classes, courses, lessons, students, getStudentProgress } = useStore();

  if (!currentUser || currentUser.role !== 'student') {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white rounded-3xl border border-[#E5E7EB] shadow-[0_1px_2px_rgba(24,28,36,0.04)]">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F] flex items-center justify-center mx-auto mb-4">
          <IconAlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-extrabold text-[#181C24] tracking-tight mb-2">Trang dành cho Học sinh</h2>
        <p className="text-xs text-[#525866] mb-6 leading-relaxed">
          Vui lòng đăng nhập với vai trò Học sinh để xem lộ trình buổi học.
        </p>
        <button
          onClick={() => router.push('/login')}
          className="px-5 py-2.5 bg-[#B83227] hover:bg-[#9E2A21] text-white rounded-xl text-xs font-semibold shadow-[0_2px_8px_rgba(184,50,39,0.2)] transition-all active:scale-[0.98] cursor-pointer"
        >
          Đi tới Đăng nhập Học sinh
        </button>
      </div>
    );
  }

  const studentProfile = students.find((s) => s.id === currentUser.id || s.studentCode === currentUser.studentCode);
  const studentClass = classes.find((c) => c.id === studentProfile?.currentClassId);
  const studentCourse = courses.find((c) => c.id === studentClass?.courseId);

  if (!studentCourse) {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white rounded-3xl border border-[#E5E7EB] shadow-[0_1px_2px_rgba(24,28,36,0.04)]">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F] flex items-center justify-center mx-auto mb-4">
          <IconAlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-extrabold text-[#181C24] tracking-tight mb-2">Chưa gán khóa học</h2>
        <p className="text-xs text-[#525866] mb-6 leading-relaxed">Lớp của bạn hiện chưa được liên kết khóa học nào.</p>
        <Link
          href="/student"
          className="inline-flex items-center justify-center px-5 py-2.5 bg-[#B83227] hover:bg-[#9E2A21] text-white rounded-xl text-xs font-semibold shadow-[0_2px_8px_rgba(184,50,39,0.2)] transition-all active:scale-[0.98]"
        >
          Quay lại góc học tập
        </Link>
      </div>
    );
  }

  const progress = getStudentProgress(currentUser.id, studentCourse.id);

  // Only published sessions are visible to students (UI-11)
  const publishedSessions = lessons
    .filter((l) => l.courseId === studentCourse.id && l.status === 'published')
    .sort((a, b) => a.sessionNumber - b.sessionNumber);

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-3xl border border-[#E5E7EB] p-6 sm:p-8 shadow-[0_1px_2px_rgba(24,28,36,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <Link
            href="/student"
            className="p-2.5 rounded-xl bg-white border border-[#E5E7EB] text-[#525866] hover:border-[#D1D5DB] hover:bg-[#F6F7F9] hover:text-[#181C24] transition-all shrink-0"
            title="Quay lại Góc học tập"
          >
            <IconArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FDF2F1] text-[#B83227] border border-[#F5CFCB] mb-1.5">
              <span>Lộ trình 14 buổi học</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#181C24] tracking-tight">
              {studentCourse.title}
            </h1>
          </div>
        </div>

        {/* Progress Badge: Fixed 14 Sessions Denominator */}
        <div className="bg-[#F6F7F9] border border-[#E5E7EB] px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2 self-start sm:self-auto shrink-0">
          <span className="text-[#525866]">Tiến độ:</span>
          <span className="text-[#B83227] font-extrabold text-sm tabular-nums">
            {progress.completedSessionsCount}/14 buổi ({progress.percentage}%)
          </span>
        </div>
      </div>

      {/* Published Sessions Grid */}
      {publishedSessions.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E5E7EB] p-10 text-center text-[#6B7280] text-xs shadow-[0_1px_2px_rgba(24,28,36,0.04)]">
          <IconBookOpen className="w-10 h-10 text-[#D1D5DB] mx-auto mb-3" />
          <p className="font-semibold text-[#525866]">Hiện chưa có bài học nào được xuất bản cho khóa học này.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {publishedSessions.map((les) => {
            const summary = progress.sessions.find((s) => s.sessionNumber === les.sessionNumber);

            return (
              <div
                key={les.id}
                className="rounded-2xl border border-[#E5E7EB] p-6 flex flex-col justify-between bg-white shadow-[0_1px_2px_rgba(24,28,36,0.04)] hover:border-[#D1D5DB] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(24,28,36,0.06)] transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono font-bold text-xs px-3 py-1 rounded-xl bg-[#FDF2F1] text-[#B83227] border border-[#F5CFCB]">
                      Buổi {les.sessionNumber}
                    </span>

                    {summary?.isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#ECFDF3] text-[#0F6B43] px-2.5 py-1 rounded-full border border-[#BFEAD2]">
                        <IconCheckCircle className="w-3.5 h-3.5" />
                        <span>Đã hoàn thành</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#FEF7E6] text-[#8F5B0A] px-2.5 py-1 rounded-full border border-[#F6DF9F]">
                        <IconClock className="w-3.5 h-3.5" />
                        <span>Đang học</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-extrabold text-[#181C24] text-base tracking-tight mb-1.5 group-hover:text-[#B83227] transition-colors">
                    {les.title}
                  </h3>
                  <p className="text-xs text-[#525866] line-clamp-2 mb-5 leading-relaxed">
                    {les.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#ECEEF2] flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {les.hasQuiz && (
                      <span
                        className={`px-2.5 py-1 rounded-lg font-semibold ${
                          summary?.quizPassed
                            ? 'bg-[#ECFDF3] text-[#0F6B43] border border-[#BFEAD2]'
                            : summary?.quizScore !== null
                            ? 'bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F]'
                            : 'bg-[#F3F4F6] text-[#6B7280] border border-[#E5E7EB]'
                        }`}
                      >
                        Quiz: {summary?.quizScore !== null ? `${summary?.quizScore}%` : 'Chưa làm'}
                      </span>
                    )}
                    {les.hasPractice && (
                      <span
                        className={`px-2.5 py-1 rounded-lg font-semibold ${
                          summary?.practiceStatus === 'approved'
                            ? 'bg-[#ECFDF3] text-[#0F6B43] border border-[#BFEAD2]'
                            : summary?.practiceStatus === 'needs_revision'
                            ? 'bg-[#FEF2F2] text-[#B42318] border border-[#F8C9C5]'
                            : summary?.practiceStatus === 'submitted'
                            ? 'bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F]'
                            : 'bg-[#F3F4F6] text-[#6B7280] border border-[#E5E7EB]'
                        }`}
                      >
                        Thực hành:{' '}
                        {summary?.practiceStatus === 'approved'
                          ? 'Đạt'
                          : summary?.practiceStatus === 'needs_revision'
                          ? 'Làm lại'
                          : summary?.practiceStatus === 'submitted'
                          ? 'Chờ chấm'
                          : 'Chưa nộp'}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/student/lessons/${les.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B83227] hover:bg-[#9E2A21] text-white font-semibold text-xs transition-all active:scale-[0.98] shrink-0"
                  >
                    <span>Vào học</span>
                    <IconExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
