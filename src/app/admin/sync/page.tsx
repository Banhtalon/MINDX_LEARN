'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import type { TeachingAggregatePreview, TeachingMultiPageFixture, TeachingSyncDiffReport } from '@/lib/teaching-sync';
import {
  IconRefreshCw,
  IconShield,
  IconCheckCircle,
  IconAlertCircle,
  IconDatabase,
  IconAlertTriangle,
  IconCheck,
  IconX,
  IconLock,
} from '@/components/icons';

const M6_REAL_SYNC_BOOKMARKLET_HREF =
  "javascript:(function(){if(location.origin!=='https://teachingmindx.top'||!/\\/hocsinh\\.php$/i.test(location.pathname)){alert('Vui lòng mở trang https://teachingmindx.top/hocsinh.php đã đăng nhập rồi bấm lại dấu trang này.');return;}var clsInput=prompt('Nhập mã lớp cần đồng bộ nhanh (VD: VT-JSB16, VT-JSA15...) hoặc ĐỂ TRỐNG rồi bấm OK để đọc toàn bộ các lớp:','VT-JSB16');if(clsInput===null)return;var targetCls=clsInput.trim().toUpperCase();var pages=[],start=0,len=15,pageIdx=0;(async function(){try{if(targetCls){var r1=await fetch('/hocsinh.php?get_students_of_class=1&class_code='+encodeURIComponent(targetCls),{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}});if(!r1.ok)throw new Error('HTTP '+r1.status);var arr=await r1.json();if(!Array.isArray(arr))throw new Error('Phản hồi lớp '+targetCls+' không phải danh sách hợp lệ');var rows=arr.map(function(x){var sid=(x&&(typeof x.id==='string'||typeof x.id==='number'))?String(x.id).trim():'';var nm=(x&&typeof x.student_name==='string'&&x.student_name.trim())?x.student_name:((x&&typeof x.full_name==='string'&&x.full_name.trim())?x.full_name:'');var st=(x&&typeof x.status==='string'&&x.status.trim())?x.status:'Chưa rõ trạng thái';if(!sid||!nm)throw new Error('Bản ghi học sinh thiếu mã ID hoặc họ tên');return {id:sid,student_name:nm,class_code:x.class_code||targetCls,status:st,class_status:x.class_status||'Running'};});var singleLen=Math.max(15,rows.length||15);var snap1={pageLength:singleLen,snapshotVersion:new Date().toISOString(),targetClassCode:targetCls,pages:[{draw:1,recordsTotal:rows.length,recordsFiltered:rows.length,data:rows}]};if(window.opener&&!window.opener.closed){try{window.opener.postMessage({type:'MINDX_TEACHING_SNAPSHOT_M6',snapshot:snap1},'*');}catch(e){}}var b1=new Blob([JSON.stringify(snap1,null,2)],{type:'application/json'});var a1=new Blob?document.createElement('a'):null;a1.href=URL.createObjectURL(b1);a1.download='teaching-snapshot-'+targetCls.toLowerCase()+'.json';document.body.appendChild(a1);a1.click();setTimeout(function(){a1.remove();},500);alert('Đã đọc xong lớp '+targetCls+' ('+rows.length+' học sinh) và tải tệp! Hãy quay lại tab MindX Learn để xem trước & xác nhận áp dụng.');return;}while(pageIdx<500){var draw=pageIdx+1;var r=await fetch('/hocsinh.php?datatable=students&draw='+draw+'&start='+start+'&length='+len,{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}});if(!r.ok)throw new Error('HTTP '+r.status);var j=await r.json();if(!j||!Array.isArray(j.data))throw new Error('Phản hồi không phải JSON DataTables');pages.push(j);start+=j.data.length;pageIdx++;if(start>=(j.recordsFiltered||0)||j.data.length===0)break;}var snap={pageLength:len,snapshotVersion:new Date().toISOString(),pages:pages};if(window.opener&&!window.opener.closed){try{window.opener.postMessage({type:'MINDX_TEACHING_SNAPSHOT_M6',snapshot:snap},'*');}catch(e){}}var b=new Blob([JSON.stringify(snap,null,2)],{type:'application/json'});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='teaching-snapshot.json';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();},500);alert('Đã đọc xong '+pages.length+' trang từ Teaching và tải tệp teaching-snapshot.json! Hãy quay lại tab MindX Learn để xem trước & xác nhận áp dụng.');}catch(err){alert('Không thể đọc danh sách từ Teaching: '+(err&&err.message?err.message:err));}})();})();";

type ScenarioKey =
  | 'valid_multipage'
  | 'class_transfer_id_check'
  | 'session_expired_mid_pagination'
  | 'total_changed_between_pages'
  | 'draw_mismatch'
  | 'last_page_mismatch'
  | 'duplicate_id_across_pages'
  | 'missing_id_on_page'
  | 'malformed_structure';

