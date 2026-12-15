'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import {
  IconBookOpen,
  IconCheckCircle,
  IconAlertCircle,
  IconClock,
  IconExternalLink,
  IconLock,
} from '@/components/icons';

export default function StudentDashboardPage() {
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
          Bạn đang đăng nhập với vai trò {currentUser?.role || 'khách'}. Vui lòng chuyển sang tài khoản Học sinh để vào góc học tập.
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

  // Find student profile and class
  const studentProfile = students.find((s) => s.id === currentUser.id || s.studentCode === currentUser.studentCode);
  const studentClass = classes.find((c) => c.id === studentProfile?.currentClassId);
  const studentCourse = courses.find((c) => c.id === studentClass?.courseId);

  // Check account status
  if (studentProfile?.status === 'archived') {
    return (
      <div className="max-w-lg mx-auto my-12 bg-white rounded-3xl border border-[#F8C9C5] p-8 text-center shadow-[0_1px_2px_rgba(24,28,36,0.04)]">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF2F2] text-[#B42318] border border-[#F8C9C5] flex items-center justify-center mx-auto mb-4">
          <IconLock className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-extrabold text-[#181C24] tracking-tight mb-2">Tài khoản học sinh tạm thời bị khóa</h2>
        <p className="text-xs text-[#525866] mb-6 leading-relaxed">
          Hồ sơ của bạn hiện đang ở trạng thái Lưu trữ. Bạn không thể nộp bài hoặc làm trắc nghiệm lúc này.
          Vui lòng liên hệ với Giáo viên phụ trách hoặc Ban Quản Trị cơ sở để được kiểm tra và kích hoạt lại.
        </p>
        <Link
          href="/account"
          className="inline-flex items-center justify-center px-5 py-2.5 bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#F6F7F9] text-[#181C24] rounded-xl text-xs font-semibold transition-all"
        >
          Xem thông tin tài khoản
        </Link>
      </div>
    );
  }

  // Check class course assignment
  if (!studentCourse) {
    return (
      <div className="max-w-lg mx-auto my-12 bg-white rounded-3xl border border-[#F6DF9F] p-8 text-center shadow-[0_1px_2px_rgba(24,28,36,0.04)]">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F] flex items-center justify-center mx-auto mb-4">
          <IconAlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-extrabold text-[#181C24] tracking-tight mb-2">Lớp chưa được gán khóa học</h2>
        <p className="text-xs text-[#525866] mb-6 leading-relaxed">
          Lớp của bạn ({studentClass ? studentClass.code : 'Chưa xếp lớp'}) hiện chưa được phân công chương
          trình học 14 buổi. Vui lòng liên hệ Giáo viên phụ trách hoặc Admin để cập nhật khóa học.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-5 py-2.5 bg-[#B83227] hover:bg-[#9E2A21] text-white rounded-xl text-xs font-semibold shadow-[0_2px_8px_rgba(184,50,39,0.2)] transition-all active:scale-[0.98]"
        >
          Quay lại Trang chủ
        </Link>
      </div>
    );
  }

  // Calculate progress: always X/14
  const progress = getStudentProgress(currentUser.id, studentCourse.id);
  const publishedLessons = lessons
    .filter((l) => l.courseId === studentCourse.id && l.status === 'published')
    .sort((a, b) => a.sessionNumber - b.sessionNumber);

  return (
    <div className="space-y-6">
      {/* Welcome Card & Progress */}
      <div className="bg-white rounded-3xl border border-[#E5E7EB] p-6 sm:p-8 shadow-[0_1px_2px_rgba(24,28,36,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#FDF2F1] text-[#B83227] border border-[#F5CFCB]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B83227]" />
            <span>Góc học tập Học sinh</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#181C24] tracking-tight">
            Chào mừng bạn, {currentUser.name}!
          </h1>
          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-[#525866]">
            <span className="px-2.5 py-1 rounded-lg bg-[#F6F7F9] border border-[#E5E7EB] text-[#181C24] font-mono font-semibold">
              Mã HS: {currentUser.studentCode}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#F6F7F9] border border-[#E5E7EB] text-[#525866] font-medium">
              Lớp: <strong className="font-mono font-semibold text-[#181C24]">{studentClass?.code}</strong> ({studentClass?.name})
            </span>
          </div>
        </div>

        {/* Fixed 14-Session Progress Widget */}
        <div className="bg-[#F6F7F9] border border-[#E5E7EB] p-5 rounded-2xl w-full md:w-auto md:min-w-[290px]">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider">
              Tiến độ toàn khóa
            </span>
            <span className="text-xl font-extrabold text-[#B83227] tabular-nums">{progress.percentage}%</span>
          </div>

          <div className="w-full bg-[#E5E7EB] rounded-full h-2.5 mb-3 overflow-hidden">
            <div
              className="bg-[#B83227] h-full rounded-full transition-all duration-500"
              style={{ width: progress.percentage > 0 ? `${Math.max(progress.percentage, 4)}%` : '0%' }}
            />
          </div>

          <div className="flex items-center justify-between text-xs gap-3">
            <span className="font-bold text-[#181C24]">
              Hoàn thành {progress.completedSessionsCount}/14 buổi
            </span>
            <span className="text-[11px] text-[#6B7280] font-medium">
              Đủ 14/14 buổi = 100%
            </span>
          </div>
        </div>
      </div>

      {/* Current Course Information */}
      <div className="bg-white rounded-3xl border border-[#E5E7EB] p-6 sm:p-8 shadow-[0_1px_2px_rgba(24,28,36,0.04)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5E7EB]">
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#B83227] block">
              Khóa học hiện tại của lớp
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#181C24] tracking-tight">
              {studentCourse.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#525866] leading-relaxed max-w-2xl">
              {studentCourse.description}
            </p>
          </div>
          <Link
            href="/student/course"
            className="px-5 py-2.5 bg-[#B83227] hover:bg-[#9E2A21] text-white text-xs font-semibold rounded-xl shadow-[0_2px_8px_rgba(184,50,39,0.2)] transition-all active:scale-[0.98] inline-flex items-center gap-2 self-start sm:self-auto shrink-0"
          >
            <IconBookOpen className="w-4 h-4" />
            <span>Xem toàn bộ 14 buổi học</span>
          </Link>
        </div>

        {/* Recent Published Lessons List */}
        <div className="rounded-2xl border border-[#E5E7EB] overflow-hidden bg-white">
          <div className="bg-[#F6F7F9] px-5 py-3.5 border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
            <span className="font-bold text-[#181C24]">Các bài học đã mở gần đây</span>
            <span className="text-[#6B7280] font-medium text-[11px]">
              Học sinh được mở học bất kỳ bài nào đã xuất bản
            </span>
          </div>

          <div className="divide-y divide-[#ECEEF2] text-xs bg-white">
            {publishedLessons.length === 0 ? (
              <div className="p-8 text-center text-[#6B7280]">
                Hiện chưa có bài học nào được xuất bản cho khóa học này.
              </div>
            ) : (
              publishedLessons.slice(0, 5).map((les) => {
                const summary = progress.sessions.find((s) => s.sessionNumber === les.sessionNumber);

                return (
                  <div
                    key={les.id}
                    className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAFBFC] transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono font-bold bg-[#FDF2F1] text-[#B83227] border border-[#F5CFCB] px-2.5 py-0.5 rounded-lg text-[11px]">
                          Buổi {les.sessionNumber}
                        </span>
                        <span className="font-bold text-[#181C24] text-sm">{les.title}</span>
                      </div>
                      <div className="text-[#6B7280] text-[11px] flex flex-wrap items-center gap-3 pl-0.5">
                        {les.hasQuiz && (
                          <span className="inline-flex items-center gap-1">
                            <span>Quiz:</span>
                            <strong
                              className={summary?.quizPassed ? 'text-[#0F6B43]' : 'text-[#181C24]'}
                            >
                              {summary?.quizScore !== null ? `${summary?.quizScore}%` : 'Chưa làm'}
                            </strong>
                          </span>
                        )}
                        {les.hasPractice && (
                          <span className="inline-flex items-center gap-1">
                            <span>Thực hành:</span>
                            <strong
                              className={
                                summary?.practiceStatus === 'approved'
                                  ? 'text-[#0F6B43]'
                                  : summary?.practiceStatus === 'needs_revision'
                                  ? 'text-[#B42318]'
                                  : summary?.practiceStatus === 'submitted'
                                  ? 'text-[#8F5B0A]'
                                  : 'text-[#525866]'
                              }
                            >
                              {summary?.practiceStatus === 'approved'
                                ? 'Đạt'
                                : summary?.practiceStatus === 'needs_revision'
                                ? 'Cần làm lại'
                                : summary?.practiceStatus === 'submitted'
                                ? 'Chờ chấm'
                                : 'Chưa nộp'}
                            </strong>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
                      {summary?.isCompleted ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#ECFDF3] text-[#0F6B43] border border-[#BFEAD2]">
                          <IconCheckCircle className="w-3.5 h-3.5" />
                          <span>Đã hoàn thành</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F]">
                          <IconClock className="w-3.5 h-3.5" />
                          <span>Chưa hoàn tất</span>
                        </span>
                      )}

                      <Link
                        href={`/student/lessons/${les.id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#FDF2F1] text-[#B83227] border border-[#F5CFCB] font-semibold hover:bg-[#B83227] hover:text-white hover:border-[#B83227] transition-all active:scale-[0.98]"
                      >
                        <span>Vào học</span>
                        <IconExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
