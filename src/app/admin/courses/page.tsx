'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { Modal } from '@/components/modal';
import {
  IconBookOpen,
  IconCheckCircle,
  IconAlertCircle,
  IconExternalLink,
  IconFileText,
  IconLock,
  IconPlus,
} from '@/components/icons';

type CourseLevel = 'basic' | 'advanced' | 'intensive';

const COURSE_LEVEL_META: Record<
  CourseLevel,
  { label: string; order: number; badgeClass: string }
> = {
  basic: {
    label: 'Basic',
    order: 0,
    badgeClass: 'bg-[#E3EFFD] text-[#1E4E8C] border border-[#B6D4FA]',
  },
  advanced: {
    label: 'Advanced',
    order: 1,
    badgeClass: 'bg-[#FCEFC7] text-[#7A4F0B] border border-[#EBCE78]',
  },
  intensive: {
    label: 'Intensive',
    order: 2,
    badgeClass: 'bg-[#EAE2FD] text-[#512DA8] border border-[#C9B6FA]',
  },
};

function detectCourseLevel(title: string, description?: string): CourseLevel | null {
  if (/\b(?:basic|cơ\s*bản|khởi\s*đầu|(?:JS|CS|PT|ROB|C4K-?S|C4K-?G|C4K-?PT|ARM)B)\b/i.test(title)) {
    return 'basic';
  }
  if (/\b(?:advanced|nâng\s*cao|(?:JS|CS|PT|ROB|C4K-?S|C4K-?G|C4K-?PT|ARM)A)\b/i.test(title)) {
    return 'advanced';
  }
  if (/\b(?:intensive|chuyên\s*sâu|(?:JS|CS|PT|ROB|C4K-?S|C4K-?G|C4K-?PT|ARM)I)\b/i.test(title)) {
    return 'intensive';
  }

  const desc = description || '';
  if (/cấp\s*độ\s*1\b|:\s*basic\)/i.test(desc)) return 'basic';
  if (/cấp\s*độ\s*2\b|:\s*advanced\)/i.test(desc)) return 'advanced';
  if (/cấp\s*độ\s*3\b|:\s*intensive\)/i.test(desc)) return 'intensive';

  return null;
}

