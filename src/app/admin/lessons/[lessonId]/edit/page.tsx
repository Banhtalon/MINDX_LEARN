'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { Question, PracticeMode, LessonStatus } from '@/lib/types';
import {
  IconArrowLeft,
  IconCheckCircle,
  IconAlertCircle,
  IconAlertTriangle,
  IconPlus,
  IconX,
  IconRefreshCw,
} from '@/components/icons';

export default function EditLessonPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params.lessonId as string;

  const { currentUser, lessons, updateLesson } = useStore();

  const lesson = lessons.find((l) => l.id === lessonId);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [materials, setMaterials] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [status, setStatus] = useState<LessonStatus>('draft');
  const [hasQuiz, setHasQuiz] = useState(true);
  const [hasPractice, setHasPractice] = useState(true);
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('link_only');
  const [questions, setQuestions] = useState<Question[]>([]);

  // Dirty flag / Unsaved changes
  const [isDirty, setIsDirty] = useState(false);
  const [saveAlert, setSaveAlert] = useState<{ text: string; isError: boolean } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (lesson) {
      setTitle(lesson.title);
      setDescription(lesson.description);
      setMaterials(lesson.materials);
      setVideoUrl(lesson.videoUrl);
      setStatus(lesson.status);
      setHasQuiz(lesson.hasQuiz);
      setHasPractice(lesson.hasPractice);
      setPracticeMode(lesson.practiceMode);
      setQuestions(lesson.questions || []);
      setIsDirty(false);
    }
  }, [lesson]);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white rounded-3xl border border-[#CBD5E1] shadow-[0_2px_8px_rgba(15,23,42,0.06)]">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E] flex items-center justify-center mx-auto mb-4">
          <IconAlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-extrabold text-[#0F172A] tracking-tight mb-2">Quyền truy cập hạn chế</h2>
        <p className="text-xs text-[#334155] mb-6 leading-relaxed">
          Chỉ có Quản trị viên (Admin) mới có quyền chỉnh sửa nội dung bài học.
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

  if (!lesson) {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white rounded-3xl border border-[#CBD5E1] shadow-[0_2px_8px_rgba(15,23,42,0.06)]">
        <div className="w-14 h-14 rounded-2xl bg-[#FEECEB] text-[#A51D14] border border-[#F5B7B1] flex items-center justify-center mx-auto mb-4">
          <IconAlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-extrabold text-[#0F172A] tracking-tight mb-2">Không tìm thấy bài học</h2>
        <p className="text-xs text-[#334155] mb-6 leading-relaxed">
          Bài học bạn yêu cầu không tồn tại hoặc chưa được khởi tạo trong hệ thống.
        </p>
        <Link
          href="/admin/courses"
          className="inline-block px-5 py-2.5 bg-[#2F54C6] hover:bg-[#2443A3] text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98]"
        >
          Quay lại danh sách khóa học
        </Link>
      </div>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveAlert(null);

    // RULE: "Chặn xuất bản chỉ lý thuyết":
    if (status === 'published' && !hasQuiz && !hasPractice) {
      setSaveAlert({
        text: 'Chặn xuất bản: Buổi học phải có Quiz, Thực hành hoặc cả hai; không được xuất bản bài chỉ có lý thuyết.',
        isError: true,
      });
      return;
    }

    setIsSaving(true);
    setTimeout(async () => {
      const res = await updateLesson(lesson.id, {
        title,
        description,
        materials,
        videoUrl,
        status,
        hasQuiz,
        hasPractice,
        practiceMode,
        questions,
      });

      setIsSaving(false);
      setSaveAlert({ text: res.message, isError: !res.success });
      if (res.success) {
        setIsDirty(false);
      }
    }, 300);
  };

  const addQuestion = () => {
    const newQ: Question = {
      id: `q_${lesson.sessionNumber}_${Date.now()}`,
      prompt: `Câu hỏi trắc nghiệm mới số ${questions.length + 1}`,
      options: ['Lựa chọn A', 'Lựa chọn B', 'Lựa chọn C', 'Lựa chọn D'],
      correctOptionIndex: 0,
      explanation: '',
    };
    setQuestions([...questions, newQ]);
    setIsDirty(true);
  };

  const removeQuestion = (qId: string) => {
    setQuestions(questions.filter((q) => q.id !== qId));
    setIsDirty(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Navigation Banner */}
      <div className="bg-white rounded-3xl border border-[#CBD5E1] p-6 sm:p-8 shadow-[0_2px_8px_rgba(15,23,42,0.06)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <Link
            href="/admin/courses"
            className="p-2.5 rounded-xl bg-white border border-[#CBD5E1] text-[#334155] hover:border-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-all shrink-0"
            title="Quay lại danh sách khóa 14 buổi"
          >
            <IconArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#E8F0FE] text-[#2F54C6] border border-[#BBD0FA]">
                Buổi {lesson.sessionNumber} / 14
              </span>
              {status === 'published' ? (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8FAEF] text-[#0C5E3A] border border-[#9EE0BC]">
                  Đã xuất bản
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E]">
                  Bản nháp
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Soạn thảo nội dung bài học
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto shrink-0">
          <Link
            href={`/student/lessons/${lesson.id}`}
            className="px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] text-[#0F172A] text-xs font-semibold transition-all flex items-center gap-1.5"
          >
            <span>Xem giao diện Học sinh</span>
          </Link>
          {isDirty && (
            <span className="text-xs text-[#7D4E07] bg-[#FEF3D6] border border-[#EFD07E] px-3.5 py-2 rounded-xl font-semibold flex items-center gap-1.5">
              <IconAlertTriangle className="w-4 h-4 text-[#7D4E07]" />
              <span>Có thay đổi chưa lưu</span>
            </span>
          )}
        </div>
      </div>

      {/* Save Notification */}
      {saveAlert && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-start gap-2.5 ${
            saveAlert.isError
              ? 'bg-[#FEECEB] border border-[#F5B7B1] text-[#A51D14]'
              : 'bg-[#E8FAEF] border border-[#9EE0BC] text-[#0C5E3A]'
          }`}
        >
          {saveAlert.isError ? (
            <IconAlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#A51D14]" />
          ) : (
            <IconCheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#0C5E3A]" />
          )}
          <span className="font-semibold leading-relaxed flex-1">{saveAlert.text}</span>
          <button
            type="button"
            onClick={() => setSaveAlert(null)}
            className="text-current opacity-60 hover:opacity-100 cursor-pointer"
            aria-label="Đóng thông báo"
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Basic Lesson Info */}
        <div className="bg-white rounded-2xl border border-[#CBD5E1] p-6 sm:p-8 shadow-[0_2px_8px_rgba(15,23,42,0.06)] space-y-5">
          <h2 className="text-base font-extrabold text-[#0F172A] tracking-tight border-b border-[#D5DDE8] pb-3.5">
            1. Thông tin chung của buổi học
          </h2>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">Tiêu đề bài học</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setIsDirty(true);
              }}
              className="w-full px-4 py-3 text-sm border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-4 focus:ring-[#3B62D6]/10 font-bold text-[#0F172A] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">Mô tả ngắn</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setIsDirty(true);
              }}
              className="w-full px-4 py-3 text-xs text-[#0F172A] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-4 focus:ring-[#3B62D6]/10 leading-relaxed transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
              Liên kết video bài giảng (Nhúng URL)
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => {
                setVideoUrl(e.target.value);
                setIsDirty(true);
              }}
              placeholder="https://www.youtube.com/embed/..."
              className="w-full px-4 py-3 text-xs text-[#0F172A] placeholder:text-[#475569] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-4 focus:ring-[#3B62D6]/10 font-mono transition-all"
            />
            <p className="text-[11px] text-[#475569] mt-1.5">
              Hỗ trợ dán link video bài giảng từ YouTube hoặc nguồn ngoài.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
              Nội dung bài giảng &amp; Tài liệu hướng dẫn
            </label>
            <textarea
              rows={6}
              value={materials}
              onChange={(e) => {
                setMaterials(e.target.value);
                setIsDirty(true);
              }}
              className="w-full px-4 py-3 text-xs text-[#0F172A] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-4 focus:ring-[#3B62D6]/10 font-mono leading-relaxed transition-all"
            />
          </div>
        </div>

        {/* Assessment Components & Publishing Rule */}
        <div className="bg-white rounded-2xl border border-[#CBD5E1] p-6 sm:p-8 shadow-[0_2px_8px_rgba(15,23,42,0.06)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#D5DDE8] pb-3.5 gap-2">
            <h2 className="text-base font-extrabold text-[#0F172A] tracking-tight">
              2. Thành phần đánh giá &amp; Xuất bản
            </h2>
            <span className="text-xs text-[#B83227] font-semibold bg-[#FEECEB] px-3 py-1 rounded-full border border-[#F5C2BE] self-start sm:self-auto">
              Cần có Trắc nghiệm hoặc Thực hành để xuất bản
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Assessment Toggles */}
            <div className="p-5 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1] space-y-3.5">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasQuiz}
                  onChange={(e) => {
                    setHasQuiz(e.target.checked);
                    setIsDirty(true);
                  }}
                  className="w-4 h-4 accent-[#3B62D6] rounded border-[#94A3B8] focus:ring-[#3B62D6]"
                />
                <span className="text-xs font-bold text-[#0F172A]">Có bài trắc nghiệm Quiz (Đạt từ 70%)</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPractice}
                  onChange={(e) => {
                    setHasPractice(e.target.checked);
                    setIsDirty(true);
                  }}
                  className="w-4 h-4 accent-[#3B62D6] rounded border-[#94A3B8] focus:ring-[#3B62D6]"
                />
                <span className="text-xs font-bold text-[#0F172A]">
                  Có bài tập thực hành (Giáo viên chấm Đạt)
                </span>
              </label>

              {!hasQuiz && !hasPractice && (
                <div className="p-3 bg-[#FEECEB] border border-[#F5B7B1] text-[#A51D14] text-[11px] rounded-xl font-medium leading-relaxed">
                  Cảnh báo: Khi không có cả Quiz và Thực hành, hệ thống sẽ KHÔNG cho phép chuyển sang trạng thái
                  Đã xuất bản.
                </div>
              )}
            </div>

            {/* Practice Mode & Status */}
            <div className="p-5 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1] space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Chế độ nộp bài thực hành:
                </label>
                <select
                  disabled={!hasPractice}
                  value={practiceMode}
                  onChange={(e) => {
                    setPracticeMode(e.target.value as PracticeMode);
                    setIsDirty(true);
                  }}
                  className="w-full px-3.5 py-2.5 text-xs text-[#0F172A] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-4 focus:ring-[#3B62D6]/10 disabled:opacity-60"
                >
                  <option value="link_only">Chỉ nộp liên kết (URL)</option>
                  <option value="file_allowed">Cho phép tải tệp (Tối đa 2 MB, ZIP/PDF/PNG/PY/SB3...)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-2">
                  Trạng thái hiển thị bài học:
                </label>
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                  <label
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                      status === 'draft'
                        ? 'bg-[#FEF3D6] border-[#EFD07E] text-[#7D4E07]'
                        : 'bg-white border-[#CBD5E1] text-[#334155] hover:border-[#94A3B8]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value="draft"
                      checked={status === 'draft'}
                      onChange={() => {
                        setStatus('draft');
                        setIsDirty(true);
                      }}
                      className="accent-[#8F5B0A]"
                    />
                    <span>Bản nháp (Học sinh chưa thấy)</span>
                  </label>
                  <label
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                      status === 'published'
                        ? 'bg-[#E8FAEF] border-[#9EE0BC] text-[#0C5E3A]'
                        : 'bg-white border-[#CBD5E1] text-[#334155] hover:border-[#94A3B8]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value="published"
                      checked={status === 'published'}
                      onChange={() => {
                        setStatus('published');
                        setIsDirty(true);
                      }}
                      className="accent-[#0F6B43]"
                    />
                    <span>Đã xuất bản (Mở cho học sinh)</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quiz Questions Editor (if hasQuiz is true) */}
        {hasQuiz && (
          <div className="bg-white rounded-2xl border border-[#CBD5E1] p-6 sm:p-8 shadow-[0_2px_8px_rgba(15,23,42,0.06)] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#D5DDE8] pb-3.5">
              <div>
                <h2 className="text-base font-extrabold text-[#0F172A] tracking-tight">
                  3. Bộ câu hỏi trắc nghiệm Quiz ({questions.length} câu)
                </h2>
                <p className="text-xs text-[#334155] mt-0.5">
                  Một đáp án đúng mỗi câu, câu hỏi có trọng số bằng nhau, đạt từ 70%, làm lại không giới hạn.
                </p>
              </div>
              <button
                type="button"
                onClick={addQuestion}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8F0FE] text-[#2F54C6] border border-[#BBD0FA] font-semibold text-xs hover:bg-[#2F54C6] hover:text-white hover:border-[#2F54C6] transition-all self-start sm:self-auto shrink-0 cursor-pointer"
              >
                <IconPlus className="w-3.5 h-3.5" />
                <span>Thêm câu hỏi</span>
              </button>
            </div>

            <div className="space-y-4">
              {questions.map((q, qIndex) => (
                <div key={q.id} className="p-5 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1] space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-[#2F54C6] bg-[#E8F0FE] px-2.5 py-1 rounded-lg border border-[#BBD0FA]">
                      Câu hỏi {qIndex + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeQuestion(q.id)}
                      className="text-[#475569] hover:text-[#B83227] hover:bg-[#FEECEB] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Xóa câu
                    </button>
                  </div>

                  <textarea
                    rows={q.prompt.includes('\n') ? 6 : 2}
                    required
                    value={q.prompt}
                    onChange={(e) => {
                      const updated = questions.map((item, idx) =>
                        idx === qIndex ? { ...item, prompt: e.target.value } : item
                      );
                      setQuestions(updated);
                      setIsDirty(true);
                    }}
                    placeholder="Nhập nội dung câu hỏi (có thể dùng ```python ... ``` cho đoạn mã)..."
                    className={`w-full px-3.5 py-2.5 text-xs text-[#0F172A] placeholder:text-[#475569] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-4 focus:ring-[#3B62D6]/10 leading-relaxed ${
                      q.prompt.includes('\n') ? 'font-mono' : 'font-semibold'
                    }`}
                  />

                  <div className="space-y-2 pt-1">
                    <span className="text-[11px] font-bold text-[#334155] block">
                      Các đáp án (Chọn nút tròn để chỉ định đáp án ĐÚNG):
                    </span>
                    {q.options.map((opt, optIndex) => {
                      const isCorrect = q.correctOptionIndex === optIndex;
                      return (
                        <div key={optIndex} className="flex items-center gap-2.5">
                          <input
                            type="radio"
                            name={`correct_${q.id}`}
                            checked={isCorrect}
                            onChange={() => {
                              const updated = questions.map((item, idx) =>
                                idx === qIndex ? { ...item, correctOptionIndex: optIndex } : item
                              );
                              setQuestions(updated);
                              setIsDirty(true);
                            }}
                            className="accent-[#0F6B43] w-4 h-4 shrink-0 cursor-pointer"
                          />
                          <input
                            type="text"
                            required
                            value={opt}
                            onChange={(e) => {
                              const updated = questions.map((item, idx) =>
                                idx === qIndex
                                  ? {
                                      ...item,
                                      options: item.options.map((o, oIdx) =>
                                        oIdx === optIndex ? e.target.value : o
                                      ),
                                    }
                                  : item
                              );
                              setQuestions(updated);
                              setIsDirty(true);
                            }}
                            placeholder={`Lựa chọn ${String.fromCharCode(65 + optIndex)}`}
                            className={`flex-1 px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#475569] border rounded-xl focus:outline-none focus:border-[#2F54C6] focus:ring-4 focus:ring-[#3B62D6]/10 transition-all ${
                              isCorrect
                                ? 'border-[#9EE0BC] bg-[#E8FAEF]/50 font-semibold'
                                : 'border-[#CBD5E1] bg-white'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-1">
                    <label className="text-[11px] font-bold text-[#334155] block mb-1">
                      Giải thích đáp án (tùy chọn — chỉ hiện sau khi học sinh nộp bài):
                    </label>
                    <textarea
                      rows={2}
                      value={q.explanation || ''}
                      onChange={(e) => {
                        const updated = questions.map((item, idx) =>
                          idx === qIndex ? { ...item, explanation: e.target.value } : item
                        );
                        setQuestions(updated);
                        setIsDirty(true);
                      }}
                      placeholder="Nhập lời giải thích ngắn gọn giúp học sinh hiểu lý do đáp án đúng..."
                      className="w-full px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#475569] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-4 focus:ring-[#3B62D6]/10 leading-relaxed"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Submit Actions */}
        <div className="flex items-center justify-between pt-2">
          <Link
            href="/admin/courses"
            className="px-5 py-2.5 bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] text-[#0F172A] rounded-xl text-xs font-semibold transition-all"
          >
            Hủy và quay lại
          </Link>

          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 bg-[#2F54C6] hover:bg-[#2443A3] disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] flex items-center gap-2 cursor-pointer"
          >
            {isSaving ? (
              <>
                <IconRefreshCw className="w-4 h-4 animate-spin" />
                <span>Đang lưu...</span>
              </>
            ) : (
              <span>Lưu nội dung Buổi {lesson.sessionNumber}</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