export default function AdminSyncPage() {
  const router = useRouter();
  const {
    currentUser,
    classes,
    students,
    isLiveMode,
    previewTeachingSync,
    applyTeachingSync,
    resetTeachingFixtureSync,
  } = useStore();

  const [activeTab, setActiveTab] = useState<'mock_fixture' | 'real_source'>(
    isLiveMode ? 'real_source' : 'mock_fixture'
  );
  const [robFilterMode, setRobFilterMode] = useState<'include_rob' | 'exclude_rob'>('include_rob');
  const [selectedScenario, setSelectedScenario] = useState<ScenarioKey>('valid_multipage');

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingSampleAggregate, setIsLoadingSampleAggregate] = useState(false);
  const [isApplyingSync, setIsApplyingSync] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);

  const [isLoadingRealPreview, setIsLoadingRealPreview] = useState(false);
  const [isApplyingRealSync, setIsApplyingRealSync] = useState(false);
  const [realFilterMode, setRealFilterMode] = useState<'all_classes' | 'include_rob'>('all_classes');
  const [realTargetClassCode, setRealTargetClassCode] = useState<string>('');
  const [realDiffReport, setRealDiffReport] = useState<TeachingSyncDiffReport | null>(null);
  const [realAbortError, setRealAbortError] = useState<{
    code: string;
    message: string;
    failedAtPage?: number;
    pagesRead?: number;
  } | null>(null);
  const [realStatusMessage, setRealStatusMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [realSnapshotSourceLabel, setRealSnapshotSourceLabel] = useState<string | null>(null);
  const realPreviewReqSeqRef = useRef<number>(0);
  const lastRealSnapshotRef = useRef<{ payload: any; label: string } | null>(null);

  const previewReqSeqRef = useRef<number>(0);
  const sampleAggregateReqSeqRef = useRef<number>(0);
  const inFlightMutationRef = useRef<'apply' | 'reset' | 'apply_real' | null>(null);
  const robFilterModeRef = useRef<'include_rob' | 'exclude_rob'>('include_rob');
  const isMutating = isApplyingSync || isResetting || isApplyingRealSync;

  const [diffReport, setDiffReport] = useState<TeachingSyncDiffReport | null>(null);
  const [sampleAggregatePreview, setSampleAggregatePreview] = useState<TeachingAggregatePreview | null>(null);
  const [abortError, setAbortError] = useState<{
    code: string;
    message: string;
    failedAtPage?: number;
    pagesRead?: number;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [liveProbeResult, setLiveProbeResult] = useState<{
    code: string;
    title: string;
    message: string;
    timestamp: string;
  } | null>(null);

  const handleRealSnapshotPreview = async (
    snapshotPayload: any,
    sourceLabel: string,
    overrideFilterMode?: 'all_classes' | 'include_rob',
    overrideTargetCode?: string
  ) => {
    if (inFlightMutationRef.current !== null || isApplyingRealSync || isApplyingSync || isResetting) return;
    lastRealSnapshotRef.current = { payload: snapshotPayload, label: sourceLabel };
    const effectiveMode = overrideFilterMode ?? realFilterMode;
    const effectiveTargetCode = (
      overrideTargetCode !== undefined
        ? overrideTargetCode
        : realTargetClassCode ||
          (!Array.isArray(snapshotPayload) && typeof snapshotPayload?.targetClassCode === 'string'
            ? snapshotPayload.targetClassCode
            : '')
    ).trim();

    const reqSeq = ++realPreviewReqSeqRef.current;
    setIsLoadingRealPreview(true);
    setRealSnapshotSourceLabel(sourceLabel);
    setRealStatusMessage(null);
    setRealAbortError(null);
    setRealDiffReport(null);

    try {
      const result = await previewTeachingSync(snapshotPayload, {
        robFilterMode: effectiveMode,
        targetClassCode: effectiveTargetCode,
        sourceMode: 'real_teaching_sync',
      });
      if (realPreviewReqSeqRef.current !== reqSeq || inFlightMutationRef.current !== null) return;
      setIsLoadingRealPreview(false);

      if (!result.success || result.aborted || !result.report) {
        setRealDiffReport(null);
        setRealAbortError({
          code: result.code || 'SYNC_ABORTED',
          message:
            result.message ||
            'Lượt đọc phân trang DataTables không hợp lệ. Đã hủy toàn bộ lượt đọc, không áp dụng một phần dữ liệu.',
          failedAtPage: result.failedAtPage,
          pagesRead: result.pagesRead,
        });
        return;
      }

      setRealAbortError(null);
      setRealDiffReport(result.report);
      setRealStatusMessage({
        text: `Đã đọc và kiểm tra xong ${result.report.pagination.pagesRead} trang dữ liệu từ ${sourceLabel} (${result.report.pagination.recordsFiltered}/${result.report.pagination.recordsTotal} dòng). Phát hiện +${result.report.counts.addedCount} học sinh mới, ${result.report.counts.updatedCount} cập nhật, ${result.report.counts.unchangedCount} giữ nguyên, ${result.report.counts.needsReviewCount} cần Admin đối chiếu, ${result.report.counts.ignoredCount} bỏ qua.`,
        isError: false,
      });
    } catch {
      if (realPreviewReqSeqRef.current !== reqSeq || inFlightMutationRef.current !== null) return;
      setIsLoadingRealPreview(false);
      setRealDiffReport(null);
      setRealStatusMessage({
        text: 'Không thể xử lý tệp Snapshot Teaching. Vui lòng kiểm tra lại tệp .json tải từ dấu trang.',
        isError: true,
      });
    }
  };

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (
        event.data &&
        typeof event.data === 'object' &&
        event.data.type === 'MINDX_TEACHING_SNAPSHOT_M6' &&
        event.data.snapshot
      ) {
        setActiveTab('real_source');
        void handleRealSnapshotPreview(event.data.snapshot, 'Phiên Teaching trực tiếp (Dấu trang 1-chạm)');
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  });

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white rounded-3xl border border-[#E5E7EB] shadow-[0_1px_2px_rgba(24,28,36,0.04)]">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F] flex items-center justify-center mx-auto mb-4">
          <IconAlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-extrabold text-[#181C24] tracking-tight mb-2">Quyền truy cập hạn chế</h2>
        <p className="text-xs text-[#525866] mb-6 leading-relaxed">
          Chỉ có Admin mới có quyền truy cập trang đồng bộ danh sách học sinh.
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

  const loadScenarioFixture = async (
    scenarioKey: ScenarioKey,
    overrideRobMode?: 'include_rob' | 'exclude_rob'
  ) => {
    if (inFlightMutationRef.current !== null || isApplyingSync || isResetting) return;
    const reqSeq = ++previewReqSeqRef.current;
    setIsConfirmingReset(false);
    setIsLoading(true);
    setSelectedScenario(scenarioKey);
    setStatusMessage(null);
    setAbortError(null);
    setDiffReport(null);

    const effectiveRobMode = overrideRobMode ?? robFilterModeRef.current;

    try {
      const res = await fetch('/fixtures/teaching_mock.json', { cache: 'no-store' });
      if (previewReqSeqRef.current !== reqSeq || inFlightMutationRef.current !== null) return;

      const rootFixture: TeachingMultiPageFixture = await res.json();
      if (previewReqSeqRef.current !== reqSeq || inFlightMutationRef.current !== null) return;

      const targetPayload =
        scenarioKey === 'valid_multipage'
          ? rootFixture
          : rootFixture.scenarios?.[scenarioKey] || rootFixture;

      const result = await previewTeachingSync(targetPayload, {
        robFilterMode: effectiveRobMode,
        sourceMode: 'synthetic_fixture',
      });
      if (previewReqSeqRef.current !== reqSeq || inFlightMutationRef.current !== null) return;

      setIsLoading(false);

      if (!result.success || result.aborted || !result.report) {
        setDiffReport(null);
        setAbortError({
          code: result.code || 'SYNC_ABORTED',
          message:
            result.message ||
            'Lượt đọc phân trang DataTables không hợp lệ. Đã hủy toàn bộ lượt đọc, không áp dụng một phần dữ liệu.',
          failedAtPage: result.failedAtPage,
          pagesRead: result.pagesRead,
        });
        return;
      }

      setAbortError(null);
      setDiffReport(result.report);
      setStatusMessage({
        text: `Đã đọc và xác thực toàn bộ ${result.report.pagination.pagesRead} trang DataTables (${result.report.pagination.recordsFiltered}/${result.report.pagination.recordsTotal} bản ghi, trang cuối ${result.report.pagination.lastPageRowCount} dòng). Phát hiện +${result.report.counts.addedCount} thêm mới, ${result.report.counts.updatedCount} cập nhật, ${result.report.counts.unchangedCount} giữ nguyên, ${result.report.counts.needsReviewCount} cần Admin đối chiếu, ${result.report.counts.ignoredCount} bỏ qua.`,
        isError: false,
      });
    } catch {
      if (previewReqSeqRef.current !== reqSeq || inFlightMutationRef.current !== null) return;
      setIsLoading(false);
      setDiffReport(null);
      setStatusMessage({
        text: 'Lỗi tải tệp fixture mẫu từ /fixtures/teaching_mock.json.',
        isError: true,
      });
    }
  };

  const handleRobFilterModeChange = (nextMode: 'include_rob' | 'exclude_rob') => {
    if (inFlightMutationRef.current !== null || isApplyingSync || isResetting) return;
    if (robFilterModeRef.current === nextMode && robFilterMode === nextMode) return;
    robFilterModeRef.current = nextMode;
    setRobFilterMode(nextMode);
    if (isLoading || diffReport || abortError) {
      void loadScenarioFixture(selectedScenario, nextMode);
    } else {
      ++previewReqSeqRef.current;
    }
  };

  const handleCancelPreview = () => {
    if (inFlightMutationRef.current !== null || isApplyingSync || isResetting) return;
    ++previewReqSeqRef.current;
    setIsLoading(false);
    setDiffReport(null);
    setAbortError(null);
    setStatusMessage({
      text: 'Đã hủy xem trước đồng bộ. Không có bất kỳ thay đổi nào được áp dụng vào TEST.',
      isError: false,
    });
  };

  const handleApplySync = async () => {
    if (
      !diffReport ||
      abortError ||
      isLoading ||
      isApplyingSync ||
      isResetting ||
      inFlightMutationRef.current !== null
    ) {
      return;
    }
    if (diffReport.robFilterMode !== robFilterModeRef.current) {
      setStatusMessage({
        text: 'Chế độ lọc ROB đã thay đổi so với bản xem trước hiện tại. Vui lòng đọc lại xem trước trước khi áp dụng.',
        isError: true,
      });
      return;
    }
    inFlightMutationRef.current = 'apply';
    ++previewReqSeqRef.current;
    setIsConfirmingReset(false);
    setIsApplyingSync(true);
    try {
      const res = await applyTeachingSync(diffReport);
      if (res.success) {
        setStatusMessage({
          text: `${res.message} (Bạn có thể bấm "Đọc toàn bộ phân trang Fixture & Xem trước" lần nữa để kiểm chứng tính lặp lại an toàn: chạy lại không tạo bản ghi trùng).`,
          isError: false,
        });
        setDiffReport(null);
      } else {
        setStatusMessage({ text: res.message, isError: true });
      }
    } finally {
      inFlightMutationRef.current = null;
      setIsApplyingSync(false);
    }
  };

  const handleRequestResetSandbox = () => {
    if (isResetting || isApplyingSync || inFlightMutationRef.current !== null) return;
    setIsConfirmingReset(true);
  };

  const handleCancelResetSandbox = () => {
    if (isResetting || isApplyingSync || inFlightMutationRef.current !== null) return;
    setIsConfirmingReset(false);
  };

  const handleResetSandbox = async () => {
    if (isResetting || isApplyingSync || inFlightMutationRef.current !== null) return;
    inFlightMutationRef.current = 'reset';
    ++previewReqSeqRef.current;
    setIsConfirmingReset(false);
    setIsLoading(false);
    setIsResetting(true);
    try {
      const res = await resetTeachingFixtureSync();
      setDiffReport(null);
      setAbortError(null);
      setStatusMessage({
        text: res.message,
        isError: !res.success,
      });
    } finally {
      inFlightMutationRef.current = null;
      setIsResetting(false);
    }
  };

  const handleProbeDirectCrossOriginTeaching = () => {
    setLiveProbeResult(null);
    const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
    const teachingOrigin = 'https://teachingmindx.top';

    if (currentOrigin !== teachingOrigin) {
      setLiveProbeResult({
        code: 'DIFFERENT_ORIGIN_DIRECT_READ_NOT_ATTEMPTED',
        title: 'Khác nguồn — chưa thử kết nối trực tiếp',
        message: `Ứng dụng đang chạy tại nguồn "${currentOrigin}" khác với nguồn "${teachingOrigin}". Hệ thống chỉ đối chiếu nguồn hiện tại và không tự phát yêu cầu mạng khác nguồn sang Teaching (chưa thử kết nối trực tiếp, không khẳng định đã bị CORS chặn). Vui lòng dùng Tiện ích Dấu trang Cục bộ ở Bước 2 ngay trên tab Teaching đã đăng nhập của Owner.`,
        timestamp: new Date().toISOString(),
      });
      return;
    }
  };

  const handlePreviewAggregateOnlyDemo = async () => {
    const reqSeq = ++sampleAggregateReqSeqRef.current;
    setIsLoadingSampleAggregate(true);
    try {
      const res = await fetch('/fixtures/teaching_mock.json', { cache: 'no-store' });
      if (sampleAggregateReqSeqRef.current !== reqSeq) return;
      const rootFixture: TeachingMultiPageFixture = await res.json();
      if (sampleAggregateReqSeqRef.current !== reqSeq) return;
      const previewRes = await previewTeachingSync(rootFixture, {
        robFilterMode: 'include_rob',
        sourceMode: 'real_teaching_preview',
      });
      if (sampleAggregateReqSeqRef.current !== reqSeq) return;
      setIsLoadingSampleAggregate(false);
      if (previewRes.aggregatePreview) {
        setSampleAggregatePreview(previewRes.aggregatePreview);
      }
    } catch {
      if (sampleAggregateReqSeqRef.current !== reqSeq) return;
      setIsLoadingSampleAggregate(false);
    }
  };

  const handleRealSnapshotFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await handleRealSnapshotPreview(parsed, `tệp "${file.name}"`);
    } catch {
      setRealDiffReport(null);
      setRealAbortError(null);
      setRealStatusMessage({
        text: `Tệp "${file.name}" không phải là định dạng JSON Snapshot hợp lệ từ Teaching.`,
        isError: true,
      });
    }
  };

  const handleCancelRealPreview = () => {
    if (inFlightMutationRef.current !== null || isApplyingRealSync || isApplyingSync || isResetting) return;
    ++realPreviewReqSeqRef.current;
    setIsLoadingRealPreview(false);
    setRealDiffReport(null);
    setRealAbortError(null);
    setRealStatusMessage({
      text: 'Đã hủy xem trước danh sách thật. Không có thay đổi nào được áp dụng vào hệ thống.',
      isError: false,
    });
  };

  const handleApplyRealSync = async () => {
    if (
      !realDiffReport ||
      realAbortError ||
      isLoadingRealPreview ||
      isApplyingRealSync ||
      isApplyingSync ||
      isResetting ||
      inFlightMutationRef.current !== null
    ) {
      return;
    }
    inFlightMutationRef.current = 'apply_real';
    ++realPreviewReqSeqRef.current;
    setIsApplyingRealSync(true);
    try {
      const res = await applyTeachingSync(realDiffReport);
      if (res.success) {
        setRealStatusMessage({
          text: res.message,
          isError: false,
        });
        setRealDiffReport(null);
      } else {
        setRealStatusMessage({
          text: res.message,
          isError: true,
        });
      }
    } finally {
      inFlightMutationRef.current = null;
      setIsApplyingRealSync(false);
    }
  };

  const activeStudentsCount = students.filter((s) => s.status === 'active').length;
  const transferredStudentsCount = students.filter((s) => s.status === 'transferred').length;
  const archivedStudentsCount = students.filter((s) => s.status === 'archived').length;

  return (
    <div className="space-y-6">
      {/* Title & Current Roster Summary Card */}
      <div className="bg-white rounded-3xl border border-[#E5E7EB] p-6 sm:p-8 shadow-[0_1px_2px_rgba(24,28,36,0.04)] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#F6F7F9] text-[#1F2430] border border-[#E5E7EB]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B83227]" />
            <span>Quản trị Đồng bộ (Admin)</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#181C24] tracking-tight">
            Đồng bộ Danh sách Học sinh từ Teaching MindX
          </h1>
          <p className="text-xs sm:text-[13px] text-[#525866] max-w-2xl leading-relaxed">
            Cập nhật danh sách lớp học (Lập trình JSB/JSA/JSI/CSB/CSA/CSI, C4K, PT &amp; Robotics) và học sinh đang học từ Teaching MindX, có bước xem trước trước khi lưu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3.5 bg-[#F6F7F9] border border-[#E5E7EB] rounded-2xl px-4 py-3 text-xs shrink-0">
          <div>
            <span className="text-[#6B7280] block text-[11px] font-medium">Danh sách hiện có trên hệ thống:</span>
            <span className="font-extrabold text-[#181C24]">
              {classes.length} lớp • {students.length} học sinh ({activeStudentsCount} đang học, {transferredStudentsCount} chuyển lớp, {archivedStudentsCount} lưu trữ)
            </span>
          </div>
          {!isLiveMode && (
            <button
              type="button"
              disabled={isMutating}
              onClick={handleRequestResetSandbox}
              className="px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#FAFBFC] disabled:opacity-50 text-[#181C24] font-semibold text-xs transition-all cursor-pointer"
            >
              {isResetting ? 'Đang khôi phục...' : '↺ Khôi phục dữ liệu mẫu ban đầu'}
            </button>
          )}
        </div>
      </div>

      {isConfirmingReset && (
        <div
          role="alertdialog"
          aria-label="Xác nhận khôi phục dữ liệu mẫu ban đầu"
          className="p-5 rounded-2xl bg-[#FEF7E6] border border-[#F6DF9F] text-[#8F5B0A] text-xs space-y-3 shadow-[0_1px_2px_rgba(24,28,36,0.04)]"
        >
          <div className="font-extrabold text-[#8F5B0A] text-sm">
            ⚠ Xác nhận khôi phục dữ liệu mẫu ban đầu trên TEST
          </div>
          <p className="leading-relaxed text-[#8F5B0A]">
            Thao tác này sẽ xóa toàn bộ học sinh và lớp học mới đồng bộ từ fixture Mốc 4, khôi phục họ tên gốc trước đồng bộ và xóa vĩnh viễn các kết quả trắc nghiệm, bài nộp thực hành cùng tệp đã tải lên của học sinh đồng bộ Mốc 4 (không thể hoàn tác).
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={isMutating}
              onClick={handleResetSandbox}
              className="px-4 py-2 rounded-xl bg-[#B83227] hover:bg-[#9E2A21] disabled:opacity-50 text-white font-semibold text-xs transition-all active:scale-[0.98] cursor-pointer"
            >
              Xác nhận Khôi phục TEST
            </button>
            <button
              type="button"
              disabled={isMutating}
              onClick={handleCancelResetSandbox}
              className="px-4 py-2 rounded-xl border border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F6F7F9] disabled:opacity-50 text-[#181C24] font-semibold text-xs transition-all cursor-pointer"
            >
              Hủy khôi phục
            </button>
          </div>
        </div>
      )}

      {/* Segmented Source Selector Tab (shown in test/sandbox mode) */}
      {!isLiveMode && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 p-1.5 bg-[#F6F7F9] border border-[#E5E7EB] rounded-2xl">
          <button
            type="button"
            disabled={isMutating}
            onClick={() => {
              if (isMutating) return;
              setActiveTab('mock_fixture');
              setStatusMessage(null);
            }}
            className={`py-3 px-4 rounded-xl text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer ${
              activeTab === 'mock_fixture'
                ? 'bg-white text-[#181C24] border border-[#E5E7EB] shadow-[0_1px_2px_rgba(24,28,36,0.06)]'
                : 'text-[#525866] hover:text-[#181C24]'
            }`}
          >
            1. Nguồn Dữ liệu giả TEST (Fixture DataTables Nhiều Trang — Áp dụng TEST)
          </button>
          <button
            type="button"
            disabled={isMutating}
            onClick={() => {
              if (isMutating) return;
              setActiveTab('real_source');
              setStatusMessage(null);
            }}
            className={`py-3 px-4 rounded-xl text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer ${
              activeTab === 'real_source'
                ? 'bg-[#1F2430] text-white shadow-[0_1px_2px_rgba(24,28,36,0.08)]'
                : 'text-[#525866] hover:text-[#181C24]'
            }`}
          >
            2. Nguồn Teaching MindX Thật (Xem trước Tổng hợp &amp; Đồng bộ Snapshot)
          </button>
        </div>
      )}

      {/* TAB 1: Multi-Page Synthetic Fixture Preview & TEST Apply */}
      {activeTab === 'mock_fixture' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-[0_1px_2px_rgba(24,28,36,0.04)] space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-extrabold text-[#181C24] tracking-tight">
                  Kiểm chứng phân trang DataTables & Đối chiếu danh sách trên bộ Fixture giả TEST
                </h3>
                <p className="text-xs text-[#525866] mt-1 leading-relaxed">
                  Đọc tuần tự từng trang theo{' '}
                  <code className="font-mono text-[#3B62D6] bg-[#EEF3FE] px-1.5 py-0.5 rounded font-semibold">
                    length=15
                  </code>{' '}
                  và{' '}
                  <code className="font-mono text-[#3B62D6] bg-[#EEF3FE] px-1.5 py-0.5 rounded font-semibold">
                    recordsFiltered=35
                  </code>{' '}
                  (3 trang: 15 + 15 + 5 dòng cuối) từ{' '}
                  <code className="font-mono text-[#3B62D6] bg-[#EEF3FE] px-1.5 py-0.5 rounded font-semibold">
                    /public/fixtures/teaching_mock.json
                  </code>
                  . Tuyệt đối không dùng tên/mã học sinh thật.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isLoading || isMutating}
                  onClick={() => loadScenarioFixture('valid_multipage')}
                  className="px-5 py-2.5 bg-[#1F2430] hover:bg-[#11151C] disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] flex items-center gap-2 cursor-pointer"
                >
                  {isLoading ? <IconRefreshCw className="w-4 h-4 animate-spin" /> : <IconDatabase className="w-4 h-4" />}
                  <span>Đọc toàn bộ phân trang Fixture & Xem trước</span>
                </button>
              </div>
            </div>

            {/* Filter & Identity Options */}
            <div className="pt-4 border-t border-[#ECEEF2] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold text-[#181C24]">Chế độ lọc mã lớp ROB:</span>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="robFilterMode"
                    disabled={isMutating}
                    checked={robFilterMode === 'include_rob'}
                    onChange={() => handleRobFilterModeChange('include_rob')}
                    className="accent-[#1F2430]"
                  />
                  <span className="font-semibold text-[#181C24]">
                    Chỉ nhận lớp có mã ROB (không phân biệt hoa/thường)
                  </span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="robFilterMode"
                    disabled={isMutating}
                    checked={robFilterMode === 'exclude_rob'}
                    onChange={() => handleRobFilterModeChange('exclude_rob')}
                    className="accent-[#1F2430]"
                  />
                  <span className="text-[#525866]">
                    Đối chứng đảo ngược (Loại trừ ROB như bản thử HTML 13/10)
                  </span>
                </label>
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-[#FEF7E6] border border-[#F6DF9F] text-[#8F5B0A] font-semibold text-[11px]">
                Quy tắc đổi lớp & trùng tên: Luôn giữ ở Cần Admin đối chiếu (không tự gộp hay chuyển nhầm)
              </div>
            </div>

            {/* Scenario Test Buttons (Multi-page, Identity Conflict, Atomic Aborts) */}
            <div className="pt-4 border-t border-[#ECEEF2] space-y-2.5 text-xs">
              <div className="font-bold text-[#525866]">
                Bộ kịch bản kiểm tra bắt buộc Mốc 4 (Đủ trang, trang cuối, đổi lớp/trùng tên, mất phiên, sai cấu trúc):
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => loadScenarioFixture('valid_multipage')}
                  className={`px-3 py-1.5 rounded-xl font-semibold border transition-all disabled:opacity-50 cursor-pointer ${
                    selectedScenario === 'valid_multipage' && diffReport
                      ? 'bg-[#3B62D6] text-white border-[#3B62D6]'
                      : 'bg-[#EEF3FE] text-[#3B62D6] hover:bg-[#E1EAFC] border-[#CBD9FA]'
                  }`}
                >
                  ✓ Đủ 3 trang chuẩn (15+15+5 = 35 dòng)
                </button>
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => loadScenarioFixture('class_transfer_id_check')}
                  className={`px-3 py-1.5 rounded-xl font-semibold border transition-all disabled:opacity-50 cursor-pointer ${
                    selectedScenario === 'class_transfer_id_check' && diffReport
                      ? 'bg-[#5B38B5] text-white border-[#5B38B5]'
                      : 'bg-[#EFEAFD] text-[#5B38B5] hover:bg-[#E4DCFB] border-[#DDD3FA]'
                  }`}
                >
                  🔍 Kiểm chứng đổi lớp & Cùng tên khác mã ID
                </button>
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => loadScenarioFixture('session_expired_mid_pagination')}
                  className="px-3 py-1.5 rounded-xl bg-[#EFEAFD] text-[#5B38B5] hover:bg-[#E4DCFB] font-semibold border border-[#DDD3FA] disabled:opacity-50 transition-all cursor-pointer"
                >
                  ✕ Mất phiên ở Trang 2 (401/Login)
                </button>
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => loadScenarioFixture('total_changed_between_pages')}
                  className="px-3 py-1.5 rounded-xl bg-[#FEF7E6] text-[#8F5B0A] hover:bg-[#FDEEC9] font-semibold border border-[#F6DF9F] disabled:opacity-50 transition-all cursor-pointer"
                >
                  ✕ Tổng thay đổi giữa các trang
                </button>
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => loadScenarioFixture('draw_mismatch')}
                  className="px-3 py-1.5 rounded-xl bg-[#FEF7E6] text-[#8F5B0A] hover:bg-[#FDEEC9] font-semibold border border-[#F6DF9F] disabled:opacity-50 transition-all cursor-pointer"
                >
                  ✕ Sai lệch tham số Draw
                </button>
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => loadScenarioFixture('last_page_mismatch')}
                  className="px-3 py-1.5 rounded-xl bg-[#FEF2F2] text-[#B42318] hover:bg-[#FDE2E1] font-semibold border border-[#F8C9C5] disabled:opacity-50 transition-all cursor-pointer"
                >
                  ✕ Lệch số dòng Trang cuối
                </button>
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => loadScenarioFixture('duplicate_id_across_pages')}
                  className="px-3 py-1.5 rounded-xl bg-[#FEF2F2] text-[#B42318] hover:bg-[#FDE2E1] font-semibold border border-[#F8C9C5] disabled:opacity-50 transition-all cursor-pointer"
                >
                  ✕ Trùng mã ID học sinh
                </button>
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => loadScenarioFixture('missing_id_on_page')}
                  className="px-3 py-1.5 rounded-xl bg-[#FEF2F2] text-[#B42318] hover:bg-[#FDE2E1] font-semibold border border-[#F8C9C5] disabled:opacity-50 transition-all cursor-pointer"
                >
                  ✕ Thiếu mã ID học sinh
                </button>
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => loadScenarioFixture('malformed_structure')}
                  className="px-3 py-1.5 rounded-xl bg-[#FEF2F2] text-[#B42318] hover:bg-[#FDE2E1] font-semibold border border-[#F8C9C5] disabled:opacity-50 transition-all cursor-pointer"
                >
                  ✕ Sai cấu trúc dòng DataTables
                </button>
              </div>
            </div>
          </div>

          {/* Status Message Alert */}
          {statusMessage && (
            <div
              className={`p-4 rounded-2xl text-xs flex items-start gap-2.5 ${
                statusMessage.isError
                  ? 'bg-[#FEF2F2] border border-[#F8C9C5] text-[#B42318]'
                  : 'bg-[#ECFDF3] border border-[#BFEAD2] text-[#0F6B43]'
              }`}
            >
              {statusMessage.isError ? (
                <IconAlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#B42318]" />
              ) : (
                <IconCheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#0F6B43]" />
              )}
              <span className="font-semibold flex-1 leading-relaxed">{statusMessage.text}</span>
            </div>
          )}

          {/* Atomic Abort Alert */}
          {abortError && (
            <div
              role="alert"
              className="p-5 rounded-2xl bg-[#FEF2F2] border border-[#F8C9C5] text-[#B42318] text-xs space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-extrabold text-sm text-[#B42318]">
                  <IconAlertCircle className="w-5 h-5 shrink-0 text-[#B42318]" />
                  <span>HỦY TOÀN BỘ LƯỢT ĐỌC ({abortError.code}) — KHÔNG ÁP DỤNG MỘT PHẦN</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-lg bg-white text-[#B42318] border border-[#F8C9C5] font-mono font-bold text-[11px]">
                  partialApplied: false (0 bản ghi được ghi)
                </span>
              </div>
              <p className="leading-relaxed font-medium">{abortError.message}</p>
              <div className="pt-2.5 border-t border-[#F8C9C5] flex flex-wrap gap-4 text-[11px] text-[#B42318] font-semibold">
                <span>• Trang phát hiện lỗi: Trang {abortError.failedAtPage ?? 1}</span>
                <span>• Số trang trước đó đã bị hủy bỏ: {abortError.pagesRead ?? 0} trang</span>
                <span>• Cam kết toàn vẹn: Toàn bộ dữ liệu lớp và học sinh hiện tại được giữ nguyên 100%.</span>
              </div>
            </div>
          )}

          {/* Diff Preview Report */}
          {diffReport && !abortError && !isLoading && (
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_2px_rgba(24,28,36,0.04)] overflow-hidden space-y-6 p-6 sm:p-8">
              {/* Top Confirmation Bar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-4 border-b border-[#ECEEF2] gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-extrabold text-[#181C24] tracking-tight">
                      Báo cáo Xem trước Chênh lệch (Diff Preview Mốc 4)
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEF3FE] text-[#3B62D6] border border-[#CBD9FA]">
                      Đã đọc đủ {diffReport.pagination.pagesRead} trang ({diffReport.pagination.recordsFiltered}/{diffReport.pagination.recordsTotal} dòng)
                    </span>
                  </div>
                  <p className="text-xs text-[#525866] mt-1">
                    Kiểm tra kỹ danh sách thêm mới, cập nhật và các trường hợp cần Admin đối chiếu trước khi xác nhận áp dụng vào TEST.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={handleCancelPreview}
                    className="px-4 py-2 bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#F6F7F9] text-[#181C24] rounded-xl text-xs font-semibold disabled:opacity-50 flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <IconX className="w-4 h-4" />
                    <span>Hủy bỏ (Không thay đổi)</span>
                  </button>
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={handleApplySync}
                    className="px-4 py-2 bg-[#1F2430] hover:bg-[#11151C] disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] flex items-center gap-1.5 cursor-pointer"
                  >
                    {isApplyingSync ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Đang áp dụng...</span>
                      </>
                    ) : (
                      <>
                        <IconCheck className="w-4 h-4" />
                        <span>
                          Xác nhận Áp dụng Fixture (+{diffReport.counts.addedCount} mới, {diffReport.counts.updatedCount} cập nhật)
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* 6 Summary Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#ECFDF3] border border-[#BFEAD2]">
                  <div className="text-[#0F6B43] font-semibold text-[11px]">+ Thêm mới hợp lệ</div>
                  <div className="text-lg font-extrabold text-[#0F6B43] mt-0.5">
                    {diffReport.counts.addedCount} HS
                  </div>
                  <div className="text-[10px] text-[#0F6B43]/80">
                    +{diffReport.counts.newClassesCount} lớp mới chờ gán khóa
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#EEF3FE] border border-[#CBD9FA]">
                  <div className="text-[#3B62D6] font-semibold text-[11px]">↻ Cập nhật hồ sơ</div>
                  <div className="text-lg font-extrabold text-[#3B62D6] mt-0.5">
                    {diffReport.counts.updatedCount} HS
                  </div>
                  <div className="text-[10px] text-[#3B62D6]/80">Bảo toàn PIN & điểm</div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F6F7F9] border border-[#E5E7EB]">
                  <div className="text-[#525866] font-semibold text-[11px]">✓ Giữ nguyên (Khớp)</div>
                  <div className="text-lg font-extrabold text-[#181C24] mt-0.5">
                    {diffReport.counts.unchangedCount} HS
                  </div>
                  <div className="text-[10px] text-[#6B7280]">Không tạo bản ghi trùng</div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#FEF7E6] border border-[#F6DF9F]">
                  <div className="text-[#8F5B0A] font-semibold text-[11px]">⚠ Cần Admin đối chiếu</div>
                  <div className="text-lg font-extrabold text-[#8F5B0A] mt-0.5">
                    {diffReport.counts.needsReviewCount} dòng
                  </div>
                  <div className="text-[10px] text-[#8F5B0A]/80">Không tự gộp theo tên</div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F6F7F9] border border-[#E5E7EB]">
                  <div className="text-[#525866] font-semibold text-[11px]">⊘ Bỏ qua theo quy tắc</div>
                  <div className="text-lg font-extrabold text-[#525866] mt-0.5">
                    {diffReport.counts.ignoredCount} dòng
                  </div>
                  <div className="text-[10px] text-[#6B7280]">Ngoài ROB / Nghỉ / Đóng</div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#EFEAFD] border border-[#DDD3FA]">
                  <div className="text-[#5B38B5] font-semibold text-[11px]">🛡 Vắng mặt (Bảo toàn)</div>
                  <div className="text-lg font-extrabold text-[#5B38B5] mt-0.5">
                    {diffReport.counts.absentPreservedCount} HS
                  </div>
                  <div className="text-[10px] text-[#5B38B5]/80">Không tự động xóa</div>
                </div>
              </div>

              {/* Warnings Banner if NeedsReview > 0 */}
              {diffReport.warnings.length > 0 && (
                <div className="p-4 rounded-xl bg-[#FEF7E6] border border-[#F6DF9F] text-[#8F5B0A] text-xs flex items-start gap-2.5">
                  <IconAlertTriangle className="w-5 h-5 shrink-0 text-[#8F5B0A] mt-0.5" />
                  <div className="space-y-1">
                    {diffReport.warnings.map((w, idx) => (
                      <div key={idx} className="font-semibold">
                        {w}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* New Classes Waiting for Admin Course Assignment */}
              {diffReport.newClassesToCreate.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#5B38B5] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#5B38B5]" />
                    <span>
                      Lớp ROB mới sẽ được tạo ở trạng thái chờ Admin gán khóa học ({diffReport.newClassesToCreate.length})
                    </span>
                  </h4>
                  <div className="border border-[#E5E7EB] rounded-2xl overflow-x-auto bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F6F7F9] text-[#525866] font-bold border-b border-[#E5E7EB] uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="px-4 py-2.5">Mã lớp mới</th>
                          <th className="px-4 py-2.5">Tên lớp mặc định</th>
                          <th className="px-4 py-2.5">Trạng thái gán khóa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECEEF2]">
                        {diffReport.newClassesToCreate.map((cls) => (
                          <tr key={cls.code} className="hover:bg-[#FAFBFC] transition-colors">
                            <td className="px-4 py-2.5 font-mono font-bold text-[#5B38B5]">{cls.code}</td>
                            <td className="px-4 py-2.5 font-medium text-[#181C24]">{cls.name}</td>
                            <td className="px-4 py-2.5">
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F]">
                                Chờ Admin gán khóa 14 buổi
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Needs Review Table (Identity Conflicts, Class Change, Unknown Status, Archived) */}
              {diffReport.needsReview.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#8F5B0A] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#8F5B0A]" />
                    <span>
                      Danh sách Cần Admin Đối Chiếu Thủ Công — Giữ nguyên hồ sơ hiện tại ({diffReport.needsReview.length})
                    </span>
                  </h4>
                  <div className="border border-[#F6DF9F] rounded-2xl overflow-x-auto bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FEF7E6] text-[#8F5B0A] font-bold border-b border-[#F6DF9F] uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="px-4 py-2.5">Mã ID nguồn</th>
                          <th className="px-4 py-2.5">Họ và tên</th>
                          <th className="px-4 py-2.5">Mã lớp nguồn</th>
                          <th className="px-4 py-2.5">Trạng thái nguồn</th>
                          <th className="px-4 py-2.5">Lý do dừng chờ Admin đối chiếu</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECEEF2]">
                        {diffReport.needsReview.map((item) => (
                          <tr key={item.id} className="hover:bg-[#FAFBFC] transition-colors">
                            <td className="px-4 py-2.5 font-mono font-bold text-[#8F5B0A]">{item.id}</td>
                            <td className="px-4 py-2.5 font-semibold text-[#181C24]">{item.name}</td>
                            <td className="px-4 py-2.5 font-mono font-bold text-[#525866]">{item.classCode}</td>
                            <td className="px-4 py-2.5 text-[#525866]">
                              {item.status} / {item.classStatus}
                            </td>
                            <td className="px-4 py-2.5 text-[#8F5B0A] font-medium">{item.reason}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Added Students Table */}
              <div>
                <h4 className="text-xs font-bold text-[#0F6B43] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0F6B43]" />
                  <span>Học sinh mới hợp lệ cần thêm ({diffReport.added.length})</span>
                </h4>
                {diffReport.added.length === 0 ? (
                  <div className="p-3.5 rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] text-xs text-[#6B7280]">
                    Không có học sinh mới cần thêm trong lượt xem trước này (0 bản ghi mới).
                  </div>
                ) : (
                  <div className="border border-[#E5E7EB] rounded-2xl overflow-x-auto bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F6F7F9] text-[#525866] font-bold border-b border-[#E5E7EB] uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="px-4 py-2.5">Mã học sinh nguồn (ID)</th>
                          <th className="px-4 py-2.5">Họ và tên</th>
                          <th className="px-4 py-2.5">Mã lớp chuẩn hóa</th>
                          <th className="px-4 py-2.5">Hành động dự kiến</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECEEF2]">
                        {diffReport.added.map((item) => (
                          <tr key={item.id} className="hover:bg-[#FAFBFC] transition-colors">
                            <td className="px-4 py-2.5 font-mono font-bold text-[#3B62D6]">{item.id}</td>
                            <td className="px-4 py-2.5 font-semibold text-[#181C24]">{item.name}</td>
                            <td className="px-4 py-2.5 font-mono font-bold text-[#525866]">{item.classCode}</td>
                            <td className="px-4 py-2.5">
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF3] text-[#0F6B43] border border-[#BFEAD2]">
                                {item.action}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Updated Students Table */}
              <div>
                <h4 className="text-xs font-bold text-[#3B62D6] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#3B62D6]" />
                  <span>Hồ sơ hiện có cần cập nhật ({diffReport.updated.length})</span>
                </h4>
                {diffReport.updated.length === 0 ? (
                  <div className="p-3.5 rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] text-xs text-[#6B7280]">
                    Không có hồ sơ hiện có nào thay đổi thông tin (0 cập nhật).
                  </div>
                ) : (
                  <div className="border border-[#E5E7EB] rounded-2xl overflow-x-auto bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F6F7F9] text-[#525866] font-bold border-b border-[#E5E7EB] uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="px-4 py-2.5">Mã ID</th>
                          <th className="px-4 py-2.5">Họ tên hiện tại</th>
                          <th className="px-4 py-2.5">Họ tên mới từ nguồn</th>
                          <th className="px-4 py-2.5">Lớp</th>
                          <th className="px-4 py-2.5">Hành động</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECEEF2]">
                        {diffReport.updated.map((item) => (
                          <tr key={item.id} className="hover:bg-[#FAFBFC] transition-colors">
                            <td className="px-4 py-2.5 font-mono font-bold text-[#3B62D6]">{item.id}</td>
                            <td className="px-4 py-2.5 text-[#6B7280]">{item.previousName}</td>
                            <td className="px-4 py-2.5 font-bold text-[#181C24]">{item.name}</td>
                            <td className="px-4 py-2.5 font-mono text-[#525866]">{item.classCode}</td>
                            <td className="px-4 py-2.5 text-[#3B62D6] font-medium">{item.action}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Unchanged & Absent Preserved Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-bold text-[#525866] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#6B7280]" />
                    <span>Hồ sơ đang học không thay đổi ({diffReport.unchanged.length})</span>
                  </h4>
                  <div className="border border-[#E5E7EB] rounded-2xl overflow-x-auto max-h-48 bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F6F7F9] text-[#525866] font-bold border-b border-[#E5E7EB] uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="px-3.5 py-2">Mã ID</th>
                          <th className="px-3.5 py-2">Họ tên</th>
                          <th className="px-3.5 py-2">Lớp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECEEF2] text-[#525866]">
                        {diffReport.unchanged.map((item) => (
                          <tr key={item.id} className="hover:bg-[#FAFBFC] transition-colors">
                            <td className="px-3.5 py-2 font-mono font-semibold text-[#181C24]">{item.id}</td>
                            <td className="px-3.5 py-2">{item.name}</td>
                            <td className="px-3.5 py-2 font-mono">{item.classCode}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-[#5B38B5] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#5B38B5]" />
                    <span>Hồ sơ vắng mặt trong lần đọc — Bảo toàn, không xóa ({diffReport.absentPreserved.length})</span>
                  </h4>
                  <div className="border border-[#E5E7EB] rounded-2xl overflow-x-auto max-h-48 bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F6F7F9] text-[#525866] font-bold border-b border-[#E5E7EB] uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="px-3.5 py-2">Mã ID</th>
                          <th className="px-3.5 py-2">Họ tên</th>
                          <th className="px-3.5 py-2">Cam kết bảo toàn</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECEEF2] text-[#525866]">
                        {diffReport.absentPreserved.map((item) => (
                          <tr key={item.id} className="hover:bg-[#FAFBFC] transition-colors">
                            <td className="px-3.5 py-2 font-mono font-semibold text-[#5B38B5]">{item.id}</td>
                            <td className="px-3.5 py-2 text-[#181C24]">{item.name}</td>
                            <td className="px-3.5 py-2 text-[#5B38B5]">{item.note}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Ignored / Filtered Out Table */}
              <div>
                <h4 className="text-xs font-bold text-[#525866] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#6B7280]" />
                  <span>Dòng bị bỏ qua theo quy tắc lọc ROB & trạng thái nghỉ/đóng lớp ({diffReport.ignored.length})</span>
                </h4>
                <div className="border border-[#E5E7EB] rounded-2xl overflow-x-auto max-h-60 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F6F7F9] text-[#525866] font-bold border-b border-[#E5E7EB] uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="px-4 py-2.5">Mã</th>
                        <th className="px-4 py-2.5">Tên</th>
                        <th className="px-4 py-2.5">Lớp</th>
                        <th className="px-4 py-2.5">Trạng thái nguồn</th>
                        <th className="px-4 py-2.5">Lý do bỏ qua</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEEF2] text-[#525866]">
                      {diffReport.ignored.map((item) => (
                        <tr key={item.id} className="hover:bg-[#FAFBFC] transition-colors">
                          <td className="px-4 py-2.5 font-mono">{item.id}</td>
                          <td className="px-4 py-2.5">{item.name}</td>
                          <td className="px-4 py-2.5 font-mono">{item.classCode}</td>
                          <td className="px-4 py-2.5">
                            {item.status} / {item.classStatus}
                          </td>
                          <td className="px-4 py-2.5 text-[#B42318] font-medium">{item.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Safety Commitments */}
              <div className="p-4 bg-[#F6F7F9] rounded-2xl border border-[#E5E7EB] text-[11px] text-[#525866] space-y-1">
                <span className="font-bold text-[#181C24] block">Cam kết an toàn đồng bộ Mốc 4:</span>
                <div>• Đồng bộ KHÔNG tự động cấp mã PIN và KHÔNG tạo/tải tệp CSV PIN (việc cấp PIN thực hiện riêng tại trang Quản lý Lớp &amp; Học sinh).</div>
                <div>• Đồng bộ KHÔNG tự xóa các học sinh vắng mặt trong lần đọc này ({diffReport.counts.absentPreservedCount} hồ sơ vắng mặt được giữ nguyên).</div>
                <div>• Không hợp nhất học sinh theo tên; không tự mở khóa tài khoản đã lưu trữ; không ghi đè mật khẩu, mã PIN hay điểm bài học bằng các trường nguồn không liên quan.</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Real Teaching Source */}
      {activeTab === 'real_source' && (
        <div className="bg-white rounded-3xl border border-[#E5E7EB] p-6 sm:p-8 shadow-[0_1px_2px_rgba(24,28,36,0.04)] space-y-6">
          <div className="flex items-start gap-4">
            <div className="p-3.5 bg-[#F6F7F9] text-[#1F2430] border border-[#E5E7EB] rounded-2xl shrink-0">
              <IconShield className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF3] text-[#0F6B43] border border-[#BFEAD2]">
                  Đồng bộ Chính thức (Có Xem Trước &amp; Xác Nhận)
                </span>
                {!isLiveMode && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F]">
                    Chỉ đọc — Không ghi dữ liệu thật vào TEST (Chờ Mốc 6)
                  </span>
                )}
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#181C24] tracking-tight">
                Đồng bộ danh sách từ trang Teaching MindX của bạn
              </h3>
              <p className="text-xs sm:text-[13px] text-[#525866] leading-relaxed">
                Hỗ trợ đồng bộ tất cả các lớp Lập trình (JSB, JSA, JSI, CSB, CSA, CSI, C4K, PT...) và Robotics (ROB), hoặc lọc riêng từng mã lớp (ví dụ: VT-JSB16). Giữ nguyên mã PIN và điểm số hiện có của học sinh, đồng thời dừng lại báo Admin kiểm tra nếu phát hiện học sinh đổi lớp hoặc trùng tên.
              </p>
              {!isLiveMode && (
                <ul className="list-disc list-inside text-xs text-[#525866] space-y-1 pl-1">
                  <li>
                    <strong className="text-[#181C24]">Không hỏi mật khẩu hay cookie:</strong> Ứng dụng không bao giờ yêu cầu, lưu trữ hoặc gửi mật khẩu/cookie của Teaching lên bất kỳ máy chủ nào.
                  </li>
                  <li>
                    <strong className="text-[#181C24]">Không cần F12, JSON hay lệnh Terminal:</strong> Owner chỉ tự đăng nhập Teaching bình thường trên Chrome và bấm nút giao diện/tiện ích dấu trang đã kiểm tra.
                  </li>
                </ul>
              )}
            </div>
          </div>

          {/* Direct Webapp-to-Teaching Probe & Aggregate Preview Verification (Test/Diagnostic mode only) */}
          {!isLiveMode && (
            <>
              <div className="p-5 bg-[#F6F7F9] rounded-2xl border border-[#E5E7EB] space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-extrabold text-[#181C24] tracking-tight">
                      Bước 1: Kiểm tra đọc từ trình duyệt &amp; Xem mẫu báo cáo tổng hợp Mốc 4
                    </h4>
                    <p className="text-xs text-[#525866] mt-0.5">
                      Kiểm chứng quy tắc cùng nguồn (Same-Origin Policy / CORS) ngay trên trình duyệt hoặc xem định dạng báo cáo tổng hợp Mốc 4 (0 dữ liệu cá nhân).
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleProbeDirectCrossOriginTeaching}
                      className="px-4 py-2 bg-[#1F2430] hover:bg-[#11151C] text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer"
                    >
                      Kiểm tra nguồn hiện tại (Khác nguồn — chưa thử kết nối trực tiếp)
                    </button>
                    <button
                      type="button"
                      disabled={isLoadingSampleAggregate}
                      onClick={handlePreviewAggregateOnlyDemo}
                      className="px-4 py-2 bg-[#3B62D6] hover:bg-[#2F50B5] disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer"
                    >
                      {isLoadingSampleAggregate
                        ? 'Đang tạo mẫu...'
                        : 'Xem mẫu Báo cáo Tổng hợp (Minh họa bằng dữ liệu giả)'}
                    </button>
                  </div>
                </div>

                {liveProbeResult && (
                  <div
                    role="alert"
                    className="p-4 rounded-2xl bg-[#FEF7E6] border border-[#F6DF9F] text-[#8F5B0A] text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-[#8F5B0A]">
                        ⚠ {liveProbeResult.title} ({liveProbeResult.code})
                      </span>
                      <span className="font-mono text-[10px] text-[#8F5B0A]/80">{liveProbeResult.timestamp}</span>
                    </div>
                    <p className="leading-relaxed">{liveProbeResult.message}</p>
                  </div>
                )}

                {sampleAggregatePreview && (
                  <div className="p-4 rounded-2xl bg-[#ECFDF3] border border-[#BFEAD2] text-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-extrabold text-[#0F6B43]">
                        ✓ MẪU ĐỊNH DẠNG BÁO CÁO TỔNG HỢP MỐC 4 (MINH HỌA BẰNG DỮ LIỆU GIẢ — CHỈ CÓ CON SỐ, KHÔNG LƯU TÊN/MÃ HỌC SINH)
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-white text-[#0F6B43] border border-[#BFEAD2] font-mono font-bold text-[10px]">
                        Nguồn mẫu: dữ liệu giả (Synthetic Fixture) • piiStoredOrSent: false • realApplyAllowedInM4: false
                      </span>
                    </div>
                    <p className="text-[#0F6B43]">
                      {sampleAggregatePreview.message} (Lưu ý: Đây là bản minh họa cấu trúc báo cáo tổng hợp từ dữ liệu giả. Để đọc phiên Teaching thật, vui lòng bấm dấu trang cục bộ ở Bước 2 ngay trên tab Teaching đã đăng nhập).
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div className="p-3 bg-white rounded-xl border border-[#E5E7EB]">
                        <div className="text-[10px] text-[#6B7280]">Số trang đã đọc hết</div>
                        <div className="text-sm font-extrabold text-[#181C24] mt-0.5">
                          {sampleAggregatePreview.pagesRead} trang (cỡ {sampleAggregatePreview.pageLength})
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-[#E5E7EB]">
                        <div className="text-[10px] text-[#6B7280]">Tổng bản ghi (Total / Filtered)</div>
                        <div className="text-sm font-extrabold text-[#181C24] mt-0.5">
                          {sampleAggregatePreview.recordsTotal} / {sampleAggregatePreview.recordsFiltered}
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-[#E5E7EB]">
                        <div className="text-[10px] text-[#6B7280]">Số dòng trang cuối / Mã ID duy nhất</div>
                        <div className="text-sm font-extrabold text-[#181C24] mt-0.5">
                          {sampleAggregatePreview.lastPageRowCount ?? 0} dòng / {sampleAggregatePreview.uniqueIdCount} mã
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-[#E5E7EB]">
                        <div className="text-[10px] text-[#6B7280]">Dòng lớp ROB / Ngoài ROB</div>
                        <div className="text-sm font-extrabold text-[#181C24] mt-0.5">
                          {sampleAggregatePreview.robClassRowCount} / {sampleAggregatePreview.nonRobClassRowCount}
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-[#E5E7EB]">
                        <div className="text-[10px] text-[#6B7280]">Hợp lệ (ROB + Đang học + Running)</div>
                        <div className="text-sm font-extrabold text-[#0F6B43] mt-0.5">
                          {sampleAggregatePreview.eligibleActiveRobCount} học sinh
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-[#E5E7EB]">
                        <div className="text-[10px] text-[#6B7280]">Bỏ qua (Nghỉ / Đóng lớp)</div>
                        <div className="text-sm font-extrabold text-[#525866] mt-0.5">
                          {sampleAggregatePreview.inactiveStatusRowCount} dòng
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-[#E5E7EB]">
                        <div className="text-[10px] text-[#6B7280]">Trạng thái lạ cần xem xét</div>
                        <div className="text-sm font-extrabold text-[#8F5B0A] mt-0.5">
                          {sampleAggregatePreview.unknownStatusRowCount} dòng
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-xl border border-[#E5E7EB]">
                        <div className="text-[10px] text-[#6B7280]">Trùng tên khác mã ID cần đối chiếu</div>
                        <div className="text-sm font-extrabold text-[#8F5B0A] mt-0.5">
                          {sampleAggregatePreview.sameNameDifferentIdCount} dòng
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-5 bg-[#EEF3FE]/55 rounded-2xl border border-[#CBD9FA] text-xs text-[#525866] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white text-[#3B62D6] border border-[#CBD9FA] inline-block mb-1.5">
                      Tiện ích Cục bộ Mốc 1 &amp; Mốc 4 [Chỉ đọc trên tab Teaching của Owner]
                    </span>
                    <h4 className="text-sm font-extrabold text-[#181C24] tracking-tight">
                      Bước 2: Mở Hướng dẫn &amp; Nút Dấu trang Đọc thử toàn bộ phân trang trên Teaching
                    </h4>
                    <p className="text-xs text-[#525866] mt-0.5">
                      Khi Owner đang mở tab <code className="font-mono font-semibold text-[#181C24]">https://teachingmindx.top/hocsinh.php</code> đã đăng nhập, bấm dấu trang cục bộ để đọc kiểm tra hết các trang DataTables và hiển thị báo cáo số lượng tổng hợp ngay tại chỗ.
                    </p>
                  </div>
                  <a
                    href="/teaching-readonly/index.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center px-4 py-2 bg-[#3B62D6] hover:bg-[#2F50B5] text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] whitespace-nowrap"
                  >
                    Mở Hướng dẫn Tiện ích ↗
                  </a>
                </div>
              </div>
            </>
          )}

          {/* Official PROD Real Teaching Sync Card */}
          <div className="p-5 sm:p-6 bg-[#F6F7F9] rounded-2xl border border-[#E5E7EB] text-xs text-[#525866] space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <h4 className="text-sm font-extrabold text-[#181C24] tracking-tight">
                  Các bước đồng bộ Danh sách Lớp Học &amp; Học sinh từ Teaching
                </h4>
                <p className="text-xs text-[#525866] leading-relaxed">
                  <strong className="text-[#181C24]">Bước 1:</strong> Kéo nút xanh{' '}
                  <strong className="text-[#181C24]">&ldquo;⚡ Đọc Teaching &amp; Tải Snapshot Đồng Bộ&rdquo;</strong> lên thanh Dấu trang (Bookmarks Bar) của Chrome, mở trang{' '}
                  <a
                    href="https://teachingmindx.top/hocsinh.php"
                    target="_blank"
                    rel="opener"
                    className="font-mono font-semibold text-[#3B62D6] hover:text-[#2F50B5] underline underline-offset-2"
                  >
                    teachingmindx.top/hocsinh.php ↗
                  </a>{' '}
                  đã đăng nhập rồi bấm dấu trang để đọc danh sách.<br />
                  <strong className="text-[#181C24]">Bước 2:</strong> Chọn tệp{' '}
                  <code className="font-mono font-semibold text-[#181C24] bg-white px-1.5 py-0.5 rounded border border-[#E5E7EB]">
                    teaching-snapshot.json
                  </code>{' '}
                  vừa tải về (hoặc nhận tự động) để kiểm tra danh sách chênh lệch rồi bấm{' '}
                  <strong className="text-[#181C24]">Xác nhận Áp dụng Danh sách Thật</strong>.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  ref={(el) => {
                    if (el) {
                      el.setAttribute('href', M6_REAL_SYNC_BOOKMARKLET_HREF);
                    }
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    alert(
                      'Hãy kéo nút này thả lên thanh Dấu trang (Bookmarks Bar) của Chrome, sau đó bấm vào dấu trang khi đang ở tab https://teachingmindx.top/hocsinh.php!'
                    );
                  }}
                  className="px-4 py-2.5 bg-[#3B62D6] hover:bg-[#2F50B5] text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] cursor-grab"
                  title="Kéo thả nút này lên thanh Dấu trang (Bookmarks Bar) của Chrome"
                >
                  ⚡ Đọc Teaching &amp; Tải Snapshot Đồng Bộ
                </a>
                <label className="px-4 py-2.5 bg-white hover:bg-[#FAFBFC] hover:border-[#D1D5DB] text-[#181C24] border border-[#E5E7EB] rounded-xl text-xs font-semibold shadow-[0_1px_2px_rgba(24,28,36,0.04)] transition-all cursor-pointer">
                  <span>{isLoadingRealPreview ? 'Đang đọc...' : '📂 Chọn tệp Snapshot (.json) để Xem trước'}</span>
                  <input
                    type="file"
                    accept=".json,application/json"
                    disabled={isMutating || isLoadingRealPreview}
                    onChange={handleRealSnapshotFileSelect}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Bộ lọc nhóm lớp & mã lớp cụ thể khi đồng bộ từ Teaching */}
            <div className="p-4 bg-white rounded-2xl border border-[#E5E7EB] grid grid-cols-1 md:grid-cols-2 gap-3.5 items-end">
              <div>
                <label htmlFor="real-sync-filter-mode" className="block text-[11px] font-bold text-[#181C24] mb-1.5">
                  Nhóm lớp cần đồng bộ:
                </label>
                <select
                  id="real-sync-filter-mode"
                  value={realFilterMode}
                  disabled={isMutating || isLoadingRealPreview}
                  onChange={(e) => {
                    const nextMode = e.target.value as 'all_classes' | 'include_rob';
                    setRealFilterMode(nextMode);
                    if (lastRealSnapshotRef.current) {
                      void handleRealSnapshotPreview(
                        lastRealSnapshotRef.current.payload,
                        lastRealSnapshotRef.current.label,
                        nextMode,
                        realTargetClassCode
                      );
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-xs font-semibold text-[#181C24] focus:outline-none focus:border-[#3B62D6] focus:ring-4 focus:ring-[#3B62D6]/10 transition-all"
                >
                  <option value="all_classes">Tất cả lớp Lập trình &amp; Robotics (JSB, JSA, JSI, CSB, CSA, CSI, C4K, PT, ROB...)</option>
                  <option value="include_rob">Chỉ lấy các lớp Robotics (ROB)</option>
                </select>
              </div>
              <div>
                <label htmlFor="real-sync-target-class-code" className="block text-[11px] font-bold text-[#181C24] mb-1.5">
                  Lọc riêng 1 mã lớp cụ thể (tùy chọn — VD: VT-JSB16):
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="real-sync-target-class-code"
                    type="text"
                    value={realTargetClassCode}
                    disabled={isMutating || isLoadingRealPreview}
                    placeholder="Để trống nếu muốn lấy tất cả lớp, hoặc gõ VD: VT-JSB16"
                    onChange={(e) => {
                      const nextCode = e.target.value;
                      setRealTargetClassCode(nextCode);
                      if (lastRealSnapshotRef.current) {
                        void handleRealSnapshotPreview(
                          lastRealSnapshotRef.current.payload,
                          lastRealSnapshotRef.current.label,
                          realFilterMode,
                          nextCode
                        );
                      }
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-xs font-mono font-semibold text-[#181C24] uppercase placeholder:normal-case placeholder:font-sans placeholder:text-[#6B7280] focus:outline-none focus:border-[#3B62D6] focus:ring-4 focus:ring-[#3B62D6]/10 transition-all"
                  />
                  {realTargetClassCode && (
                    <button
                      type="button"
                      onClick={() => {
                        setRealTargetClassCode('');
                        if (lastRealSnapshotRef.current) {
                          void handleRealSnapshotPreview(
                            lastRealSnapshotRef.current.payload,
                            lastRealSnapshotRef.current.label,
                            realFilterMode,
                            ''
                          );
                        }
                      }}
                      className="px-3 py-2.5 rounded-xl border border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F6F7F9] text-[#181C24] text-xs font-semibold shrink-0 transition-all cursor-pointer"
                    >
                      Xóa lọc
                    </button>
                  )}
                </div>
              </div>
            </div>

            {realStatusMessage && (
              <div
                className={`p-4 rounded-2xl text-xs flex items-start gap-2.5 ${
                  realStatusMessage.isError
                    ? 'bg-[#FEF2F2] border border-[#F8C9C5] text-[#B42318]'
                    : 'bg-[#ECFDF3] border border-[#BFEAD2] text-[#0F6B43]'
                }`}
              >
                {realStatusMessage.isError ? (
                  <IconAlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B42318]" />
                ) : (
                  <IconCheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#0F6B43]" />
                )}
                <span className="font-semibold leading-relaxed">{realStatusMessage.text}</span>
              </div>
            )}

            {realAbortError && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-[#FEF2F2] border border-[#F8C9C5] text-[#B42318] text-xs space-y-1.5"
              >
                <div className="font-extrabold text-[#B42318]">
                  ✕ ĐÃ DỪNG LƯỢT ĐỌC DO DỮ LIỆU CHƯA ĐỒNG NHẤT ({realAbortError.code}) — CHƯA LƯU THAY ĐỔI
                </div>
                <p>{realAbortError.message}</p>
              </div>
            )}

            {realDiffReport && !realAbortError && !isLoadingRealPreview && (
              <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_2px_rgba(24,28,36,0.04)] p-5 sm:p-6 space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-4 border-b border-[#ECEEF2] gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-sm text-[#181C24] tracking-tight">
                        Báo cáo Xem trước Chênh lệch Danh sách Thật
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF3] text-[#0F6B43] border border-[#BFEAD2]">
                        {realSnapshotSourceLabel || 'Snapshot Teaching'} • {realDiffReport.pagination.pagesRead} trang ({realDiffReport.pagination.recordsFiltered} dòng)
                      </span>
                    </div>
                    <p className="text-[11px] text-[#525866] mt-1">
                      Kiểm tra danh sách lớp mới, học sinh thêm mới và các trường hợp cần đối chiếu trước khi lưu.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={handleCancelRealPreview}
                      className="px-3.5 py-2 bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#F6F7F9] text-[#181C24] rounded-xl text-xs font-semibold disabled:opacity-50 transition-all cursor-pointer"
                    >
                      Hủy xem trước thật
                    </button>
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={handleApplyRealSync}
                      className="px-4 py-2 bg-[#1F2430] hover:bg-[#11151C] disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer"
                    >
                      {isApplyingRealSync
                        ? 'Đang lưu...'
                        : `✓ Xác nhận Áp dụng Danh sách Thật (+${realDiffReport.counts.addedCount} mới, ${realDiffReport.counts.updatedCount} cập nhật)`}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#ECFDF3] border border-[#BFEAD2]">
                    <div className="text-[#0F6B43] font-semibold text-[10px]">+ Thêm mới</div>
                    <div className="text-base font-extrabold text-[#0F6B43] mt-0.5">
                      {realDiffReport.counts.addedCount} HS (+{realDiffReport.counts.newClassesCount} lớp)
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#EEF3FE] border border-[#CBD9FA]">
                    <div className="text-[#3B62D6] font-semibold text-[10px]">↻ Cập nhật tên</div>
                    <div className="text-base font-extrabold text-[#3B62D6] mt-0.5">
                      {realDiffReport.counts.updatedCount} HS
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F6F7F9] border border-[#E5E7EB]">
                    <div className="text-[#525866] font-semibold text-[10px]">✓ Giữ nguyên</div>
                    <div className="text-base font-extrabold text-[#181C24] mt-0.5">
                      {realDiffReport.counts.unchangedCount} HS
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FEF7E6] border border-[#F6DF9F]">
                    <div className="text-[#8F5B0A] font-semibold text-[10px]">⚠ Cần Admin đối chiếu</div>
                    <div className="text-base font-extrabold text-[#8F5B0A] mt-0.5">
                      {realDiffReport.counts.needsReviewCount} dòng
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F6F7F9] border border-[#E5E7EB]">
                    <div className="text-[#525866] font-semibold text-[10px]">⊘ Bỏ qua ngoài bộ lọc/nghỉ</div>
                    <div className="text-base font-extrabold text-[#525866] mt-0.5">
                      {realDiffReport.counts.ignoredCount} dòng
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#EFEAFD] border border-[#DDD3FA]">
                    <div className="text-[#5B38B5] font-semibold text-[10px]">🛡 Vắng mặt bảo toàn</div>
                    <div className="text-base font-extrabold text-[#5B38B5] mt-0.5">
                      {realDiffReport.counts.absentPreservedCount} HS
                    </div>
                  </div>
                </div>

                {realDiffReport.newClassesToCreate.length > 0 && (
                  <div className="pt-2">
                    <div className="text-xs font-bold text-[#5B38B5] mb-2">
                      Lớp mới sẽ được tạo ({realDiffReport.newClassesToCreate.length}):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {realDiffReport.newClassesToCreate.map((cls) => (
                        <span
                          key={cls.code}
                          className="px-2.5 py-1 rounded-lg bg-[#EFEAFD] border border-[#DDD3FA] text-[#5B38B5] font-mono font-bold text-xs"
                        >
                          {cls.code}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {realDiffReport.needsReview.length > 0 && (
                  <div className="pt-2">
                    <div className="text-xs font-bold text-[#8F5B0A] mb-2">
                      Cần Admin kiểm tra thủ công ({realDiffReport.needsReview.length}):
                    </div>
                    <div className="border border-[#F6DF9F] rounded-2xl overflow-x-auto max-h-48 bg-white">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#FEF7E6] text-[#8F5B0A] font-bold border-b border-[#F6DF9F] uppercase tracking-wider text-[11px]">
                          <tr>
                            <th className="px-3.5 py-2">Mã HS</th>
                            <th className="px-3.5 py-2">Họ và tên</th>
                            <th className="px-3.5 py-2">Lớp</th>
                            <th className="px-3.5 py-2">Lý do</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ECEEF2]">
                          {realDiffReport.needsReview.map((item) => (
                            <tr key={item.id} className="hover:bg-[#FAFBFC] transition-colors">
                              <td className="px-3.5 py-2 font-mono font-bold text-[#8F5B0A]">{item.id}</td>
                              <td className="px-3.5 py-2 font-semibold text-[#181C24]">{item.name}</td>
                              <td className="px-3.5 py-2 font-mono text-[#525866]">{item.classCode}</td>
                              <td className="px-3.5 py-2 text-[#8F5B0A]">{item.reason}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
