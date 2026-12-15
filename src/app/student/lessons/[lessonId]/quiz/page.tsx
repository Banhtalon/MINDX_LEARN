'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { Question, QuizAnswerReviewItem } from '@/lib/types';
import { CodeBlock } from '@/components/code-block';
import { parseFencedCodeBlocks, tokenizeInlineMarkdown } from '@/lib/inline-markdown';
import {
  IconArrowLeft,
  IconCheckCircle,
  IconAlertCircle,
  IconRefreshCw,
  IconAlertTriangle,
  IconRotateCcw,
} from '@/components/icons';

export default function StudentQuizPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params.lessonId as string;

  const { currentUser, lessons, quizResults, submitQuizAttempt, qaState, isLiveMode } = useStore();

  const lesson = lessons.find((l) => l.id === lessonId);

  // Student selected answers keyed by question.id (option index chosen for each question)
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qId: string]: number }>({});
  const [submittedAnswers, setSubmittedAnswers] = useState<{ [qId: string]: number } | null>(null);
  const [submittedQuestions, setSubmittedQuestions] = useState<Question[] | null>(null);
  const [answerReview, setAnswerReview] = useState<QuizAnswerReviewItem[] | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<{ score: number; passed: boolean; message: string } | null>(null);

  // Simulation: Quiz updated mid-attempt
  const [quizChangedMidAttempt, setQuizChangedMidAttempt] = useState(false);

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white rounded-3xl border border-[#E5E7EB] shadow-[0_1px_2px_rgba(24,28,36,0.04)]">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F] flex items-center justify-center mx-auto mb-4">
          <IconAlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-extrabold text-[#181C24] tracking-tight mb-2">Trang dành cho Học sinh</h2>
        <p className="text-xs text-[#525866] mb-6 leading-relaxed">Vui lòng đăng nhập tài khoản Học sinh để làm trắc nghiệm.</p>
        <button
          onClick={() => router.push('/login')}
          className="px-5 py-2.5 bg-[#B83227] hover:bg-[#9E2A21] text-white rounded-xl text-xs font-semibold shadow-[0_2px_8px_rgba(184,50,39,0.2)] transition-all active:scale-[0.98] cursor-pointer"
        >
          Đăng nhập Học sinh
        </button>
      </div>
    );
  }

  const isStaffPreview = currentUser.role === 'admin' || currentUser.role === 'teacher';

  if (!lesson || (!isStaffPreview && lesson.status !== 'published') || !lesson.hasQuiz || lesson.questions.length === 0) {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white rounded-3xl border border-[#E5E7EB] shadow-[0_1px_2px_rgba(24,28,36,0.04)]">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F] flex items-center justify-center mx-auto mb-4">
          <IconAlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-extrabold text-[#181C24] tracking-tight mb-2">Quiz chưa xuất bản hoặc không khả dụng</h2>
        <p className="text-xs text-[#525866] mb-6 leading-relaxed">
          Bài trắc nghiệm này thuộc buổi học chưa được xuất bản hoặc không có câu hỏi trắc nghiệm.
        </p>
        <Link
          href={isStaffPreview ? '/admin/courses' : '/student/course'}
          className={`inline-flex items-center justify-center px-5 py-2.5 text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] ${
            isStaffPreview
              ? 'bg-[#3B62D6] hover:bg-[#2F50B5]'
              : 'bg-[#B83227] hover:bg-[#9E2A21]'
          }`}
        >
          {isStaffPreview ? 'Quay lại Quản lý khóa học' : 'Quay lại danh sách bài học'}
        </Link>
      </div>
    );
  }

  const existingResult = quizResults.find(
    (q) => q.studentId === currentUser.id && q.lessonId === lesson.id
  );

  const answeredCount = lesson.questions.reduce(
    (count, q) => (selectedAnswers[q.id] !== undefined ? count + 1 : count),
    0
  );
  const isReviewMode = Boolean(lastResult);
  const displayedQuestions = isReviewMode && submittedQuestions ? submittedQuestions : lesson.questions;

  const reviewByQuestionId = new Map<string, QuizAnswerReviewItem>();
  if (isReviewMode && answerReview) {
    for (const item of answerReview) {
      if (item.questionId) {
        reviewByQuestionId.set(item.questionId, item);
      }
    }
  }

  const renderInlinePromptTokens = (text: string) =>
    tokenizeInlineMarkdown(text).map((tok, i) =>
      tok.kind === 'code' ? (
        <code
          key={i}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#FDF2F1] text-[#B83227] border border-[#F5CFCB] font-mono text-xs font-semibold"
        >
          {tok.value}
        </code>
      ) : tok.kind === 'text' ? (
        <React.Fragment key={i}>{tok.value}</React.Fragment>
      ) : null
    );

  const renderQuestionPrompt = (promptText: string) => {
    const blocks = parseFencedCodeBlocks(promptText, { trimTextBlocks: true });
    if (blocks.length === 0) {
      return <span className="whitespace-pre-line">{renderInlinePromptTokens(promptText)}</span>;
    }
    if (blocks.length === 1 && blocks[0].type === 'text') {
      return <span className="whitespace-pre-line">{renderInlinePromptTokens(promptText)}</span>;
    }

    return (
      <div className="space-y-3">
        {blocks.map((block, bIdx) =>
          block.type === 'code' ? (
            <CodeBlock
              key={bIdx}
              code={block.content}
              lang={block.lang || 'text'}
              compact
            />
          ) : (
            <div key={bIdx} className="whitespace-pre-line">
              {renderInlinePromptTokens(block.content)}
            </div>
          )
        )}
      </div>
    );
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (isReviewMode) return;
    setValidationError(null);
    setSelectedAnswers({
      ...selectedAnswers,
      [questionId]: optionIndex,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReviewMode) return;

    // Check if quiz changed mid-attempt
    if (quizChangedMidAttempt) {
      alert(
        'Thông báo hệ thống: Nội dung bài trắc nghiệm đã được giáo viên cập nhật trong lúc bạn đang làm bài. Trang sẽ tự động tải lại bộ câu hỏi mới nhất.'
      );
      setQuizChangedMidAttempt(false);
      setSelectedAnswers({});
      setSubmittedAnswers(null);
      setSubmittedQuestions(null);
      setAnswerReview(null);
      setValidationError(null);
      return;
    }

    const unansweredNumbers = lesson.questions
      .map((q, idx) => (selectedAnswers[q.id] === undefined ? idx + 1 : null))
      .filter((num): num is number => num !== null);

    if (unansweredNumbers.length > 0) {
      setValidationError(
        `Vui lòng chọn đáp án cho tất cả các câu hỏi trước khi nộp bài (còn ${unansweredNumbers.length} câu chưa chọn: Câu ${unansweredNumbers.join(', ')}).`
      );
      return;
    }

    setValidationError(null);

    const questionIds = lesson.questions.map((q) => q.id);
    const answersArray: number[] = lesson.questions.map((q) =>
      selectedAnswers[q.id] !== undefined ? selectedAnswers[q.id] : -1
    );
    const frozenQuestions = [...lesson.questions];
    const frozenSelection = { ...selectedAnswers };

    if (isStaffPreview) {
      let correctCount = 0;
      lesson.questions.forEach((q, idx) => {
        if (typeof q.correctOptionIndex === 'number' && answersArray[idx] === q.correctOptionIndex) {
          correctCount++;
        }
      });
      const score = Math.round((correctCount / lesson.questions.length) * 100);
      const passed = score >= 70;
      const previewReview: QuizAnswerReviewItem[] = lesson.questions.map((q) => ({
        questionId: q.id,
        correctOptionIndex: typeof q.correctOptionIndex === 'number' ? q.correctOptionIndex : 0,
        explanation: q.explanation || '',
      }));
      setSubmittedQuestions(frozenQuestions);
      setSubmittedAnswers(frozenSelection);
      setAnswerReview(previewReview);
      setLastResult({
        score,
        passed,
        message: `[Chế độ Xem trước Admin/GV] Đúng ${correctCount}/${lesson.questions.length} câu (${score}%). ${
          passed ? 'Đạt ngưỡng >= 70%!' : 'Chưa đạt ngưỡng 70%.'
        }`,
      });
      return;
    }

    setIsSubmitting(true);
    setTimeout(async () => {
      const res = await submitQuizAttempt(currentUser.id, lesson.id, answersArray, questionIds);
      setIsSubmitting(false);
      if (!res.success) {
        if (res.code === 'QUIZ_CHANGED_MID_ATTEMPT') {
          setSelectedAnswers({});
          setSubmittedAnswers(null);
          setSubmittedQuestions(null);
          setAnswerReview(null);
          setLastResult(null);
        }
        setValidationError(res.message || 'Không thể nộp bài trắc nghiệm.');
        return;
      }
      setSubmittedQuestions(frozenQuestions);
      setSubmittedAnswers(frozenSelection);
      setAnswerReview(Array.isArray(res.answerReview) ? res.answerReview : []);
      setLastResult({
        score: res.score,
        passed: res.passed,
        message: res.message,
      });
    }, qaState.delayMs || 300);
  };

  const handleResetForm = () => {
    setSelectedAnswers({});
    setSubmittedAnswers(null);
    setSubmittedQuestions(null);
    setAnswerReview(null);
    setLastResult(null);
    setValidationError(null);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Staff Preview Banner */}
      {isStaffPreview && (
        <div className="p-4 rounded-2xl bg-[#EEF3FE] border border-[#CBD9FA] text-[#2F50B5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-[#3B62D6] text-white font-bold uppercase tracking-wider text-[10px]">
              Chế độ Xem trước
            </span>
            <span className="font-semibold">
              Bạn đang làm thử bài trắc nghiệm với tư cách {currentUser.role === 'admin' ? 'Quản trị viên (Admin)' : 'Giáo viên'} (kết quả không lưu vào điểm học sinh).
            </span>
            {lesson.status === 'draft' && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F] font-semibold text-[11px]">
                Đang ở trạng thái Bản nháp
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/student/lessons/${lesson.id}`}
              className="px-3.5 py-1.5 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#F6F7F9] text-[#181C24] text-xs font-semibold transition-all"
            >
              ← Về bài học
            </Link>
            {currentUser.role === 'admin' && (
              <Link
                href={`/admin/lessons/${lesson.id}/edit`}
                className="px-3.5 py-1.5 rounded-xl bg-[#3B62D6] hover:bg-[#2F50B5] text-white text-xs font-semibold transition-all active:scale-[0.98]"
              >
                Chỉnh sửa Quiz
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Navigation Header Card */}
      <div className="bg-white rounded-3xl border border-[#E5E7EB] p-6 sm:p-8 shadow-[0_1px_2px_rgba(24,28,36,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <Link
            href={`/student/lessons/${lesson.id}`}
            className="p-2.5 rounded-xl bg-white border border-[#E5E7EB] text-[#525866] hover:border-[#D1D5DB] hover:bg-[#F6F7F9] hover:text-[#181C24] transition-all shrink-0"
            title="Quay lại Bài học"
          >
            <IconArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#FDF2F1] text-[#B83227] border border-[#F5CFCB]">
                Quiz Buổi {lesson.sessionNumber}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#181C24] tracking-tight">
              Trắc nghiệm: {lesson.title}
            </h1>
          </div>
        </div>

        {/* Existing Highest Score Badge */}
        {existingResult && (
          <div className="bg-[#F6F7F9] border border-[#E5E7EB] px-4 py-2.5 rounded-2xl text-xs font-semibold text-[#181C24] flex items-center gap-2 self-start sm:self-auto shrink-0">
            <span className="text-[#525866]">Điểm cao nhất:</span>
            <span className="text-[#B83227] font-extrabold text-sm tabular-nums">{existingResult.highestScore}%</span>
            <span className={existingResult.passed ? 'text-[#0F6B43]' : 'text-[#8F5B0A]'}>
              ({existingResult.passed ? 'ĐẠT >= 70%' : 'Chưa đạt'})
            </span>
          </div>
        )}
      </div>

      {/* Rules Notice */}
      <div className="p-4 sm:px-5 bg-[#F6F7F9] rounded-2xl border border-[#E5E7EB] text-xs text-[#525866] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="font-semibold text-[#181C24] text-xs">
          Chọn đủ {lesson.questions.length} câu (1 đáp án đúng/câu) • Đạt từ 70% • Làm xong mới xem đáp án, làm lại tự ẩn đáp án
        </div>
        <span
          className={`px-3 py-1 rounded-full font-semibold text-[11px] shrink-0 self-start sm:self-auto tabular-nums ${
            answeredCount === lesson.questions.length
              ? 'bg-[#ECFDF3] text-[#0F6B43] border border-[#BFEAD2]'
              : 'bg-[#FDF2F1] text-[#B83227] border border-[#F5CFCB]'
          }`}
        >
          Đã chọn {answeredCount} / {lesson.questions.length} câu
        </span>
      </div>

      {/* Mid-attempt change simulator banner (only visible in Demo/QA mode) */}
      {!isLiveMode && (
        <div className="p-3.5 bg-[#EEF3FE] border border-[#CBD9FA] rounded-2xl text-xs flex items-center justify-between gap-2">
          <span className="text-[#2F50B5] font-medium">
            Mô phỏng QA: Kiểm tra hành vi khi giáo viên cập nhật bài trắc nghiệm giữa lượt làm
          </span>
          <button
            type="button"
            onClick={() => setQuizChangedMidAttempt(true)}
            className={`px-3 py-1.5 rounded-xl font-semibold text-[11px] transition-all cursor-pointer ${
              quizChangedMidAttempt
                ? 'bg-[#8F5B0A] text-white'
                : 'bg-white border border-[#CBD9FA] text-[#3B62D6] hover:bg-[#EEF3FE]'
            }`}
          >
            {quizChangedMidAttempt ? 'Đang kích hoạt giả lập' : 'Kích hoạt thử'}
          </button>
        </div>
      )}

      {/* Result Display after Submit */}
      {lastResult && (
        <div
          className={`p-6 rounded-3xl border animate-in fade-in space-y-3 ${
            lastResult.passed
              ? 'bg-[#ECFDF3] border-[#BFEAD2] text-[#0F6B43]'
              : 'bg-[#FEF7E6] border-[#F6DF9F] text-[#8F5B0A]'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {lastResult.passed ? (
                <IconCheckCircle className="w-6 h-6 text-[#0F6B43]" />
              ) : (
                <IconAlertTriangle className="w-6 h-6 text-[#8F5B0A]" />
              )}
              <h2 className="text-base font-extrabold tracking-tight">
                {lastResult.passed ? 'CHÚC MỪNG BẠN ĐÃ ĐẠT!' : 'BẠN CHƯA ĐẠT NGƯỠNG 70%'}
              </h2>
            </div>
            <div className="text-2xl font-extrabold tabular-nums">{lastResult.score}%</div>
          </div>

          <p className="text-xs leading-relaxed">{lastResult.message}</p>

          <div
            className={`pt-3 flex flex-wrap items-center justify-between gap-3 border-t ${
              lastResult.passed ? 'border-[#BFEAD2]' : 'border-[#F6DF9F]'
            }`}
          >
            <span className="text-xs">
              Điểm cao nhất hệ thống ghi nhận:{' '}
              <strong>{existingResult ? existingResult.highestScore : lastResult.score}%</strong>
            </span>
            <button
              onClick={handleResetForm}
              className="px-4 py-2 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#F6F7F9] text-[#181C24] font-semibold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <IconRotateCcw className="w-3.5 h-3.5" />
              <span>Làm lại lần nữa</span>
            </button>
          </div>
        </div>
      )}

      {/* Quiz Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {displayedQuestions.map((q, qIndex) => {
          const selectedOption = isReviewMode ? submittedAnswers?.[q.id] : selectedAnswers[q.id];
          const review =
            isReviewMode && answerReview
              ? reviewByQuestionId.get(q.id) ??
                (!answerReview[qIndex]?.questionId ? answerReview[qIndex] : undefined)
              : undefined;
          const hasCorrectIndex = typeof review?.correctOptionIndex === 'number';
          const isQuestionCorrect = hasCorrectIndex && selectedOption === review.correctOptionIndex;

          return (
            <div
              key={q.id}
              className="bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-7 shadow-[0_1px_2px_rgba(24,28,36,0.04)] space-y-4 text-xs"
            >
              <div className="flex items-start gap-3">
                <span className="px-2.5 py-1 rounded-xl bg-[#FDF2F1] text-[#B83227] border border-[#F5CFCB] font-bold font-mono shrink-0">
                  Câu {qIndex + 1}
                </span>
                <div className="font-bold text-[#181C24] text-sm leading-relaxed flex-1 pt-0.5 min-w-0">
                  {renderQuestionPrompt(q.prompt)}
                </div>
                {isReviewMode && hasCorrectIndex && (
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                      isQuestionCorrect
                        ? 'bg-[#ECFDF3] text-[#0F6B43] border border-[#BFEAD2]'
                        : 'bg-[#FEF2F2] text-[#B42318] border border-[#F8C9C5]'
                    }`}
                  >
                    {isQuestionCorrect ? 'Đúng' : 'Chưa đúng'}
                  </span>
                )}
              </div>

              <div className="space-y-2.5 pt-1">
                {q.options.map((opt, optIndex) => {
                  const isChecked = selectedOption === optIndex;
                  const isCorrectOption = isReviewMode && hasCorrectIndex && optIndex === review.correctOptionIndex;
                  const isWrongUserChoice =
                    isReviewMode && hasCorrectIndex && isChecked && optIndex !== review.correctOptionIndex;

                  let optionStyle = 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F6F7F9] text-[#525866] cursor-pointer';
                  let badgeStyle = 'bg-[#F3F4F6] text-[#6B7280] border border-[#E5E7EB]';
                  if (isReviewMode) {
                    if (isCorrectOption) {
                      optionStyle = 'border-[#BFEAD2] bg-[#ECFDF3] text-[#0F6B43] font-bold cursor-default';
                      badgeStyle = 'bg-[#0F6B43] text-white border border-[#0F6B43]';
                    } else if (isWrongUserChoice) {
                      optionStyle = 'border-[#F8C9C5] bg-[#FEF2F2] text-[#B42318] font-semibold cursor-default';
                      badgeStyle = 'bg-[#B42318] text-white border border-[#B42318]';
                    } else {
                      optionStyle = 'border-[#E5E7EB] bg-[#FAFBFC] text-[#6B7280] cursor-default';
                    }
                  } else if (isChecked) {
                    optionStyle = 'border-[#B83227] bg-[#FDF2F1]/70 ring-2 ring-[#B83227]/15 font-semibold text-[#181C24] cursor-pointer';
                    badgeStyle = 'bg-[#B83227] text-white border border-[#B83227]';
                  }

                  return (
                    <label
                      key={optIndex}
                      className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-all ${optionStyle}`}
                    >
                      <input
                        type="radio"
                        name={`question_${q.id}`}
                        checked={isChecked}
                        disabled={isReviewMode}
                        onChange={() => handleSelectOption(q.id, optIndex)}
                        className="w-4 h-4 accent-[#B83227] text-[#B83227] focus:ring-[#B83227] shrink-0"
                      />
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono text-[11px] font-bold shrink-0 ${badgeStyle}`}
                      >
                        {String.fromCharCode(65 + optIndex)}
                      </span>
                      <span className="flex-1 leading-relaxed">{opt}</span>
                      {isCorrectOption && (
                        <span className="px-2.5 py-0.5 rounded-full bg-white text-[#0F6B43] border border-[#BFEAD2] text-[10px] font-bold shrink-0">
                          Đáp án đúng
                        </span>
                      )}
                      {isWrongUserChoice && (
                        <span className="px-2.5 py-0.5 rounded-full bg-white text-[#B42318] border border-[#F8C9C5] text-[10px] font-bold shrink-0">
                          Lựa chọn của bạn
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>

              {isReviewMode && review?.explanation && review.explanation.trim() !== '' && (
                <div className="p-3.5 rounded-2xl bg-[#F6F7F9] border border-[#E5E7EB] text-xs text-[#525866] leading-relaxed">
                  <span className="font-bold text-[#181C24]">Giải thích: </span>
                  <span>{renderInlinePromptTokens(review.explanation)}</span>
                </div>
              )}
            </div>
          );
        })}

        {validationError && (
          <div className="p-4 rounded-2xl bg-[#FEF7E6] border border-[#F6DF9F] text-[#8F5B0A] text-xs font-semibold flex items-start gap-2.5">
            <IconAlertTriangle className="w-4 h-4 text-[#8F5B0A] shrink-0 mt-0.5" />
            <span className="leading-relaxed">{validationError}</span>
          </div>
        )}

        {/* Submit Actions */}
        <div className="flex items-center justify-between pt-2">
          <Link
            href={`/student/lessons/${lesson.id}`}
            className="px-5 py-2.5 bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#F6F7F9] text-[#181C24] rounded-xl text-xs font-semibold transition-all"
          >
            Quay lại bài học
          </Link>

          {isReviewMode ? (
            <button
              type="button"
              onClick={handleResetForm}
              className="px-6 py-3 bg-[#B83227] hover:bg-[#9E2A21] text-white rounded-xl text-xs font-semibold shadow-[0_2px_8px_rgba(184,50,39,0.22)] transition-all active:scale-[0.98] flex items-center gap-2 cursor-pointer"
            >
              <IconRotateCcw className="w-4 h-4" />
              <span>Làm lại lần nữa</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 bg-[#B83227] hover:bg-[#9E2A21] disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-[0_2px_8px_rgba(184,50,39,0.22)] transition-all active:scale-[0.98] flex items-center gap-2 cursor-pointer"
            >
              {isSubmitting && <IconRefreshCw className="w-4 h-4 animate-spin" />}
              <span>Nộp bài chấm điểm</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