export default function AdminCoursesPage() {
  const router = useRouter();
  const { currentUser, courses, lessons, createCourse, updateCourse } = useStore();

  // Order courses strictly Basic -> Advanced -> Intensive while preserving relative order within each tier
  const sortedCourses = useMemo(() => {
    return [...courses].sort((a, b) => {
      const levelA = detectCourseLevel(a.title, a.description);
      const levelB = detectCourseLevel(b.title, b.description);
      const orderA = levelA ? COURSE_LEVEL_META[levelA].order : 3;
      const orderB = levelB ? COURSE_LEVEL_META[levelB].order : 3;
      return orderA - orderB;
    });
  }, [courses]);

  const [selectedCourseId, setSelectedCourseId] = useState<string>(sortedCourses[0]?.id || 'crs_rob_k14');
  const selectedCourse = sortedCourses.find((c) => c.id === selectedCourseId) || sortedCourses[0] || null;
  const selectedCourseLevel = selectedCourse
    ? detectCourseLevel(selectedCourse.title, selectedCourse.description)
    : null;

  // Notification state
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Create Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createTitle, setCreateTitle] = useState('');
  const [createDescription, setCreateDescription] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Edit Modal State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white rounded-3xl border border-[#CBD5E1] shadow-[0_2px_8px_rgba(15,23,42,0.06)]">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E] flex items-center justify-center mx-auto mb-4">
          <IconAlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-extrabold text-[#0F172A] tracking-tight mb-2">Quyền truy cập bị từ chối</h2>
        <p className="text-xs text-[#334155] mb-6 leading-relaxed">
          Chỉ có Admin mới có quyền truy cập trang quản trị khóa học 14 buổi.
        </p>
        <button
          onClick={() => router.push('/login')}
          className="px-5 py-2.5 bg-[#1F2430] hover:bg-[#11151C] text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer"
        >
          Đăng nhập vai trò Admin
        </button>
      </div>
    );
  }

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setCreateTitle('');
    setCreateDescription('');
    setCreateError(null);
    setIsCreateOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = () => {
    if (!selectedCourse) return;
    setEditTitle(selectedCourse.title);
    setEditDescription(selectedCourse.description);
    setEditError(null);
    setIsEditOpen(true);
  };

  // Submit Create Course
  const handleCreateCourse = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmedTitle = createTitle.trim();
    if (!trimmedTitle) {
      setCreateError('Tiêu đề khóa học không được để trống.');
      return;
    }

    setIsCreating(true);
    setCreateError(null);

    await new Promise((resolve) => setTimeout(resolve, 300));

    try {
      const res = await createCourse(trimmedTitle, createDescription.trim());
      if (!res.success) {
        setCreateError(res.message);
      } else {
        if (res.course) {
          setSelectedCourseId(res.course.id);
        }
        setSuccessMessage(res.message || 'Tạo khóa học thành công.');
        setIsCreateOpen(false);
        setCreateTitle('');
        setCreateDescription('');
        setCreateError(null);
      }
    } catch (err: any) {
      setCreateError(err?.message || 'Có lỗi xảy ra khi lưu dữ liệu.');
    } finally {
      setIsCreating(false);
    }
  };

  // Submit Edit Course
  const handleUpdateCourse = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedCourse) return;

    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) {
      setEditError('Tiêu đề khóa học không được để trống.');
      return;
    }

    setIsEditing(true);
    setEditError(null);

    await new Promise((resolve) => setTimeout(resolve, 300));

    try {
      const res = await updateCourse(selectedCourse.id, {
        title: trimmedTitle,
        description: editDescription.trim(),
      });
      if (!res.success) {
        setEditError(res.message);
      } else {
        setSelectedCourseId(selectedCourse.id);
        setSuccessMessage(res.message || 'Cập nhật khóa học thành công.');
        setIsEditOpen(false);
        setEditError(null);
      }
    } catch (err: any) {
      setEditError(err?.message || 'Có lỗi xảy ra khi lưu dữ liệu.');
    } finally {
      setIsEditing(false);
    }
  };

  // Strictly sort 14 sessions by sessionNumber
  const courseLessons = selectedCourse
    ? lessons
        .filter((l) => l.courseId === selectedCourse.id)
        .sort((a, b) => a.sessionNumber - b.sessionNumber)
    : [];

  return (
    <div className="space-y-6">
      {/* Title & Actions Banner */}
      <div className="bg-white rounded-3xl border border-[#CBD5E1] p-6 sm:p-8 shadow-[0_2px_8px_rgba(15,23,42,0.06)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#F1F5F9] text-[#1F2430] border border-[#CBD5E1]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B83227]" />
            <span>Quản trị Khóa học (Admin)</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
            Chương trình &amp; Khóa học 14 Buổi
          </h1>
          <p className="text-xs sm:text-[13px] text-[#334155] max-w-2xl leading-relaxed">
            Quản lý các khóa học 14 buổi theo lộ trình chuẩn{' '}
            <span className="inline-flex items-center gap-1 align-middle">
              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#E3EFFD] text-[#1E4E8C] border border-[#B6D4FA]">
                Basic
              </span>
              <span className="text-[#475569]">→</span>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#FCEFC7] text-[#7A4F0B] border border-[#EBCE78]">
                Advanced
              </span>
              <span className="text-[#475569]">→</span>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#EAE2FD] text-[#512DA8] border border-[#C9B6FA]">
                Intensive
              </span>
            </span>{' '}
            và biên tập nội dung bài giảng, câu hỏi trắc nghiệm, bài tập thực hành cho từng buổi.
          </p>
        </div>
        <div className="shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2F54C6] hover:bg-[#2443A3] text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer"
          >
            <IconPlus className="w-4 h-4" />
            <span>Tạo khóa học mới</span>
          </button>
        </div>
      </div>

      {/* Success Notification Alert */}
      {successMessage && (
        <div className="flex items-center justify-between p-4 bg-[#E8FAEF] border border-[#9EE0BC] text-[#0C5E3A] rounded-2xl text-xs font-semibold">
          <div className="flex items-center gap-2">
            <IconCheckCircle className="w-4 h-4 text-[#0C5E3A] shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            className="text-[#0C5E3A] hover:opacity-80 text-xs font-bold ml-2 underline underline-offset-2 cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Empty Courses State */}
      {sortedCourses.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#CBD5E1] p-12 text-center shadow-[0_2px_8px_rgba(15,23,42,0.06)] max-w-lg mx-auto my-6">
          <div className="w-14 h-14 rounded-2xl bg-[#E8F0FE] text-[#2F54C6] border border-[#BBD0FA] flex items-center justify-center mx-auto mb-4">
            <IconBookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-base font-extrabold text-[#0F172A] tracking-tight mb-1.5">
            Chưa có khóa học nào trong hệ thống
          </h2>
          <p className="text-xs text-[#334155] mb-6 leading-relaxed max-w-sm mx-auto">
            Hiện tại danh sách khóa học đang trống. Vui lòng tạo khóa học mới để bắt đầu thiết lập chương trình 14 buổi học cố định.
          </p>
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2F54C6] hover:bg-[#2443A3] text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer"
          >
            <IconPlus className="w-4 h-4" />
            <span>Tạo khóa học mới</span>
          </button>
        </div>
      ) : (
        <>
          {/* Course Selection List */}
          <div className="bg-white rounded-2xl border border-[#CBD5E1] p-6 shadow-[0_2px_8px_rgba(15,23,42,0.06)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#E8F0FE] text-[#2F54C6] border border-[#BBD0FA] flex items-center justify-center">
                  <IconBookOpen className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-extrabold text-[#0F172A] tracking-tight">
                  Danh sách khóa học ({sortedCourses.length})
                </h2>
              </div>
              <span className="text-[11px] text-[#475569] font-medium">
                Sắp xếp Basic → Advanced → Intensive • Bấm chọn khóa học để xem 14 buổi
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sortedCourses.map((crs) => {
                const isSelected = crs.id === selectedCourse?.id;
                const level = detectCourseLevel(crs.title, crs.description);
                const levelMeta = level ? COURSE_LEVEL_META[level] : null;
                const publishedCount = lessons.filter(
                  (l) => l.courseId === crs.id && l.status === 'published'
                ).length;

                return (
                  <button
                    key={crs.id}
                    type="button"
                    onClick={() => {
                      setSelectedCourseId(crs.id);
                      setSuccessMessage(null);
                    }}
                    className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'border-[#2F54C6] bg-[#E8F0FE]/45 ring-2 ring-[#3B62D6]/15'
                        : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {levelMeta ? (
                            <span
                              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${levelMeta.badgeClass}`}
                            >
                              {levelMeta.label}
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold text-[#334155] bg-[#F1F5F9] px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
                              Khóa 14 buổi
                            </span>
                          )}
                          {levelMeta && (
                            <span className="text-[10px] font-medium text-[#475569] bg-[#F1F5F9] px-2 py-0.5 rounded-full border border-[#CBD5E1]">
                              14 buổi
                            </span>
                          )}
                        </div>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#2F54C6] bg-white px-2.5 py-0.5 rounded-full border border-[#BBD0FA] shrink-0">
                            <IconCheckCircle className="w-3 h-3" />
                            Đang chọn
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-extrabold text-[#0F172A] tracking-tight line-clamp-1">
                        {crs.title}
                      </div>
                      <div className="text-xs text-[#334155] line-clamp-2 mt-1.5 leading-relaxed">
                        {crs.description}
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#D5DDE8] flex items-center justify-between text-[11px]">
                      <span className="text-[#475569] font-medium">
                        {publishedCount}/14 buổi đã xuất bản
                      </span>
                      <span className="text-[#2F54C6] font-semibold">
                        {isSelected ? 'Đang xem' : 'Chọn xem →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Course Detail Card */}
          {selectedCourse && (
            <div className="bg-white rounded-2xl border border-[#CBD5E1] p-6 sm:p-8 shadow-[0_2px_8px_rgba(15,23,42,0.06)] space-y-5">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedCourseLevel && (
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${COURSE_LEVEL_META[selectedCourseLevel].badgeClass}`}
                      >
                        {COURSE_LEVEL_META[selectedCourseLevel].label}
                      </span>
                    )}
                    <span className="text-xs font-semibold text-[#334155] bg-[#F1F5F9] px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
                      Chương trình 14 buổi
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
                    {selectedCourse.title}
                  </h2>
                  <p className="text-xs sm:text-[13px] text-[#334155] leading-relaxed">
                    {selectedCourse.description}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-2.5 shrink-0">
                  <div className="bg-[#F1F5F9] border border-[#CBD5E1] px-5 py-3 rounded-2xl text-center w-full md:w-auto">
                    <span className="text-[10px] font-bold text-[#475569] uppercase tracking-wider block">
                      Cấu trúc chương trình
                    </span>
                    <span className="text-lg font-extrabold text-[#0F172A] tracking-tight block mt-0.5">
                      14 Buổi học
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenEditModal}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] text-[#0F172A] rounded-xl text-xs font-semibold transition-all w-full md:w-auto cursor-pointer"
                  >
                    <IconFileText className="w-3.5 h-3.5 text-[#334155]" />
                    <span>Sửa thông tin khóa</span>
                  </button>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-3 text-xs text-[#334155] border-t border-[#D5DDE8] font-medium">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8FAEF] text-[#0C5E3A] border border-[#9EE0BC] font-semibold">
                  <span>Đã xuất bản:</span>
                  <strong className="font-extrabold">
                    {courseLessons.filter((l) => l.status === 'published').length}/14 buổi
                  </strong>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E] font-semibold">
                  <span>Bản nháp:</span>
                  <strong className="font-extrabold">
                    {courseLessons.filter((l) => l.status === 'draft').length}/14 buổi
                  </strong>
                </span>
                <span className="text-[#475569] italic">
                  * Học sinh chỉ nhìn thấy các buổi ở trạng thái Đã xuất bản
                </span>
              </div>
            </div>
          )}

          {/* 14 Sessions Grid / Table */}
          {selectedCourse && (
            <div className="bg-white rounded-2xl border border-[#CBD5E1] shadow-[0_2px_8px_rgba(15,23,42,0.06)] overflow-hidden">
              <div className="px-6 py-5 border-b border-[#CBD5E1] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-[#0F172A] tracking-tight">
                  Danh sách 14 vị trí bài học ({selectedCourse.title})
                </h3>
                <span className="text-xs text-[#475569] font-medium">
                  Bấm &ldquo;Soạn bài&rdquo; để cập nhật giáo trình và câu hỏi Quiz
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F1F5F9] text-[#334155] font-bold border-b border-[#CBD5E1] uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="px-5 py-3.5 w-24">Vị trí</th>
                      <th className="px-5 py-3.5">Tiêu đề bài học &amp; Chủ đề</th>
                      <th className="px-5 py-3.5 w-44">Thành phần đánh giá</th>
                      <th className="px-5 py-3.5 w-36">Chế độ nộp bài</th>
                      <th className="px-5 py-3.5 w-36">Trạng thái</th>
                      <th className="px-5 py-3.5 w-52 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D5DDE8]">
                    {courseLessons.map((les) => {
                      const isPublished = les.status === 'published';

                      return (
                        <tr key={les.id} className="hover:bg-[#F1F5F9] transition-colors">
                          <td className="px-5 py-4 whitespace-nowrap">
                            <span className="inline-block px-2.5 py-1 rounded-lg bg-[#F1F5F9] border border-[#CBD5E1] font-mono font-bold text-[#0F172A] text-[11px] whitespace-nowrap">
                              Buổi {les.sessionNumber}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="font-bold text-[#0F172A]">{les.title}</div>
                            <div className="text-[11px] text-[#475569] line-clamp-1 mt-0.5">{les.description}</div>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <div className="flex flex-wrap gap-1.5">
                              {les.hasQuiz && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#EAE2FD] text-[#512DA8] border border-[#C9B6FA] whitespace-nowrap">
                                  Quiz (70%)
                                </span>
                              )}
                              {les.hasPractice && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#E8F0FE] text-[#2F54C6] border border-[#BBD0FA] whitespace-nowrap">
                                  Thực hành
                                </span>
                              )}
                              {!les.hasQuiz && !les.hasPractice && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#FEECEB] text-[#A51D14] border border-[#F5B7B1] whitespace-nowrap">
                                  Chưa bật bài tập
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-[#334155] text-[11px] whitespace-nowrap">
                            {les.hasPractice
                              ? les.practiceMode === 'file_allowed'
                                ? 'Tải tệp / Link'
                                : 'Chỉ nhận link'
                              : '—'}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            {isPublished ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#E8FAEF] text-[#0C5E3A] border border-[#9EE0BC] whitespace-nowrap">
                                <IconCheckCircle className="w-3 h-3 shrink-0" />
                                <span>Đã xuất bản</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E] whitespace-nowrap">
                                <IconLock className="w-3 h-3 shrink-0" />
                                <span>Bản nháp</span>
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-2">
                              <Link
                                href={`/student/lessons/${les.id}`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] text-[#0F172A] font-semibold transition-all whitespace-nowrap"
                                title="Xem trước giao diện bài học của Học sinh"
                              >
                                <IconBookOpen className="w-3.5 h-3.5 shrink-0 text-[#334155]" />
                                <span>Xem thử</span>
                              </Link>
                              <Link
                                href={`/admin/lessons/${les.id}/edit`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E8F0FE] text-[#2F54C6] border border-[#BBD0FA] font-semibold hover:bg-[#2F54C6] hover:text-white hover:border-[#2F54C6] transition-all whitespace-nowrap"
                              >
                                <span>Soạn bài</span>
                                <IconExternalLink className="w-3.5 h-3.5 shrink-0" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal: Tạo khóa học mẫu mới */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          if (!isCreating) {
            setIsCreateOpen(false);
            setCreateError(null);
          }
        }}
        title="Tạo khóa học mới (14 buổi chuẩn)"
      >
        <form onSubmit={handleCreateCourse} className="space-y-4">
          <p className="text-xs text-[#334155] leading-relaxed">
            Khóa học mới sẽ được tự động khởi tạo đúng 14 buổi học cố định theo chuẩn chương trình.
          </p>

          {createError && (
            <div className="p-3.5 bg-[#FEECEB] border border-[#F5B7B1] rounded-xl text-xs text-[#A51D14] space-y-2">
              <div className="flex items-start gap-2">
                <IconAlertCircle className="w-4 h-4 text-[#A51D14] shrink-0 mt-0.5" />
                <span className="font-medium leading-relaxed">{createError}</span>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handleCreateCourse()}
                  disabled={isCreating}
                  className="px-3 py-1.5 bg-[#B83227] hover:bg-[#9E2A21] disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1 cursor-pointer"
                >
                  {isCreating ? 'Đang lưu...' : 'Thử lại'}
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
              Tiêu đề khóa học <span className="text-[#B83227]">*</span>
            </label>
            <input
              type="text"
              value={createTitle}
              onChange={(e) => setCreateTitle(e.target.value)}
              disabled={isCreating}
              placeholder="VD: JSB — Lập trình Web Cơ bản (Basic)"
              className="w-full px-3.5 py-2.5 text-xs text-[#0F172A] placeholder:text-[#475569] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-4 focus:ring-[#3B62D6]/10 disabled:bg-[#F1F5F9]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
              Mô tả khóa học
            </label>
            <textarea
              value={createDescription}
              onChange={(e) => setCreateDescription(e.target.value)}
              disabled={isCreating}
              rows={3}
              placeholder="Nhập mô tả ngắn gọn về khóa học..."
              className="w-full px-3.5 py-2.5 text-xs text-[#0F172A] placeholder:text-[#475569] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-4 focus:ring-[#3B62D6]/10 disabled:bg-[#F1F5F9] resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#D5DDE8]">
            <button
              type="button"
              onClick={() => {
                setIsCreateOpen(false);
                setCreateError(null);
              }}
              disabled={isCreating}
              className="px-4 py-2 bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] text-[#0F172A] rounded-xl text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={isCreating}
              className="px-5 py-2 bg-[#2F54C6] hover:bg-[#2443A3] text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {isCreating ? 'Đang lưu...' : 'Tạo khóa học'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Sửa thông tin khóa học */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          if (!isEditing) {
            setIsEditOpen(false);
            setEditError(null);
          }
        }}
        title="Sửa thông tin khóa học"
      >
        <form onSubmit={handleUpdateCourse} className="space-y-4">
          <p className="text-xs text-[#334155] leading-relaxed">
            Cập nhật tiêu đề hoặc mô tả cho khóa học đang chọn.
          </p>

          {editError && (
            <div className="p-3.5 bg-[#FEECEB] border border-[#F5B7B1] rounded-xl text-xs text-[#A51D14] space-y-2">
              <div className="flex items-start gap-2">
                <IconAlertCircle className="w-4 h-4 text-[#A51D14] shrink-0 mt-0.5" />
                <span className="font-medium leading-relaxed">{editError}</span>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handleUpdateCourse()}
                  disabled={isEditing}
                  className="px-3 py-1.5 bg-[#B83227] hover:bg-[#9E2A21] disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-all inline-flex items-center gap-1 cursor-pointer"
                >
                  {isEditing ? 'Đang lưu...' : 'Thử lại'}
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
              Tiêu đề khóa học <span className="text-[#B83227]">*</span>
            </label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              disabled={isEditing}
              placeholder="Nhập tiêu đề khóa học..."
              className="w-full px-3.5 py-2.5 text-xs text-[#0F172A] placeholder:text-[#475569] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-4 focus:ring-[#3B62D6]/10 disabled:bg-[#F1F5F9]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
              Mô tả khóa học
            </label>
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              disabled={isEditing}
              rows={3}
              placeholder="Nhập mô tả khóa học..."
              className="w-full px-3.5 py-2.5 text-xs text-[#0F172A] placeholder:text-[#475569] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-4 focus:ring-[#3B62D6]/10 disabled:bg-[#F1F5F9] resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#D5DDE8]">
            <button
              type="button"
              onClick={() => {
                setIsEditOpen(false);
                setEditError(null);
              }}
              disabled={isEditing}
              className="px-4 py-2 bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] text-[#0F172A] rounded-xl text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={isEditing}
              className="px-5 py-2 bg-[#2F54C6] hover:bg-[#2443A3] text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {isEditing ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
