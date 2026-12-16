'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { SubmissionType } from '@/lib/types';
import { CodeBlock } from '@/components/code-block';
import { getCodeLangLabel } from '@/lib/code-highlight';
import {
  InlineMarkdownToken,
  parseFencedCodeBlocks,
  tokenizeInlineMarkdown,
} from '@/lib/inline-markdown';
import {
  IconArrowLeft,
  IconCheckCircle,
  IconAlertCircle,
  IconClock,
  IconLock,
  IconUpload,
  IconDownload,
  IconExternalLink,
  IconRefreshCw,
  IconBookOpen,
} from '@/components/icons';

export default function StudentLessonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const lessonId = params.lessonId as string;

  const { currentUser, lessons, submissions, quizResults, submitPractice, qaState } = useStore();

  const lesson = lessons.find((l) => l.id === lessonId);

  // Form state
  const [submissionType, setSubmissionType] = useState<SubmissionType>('link');
  const [content, setContent] = useState('');
  const [notes, setNotes] = useState('');
  const [, setFileName] = useState('');
  const [, setFileSize] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [alertNotice, setAlertNotice] = useState<{ text: string; isError: boolean } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLiveHtmlPreview, setShowLiveHtmlPreview] = useState<boolean>(true);

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white rounded-3xl border border-[#CBD5E1] shadow-[0_2px_8px_rgba(15,23,42,0.06)]">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E] flex items-center justify-center mx-auto mb-4">
          <IconAlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-extrabold text-[#0F172A] tracking-tight mb-2">Trang dành cho Học sinh</h2>
        <p className="text-xs text-[#334155] mb-6 leading-relaxed">Vui lòng đăng nhập tài khoản Học sinh để vào học.</p>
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

  if (!lesson || (!isStaffPreview && lesson.status !== 'published')) {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white rounded-3xl border border-[#CBD5E1] shadow-[0_2px_8px_rgba(15,23,42,0.06)]">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E] flex items-center justify-center mx-auto mb-4">
          <IconAlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-extrabold text-[#0F172A] tracking-tight mb-2">Bài học chưa xuất bản</h2>
        <p className="text-xs text-[#334155] mb-6 leading-relaxed">
          Bài học này hiện chưa được mở hoặc đang ở trạng thái Bản nháp. Nội dung chưa được công bố cho học sinh.
        </p>
        <Link
          href={isStaffPreview ? '/admin/courses' : '/student/course'}
          className={`inline-flex items-center justify-center px-5 py-2.5 text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] ${
            isStaffPreview
              ? 'bg-[#2F54C6] hover:bg-[#2443A3]'
              : 'bg-[#B83227] hover:bg-[#9E2A21]'
          }`}
        >
          {isStaffPreview ? 'Quay lại Quản lý khóa học' : 'Quay lại danh sách bài học'}
        </Link>
      </div>
    );
  }

  // Get current submission & quiz result for this lesson
  const currentSub = submissions.find(
    (s) => s.studentId === currentUser.id && s.lessonId === lesson.id
  );
  const currentQuiz = quizResults.find(
    (q) => q.studentId === currentUser.id && q.lessonId === lesson.id
  );

  const quizPassed = lesson.hasQuiz ? (currentQuiz?.passed ?? false) : true;
  const practicePassed = lesson.hasPractice ? currentSub?.status === 'approved' : true;
  const sessionCompleted = quizPassed && practicePassed;

  // Handle practice form submission
  const handleSubmitPractice = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertNotice(null);

    let submitContent = '';
    let finalFileSize: number | undefined = undefined;

    if (submissionType === 'file') {
      if (!selectedFile) {
        setAlertNotice({ text: 'Vui lòng chọn một tệp bài làm thực tế từ thiết bị của bạn (tối đa 2 MB).', isError: true });
        return;
      }
      if (selectedFile.size > 2 * 1024 * 1024) {
        setAlertNotice({ text: 'Kích thước tệp vượt quá giới hạn 2 MB.', isError: true });
        return;
      }

      setIsSubmitting(true);
      try {
        const form = new FormData();
        form.append('file', selectedFile);
        form.append('lessonId', lesson.id);

        const uploadRes = await fetch('/api/m3/file', {
          method: 'POST',
          body: form,
        });
        const uploadJson = await uploadRes.json().catch(() => null);

        if (!uploadRes.ok || !uploadJson?.success || !uploadJson?.filePath) {
          setIsSubmitting(false);
          setAlertNotice({ text: uploadJson?.message || 'Không thể tải tệp lên máy chủ.', isError: true });
          return;
        }

        submitContent = uploadJson.filePath;
        finalFileSize = typeof uploadJson.fileSize === 'number' ? uploadJson.fileSize : selectedFile.size;
      } catch {
        setIsSubmitting(false);
        setAlertNotice({ text: 'Lỗi kết nối khi tải tệp lên máy chủ.', isError: true });
        return;
      }
    } else {
      submitContent = content.trim();
      if (!submitContent) {
        setAlertNotice({ text: 'Vui lòng nhập đường dẫn liên kết bài làm.', isError: true });
        return;
      }
      setIsSubmitting(true);
    }

    setTimeout(async () => {
      const res = await submitPractice(currentUser.id, lesson.id, {
        type: submissionType,
        content: submitContent,
        notes,
        fileSizeBytes: finalFileSize,
      });

      setIsSubmitting(false);
      setAlertNotice({ text: res.message, isError: !res.success });
      if (res.success) {
        setContent('');
        setFileName('');
        setFileSize(0);
        setSelectedFile(null);
        setNotes('');
      }
    }, qaState.delayMs || 300);
  };

  // Parse materials into structured blocks (text sections and fenced code blocks) in O(N) time
  const parseMaterialBlocks = (raw: string) => parseFencedCodeBlocks(raw, { trimTextBlocks: false });

  const renderMarkdownTokenNodes = (tokens: InlineMarkdownToken[]): React.ReactNode[] =>
    tokens.map((tok, idx) => {
      if (tok.kind === 'code') {
        return (
          <code
            key={idx}
            className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#FEECEB] text-[#B83227] border border-[#F5C2BE] font-mono text-[11px] font-semibold"
          >
            {tok.value}
          </code>
        );
      }
      if (tok.kind === 'link') {
        return (
          <a
            key={idx}
            href={tok.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#B83227] hover:text-[#9E2A21] font-semibold underline underline-offset-2"
          >
            {tok.label}
          </a>
        );
      }
      if (tok.kind === 'bold') {
        return (
          <strong key={idx} className="font-bold text-[#0F172A]">
            {renderMarkdownTokenNodes(tok.children)}
          </strong>
        );
      }
      return <React.Fragment key={idx}>{tok.value}</React.Fragment>;
    });

  // Render inline formatting: `` `code` ``, `code`, **bold** (including nested `code`), and safe [link](url) in O(N)
  const renderInlineTokens = (line: string) =>
    renderMarkdownTokenNodes(tokenizeInlineMarkdown(line, { allowBold: true, allowLinks: true }));

  const renderInlineWithBreaks = (text: string) => {
    const segments = text.split(/<br\s*\/?>/gi);
    if (segments.length === 1) return renderInlineTokens(text);
    return segments.map((seg, idx) => (
      <React.Fragment key={idx}>
        {idx > 0 && <br />}
        {renderInlineTokens(seg.trim())}
      </React.Fragment>
    ));
  };

  const isTableRow = (s: string) => s.startsWith('|') && s.endsWith('|') && s.length >= 2;

  const splitTableCells = (rowLine: string): string[] => {
    const inner = rowLine.trim().replace(/^\|/, '').replace(/\|$/, '');
    const cells: string[] = [];
    let current = '';
    let codeTickLen = 0;
    for (let c = 0; c < inner.length; c++) {
      const ch = inner[c];
      if (ch === '\\' && c + 1 < inner.length && inner[c + 1] === '|') {
        current += '|';
        c++;
        continue;
      }
      if (ch === '`') {
        if (inner[c + 1] === '`') {
          if (codeTickLen === 0) codeTickLen = 2;
          else if (codeTickLen === 2) codeTickLen = 0;
          current += '``';
          c++;
          continue;
        }
        if (codeTickLen === 0) codeTickLen = 1;
        else if (codeTickLen === 1) codeTickLen = 0;
        current += '`';
        continue;
      }
      if (ch === '|' && codeTickLen === 0) {
        cells.push(current.trim());
        current = '';
        continue;
      }
      current += ch;
    }
    cells.push(current.trim());
    return cells;
  };

  const parseTableSeparator = (
    sepLine: string,
    expectedCols: number
  ): Array<'left' | 'center' | 'right'> | null => {
    const trimmed = sepLine.trim();
    if (!isTableRow(trimmed) || expectedCols === 0) return null;
    const cells = splitTableCells(trimmed);
    if (cells.length !== expectedCols) return null;
    const alignments: Array<'left' | 'center' | 'right'> = [];
    for (const cell of cells) {
      if (!/^:?-{3,}:?$/.test(cell)) return null;
      if (cell.startsWith(':') && cell.endsWith(':')) alignments.push('center');
      else if (cell.endsWith(':')) alignments.push('right');
      else alignments.push('left');
    }
    return alignments;
  };

  const materialBlocks = parseMaterialBlocks(lesson.materials || '');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Staff Preview Banner */}
      {isStaffPreview && (
        <div className="p-4 rounded-2xl bg-[#E8F0FE] border border-[#BBD0FA] text-[#2F50B5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-[#2F54C6] text-white font-bold uppercase tracking-wider text-[10px]">
              Chế độ Xem trước
            </span>
            <span className="font-semibold">
              Bạn đang xem giao diện bài học với tư cách {currentUser.role === 'admin' ? 'Quản trị viên (Admin)' : 'Giáo viên'}.
            </span>
            {lesson.status === 'draft' && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E] font-semibold text-[11px]">
                Đang ở trạng thái Bản nháp
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/admin/courses"
              className="px-3.5 py-1.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] text-[#0F172A] text-xs font-semibold transition-all"
            >
              ← Danh sách khóa
            </Link>
            {currentUser.role === 'admin' && (
              <Link
                href={`/admin/lessons/${lesson.id}/edit`}
                className="px-3.5 py-1.5 rounded-xl bg-[#2F54C6] hover:bg-[#2443A3] text-white text-xs font-semibold transition-all active:scale-[0.98]"
              >
                Chỉnh sửa bài này
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Navigation Header Card */}
      <div className="bg-white rounded-3xl border border-[#CBD5E1] p-6 sm:p-8 shadow-[0_2px_8px_rgba(15,23,42,0.06)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <Link
            href={isStaffPreview ? '/admin/courses' : '/student/course'}
            className="p-2.5 rounded-xl bg-white border border-[#CBD5E1] text-[#334155] hover:border-[#94A3B8] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-all shrink-0"
            title={isStaffPreview ? 'Quay lại Quản lý khóa học' : 'Quay lại Danh sách 14 buổi'}
          >
            <IconArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#FEECEB] text-[#B83227] border border-[#F5C2BE]">
                Buổi {lesson.sessionNumber} / 14
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">{lesson.title}</h1>
          </div>
        </div>

        {/* Overall Status Badge */}
        <div className="self-start sm:self-auto shrink-0">
          {sessionCompleted ? (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#E8FAEF] text-[#0C5E3A] border border-[#9EE0BC]">
              <IconCheckCircle className="w-4 h-4" />
              <span>Đã hoàn thành buổi học</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E]">
              <IconClock className="w-4 h-4" />
              <span>Chưa hoàn tất các yêu cầu</span>
            </span>
          )}
        </div>
      </div>

      {/* Alert Notice */}
      {alertNotice && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-start gap-2.5 animate-in fade-in ${
            alertNotice.isError
              ? 'bg-[#FEECEB] border border-[#F5B7B1] text-[#A51D14]'
              : 'bg-[#E8FAEF] border border-[#9EE0BC] text-[#0C5E3A]'
          }`}
        >
          {alertNotice.isError ? (
            <IconAlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <IconCheckCircle className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <span className="font-semibold flex-1 leading-relaxed">{alertNotice.text}</span>
          <button onClick={() => setAlertNotice(null)} className="text-[#475569] hover:text-[#0F172A] cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Video & Structured Curriculum Section */}
      <div className="bg-white rounded-3xl border border-[#CBD5E1] p-6 sm:p-8 shadow-[0_2px_8px_rgba(15,23,42,0.06)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#CBD5E1] pb-4 gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FEECEB] text-[#B83227] border border-[#F5C2BE] flex items-center justify-center">
              <IconBookOpen className="w-4 h-4" />
            </div>
            <h2 className="text-base font-extrabold text-[#0F172A] tracking-tight">1. Nội dung bài giảng &amp; Giáo trình chi tiết</h2>
          </div>
          <span className="text-[11px] font-medium text-[#475569]">
            Đọc kỹ kiến thức trọng tâm trước khi làm Quiz và Thực hành
          </span>
        </div>

        {/* Summary Description Banner */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#F1F5F9] border border-[#CBD5E1] text-xs text-[#334155] leading-relaxed">
          <span className="font-bold text-[#B83227] block mb-1 uppercase tracking-wider text-[11px]">
            Tóm tắt trọng tâm buổi học
          </span>
          {lesson.description}
        </div>

        {lesson.videoUrl && (
          <div className="space-y-2">
            <span className="text-xs font-bold text-[#0F172A] block">Video minh họa bài học:</span>
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-[#181C24] border border-[#CBD5E1]">
              <iframe
                src={lesson.videoUrl}
                title={lesson.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        )}

        {/* Rich Curriculum Renderer */}
        <div className="space-y-4">
          {materialBlocks.map((block, bIdx) => {
            if (block.type === 'code') {
              const isHtmlCode = block.lang === 'html' || block.content.includes('<!DOCTYPE html>');
              const langLabel = getCodeLangLabel(block.lang, block.content);
              return (
                <CodeBlock
                  key={bIdx}
                  code={block.content}
                  lang={block.lang}
                  title={isHtmlCode ? 'index.html (HTML5 Chuẩn)' : `Mã nguồn (${langLabel})`}
                  showCopyButton
                  className="my-4"
                  headerActions={
                    isHtmlCode ? (
                      <button
                        type="button"
                        onClick={() => setShowLiveHtmlPreview((prev) => !prev)}
                        className="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-semibold text-[11px] transition-colors cursor-pointer"
                      >
                        {showLiveHtmlPreview ? 'Ẩn kết quả chạy thử' : 'Xem kết quả trang web'}
                      </button>
                    ) : undefined
                  }
                  footer={
                    isHtmlCode && showLiveHtmlPreview ? (
                      <div className="bg-[#F1F5F9] border-t border-[#CBD5E1] p-4 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#334155]">
                          <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
                            <span className="px-2.5 py-0.5 rounded-md bg-[#E8FAEF] text-[#0C5E3A] border border-[#9EE0BC] font-semibold">
                              Kết quả hiển thị trên Trình duyệt
                            </span>
                            <span className="font-mono text-[#475569]">
                              🔒 https://hocsinh.mindx.edu.vn/gioi-thieu-ban-than/index.html
                            </span>
                          </div>
                          <span className="text-[#475569]">Xem trực tiếp</span>
                        </div>
                        <iframe
                          title={`Xem trước HTML ${bIdx + 1}`}
                          sandbox=""
                          srcDoc={block.content}
                          className="w-full h-72 rounded-xl bg-white border border-[#CBD5E1]"
                        />
                      </div>
                    ) : undefined
                  }
                />
              );
            }

            // Text block: split by lines and render headings, tables, callouts, lists, and paragraphs cleanly
            const lines = block.content.split(/\r?\n/);
            const renderedNodes: React.ReactNode[] = [];

            for (let lIdx = 0; lIdx < lines.length; lIdx++) {
              const rawLine = lines[lIdx];
              const line = rawLine.trim();

              if (!line) {
                renderedNodes.push(<div key={lIdx} className="h-1" />);
                continue;
              }

              if (line === '---') {
                renderedNodes.push(<hr key={lIdx} className="border-[#CBD5E1] my-4" />);
                continue;
              }

              if (isTableRow(line) && lIdx + 1 < lines.length) {
                const headerCells = splitTableCells(line);
                const alignments = parseTableSeparator(lines[lIdx + 1], headerCells.length);
                if (alignments) {
                  const tableKey = `tbl-${lIdx}`;
                  const bodyRows: string[][] = [];
                  lIdx += 2;
                  while (lIdx < lines.length && isTableRow(lines[lIdx].trim())) {
                    bodyRows.push(splitTableCells(lines[lIdx].trim()));
                    lIdx++;
                  }
                  lIdx--;

                  renderedNodes.push(
                    <div
                      key={tableKey}
                      className="my-3 overflow-x-auto rounded-2xl border border-[#CBD5E1] bg-white"
                    >
                      <table className="w-full min-w-[520px] border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#F1F5F9] border-b border-[#CBD5E1] text-[#0F172A]">
                            {headerCells.map((hCell, cIdx) => (
                              <th
                                key={cIdx}
                                className={`px-4 py-3 font-bold ${
                                  alignments[cIdx] === 'center'
                                    ? 'text-center'
                                    : alignments[cIdx] === 'right'
                                      ? 'text-right'
                                      : 'text-left'
                                }`}
                              >
                                {renderInlineWithBreaks(hCell)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#D5DDE8]">
                          {bodyRows.map((rowCells, rIdx) => (
                            <tr key={rIdx} className="hover:bg-[#F1F5F9] transition-colors align-top">
                              {headerCells.map((_, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-4 py-3 text-[#334155] leading-relaxed ${
                                    alignments[cIdx] === 'center'
                                      ? 'text-center'
                                      : alignments[cIdx] === 'right'
                                        ? 'text-right'
                                        : 'text-left'
                                  }`}
                                >
                                  {renderInlineWithBreaks(rowCells[cIdx] ?? '')}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                  continue;
                }
              }

              if (line.startsWith('# ')) {
                renderedNodes.push(
                  <div
                    key={lIdx}
                    className="pt-5 pb-2.5 border-b border-[#CBD5E1] flex items-center gap-2.5 text-base font-extrabold text-[#0F172A] tracking-tight"
                  >
                    <span className="w-1.5 h-5 rounded-full bg-[#B83227] inline-block shrink-0" />
                    <span>{renderInlineWithBreaks(line.slice(2))}</span>
                  </div>
                );
                continue;
              }

              if (line.startsWith('## ')) {
                renderedNodes.push(
                  <div
                    key={lIdx}
                    className="pt-4 pb-2 border-b border-[#D5DDE8] flex items-center gap-2.5 text-sm font-extrabold text-[#0F172A] tracking-tight"
                  >
                    <span className="w-1.5 h-4 rounded-full bg-[#B83227] inline-block shrink-0" />
                    <span>{renderInlineWithBreaks(line.slice(3))}</span>
                  </div>
                );
                continue;
              }

              if (line.startsWith('### ')) {
                renderedNodes.push(
                  <h3 key={lIdx} className="pt-2 font-extrabold text-[#0F172A] text-xs flex items-center gap-1.5">
                    <span className="text-[#B83227]">▸</span>
                    <span>{renderInlineWithBreaks(line.slice(4))}</span>
                  </h3>
                );
                continue;
              }

              if (line.startsWith('> ')) {
                renderedNodes.push(
                  <div
                    key={lIdx}
                    className="p-4 rounded-2xl bg-[#FEF3D6] border border-[#EFD07E] text-[#7D4E07] text-xs leading-relaxed"
                  >
                    {renderInlineWithBreaks(line.slice(2))}
                  </div>
                );
                continue;
              }

              if (line.startsWith('- ') || line.startsWith('* ')) {
                const isIndented = /^ {2,}[-*]\s+/.test(rawLine);
                renderedNodes.push(
                  <div key={lIdx} className={`flex items-start gap-2.5 ${isIndented ? 'pl-6' : 'pl-2'}`}>
                    <span className="text-[#B83227] font-bold mt-0.5">•</span>
                    <div className="flex-1">{renderInlineWithBreaks(line.slice(2))}</div>
                  </div>
                );
                continue;
              }

              const numMatch = line.match(/^(\d+)\.\s+(.*)$/);
              if (numMatch) {
                renderedNodes.push(
                  <div key={lIdx} className="flex items-start gap-2.5 pl-2">
                    <span className="px-1.5 py-0.5 rounded-md bg-[#FEECEB] text-[#B83227] border border-[#F5C2BE] font-mono font-bold text-[11px] shrink-0 mt-0.5">
                      {numMatch[1]}
                    </span>
                    <div className="flex-1">{renderInlineWithBreaks(numMatch[2])}</div>
                  </div>
                );
                continue;
              }

              renderedNodes.push(<p key={lIdx}>{renderInlineWithBreaks(line)}</p>);
            }

            return (
              <div key={bIdx} className="space-y-2.5 text-xs text-[#334155] leading-relaxed">
                {renderedNodes}
              </div>
            );
          })}
        </div>
      </div>

      {/* Quiz Section (if hasQuiz) */}
      {lesson.hasQuiz && (
        <div className="bg-white rounded-2xl border border-[#CBD5E1] p-6 sm:p-7 shadow-[0_2px_8px_rgba(15,23,42,0.06)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-extrabold text-base text-[#0F172A] tracking-tight">2. Trắc nghiệm Quiz (Yêu cầu đạt từ 70%)</span>
              {quizPassed ? (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8FAEF] text-[#0C5E3A] border border-[#9EE0BC]">
                  Đã đạt
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E]">
                  Chưa đạt
                </span>
              )}
            </div>
            <p className="text-xs text-[#334155]">
              Điểm cao nhất hiện tại:{' '}
              <strong className={quizPassed ? 'text-[#0C5E3A] font-extrabold' : 'text-[#0F172A] font-extrabold'}>
                {currentQuiz ? `${currentQuiz.highestScore}%` : 'Chưa làm'}
              </strong>{' '}
              {currentQuiz && `(Đã làm ${currentQuiz.attemptsCount} lần)`}
            </p>
          </div>

          <Link
            href={`/student/lessons/${lesson.id}/quiz`}
            className="px-5 py-2.5 bg-[#B83227] hover:bg-[#9E2A21] text-white font-semibold text-xs rounded-xl shadow-[0_2px_8px_rgba(184,50,39,0.2)] transition-all active:scale-[0.98] inline-flex items-center gap-2 self-start sm:self-auto shrink-0"
          >
            <span>{currentQuiz ? 'Làm lại Quiz' : 'Bắt đầu làm Quiz'}</span>
            <IconExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Practice Submission Section (if hasPractice) */}
      {lesson.hasPractice && (
        <div className="bg-white rounded-3xl border border-[#CBD5E1] p-6 sm:p-8 shadow-[0_2px_8px_rgba(15,23,42,0.06)] space-y-6">
          <div className="border-b border-[#CBD5E1] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-base font-extrabold text-[#0F172A] tracking-tight">
                {lesson.hasQuiz ? '3. Nộp bài thực hành' : '2. Nộp bài thực hành'}
              </h2>
              <p className="text-xs text-[#334155]">
                Chế độ bài học:{' '}
                <strong className="text-[#0F172A] font-semibold">
                  {lesson.practiceMode === 'file_allowed'
                    ? 'Nộp qua đường link hoặc tải tệp bài làm lên hệ thống'
                    : 'Chỉ nhận liên kết ngoài (URL)'}
                </strong>
              </p>
            </div>

            {/* Current Practice Status */}
            <div className="self-start sm:self-auto">
              {currentSub ? (
                currentSub.status === 'approved' ? (
                  <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#E8FAEF] text-[#0C5E3A] border border-[#9EE0BC] inline-flex items-center gap-1.5">
                    <IconCheckCircle className="w-3.5 h-3.5" />
                    <span>Bài thực hành: ĐẠT</span>
                  </span>
                ) : currentSub.status === 'needs_revision' ? (
                  <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#FEECEB] text-[#A51D14] border border-[#F5B7B1] inline-flex items-center gap-1.5">
                    <IconAlertCircle className="w-3.5 h-3.5" />
                    <span>Cần làm lại theo góp ý</span>
                  </span>
                ) : (
                  <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E] inline-flex items-center gap-1.5">
                    <IconClock className="w-3.5 h-3.5" />
                    <span>Đang chờ giáo viên chấm</span>
                  </span>
                )
              ) : (
                <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#F3F4F6] text-[#475569] border border-[#CBD5E1]">
                  Chưa nộp bài
                </span>
              )}
            </div>
          </div>

          {/* Current Submission Display & Teacher Feedback */}
          {currentSub && (
            <div className="p-5 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1] space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#0F172A]">Bài đã nộp lần gần nhất:</span>
                <span className="text-[#475569] font-mono">
                  {new Date(currentSub.submittedAt).toLocaleString('vi-VN')}
                </span>
              </div>

              <div className="p-3.5 bg-white rounded-xl border border-[#CBD5E1] flex items-center justify-between gap-2">
                <span className="font-mono text-[#0F172A] font-semibold truncate">
                  {currentSub.type === 'file' ? (currentSub.content.split('/').pop() || currentSub.content) : currentSub.content}
                </span>
                {currentSub.type === 'link' ? (
                  <a
                    href={currentSub.content}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#B83227] hover:text-[#9E2A21] hover:underline font-semibold shrink-0 flex items-center gap-1"
                  >
                    <span>Mở link</span>
                    <IconExternalLink className="w-3 h-3" />
                  </a>
                ) : currentSub.type === 'text' ? (
                  <span className="text-[#475569] font-semibold shrink-0">
                    Bài nộp văn bản
                  </span>
                ) : (
                  <a
                    href={`/api/m3/file?path=${encodeURIComponent(currentSub.content)}`}
                    download
                    className="text-[#B83227] hover:text-[#9E2A21] hover:underline font-semibold shrink-0 flex items-center gap-1"
                  >
                    <span>Tải tệp</span>
                    <IconDownload className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {currentSub.teacherFeedback && (
                <div className="p-4 bg-[#E8F0FE] border border-[#BBD0FA] rounded-xl text-[#0F172A] space-y-1">
                  <span className="font-bold block text-[#2F54C6]">Nhận xét của Giáo viên:</span>
                  <p className="italic text-[#2F50B5] leading-relaxed">&ldquo;{currentSub.teacherFeedback}&rdquo;</p>
                </div>
              )}
            </div>
          )}

          {/* Practice Submission Form or Locked Warning */}
          {currentSub && currentSub.status === 'approved' && !currentSub.canResubmit ? (
            /* BLOCKED from resubmitting approved task */
            <div className="p-5 bg-[#FEF3D6] border border-[#EFD07E] rounded-2xl text-xs space-y-2">
              <div className="font-bold text-[#7D4E07] flex items-center gap-2">
                <IconLock className="w-4 h-4 text-[#7D4E07]" />
                <span>BÀI LÀM ĐÃ ĐƯỢC DUYỆT ĐẠT — KHÓA QUYỀN NỘP LẠI</span>
              </div>
              <p className="text-[#7D4E07] leading-relaxed">
                Bài thực hành của bạn đã được giáo viên đánh giá Đạt. Để bảo vệ dữ liệu kết quả, hệ thống không
                cho phép tự ý nộp đè bài mới. Nếu có nhu cầu bổ sung hoặc làm lại, bạn vui lòng nhờ Giáo viên
                phụ trách bấm <strong>&ldquo;Mở lại quyền nộp bài&rdquo;</strong> trên trang chấm bài của giáo viên.
              </p>
            </div>
          ) : (
            /* Allowed to submit or resubmit */
            <form onSubmit={handleSubmitPractice} className="space-y-4 text-xs">
              <span className="font-bold text-[#0F172A] block text-sm">
                {currentSub ? 'Gửi bài nộp thay thế:' : 'Điền thông tin nộp bài:'}
              </span>

              {/* Toggle Mode: Link vs File (if allowed) */}
              {lesson.practiceMode === 'file_allowed' ? (
                <div className="inline-flex p-1 rounded-xl bg-[#F3F4F6] border border-[#CBD5E1] text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setSubmissionType('link')}
                    className={`py-2 px-4 rounded-lg transition-all cursor-pointer ${
                      submissionType === 'link'
                        ? 'bg-[#B83227] text-white shadow-sm'
                        : 'text-[#334155] hover:text-[#0F172A]'
                    }`}
                  >
                    Nộp đường link
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmissionType('file')}
                    className={`py-2 px-4 rounded-lg transition-all cursor-pointer ${
                      submissionType === 'file'
                        ? 'bg-[#B83227] text-white shadow-sm'
                        : 'text-[#334155] hover:text-[#0F172A]'
                    }`}
                  >
                    Tải tệp (&lt;= 2MB)
                  </button>
                </div>
              ) : null}

              {/* Link Input */}
              {submissionType === 'link' ? (
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1.5">
                    Đường dẫn bài làm (GitHub, Scratch, Drive, CodePen...):
                  </label>
                  <input
                    type="url"
                    required
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-4 py-3 bg-white border border-[#CBD5E1] rounded-xl font-mono text-[#0F172A] placeholder:text-[#475569] focus:outline-none focus:border-[#B83227] focus:ring-4 focus:ring-[#B83227]/10 transition-all"
                  />
                </div>
              ) : (
                /* Real File Input (Max 2MB) */
                <div className="space-y-2">
                  <label className="block font-semibold text-[#0F172A]">
                    Chọn tệp bài làm từ máy tính (Tối đa 2 MB):
                  </label>

                  <div className="p-6 border-2 border-dashed border-[#CBD5E1] hover:border-[#F5C2BE] rounded-2xl text-center bg-[#F1F5F9] space-y-3 transition-colors">
                    <div className="w-12 h-12 rounded-2xl bg-[#FEECEB] text-[#B83227] border border-[#F5C2BE] flex items-center justify-center mx-auto">
                      <IconUpload className="w-6 h-6" />
                    </div>
                    <div>
                      <input
                        type="file"
                        accept=".zip,.pdf,.png,.jpg,.jpeg,.webp,.txt,.py,.js,.html,.css,.json,.md,.sb3"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setSelectedFile(file);
                            setFileName(file.name);
                            setFileSize(file.size);
                          } else {
                            setSelectedFile(null);
                            setFileName('');
                            setFileSize(0);
                          }
                        }}
                        className="block w-full max-w-sm mx-auto text-xs text-[#334155] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border file:border-[#F5C2BE] file:text-xs file:font-semibold file:bg-[#FEECEB] file:text-[#B83227] hover:file:bg-[#B83227] hover:file:text-white file:transition-colors cursor-pointer"
                      />
                    </div>
                    <span className="text-[#475569] block text-xs">
                      {selectedFile
                        ? `Đã chọn: ${selectedFile.name} (${Math.round(selectedFile.size / 1024)} KB)`
                        : 'Hỗ trợ tệp ZIP, PDF, ảnh, Scratch (.sb3) hoặc tệp mã nguồn (.py, .html, .js...)'}
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="block font-semibold text-[#0F172A] mb-1.5">
                  Ghi chú gửi thầy cô (Tùy chọn):
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ví dụ: Em đã sửa lại hàm quay động cơ theo nhận xét lần trước."
                  className="w-full px-4 py-3 bg-white border border-[#CBD5E1] rounded-xl text-[#0F172A] placeholder:text-[#475569] focus:outline-none focus:border-[#B83227] focus:ring-4 focus:ring-[#B83227]/10 transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 bg-[#B83227] hover:bg-[#9E2A21] disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-[0_2px_8px_rgba(184,50,39,0.22)] transition-all active:scale-[0.98] flex items-center gap-2 cursor-pointer"
              >
                {isSubmitting && <IconRefreshCw className="w-4 h-4 animate-spin" />}
                <span>Gửi bài nộp</span>
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
