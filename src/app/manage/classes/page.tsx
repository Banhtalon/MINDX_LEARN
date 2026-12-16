'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { StudentProfile, ClassItem } from '@/lib/types';
import {
  IconUsers,
  IconKey,
  IconDownload,
  IconAlertTriangle,
  IconCheckCircle,
  IconFileText,
  IconPlus,
  IconShield,
  IconSearch,
  IconX,
  IconRefreshCw,
  IconLock,
  IconAlertCircle,
  IconRotateCcw,
} from '@/components/icons';
import { Drawer, Modal, ConfirmDialog } from '@/components/modal';

function ClassesManagementContent() {
  const searchParams = useSearchParams();
  const urlClassId = searchParams.get('classId');

  const {
    currentUser,
    isLiveMode,
    users,
    classes,
    courses,
    students,
    quizResults,
    submissions,
    createClass,
    updateClass,
    archiveClass,
    restoreClass,
    transferStudent,
    resetStudentProgress,
    archiveStudent,
    restoreStudent,
    issueInitialPinsForClass,
    reissuePinForSingleStudent,
    storageQuota,
    storageQuotaError,
    fetchStorageQuota,
    setStorageQuotaBaseline,
    seedM5CourseCloseFixture,
    generateCourseClosePreview,
    fetchCourseClosePreview,
    setConfirmed14SessionsForClass,
    exportCourseCloseCsv,
    verifyAndExecuteCourseClose,
    csvVerifications,
    courseCloseOperations,
    getStudentProgress,
  } = useStore();

  const isAdmin = currentUser?.role === 'admin';
  const isTeacher = currentUser?.role === 'teacher';

  // Active teacher accounts for assignment
  const teachers = (users || []).filter((u) => u.role === 'teacher' && u.status === 'active');

  // Visible classes derived by role:
  // Admin sees all classes; Teacher only sees assigned classes
  const visibleClasses = isAdmin
    ? classes
    : isTeacher
    ? classes.filter((c) => currentUser?.assignedClassIds?.includes(c.id))
    : [];

  // Selected Class
  const [selectedClassId, setSelectedClassId] = useState<string>('');

  useEffect(() => {
    const isSelectedValid = visibleClasses.some((c) => c.id === selectedClassId);
    if (!isSelectedValid) {
      if (urlClassId && visibleClasses.some((c) => c.id === urlClassId)) {
        setSelectedClassId(urlClassId);
      } else if (visibleClasses.length > 0) {
        setSelectedClassId(visibleClasses[0].id);
      } else {
        setSelectedClassId('');
      }
    }
  }, [visibleClasses, urlClassId, selectedClassId]);

  const selectedClass = visibleClasses.find((c) => c.id === selectedClassId) || null;
  const selectedCourse = courses.find((c) => c.id === selectedClass?.courseId);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');

  // Notifications
  const [alertNotice, setAlertNotice] = useState<{ text: string; isError: boolean } | null>(null);

  // Drawer: Student Detail & Actions
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [targetTransferClassId, setTargetTransferClassId] = useState('');

  // Modals
  const [createClassModalOpen, setCreateClassModalOpen] = useState(false);
  const [newClassCode, setNewClassCode] = useState('');
  const [newClassName, setNewClassName] = useState('');
  const [newClassCourseId, setNewClassCourseId] = useState<string>('');
  const [newClassTeacherId, setNewClassTeacherId] = useState<string>('');

  // Edit Class Modal (Admin only)
  const [editClassModalOpen, setEditClassModalOpen] = useState(false);
  const [editClassCode, setEditClassCode] = useState('');
  const [editClassName, setEditClassName] = useState('');
  const [editClassTeacherId, setEditClassTeacherId] = useState<string>('');
  const [editClassCourseId, setEditClassCourseId] = useState<string>('');
  const [isUpdatingClass, setIsUpdatingClass] = useState(false);
  const [updateClassError, setUpdateClassError] = useState<string | null>(null);

  // PIN CSV Download Modal
  const [pinCsvModalOpen, setPinCsvModalOpen] = useState(false);
  const [pinCsvData, setPinCsvData] = useState<{ title: string; content: string; count?: number } | null>(null);

  // Re-issue single PIN modal
  const [singlePinModalOpen, setSinglePinModalOpen] = useState(false);
  const [targetStudentForPin, setTargetStudentForPin] = useState<StudentProfile | null>(null);

  // Course Close Section State (Mốc 5)
  const [confirmed14Sessions, setConfirmed14Sessions] = useState(false);
  const [closeConfirmModalOpen, setCloseConfirmModalOpen] = useState(false);
  const [closeResultNotice, setCloseResultNotice] = useState<string | null>(null);
  const [csvVerificationResult, setCsvVerificationResult] = useState<any | null>(null);
  const [nextCourseId, setNextCourseId] = useState<string>('');
  const [simulateFailureStage, setSimulateFailureStage] = useState<string>('none');
  const [isSeedingFixture, setIsSeedingFixture] = useState(false);
  // R4-06 (hoàn tất R3-07): Quản lý trạng thái bận theo Record<string, boolean> cho từng lớp
  const [exportingByClassId, setExportingByClassId] = useState<Record<string, boolean>>({});
  const [closingByClassId, setClosingByClassId] = useState<Record<string, boolean>>({});
  // Tương thích ngược R3-07
  const [exportingClassId, setExportingClassId] = useState<string | null>(null);
  const [closingClassId, setClosingClassId] = useState<string | null>(null);
  const isExportingCsv = Boolean(selectedClass && (exportingByClassId[selectedClass.id] || exportingClassId === selectedClass.id));
  const isClosingCourse = Boolean(selectedClass && (closingByClassId[selectedClass.id] || closingClassId === selectedClass.id));

  // R8-03: Lưu mã hash SHA-256 của tệp CSV mà Admin đã tải, mở và kiểm tra cho từng lớp
  const [confirmedCsvOpenedByClass, setConfirmedCsvOpenedByClass] = useState<Record<string, string>>({});
  const [isCloseSectionOpen, setIsCloseSectionOpen] = useState(false);

  // M5-08: Only fetch quota once on mount in live mode
  useEffect(() => {
    // R9-02: Chỉ Admin được xem tổng dung lượng toàn tổ chức
    if (isLiveMode && isAdmin) {
      fetchStorageQuota().catch(() => {});
    }
  }, [isLiveMode, isAdmin, fetchStorageQuota]);

  // M5-09 / R6-03: Dùng ref giữ tham chiếu mới nhất của fetchCourseClosePreview tránh re-render loop
  const selectedClassIdRef = useRef(selectedClassId);
  const fetchCourseClosePreviewRef = useRef(fetchCourseClosePreview);
  fetchCourseClosePreviewRef.current = fetchCourseClosePreview;

  // M5-09 / R6-03 / R8-03: Chỉ reset trạng thái và gọi preview khi đổi lớp (selectedClassId) hoặc chế độ (isLiveMode)
  useEffect(() => {
    selectedClassIdRef.current = selectedClassId;
    setConfirmed14Sessions(Boolean(selectedClass?.is14SessionsConfirmed));
    setCsvVerificationResult(null);
    setCloseResultNotice(null);
    if (selectedClassId) {
      setConfirmedCsvOpenedByClass((prev) => ({ ...prev, [selectedClassId]: '' }));
    }
    if (isLiveMode && selectedClassId) {
      fetchCourseClosePreviewRef.current(selectedClassId).catch(() => {});
    }
  }, [selectedClassId, isLiveMode]);

  // Đồng bộ cờ xác nhận 14 buổi từ dữ liệu lớp mà không xóa kết quả CSV hay gọi lại API
  useEffect(() => {
    if (selectedClass) {
      setConfirmed14Sessions(Boolean(selectedClass.is14SessionsConfirmed));
    }
  }, [selectedClass?.id, selectedClass?.is14SessionsConfirmed]);

  // Students in selected class:
  // Active roster
  const classStudents = selectedClass ? students.filter((s) => s.currentClassId === selectedClass.id) : [];
  // All students ever in this batch (including transferred / archived)
  const batchStudents = selectedClass
    ? students.filter(
        (s) => s.originalClassId === selectedClass.id || s.currentClassId === selectedClass.id
      )
    : [];

  const filteredStudents = classStudents.filter(
    (s) =>
      s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.studentCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pending operation states
  const [isIssuingPins, setIsIssuingPins] = useState(false);
  const [isReissuingPin, setIsReissuingPin] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isArchivingStudent, setIsArchivingStudent] = useState(false);
  const [isCreatingClass, setIsCreatingClass] = useState(false);
  const [createClassError, setCreateClassError] = useState<string | null>(null);

  // Handler: Issue initial PINs (Mode 1 - Admin only)
  const handleIssueInitialPins = async () => {
    if (!selectedClass || isIssuingPins) return;
    setIsIssuingPins(true);
    await new Promise((r) => setTimeout(r, 400));
    const res = await issueInitialPinsForClass(selectedClass.id);
    setIsIssuingPins(false);
    if (res.success) {
      if (res.csvContent) {
        setPinCsvData({
          title: `CSV Cấp mã PIN lần đầu — Lớp ${selectedClass.code}`,
          content: res.csvContent,
          count: res.count,
        });
        setPinCsvModalOpen(true);
      }
      setAlertNotice({ text: res.message, isError: false });
    } else {
      setAlertNotice({ text: res.message, isError: true });
    }
  };

  // Handler: Re-issue single PIN (Mode 2 - Admin only)
  const handleReissueSinglePin = async (student: StudentProfile) => {
    if (isReissuingPin) return;
    setIsReissuingPin(true);
    await new Promise((r) => setTimeout(r, 400));
    const res = await reissuePinForSingleStudent(student.id);
    setIsReissuingPin(false);
    if (res.success) {
      if (res.csvContent) {
        setPinCsvData({
          title: `CSV Cấp lại mã PIN riêng — Học sinh ${student.fullName} (${student.studentCode})`,
          content: res.csvContent,
          count: 1,
        });
        setPinCsvModalOpen(true);
      }
      setSinglePinModalOpen(false);
      setAlertNotice({ text: res.message, isError: false });
    } else {
      setAlertNotice({ text: res.message, isError: true });
    }
  };

  // Download CSV helper (Simulates no-store one-time download)
  const downloadCsvFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handler: Seed or Reset M5 Fixture Class
  const handleSeedFixture = async (resetOnly = false) => {
    setIsSeedingFixture(true);
    const res = await seedM5CourseCloseFixture(resetOnly);
    setIsSeedingFixture(false);
    if (res.success) {
      // R23-01: Xóa kết quả CSV/thông báo đóng khóa cục bộ và xác nhận mở CSV của lớp mẫu,
      // kể cả khi Admin đang đứng sẵn ở lớp mẫu (selectedClassId không đổi nên useEffect không tự chạy lại).
      // Chỉ xóa trạng thái của riêng lớp mẫu; giữ nguyên trạng thái của lớp khác khi "Dọn mẫu" (resetOnly).
      const fixtureIdsToClear = new Set<string>([
        '00000000-0000-0000-0000-000000050001',
        'cls_rob_m5_01',
        ...(res.fixtureClassId ? [res.fixtureClassId] : []),
      ]);
      const isSelectedFixture = Boolean(selectedClassId && fixtureIdsToClear.has(selectedClassId));
      setCsvVerificationResult((prev: any) =>
        prev && (!prev.classId || fixtureIdsToClear.has(prev.classId)) ? null : prev
      );
      if (isSelectedFixture || Boolean(res.fixtureClassId)) {
        setCloseResultNotice(null);
      }
      setConfirmedCsvOpenedByClass((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const fid of fixtureIdsToClear) {
          if (fid in next) {
            next[fid] = '';
            changed = true;
          }
        }
        return changed ? next : prev;
      });
      if (res.fixtureClassId) {
        setSelectedClassId(res.fixtureClassId);
        if (isLiveMode) {
          await fetchCourseClosePreview(res.fixtureClassId).catch(() => null);
        }
      }
      setAlertNotice({ text: res.message, isError: false });
    } else {
      setAlertNotice({ text: res.message, isError: true });
    }
  };

  // Handler: Set Quota Baseline for Testing
  const handleSetQuotaBaseline = async (bytes: number) => {
    const res = await setStorageQuotaBaseline(bytes);
    if (res.success) {
      setAlertNotice({ text: res.message, isError: false });
    } else {
      setAlertNotice({ text: res.message, isError: true });
    }
  };

  // Handler: Export 14-session CSV (R4-06, R8-03)
  const handleExportCloseCsv = async () => {
    if (!selectedClass) return;
    const requestClassId = selectedClass.id;
    // R20-02: chụp khóa học Admin đang xác nhận lúc bấm nút để máy chủ từ chối nếu lớp đã sang khóa khác
    const requestCourseId = selectedClass.courseId || undefined;
    if (exportingByClassId[requestClassId]) return;
    setExportingByClassId((prev) => ({ ...prev, [requestClassId]: true }));
    setExportingClassId(requestClassId);
    // R8-03: Khi xuất CSV mới, xóa xác nhận mở CSV cũ của lớp này
    setConfirmedCsvOpenedByClass((prev) => ({ ...prev, [requestClassId]: '' }));
    try {
      const res = await exportCourseCloseCsv(requestClassId, confirmed14Sessions, requestCourseId);
      // P2-01: Nếu người dùng đã đổi lớp trong lúc đang gọi bất đồng bộ thì không cập nhật
      if (selectedClassIdRef.current !== requestClassId) {
        return;
      }
      if (res.verification) {
        setCsvVerificationResult({
          ...res.verification,
          classId: requestClassId,
        });
      }
      if (res.success && res.csvContent) {
        downloadCsvFile(`TongKet_14Buoi_${selectedClass.code}.csv`, res.csvContent);
        setAlertNotice({
          text: `${res.message} [Đã tải tệp TongKet_14Buoi_${selectedClass.code}.csv]`,
          isError: false,
        });
      } else {
        setAlertNotice({ text: res.message, isError: true });
      }
    } finally {
      // R4-06 / R3-07: Luôn giải phóng đúng lớp vừa chạy xong bất kể người dùng chuyển sang lớp nào
      setExportingByClassId((prev) => ({ ...prev, [requestClassId]: false }));
      setExportingClassId((prev) => (prev === requestClassId ? null : prev));
    }
  };

  // Handler: Execute course close (R4-04, R4-06, R8-03)
  const handleExecuteClose = async (isResume = false) => {
    if (!selectedClass || isClosingCourse) return;
    const requestClassId = selectedClass.id;
    // R20-02: chụp khóa học Admin đang xác nhận lúc bấm nút (Resume dùng khóa của tác vụ dở dang trong store)
    const requestCourseId = selectedClass.courseId || undefined;
    if (closingByClassId[requestClassId]) return;

    // R8-03: Chặn nếu chưa mở và kiểm tra CSV mới nhất
    if (!isResume && !isLatestCsvOpenedConfirmed) {
      setAlertNotice({
        text: 'Vui lòng tải, mở tệp CSV mới nhất và đánh dấu xác nhận đã kiểm tra đúng lớp/khóa trước khi xóa.',
        isError: true,
      });
      return;
    }

    setClosingByClassId((prev) => ({ ...prev, [requestClassId]: true }));
    setClosingClassId(requestClassId);
    try {
      await new Promise((r) => setTimeout(r, 400));
      const res = await verifyAndExecuteCourseClose(requestClassId, confirmed14Sessions, {
        courseId: requestCourseId,
        nextCourseId: nextCourseId || undefined,
        simulateFailureStage: simulateFailureStage !== 'none' ? simulateFailureStage : undefined,
        isResume,
        confirmedCsvOpened: isResume ? true : isLatestCsvOpenedConfirmed,
        confirmedCsvSha256: csvVerificationResult?.sha256 || undefined,
      });
      // P2-01: Nếu người dùng đã đổi lớp trong lúc đang gọi bất đồng bộ thì không cập nhật
      if (res.success) {
        // R17-03: Đóng khóa thành công (lớp đã sang khóa kế tiếp) -> xóa xác nhận mở CSV của khóa cũ
        setConfirmedCsvOpenedByClass((prev) => ({ ...prev, [requestClassId]: '' }));
      }
      if (selectedClassIdRef.current !== requestClassId) {
        return;
      }
      setCloseConfirmModalOpen(false);
      if (res.success) {
        // R17-03: Đặt lại xác nhận 14 buổi của khóa cũ để không áp sang khóa mới
        setConfirmed14Sessions(false);
      }
      // R5-06: Đồng bộ ngay trạng thái preview/operation từ máy chủ để hiển thị khung incomplete / nút Resume
      if (isLiveMode) {
        // R17-03: Chỉ đọc trạng thái từ máy chủ (không truyền xác nhận 14 buổi của khóa cũ)
        await fetchCourseClosePreview(requestClassId);
        // R13-05: Người dùng có thể đã đổi lớp trong lúc chờ phản hồi mạng, không hiện thông báo của lớp cũ đè lên lớp mới
        if (selectedClassIdRef.current !== requestClassId) {
          return;
        }
      }
      if (res.success) {
        setCloseResultNotice(res.message);
        setAlertNotice({ text: res.message, isError: false });
        setCsvVerificationResult(null);
      } else {
        setAlertNotice({ text: res.message, isError: true });
      }
    } finally {
      // R4-06 / R3-07: Luôn giải phóng đúng lớp vừa chạy xong bất kể người dùng chuyển sang lớp nào
      setClosingByClassId((prev) => ({ ...prev, [requestClassId]: false }));
      setClosingClassId((prev) => (prev === requestClassId ? null : prev));
    }
  };

  // Course close preview details
  const closePreview = selectedClass
    ? generateCourseClosePreview(selectedClass.id, { isSchedule14Confirmed: confirmed14Sessions })
    : null;
  const currentCloseOp = selectedClass ? courseCloseOperations[selectedClass.id] : null;

  // R8-03: Kiểm tra Admin đã mở và xác nhận đúng bản CSV mới nhất của lớp hiện tại
  const isLatestCsvOpenedConfirmed = Boolean(
    selectedClass &&
    csvVerificationResult &&
    csvVerificationResult.classId === selectedClass.id &&
    csvVerificationResult.valid &&
    csvVerificationResult.sha256 &&
    confirmedCsvOpenedByClass[selectedClass.id] === csvVerificationResult.sha256
  );

  const isIncomplete = Boolean(currentCloseOp?.status && ['incomplete', 'deleting_storage', 'deleting_db'].includes(currentCloseOp.status));
  const showCloseSectionDetails =
    isCloseSectionOpen ||
    isIncomplete ||
    Boolean(selectedClass && csvVerificationResult && csvVerificationResult.classId === selectedClass.id) ||
    Boolean(closeResultNotice);

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-3xl border border-[#CBD5E1] p-6 sm:p-8 shadow-[0_2px_8px_rgba(15,23,42,0.06)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${
              isAdmin
                ? 'bg-[#F3F4F6] text-[#1F2430] border-[#CBD5E1]'
                : 'bg-[#E8F0FE] text-[#2F54C6] border-[#BBD0FA]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${isAdmin ? 'bg-[#1F2430]' : 'bg-[#2F54C6]'}`}
            />
            <span>{isAdmin ? 'Quản trị viên (Admin)' : 'Giáo viên'}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
            Quản lý Lớp học, Danh sách học sinh & Cấp mã PIN
          </h1>
          <p className="text-xs text-[#334155] max-w-2xl leading-relaxed">
            Dùng chung cho Admin và Giáo viên theo phân quyền. Admin quản lý cấp phát PIN và kết thúc khóa;
            Giáo viên theo dõi tiến độ và học sinh.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => {
              setCreateClassError(null);
              setNewClassCode('');
              setNewClassName('');
              setNewClassCourseId('');
              setNewClassTeacherId('');
              setCreateClassModalOpen(true);
            }}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#2F54C6] hover:bg-[#2443A3] text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] self-start sm:self-auto shrink-0 cursor-pointer"
          >
            <IconPlus className="w-4 h-4" />
            <span>Tạo lớp học mới</span>
          </button>
        )}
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
            <IconAlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <IconCheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span className="font-semibold flex-1">{alertNotice.text}</span>
          <button
            onClick={() => setAlertNotice(null)}
            className="text-[#475569] hover:text-[#0F172A] cursor-pointer transition-colors"
          >
            <IconX className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Class Selector Bar */}
      <div className="bg-white rounded-2xl border border-[#CBD5E1] p-4 sm:px-6 shadow-[0_2px_8px_rgba(15,23,42,0.06)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mr-1">
            Chọn lớp học:
          </span>
          <div className="inline-flex flex-wrap items-center gap-1.5 bg-[#F1F5F9] p-1.5 rounded-2xl border border-[#CBD5E1]">
            {visibleClasses.length > 0 ? (
              visibleClasses.map((cls) => {
                const isSelected = cls.id === selectedClass?.id;
                return (
                  <button
                    key={cls.id}
                    onClick={() => setSelectedClassId(cls.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                      isSelected
                        ? 'bg-[#2F54C6] text-white shadow-[0_1px_2px_rgba(24,28,36,0.08)]'
                        : 'text-[#334155] hover:text-[#0F172A] hover:bg-white'
                    }`}
                  >
                    {cls.code}
                  </button>
                );
              })
            ) : (
              <span className="text-xs text-[#475569] italic px-2">Không có lớp học nào thuộc quyền quản lý</span>
            )}
          </div>
        </div>

        {selectedClass && (
          <div className="text-xs text-[#334155] font-mono bg-[#F1F5F9] px-3.5 py-2 rounded-xl border border-[#CBD5E1]">
            Khóa hiện tại:{' '}
            <span className="font-bold text-[#0F172A]">
              {selectedCourse ? selectedCourse.title : 'Chưa gán khóa học'}
            </span>
          </div>
        )}
      </div>

      {/* Empty / Unassigned State for Teacher or Empty System */}
      {!selectedClass && (
        <div className="bg-white rounded-2xl border border-[#CBD5E1] p-12 text-center shadow-[0_2px_8px_rgba(15,23,42,0.06)]">
          <div className="w-12 h-12 rounded-2xl bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E] flex items-center justify-center mx-auto mb-3">
            <IconAlertCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold text-[#0F172A] tracking-tight mb-1">
            {isTeacher ? 'Chưa được phân công phụ trách lớp học' : 'Chưa chọn lớp học'}
          </h3>
          <p className="text-xs text-[#334155] max-w-md mx-auto leading-relaxed">
            {isTeacher
              ? 'Tài khoản giáo viên hiện tại chưa được phân công lớp học nào, hoặc lớp trước đó nằm ngoài quyền hạn được giao. Bạn chỉ có quyền theo dõi danh sách và tiến độ của các lớp được phân công.'
              : 'Hiện chưa có lớp học nào khả dụng trong hệ thống.'}
          </p>
        </div>
      )}

      {/* Active Class Info & PIN Actions */}
      {selectedClass && (
        <div className="bg-white rounded-2xl border border-[#CBD5E1] p-6 sm:p-8 shadow-[0_2px_8px_rgba(15,23,42,0.06)] space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#CBD5E1]">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-extrabold text-[#0F172A] tracking-tight">{selectedClass.name}</h2>
                <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-[#E8F0FE] text-[#2F54C6] border border-[#BBD0FA]">
                  {selectedClass.code}
                </span>
                {selectedClass.status === 'archived' && (
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FEECEB] text-[#A51D14] border border-[#F5B7B1]">
                    Lớp đã lưu trữ
                  </span>
                )}
                {selectedClass.status === 'completed' && (
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#E8F0FE] text-[#2F54C6] border border-[#BBD0FA]">
                    Đã kết thúc khóa 14 buổi
                  </span>
                )}
              </div>
              <p className="text-xs text-[#334155] mt-1.5 leading-relaxed">
                Sĩ số lớp: <span className="font-bold text-[#0F172A] tabular-nums">{classStudents.length} học sinh</span> |
                Tổng học sinh từng tham gia đợt:{' '}
                <span className="font-bold text-[#0F172A] tabular-nums">{batchStudents.length} học sinh</span> (gồm cả đã
                chuyển/lưu trữ) |
                Giáo viên phụ trách:{' '}
                <span className="font-bold text-[#0F172A]">
                  {users.find((u) => u.id === selectedClass.teacherId)?.name || 'Chưa phân công'}
                </span>
              </p>
            </div>

            {/* Class Actions (Admin only can edit class / assign teacher; PIN Actions Admin only) */}
            {isAdmin ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditClassCode(selectedClass.code);
                    setEditClassName(selectedClass.name);
                    setEditClassTeacherId(selectedClass.teacherId || '');
                    setEditClassCourseId(selectedClass.courseId || '');
                    setUpdateClassError(null);
                    setEditClassModalOpen(true);
                  }}
                  className="min-h-[40px] px-4 py-2 bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] text-[#0F172A] rounded-xl text-xs font-semibold transition-all active:scale-[0.98] flex items-center gap-1.5 cursor-pointer"
                  title="Sửa mã lớp, tên lớp, gán khóa học 14 buổi và phân công giáo viên phụ trách"
                >
                  <IconFileText className="w-4 h-4 text-[#334155]" />
                  <span>Sửa lớp / Gán khóa &amp; GV</span>
                </button>

                <button
                  type="button"
                  disabled={isIssuingPins}
                  onClick={handleIssueInitialPins}
                  className="min-h-[40px] px-4 py-2 bg-[#2F54C6] hover:bg-[#2443A3] disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] flex items-center gap-1.5 cursor-pointer"
                  title="Chỉ tạo PIN cho các học sinh trong lớp chưa có mã PIN"
                >
                  {isIssuingPins ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Đang cấp PIN...</span>
                    </>
                  ) : (
                    <>
                      <IconKey className="w-4 h-4" />
                      <span>Cấp PIN lần đầu (Cho HS chưa có PIN)</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="text-xs text-[#475569] italic bg-[#F1F5F9] px-3.5 py-2 rounded-xl border border-[#CBD5E1]">
                (Quy tắc bảo mật: Giáo viên không có quyền cấp mã PIN, sửa lớp hoặc xem lại CSV mã PIN)
              </div>
            )}
          </div>

          {/* Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#475569]">
                <IconSearch className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên hoặc mã học sinh..."
                className="w-full pl-10 pr-4 py-2.5 text-xs text-[#0F172A] placeholder:text-[#475569] bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/20 transition-all"
              />
            </div>
            <span className="text-xs font-semibold text-[#475569] tabular-nums">
              Hiển thị {filteredStudents.length}/{classStudents.length} học sinh
            </span>
          </div>

          {/* Student Roster Table */}
          <div className="border border-[#CBD5E1] rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F1F5F9] text-[#334155] font-bold border-b border-[#CBD5E1] uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3.5">Mã học sinh</th>
                  <th className="px-4 py-3.5">Họ và tên</th>
                  <th className="px-4 py-3.5">Trạng thái PIN</th>
                  <th className="px-4 py-3.5">Tiến độ 14 buổi</th>
                  <th className="px-4 py-3.5">Trạng thái hồ sơ</th>
                  <th className="px-4 py-3.5 text-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D5DDE8]">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-[#475569]">
                      Không có học sinh nào phù hợp với bộ lọc.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((st) => {
                    const progress = getStudentProgress(st.id);
                    const hasPin = Boolean(st.hasPin ?? st.pinHash);

                    return (
                      <tr key={st.id} className="hover:bg-[#F1F5F9] transition-colors">
                        <td className="px-4 py-3.5 font-mono font-semibold text-[#2F54C6]">{st.studentCode}</td>
                        <td className="px-4 py-3.5 font-bold text-[#0F172A]">{st.fullName}</td>
                        <td className="px-4 py-3.5">
                          {hasPin ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8FAEF] text-[#0C5E3A] border border-[#9EE0BC]">
                              <IconCheckCircle className="w-3 h-3" />
                              <span>Đã cấp PIN 8 số</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E]">
                              <IconAlertTriangle className="w-3 h-3" />
                              <span>Chưa có PIN</span>
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2 tabular-nums">
                            <span className="font-bold text-[#0F172A]">
                              {progress.completedSessionsCount}/14 buổi
                            </span>
                            <span className="text-[11px] text-[#475569]">({progress.percentage}%)</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          {st.status === 'active' ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8FAEF] text-[#0C5E3A] border border-[#9EE0BC]">
                              Đang học
                            </span>
                          ) : st.status === 'transferred' ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF3D6] text-[#7D4E07] border border-[#EFD07E]">
                              Đã chuyển lớp
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEECEB] text-[#A51D14] border border-[#F5B7B1]">
                              Đã lưu trữ
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            onClick={() => {
                              setSelectedStudent(st);
                              setDrawerOpen(true);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#BBD0FA] hover:bg-[#E8F0FE] hover:text-[#2F54C6] font-semibold text-[#0F172A] text-xs transition-all active:scale-[0.98] cursor-pointer"
                          >
                            Mở hồ sơ
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Course Close Section: ADMIN ONLY */}
      {isAdmin && selectedClass && (
        <div className="bg-white rounded-2xl border border-[#CBD5E1] p-6 sm:p-8 shadow-[0_2px_8px_rgba(15,23,42,0.06)] space-y-6">
          {/* Header Khu vực Kết thúc khóa 14 buổi */}
          <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${showCloseSectionDetails ? 'pb-5 border-b border-[#CBD5E1]' : ''}`}>
            <div className="flex items-start gap-3.5">
              <div className="p-3 rounded-2xl bg-[#FEECEB] text-[#A51D14] border border-[#F5B7B1] shrink-0">
                <IconAlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#E8F0FE] text-[#2F54C6] border border-[#BBD0FA]">
                    Đóng khóa 14 buổi
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight">
                    Kết thúc khóa 14 buổi, Xuất báo cáo CSV &amp; Dọn dữ liệu cũ
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold text-[11px] tabular-nums border ${
                      storageQuota?.isExceeded || (isLiveMode && storageQuotaError)
                        ? 'bg-[#FEECEB] text-[#A51D14] border-[#F5B7B1]'
                        : storageQuota?.isWarning
                        ? 'bg-[#FEF3D6] text-[#7D4E07] border-[#EFD07E]'
                        : 'bg-[#E8FAEF] text-[#0C5E3A] border-[#9EE0BC]'
                    }`}
                  >
                    Dung lượng: {((storageQuota?.anticipatedTotalBytes || 0) / (1024 * 1024)).toFixed(1)} / 800 MB
                  </span>
                </div>
                <p className="text-xs text-[#334155] mt-1.5 leading-relaxed">
                  Dùng khi lớp đã học xong 14 buổi: xuất bảng điểm tổng kết CSV 14 buổi cho toàn bộ học sinh rồi dọn sạch bài nộp cũ để chuyển sang khóa tiếp theo.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {(!isLiveMode || (selectedClass.isFixture || selectedClass.code === 'ROB-K14-M5-01')) && (
                <>
                  <button
                    type="button"
                    disabled={isSeedingFixture}
                    onClick={() => handleSeedFixture(false)}
                    className="px-3.5 py-2 bg-[#E8F0FE] hover:bg-[#2F54C6] text-[#2F54C6] hover:text-white border border-[#BBD0FA] hover:border-[#2F54C6] rounded-xl text-xs font-semibold transition-all active:scale-[0.98] flex items-center gap-1.5 cursor-pointer"
                  >
                    <IconRefreshCw className={`w-3.5 h-3.5 ${isSeedingFixture ? 'animate-spin' : ''}`} />
                    <span>Chuẩn bị Lớp mẫu 14 buổi Mốc 5 (ROB-K14-M5-01)</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSeedingFixture}
                    onClick={() => handleSeedFixture(true)}
                    className="px-3 py-2 bg-white hover:bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1] hover:border-[#94A3B8] rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                    title="Dọn sạch dữ liệu lớp mẫu Mốc 5"
                  >
                    Dọn sạch
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setIsCloseSectionOpen((prev) => !prev)}
                className="px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:border-[#94A3B8] hover:bg-[#F1F5F9] text-[#0F172A] text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer"
              >
                {showCloseSectionDetails ? 'Thu gọn công cụ đóng khóa ▲' : 'Mở công cụ Kết thúc khóa 14 buổi ▼'}
              </button>
            </div>
          </div>

          {showCloseSectionDetails && (
            <>
          {/* 1. Thẻ Giám sát Dung lượng Storage (700 MB Cảnh báo / 800 MB Chặn tải tệp) */}
          <div className={`p-5 rounded-2xl border transition-colors ${
            storageQuota?.isExceeded
              ? 'bg-[#FEECEB] border-[#F5B7B1]'
              : storageQuota?.isWarning
              ? 'bg-[#FEF3D6] border-[#EFD07E]'
              : 'bg-[#F1F5F9] border-[#CBD5E1]'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-extrabold text-xs text-[#0F172A]">
                  Dung lượng lưu trữ bài nộp của hệ thống (Cảnh báo ở 700 MB / Tạm ngưng nhận tệp ở 800 MB)
                </span>
                {(isLiveMode && (storageQuotaError || storageQuota?.code === 'STORAGE_QUOTA_STATUS_UNKNOWN' || (storageQuota as any)?.statusUnknown)) ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#B83227] text-white flex items-center gap-1">
                    <IconAlertCircle className="w-3.5 h-3.5" />
                    LỖI KẾT NỐI HẠN MỨC STORAGE
                  </span>
                ) : storageQuota?.isExceeded ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#B83227] text-white">
                    ĐÃ CHẠM HẠN MỨC — CHẶN TẢI TỆP MỚI
                  </span>
                ) : storageQuota?.isWarning ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#8F5B0A] text-white">
                    CẢNH BÁO DUNG LƯỢNG (≥ 700 MB)
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8FAEF] text-[#0C5E3A] border border-[#9EE0BC]">
                    Dung lượng an toàn
                  </span>
                )}
              </div>

              {/* Nút thử kịch bản dung lượng TEST */}
              {!isLiveMode ? (
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-[#475569] text-[11px]">Thử kịch bản:</span>
                  <button
                    type="button"
                    onClick={() => handleSetQuotaBaseline(0)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#CBD5E1] text-[#0F172A] hover:border-[#94A3B8] hover:bg-[#F1F5F9] text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    0 MB
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetQuotaBaseline(720 * 1024 * 1024)}
                    className="px-2.5 py-1 rounded-lg bg-[#FEF3D6] border border-[#EFD07E] text-[#7D4E07] hover:bg-[#FCEFC7] text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    720 MB (Cảnh báo)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetQuotaBaseline(810 * 1024 * 1024)}
                    className="px-2.5 py-1 rounded-lg bg-[#FEECEB] border border-[#F5B7B1] text-[#A51D14] hover:bg-[#FDE2E1] text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    810 MB (Chặn tải)
                  </button>
                  <button
                    type="button"
                    onClick={() => fetchStorageQuota(0).catch(() => {})}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#94A3B8] text-[#0F172A] hover:bg-[#F1F5F9] text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    Làm mới
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => fetchStorageQuota(0).catch(() => {})}
                    className="px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] text-[#0F172A] text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    Kiểm tra lại hạn mức
                  </button>
                </div>
              )}
            </div>

            {/* Thanh tiến trình dung lượng */}
            <div className="space-y-2 text-xs">
              <div className="w-full bg-[#E5E7EB] rounded-full h-2.5 overflow-hidden flex">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    storageQuota?.isExceeded
                      ? 'bg-[#B83227]'
                      : storageQuota?.isWarning
                      ? 'bg-[#D97706]'
                      : 'bg-[#2F54C6]'
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      ((storageQuota?.anticipatedTotalBytes || 0) / (800 * 1024 * 1024)) * 100
                    )}%`,
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between text-[11px] text-[#334155] gap-2 tabular-nums">
                <div>
                  Đang dùng: <strong className="text-[#0F172A]">{(((storageQuota?.usedStorageBytes || 0) + (storageQuota?.orgBaselineBytes || 0)) / (1024 * 1024)).toFixed(1)} MB</strong>
                  {storageQuota?.activeReservedBytes ? (
                    <span> + Đang tải lên: <strong className="text-[#0F172A]">{((storageQuota.activeReservedBytes) / (1024 * 1024)).toFixed(1)} MB</strong></span>
                  ) : null}
                  {' '}= Tổng: <strong className={storageQuota?.isExceeded ? 'text-[#A51D14]' : storageQuota?.isWarning ? 'text-[#7D4E07]' : 'text-[#0F172A]'}>
                    {((storageQuota?.anticipatedTotalBytes || 0) / (1024 * 1024)).toFixed(1)} MB
                  </strong> / 800 MB
                </div>
                <div className="text-[#475569]">
                  Cảnh báo: 700 MB | Tối đa: 800 MB (Nộp bài bằng link luôn mở)
                </div>
              </div>

              {isLiveMode && (storageQuotaError || storageQuota?.code === 'STORAGE_QUOTA_STATUS_UNKNOWN' || (storageQuota as any)?.statusUnknown) && (
                <div className="p-3.5 bg-white border border-[#F5B7B1] rounded-xl text-[#A51D14] text-xs font-semibold flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <IconAlertCircle className="w-4 h-4 text-[#A51D14] shrink-0" />
                    <span>
                      {storageQuotaError || 'Chưa xác định được trạng thái dung lượng Storage từ máy chủ. Vui lòng bấm Kiểm tra lại hạn mức.'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => fetchStorageQuota(0).catch(() => {})}
                    className="px-3 py-1.5 bg-[#B83227] hover:bg-[#9E2A21] text-white text-xs font-semibold rounded-xl shrink-0 transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Kiểm tra lại hạn mức
                  </button>
                </div>
              )}

              {storageQuota?.isExceeded && !storageQuotaError && (
                <div className="p-3.5 bg-white border border-[#F5B7B1] rounded-xl text-[#A51D14] text-xs font-semibold flex items-center gap-2">
                  <IconAlertCircle className="w-4 h-4 text-[#A51D14] shrink-0" />
                  <span>
                    Chốt chặn dung lượng: Hệ thống đã chặn bắt đầu các lượt tải tệp mới để tránh vượt hạn mức tổ chức. Học sinh vẫn có thể nộp bài tập bằng liên kết (link) bình thường.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 2. Bảng Xem trước Phạm vi & Tác động Đóng khóa */}
          {closePreview && (
            <div className="space-y-3">
              <h4 className="font-bold text-[#334155] text-[11px] uppercase tracking-wider">
                Xem trước phạm vi đợt học &amp; Dữ liệu sẽ bị xóa vĩnh viễn:
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
                <div className="p-4 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1]">
                  <span className="text-[#334155] block mb-1">Tổng số học sinh đợt:</span>
                  <span className="text-lg font-extrabold text-[#0F172A] tracking-tight tabular-nums">
                    {closePreview.totalParticipants} học sinh
                  </span>
                  <span className="block text-[11px] text-[#475569] mt-1 tabular-nums">
                    ({closePreview.activeParticipantsCount || 0} đang học, {closePreview.transferredCount || 0} chuyển lớp, {closePreview.archivedCount || 0} lưu trữ)
                  </span>
                </div>

                <div className="p-4 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1]">
                  <span className="text-[#334155] block mb-1">Số dòng CSV 14 buổi:</span>
                  <span className="text-lg font-extrabold text-[#2F54C6] tracking-tight tabular-nums">
                    {closePreview.totalParticipants * 14} dòng
                  </span>
                  <span className="block text-[11px] text-[#475569] mt-1 tabular-nums">
                    ({closePreview.totalParticipants} HS x 14 buổi chuẩn cố định)
                  </span>
                </div>

                <div className="p-4 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1]">
                  <span className="text-[#334155] block mb-1">Hoàn tất 14/14 buổi:</span>
                  <span className="text-lg font-extrabold text-[#0C5E3A] tracking-tight tabular-nums">
                    {closePreview.completedAll14Count || 0} / {closePreview.totalParticipants} HS
                  </span>
                  <span className="block text-[11px] text-[#475569] mt-1 tabular-nums">
                    Chưa xong: {closePreview.incompleteStudentsCount || 0} HS ({closePreview.unsubmittedStudentsCount || 0} chưa nộp bài nào)
                  </span>
                </div>

                <div className="p-4 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1]">
                  <span className="text-[#334155] block mb-1">Dữ liệu sẽ xóa vĩnh viễn:</span>
                  <span className="text-lg font-extrabold text-[#A51D14] tracking-tight tabular-nums">
                    {closePreview.quizResultsCount} quiz / {closePreview.submissionsCount} bài nộp
                  </span>
                  <span className="block text-[11px] text-[#475569] mt-1 tabular-nums">
                    {closePreview.storageFilesCount || 0} tệp ({(((closePreview.storageBytesCount || 0)) / (1024 * 1024)).toFixed(1)} MB) không thể hoàn tác
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* CẢNH BÁO ĐỎ: Về tiến độ học sinh (KHÔNG chặn Admin xác nhận) */}
          {closePreview && closePreview.warnings.length > 0 && (
            <div className="p-4 bg-[#FEECEB] border border-[#F5B7B1] rounded-2xl text-xs space-y-1.5 text-[#A51D14]">
              <div className="font-bold flex items-center gap-1.5">
                <IconAlertTriangle className="w-4 h-4 shrink-0" />
                <span>LƯU Ý VỀ TIẾN ĐỘ HỌC SINH TRƯỚC KHI ĐÓNG KHÓA (KHÔNG CHẶN ĐÓNG KHÓA):</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 pl-1">
                {closePreview.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
              <p className="text-[11px] italic pt-1.5 border-t border-[#F5B7B1] mt-1.5">
                * Lưu ý: Học sinh chưa hoàn tất hoặc còn bài chờ chấm được liệt kê để Admin cân nhắc. Tệp CSV chỉ là báo cáo tổng kết, không phải bản backup và không thể khôi phục dữ liệu đã xóa.
              </p>
            </div>
          )}

          {/* LỖI KỸ THUẬT CHẶN (Buộc dừng kể cả khi Admin muốn tiếp tục) */}
          {closePreview && closePreview.blockErrors.length > 0 && (
            <div className="p-4 bg-[#FEF3D6] border border-[#EFD07E] rounded-2xl text-xs space-y-1.5 text-[#7D4E07]">
              <div className="font-bold flex items-center gap-1.5">
                <IconAlertCircle className="w-4 h-4 shrink-0" />
                <span>CẦN XỬ LÝ TRƯỚC KHI ĐÓNG KHÓA:</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 pl-1">
                {closePreview.blockErrors.map((err, idx) => (
                  <li key={idx} className="font-medium">{err}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Tác vụ chưa hoàn tất (Incomplete Task Warning & Resume Button) */}
          {isIncomplete && (
            <div className="p-4 bg-[#FEF3D6] border-2 border-[#EFD07E] rounded-2xl text-xs space-y-2.5 text-[#7D4E07]">
              <div className="font-bold flex items-center gap-1.5">
                <IconAlertTriangle className="w-5 h-5 shrink-0" />
                <span>TÁC VỤ ĐÓNG KHÓA ĐANG DỞ DANG — CẦN BẤM TIẾP TỤC</span>
              </div>
              <p>
                Tác vụ xóa trước đó đã dừng lại giữa chừng. Đã xóa{' '}
                <strong className="tabular-nums">{(currentCloseOp.deletedStoragePaths || []).length} tệp</strong>, còn lại{' '}
                <strong className="tabular-nums">{(currentCloseOp.remainingStoragePaths || []).length} tệp</strong>.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  disabled={isClosingCourse}
                  onClick={() => handleExecuteClose(true)}
                  className="px-4 py-2.5 bg-[#1F2430] hover:bg-[#11151C] disabled:opacity-50 text-white rounded-xl font-semibold transition-all active:scale-[0.98] flex items-center gap-1.5 cursor-pointer"
                >
                  <IconRotateCcw className={`w-4 h-4 ${isClosingCourse ? 'animate-spin' : ''}`} />
                  <span>Tiếp tục hoàn tất tác vụ xóa (Resume)</span>
                </button>
              </div>
            </div>
          )}

          {/* 3. Bước 1: Xác nhận 14 buổi & Xuất + Tự kiểm tra CSV 14 buổi */}
          <div className="p-5 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1] space-y-3.5">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#2F54C6] text-white font-bold text-xs flex items-center justify-center shrink-0">
                1
              </span>
              <span className="font-extrabold text-[#0F172A] text-xs">
                Bước 1: Xác nhận đủ 14 buổi theo lịch &amp; Tải báo cáo CSV 14 buổi
              </span>
            </div>

            <label className="flex items-start gap-3 cursor-pointer bg-white p-3.5 rounded-xl border border-[#CBD5E1] hover:border-[#BBD0FA] transition-colors">
              <input
                type="checkbox"
                checked={confirmed14Sessions}
                onChange={(e) => {
                  const val = e.target.checked;
                  setConfirmed14Sessions(val);
                  if (selectedClass) {
                    setConfirmed14SessionsForClass(selectedClass.id, val).catch(() => {});
                  }
                }}
                className="mt-0.5 w-4 h-4 accent-[#3B62D6] rounded border-[#94A3B8] focus:ring-[#3B62D6]"
              />
              <div className="text-xs">
                <span className="font-bold text-[#0F172A] block">
                  Admin xác nhận lớp {selectedClass.code} đã hoàn thành đủ 14 buổi theo lịch trình thực tế
                </span>
                <span className="text-[#334155]">
                  (Điều kiện bắt buộc trước khi xuất báo cáo tổng kết và đóng khóa.)
                </span>
              </div>
            </label>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={isExportingCsv || !selectedClass}
                onClick={handleExportCloseCsv}
                className="px-4 py-2.5 bg-[#1F2430] hover:bg-[#11151C] disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] flex items-center gap-2 cursor-pointer"
              >
                <IconDownload className={`w-4 h-4 ${isExportingCsv ? 'animate-spin' : ''}`} />
                <span className="tabular-nums">
                  {isExportingCsv
                    ? 'Đang xuất & kiểm tra CSV...'
                    : `Xuất & Tự kiểm tra CSV 14 Buổi (${closePreview ? closePreview.totalParticipants * 14 : 0} dòng)`}
                </span>
              </button>
            </div>

            {/* Bảng kết quả tự kiểm tra CSV */}
            {csvVerificationResult && csvVerificationResult.classId === selectedClass.id && (
              <div className={`p-4 rounded-2xl border text-xs space-y-2 ${
                csvVerificationResult.valid
                  ? 'bg-[#E8FAEF] border-[#9EE0BC] text-[#0C5E3A]'
                  : 'bg-[#FEECEB] border-[#F5B7B1] text-[#A51D14]'
              }`}>
                <div className="font-bold flex items-center gap-1.5">
                  {csvVerificationResult.valid ? (
                    <IconCheckCircle className="w-4 h-4 shrink-0" />
                  ) : (
                    <IconAlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    KẾT QUẢ KIỂM TRA BÁO CÁO CSV 14 BUỔI:{' '}
                    {csvVerificationResult.valid ? 'HỢP LỆ 100%' : 'PHÁT HIỆN LỖI DỮ LIỆU'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1 tabular-nums">
                  <div>
                    • Số học sinh trong đợt: <strong>{csvVerificationResult.participantCount}</strong> học sinh
                  </div>
                  <div>
                    • Tổng số dòng báo cáo: <strong>{csvVerificationResult.rowCount}</strong> dòng ({csvVerificationResult.participantCount} x 14 buổi)
                  </div>
                  <div>
                    • Kiểm tra bảo mật: <strong>An toàn</strong> (không chứa mã PIN hay mật khẩu)
                  </div>
                  <div>
                    • Cấu trúc 14 buổi: <strong>Đạt chuẩn</strong> (sẵn sàng tải về lưu trữ)
                  </div>
                </div>

                {!csvVerificationResult.valid && (
                  <ul className="list-disc list-inside text-[#A51D14] space-y-0.5 pt-1">
                    {csvVerificationResult.errors.map((err: string, i: number) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                )}

                {csvVerificationResult.valid && (
                  <label className="flex items-start gap-2.5 cursor-pointer bg-white p-3.5 rounded-xl border border-[#9EE0BC] mt-2">
                    <input
                      type="checkbox"
                      checked={Boolean(
                        csvVerificationResult.sha256 &&
                        confirmedCsvOpenedByClass[selectedClass.id] === csvVerificationResult.sha256
                      )}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        const sha = csvVerificationResult.sha256 || '';
                        setConfirmedCsvOpenedByClass((prev) => ({
                          ...prev,
                          [selectedClass.id]: checked ? sha : '',
                        }));
                      }}
                      className="mt-0.5 w-4 h-4 accent-[#0F6B43] rounded border-[#9EE0BC] focus:ring-[#0F6B43]"
                    />
                    <div className="text-[11px]">
                      <span className="font-bold text-[#0F172A] block">
                        Admin/Owner xác nhận đã tải về, mở tệp CSV và kiểm tra đúng lớp ({selectedClass.code}) / khóa học ({selectedCourse?.title || '14 buổi'}) cùng bảng kiểm tra đủ 14 buổi
                      </span>
                      <span className="text-[#0C5E3A]">
                        (Bắt buộc trước khi xóa. Tệp CSV là báo cáo tổng kết, không phải bản backup và không khôi phục được dữ liệu đã xóa.)
                      </span>
                    </div>
                  </label>
                )}
              </div>
            )}
          </div>

          {/* 4. Bước 2: Chọn Khóa học mới (tùy chọn) & Xác nhận Xóa vĩnh viễn */}
          <div className="p-5 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1] space-y-3.5">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#B83227] text-white font-bold text-xs flex items-center justify-center shrink-0">
                2
              </span>
              <span className="font-extrabold text-[#0F172A] text-xs">
                Bước 2: Chọn Khóa học kế tiếp (tùy chọn) &amp; Xác nhận Xóa vĩnh viễn dữ liệu cũ
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#0F172A] mb-1.5">
                  Gán Khóa học mới cho lớp sau khi xóa:
                </label>
                <select
                  value={nextCourseId}
                  onChange={(e) => setNextCourseId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#0F172A] font-medium focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/20 transition-all"
                >
                  <option value="">-- Không gán khóa mới (Đóng lớp sang Hoàn thành) --</option>
                  {courses
                    .filter((c) => c.id !== selectedClass.courseId)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} (14 Buổi)
                      </option>
                    ))}
                </select>
                <p className="text-[11px] text-[#475569] mt-1">
                  Nếu chọn khóa học mới, lớp sẽ được gán khóa này và đặt lại tiến độ mới 0/14.
                </p>
              </div>

              {(!isLiveMode || (selectedClass.isFixture || selectedClass.code === 'ROB-K14-M5-01')) && (
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1.5">
                    Chế độ kiểm thử an toàn trên TEST:
                  </label>
                  <select
                    value={(selectedClass.isFixture || selectedClass.code === 'ROB-K14-M5-01') ? simulateFailureStage : 'none'}
                    disabled={!(selectedClass.isFixture || selectedClass.code === 'ROB-K14-M5-01')}
                    onChange={(e) => setSimulateFailureStage(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#0F172A] font-medium focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/20 disabled:bg-[#F3F4F6] disabled:text-[#475569] disabled:cursor-not-allowed transition-all"
                  >
                    <option value="none">Bình thường (Thực thi xóa thành công 100%)</option>
                    {(selectedClass.isFixture || selectedClass.code === 'ROB-K14-M5-01') && (
                      <>
                        <option value="mid_storage_batch">Mô phỏng lỗi giữa các lô Storage (Dừng ở Chưa hoàn tất)</option>
                        <option value="between_storage_and_db">Mô phỏng lỗi giữa Storage và DB (Dừng ở Chưa hoàn tất)</option>
                      </>
                    )}
                  </select>
                  <p className="text-[11px] text-[#475569] mt-1">
                    Kiểm thử khả năng chịu lỗi và tính năng Tiếp tục (Resume) trên lớp mẫu.
                  </p>
                </div>
              )}
            </div>

            {/* Nút xác nhận đóng khóa */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#CBD5E1]">
              <div className="text-[11px] text-[#334155]">
                {!confirmed14Sessions
                  ? 'Chưa tích xác nhận đủ 14 buổi theo lịch.'
                  : !closePreview?.csvVerified || (csvVerificationResult && csvVerificationResult.classId !== selectedClass.id)
                  ? 'Bắt buộc phải Xuất & Tự kiểm tra CSV thành công trước khi mở nút Xóa.'
                  : !isLatestCsvOpenedConfirmed
                  ? 'Bắt buộc phải tích xác nhận đã mở và kiểm tra tệp CSV mới nhất đúng lớp/khóa trước khi mở nút Xóa.'
                  : 'Đã sẵn sàng. Thao tác xóa vĩnh viễn không thể khôi phục.'}
              </div>

              <button
                type="button"
                disabled={!closePreview?.canExecuteDelete || isClosingCourse || (csvVerificationResult && csvVerificationResult.classId !== selectedClass.id) || !isLatestCsvOpenedConfirmed}
                onClick={() => setCloseConfirmModalOpen(true)}
                className="px-4 py-2.5 bg-[#B83227] hover:bg-[#9E2A21] disabled:opacity-40 disabled:hover:bg-[#B83227] text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] flex items-center gap-1.5 cursor-pointer"
              >
                <IconAlertTriangle className="w-4 h-4" />
                <span>Xác nhận Đóng khóa &amp; Xóa vĩnh viễn dữ liệu cũ</span>
              </button>
            </div>
          </div>
            </>
          )}
        </div>
      )}

      {/* Drawer: Student Detail & Actions */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={`Hồ sơ học sinh: ${selectedStudent?.fullName || ''}`}
        width="lg"
      >
        {selectedStudent && (
          <div className="space-y-6 text-xs">
            {/* Student Info */}
            <div className="p-4 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#0F172A] text-sm">{selectedStudent.fullName}</span>
                <span className="font-mono text-[#2F54C6] bg-[#E8F0FE] border border-[#BBD0FA] px-2 py-0.5 rounded-lg font-semibold">
                  {selectedStudent.studentCode}
                </span>
              </div>
              <div className="text-[#334155]">
                Lớp hiện tại: <span className="font-semibold text-[#0F172A]">{selectedClass?.code}</span>
              </div>
              <div className="text-[#334155]">
                Mã PIN:{' '}
                <span className="font-semibold text-[#0F172A]">
                  {selectedStudent.hasPin || selectedStudent.pinHash
                    ? `Đã cấp${
                        selectedStudent.pinIssuedAt
                          ? ` (${new Date(selectedStudent.pinIssuedAt).toLocaleDateString('vi-VN')})`
                          : ''
                      }`
                    : 'Chưa có PIN'}
                </span>
              </div>
              {selectedStudent.notes && (
                <div className="text-[#334155] italic">Ghi chú: {selectedStudent.notes}</div>
              )}
            </div>

            {/* Student Progress Overview */}
            <div>
              <h4 className="font-bold text-[#0F172A] text-xs mb-2">Tiến độ 14 buổi học:</h4>
              <div className="p-3.5 bg-[#E8F0FE] rounded-2xl border border-[#BBD0FA]">
                <div className="text-sm font-extrabold text-[#2F54C6] tabular-nums">
                  Đã hoàn thành {getStudentProgress(selectedStudent.id).completedSessionsCount}/14 buổi (
                  {getStudentProgress(selectedStudent.id).percentage}%)
                </div>
              </div>
            </div>

            {/* Admin Student Actions */}
            {isAdmin && (
              <div className="space-y-3.5 pt-4 border-t border-[#CBD5E1]">
                <h4 className="font-bold text-[#475569] text-[11px] uppercase tracking-wider">
                  Thao tác quản trị dành cho Admin:
                </h4>

                {/* Mode 2: Re-issue PIN for single student */}
                <div className="p-3.5 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1] flex items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-[#0F172A] block">Cấp lại mã PIN riêng</span>
                    <span className="text-[11px] text-[#334155]">
                      Tạo PIN 8 số mới cho riêng học sinh này. Không đổi PIN các bạn khác.
                    </span>
                  </div>
                  <button
                    disabled={isReissuingPin}
                    onClick={() => handleReissueSinglePin(selectedStudent)}
                    className="px-3.5 py-2 bg-[#2F54C6] hover:bg-[#2443A3] disabled:opacity-50 text-white rounded-xl font-semibold text-xs transition-all active:scale-[0.98] shrink-0 flex items-center gap-1 cursor-pointer"
                  >
                    {isReissuingPin ? (
                      <>
                        <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Đang cấp...</span>
                      </>
                    ) : (
                      'Cấp lại PIN'
                    )}
                  </button>
                </div>

                {/* Transfer Class */}
                <div className="p-3.5 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1] space-y-2.5">
                  <div>
                    <span className="font-bold text-[#0F172A] block">Chuyển sang lớp khác</span>
                    <span className="text-[11px] text-[#334155]">
                      Chuyển học sinh sang lớp đích. Lớp nguồn vẫn lưu học sinh trong đợt để xuất CSV tổng kết.
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={targetTransferClassId}
                      onChange={(e) => setTargetTransferClassId(e.target.value)}
                      className="flex-1 px-3 py-2 text-xs text-[#0F172A] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/20 transition-all"
                    >
                      <option value="">-- Chọn lớp chuyển tới --</option>
                      {classes
                        .filter((c) => c.id !== selectedClass?.id)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.code} — {c.name}
                          </option>
                        ))}
                    </select>
                    <button
                      disabled={!targetTransferClassId || isTransferring}
                      onClick={async () => {
                        setIsTransferring(true);
                        await new Promise((r) => setTimeout(r, 400));
                        const res = await transferStudent(selectedStudent.id, targetTransferClassId);
                        setIsTransferring(false);
                        if (res.success) {
                          setDrawerOpen(false);
                          setTargetTransferClassId('');
                          setAlertNotice({ text: res.message, isError: false });
                        } else {
                          setAlertNotice({ text: res.message, isError: true });
                        }
                      }}
                      className="px-3.5 py-2 bg-[#1F2430] hover:bg-[#11151C] disabled:opacity-40 text-white rounded-xl font-semibold text-xs transition-all active:scale-[0.98] flex items-center gap-1 cursor-pointer"
                    >
                      {isTransferring ? (
                        <>
                          <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Đang chuyển...</span>
                        </>
                      ) : (
                        'Chuyển'
                      )}
                    </button>
                  </div>
                </div>

                {/* Reset Progress */}
                <div className="p-3.5 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1] flex items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-[#0F172A] block">Đặt lại kết quả (Reset)</span>
                    <span className="text-[11px] text-[#334155]">
                      Xóa toàn bộ điểm quiz và bài nộp thực hành của em này.
                    </span>
                  </div>
                  <button
                    disabled={isResetting}
                    onClick={async () => {
                      if (confirm(`Xác nhận đặt lại kết quả của học sinh ${selectedStudent.fullName}?`)) {
                        setIsResetting(true);
                        await new Promise((r) => setTimeout(r, 400));
                        const res = await resetStudentProgress(selectedStudent.id);
                        setIsResetting(false);
                        if (res.success) {
                          setDrawerOpen(false);
                          setAlertNotice({ text: res.message, isError: false });
                        } else {
                          setAlertNotice({ text: res.message, isError: true });
                        }
                      }
                    }}
                    className="px-3.5 py-2 bg-[#FEF3D6] hover:bg-[#FCEFC7] text-[#7D4E07] border border-[#EFD07E] disabled:opacity-50 rounded-xl font-semibold text-xs transition-all active:scale-[0.98] shrink-0 flex items-center gap-1 cursor-pointer"
                  >
                    {isResetting ? (
                      <>
                        <span className="w-3 h-3 border-2 border-[#8F5B0A]/30 border-t-[#8F5B0A] rounded-full animate-spin" />
                        <span>Đang reset...</span>
                      </>
                    ) : (
                      'Reset'
                    )}
                  </button>
                </div>

                {/* Archive / Restore Student */}
                <div className="p-3.5 bg-[#F1F5F9] rounded-2xl border border-[#CBD5E1] flex items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-[#0F172A] block">
                      {selectedStudent.status === 'archived' ? 'Khôi phục tài khoản' : 'Lưu trữ tài khoản'}
                    </span>
                    <span className="text-[11px] text-[#334155]">
                      {selectedStudent.status === 'archived'
                        ? 'Mở lại quyền đăng nhập cho học sinh.'
                        : 'Khóa quyền đăng nhập và các phiên cũ.'}
                    </span>
                  </div>
                  {selectedStudent.status === 'archived' ? (
                    <button
                      disabled={isArchivingStudent}
                      onClick={async () => {
                        setIsArchivingStudent(true);
                        await new Promise((r) => setTimeout(r, 400));
                        const res = await restoreStudent(selectedStudent.id);
                        setIsArchivingStudent(false);
                        if (res.success) {
                          setDrawerOpen(false);
                          setAlertNotice({ text: res.message, isError: false });
                        } else {
                          setAlertNotice({ text: res.message, isError: true });
                        }
                      }}
                      className="px-3.5 py-2 bg-[#E8FAEF] hover:bg-[#DCFCE7] text-[#0C5E3A] border border-[#9EE0BC] disabled:opacity-50 rounded-xl font-semibold text-xs transition-all active:scale-[0.98] shrink-0 flex items-center gap-1 cursor-pointer"
                    >
                      {isArchivingStudent ? (
                        <>
                          <span className="w-3 h-3 border-2 border-[#0F6B43]/30 border-t-[#0F6B43] rounded-full animate-spin" />
                          <span>Đang mở...</span>
                        </>
                      ) : (
                        'Khôi phục'
                      )}
                    </button>
                  ) : (
                    <button
                      disabled={isArchivingStudent}
                      onClick={async () => {
                        setIsArchivingStudent(true);
                        await new Promise((r) => setTimeout(r, 400));
                        const res = await archiveStudent(selectedStudent.id);
                        setIsArchivingStudent(false);
                        if (res.success) {
                          setDrawerOpen(false);
                          setAlertNotice({ text: res.message, isError: false });
                        } else {
                          setAlertNotice({ text: res.message, isError: true });
                        }
                      }}
                      className="px-3.5 py-2 bg-[#FEECEB] hover:bg-[#FDE2E1] text-[#A51D14] border border-[#F5B7B1] disabled:opacity-50 rounded-xl font-semibold text-xs transition-all active:scale-[0.98] shrink-0 flex items-center gap-1 cursor-pointer"
                    >
                      {isArchivingStudent ? (
                        <>
                          <span className="w-3 h-3 border-2 border-[#B42318]/30 border-t-[#B42318] rounded-full animate-spin" />
                          <span>Đang khóa...</span>
                        </>
                      ) : (
                        'Lưu trữ'
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* Modal: PIN CSV One-time Download (Mode 1 & Mode 2 Output) */}
      <Modal
        isOpen={pinCsvModalOpen}
        onClose={() => setPinCsvModalOpen(false)}
        title={pinCsvData?.title || 'CSV Cấp mã PIN'}
        maxWidth="lg"
      >
        <div className="space-y-4 text-xs">
          <div className="p-3.5 bg-[#FEF3D6] border border-[#EFD07E] rounded-xl text-[#7D4E07] leading-relaxed">
            <span className="font-bold block mb-1">Lưu ý bảo mật mã PIN:</span>
            Tệp CSV này chỉ hiển thị một lần để Admin tải về và gửi cho giáo viên phát cho học sinh. Hệ thống không lưu lại mã PIN gốc sau khi đóng cửa sổ này.
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Xem trước nội dung tệp CSV một lần:
            </label>
            <pre className="p-3.5 bg-[#0d1117] text-[#c3e88d] border border-[#262f3d] font-mono text-[11px] rounded-xl overflow-x-auto max-h-48 whitespace-pre-wrap">
              {pinCsvData?.content}
            </pre>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#CBD5E1]">
            <button
              type="button"
              onClick={() => setPinCsvModalOpen(false)}
              className="px-4 py-2 bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] rounded-xl text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={() => {
                if (pinCsvData?.content) {
                  downloadCsvFile(`MINDX_PIN_CapMotLan_${selectedClass?.code || 'Class'}.csv`, pinCsvData.content);
                  setPinCsvModalOpen(false);
                }
              }}
              className="px-4 py-2 bg-[#2F54C6] hover:bg-[#2443A3] text-white font-semibold rounded-xl text-xs transition-all active:scale-[0.98] flex items-center gap-1.5 cursor-pointer"
            >
              <IconDownload className="w-4 h-4" />
              <span>Tải file CSV về máy</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal: Create Class (Admin only) */}
      <Modal
        isOpen={createClassModalOpen}
        onClose={() => {
          if (!isCreatingClass) {
            setCreateClassModalOpen(false);
            setCreateClassError(null);
          }
        }}
        title="Tạo lớp học mới"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (isCreatingClass) return;
            setIsCreatingClass(true);
            setCreateClassError(null);
            const res = await createClass({
              code: newClassCode.trim().toUpperCase(),
              name: newClassName.trim(),
              courseId: newClassCourseId || null,
              teacherId: newClassTeacherId ? newClassTeacherId.trim() : null,
            });
            setIsCreatingClass(false);
            if (res.success) {
              setCreateClassModalOpen(false);
              setAlertNotice({ text: res.message, isError: false });
              setNewClassCode('');
              setNewClassName('');
              setNewClassCourseId('');
              setNewClassTeacherId('');
            } else {
              setCreateClassError(res.message);
            }
          }}
          className="space-y-4 text-xs"
        >
          {createClassError && (
            <div className="p-3 rounded-xl bg-[#FEECEB] border border-[#F5B7B1] text-[#A51D14] text-xs flex items-center gap-2">
              <IconAlertCircle className="w-4 h-4 shrink-0" />
              <span className="font-semibold flex-1">{createClassError}</span>
            </div>
          )}

          <div>
            <label htmlFor="create-class-code" className="block font-semibold text-[#0F172A] mb-1.5">
              Mã lớp học (Ví dụ: ROB-K14-04)
            </label>
            <input
              id="create-class-code"
              type="text"
              required
              disabled={isCreatingClass}
              value={newClassCode}
              onChange={(e) => setNewClassCode(e.target.value)}
              placeholder="ROB-K14-04"
              className="w-full px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#475569] bg-white border border-[#CBD5E1] rounded-xl font-mono focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/20 disabled:bg-[#F3F4F6] disabled:text-[#475569] disabled:opacity-70 min-h-[44px] transition-all"
            />
          </div>

          <div>
            <label htmlFor="create-class-name" className="block font-semibold text-[#0F172A] mb-1.5">
              Tên lớp học
            </label>
            <input
              id="create-class-name"
              type="text"
              required
              disabled={isCreatingClass}
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              placeholder="Lớp Robotics K14 Chiều Thứ 5"
              className="w-full px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#475569] bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/20 disabled:bg-[#F3F4F6] disabled:text-[#475569] disabled:opacity-70 min-h-[44px] transition-all"
            />
          </div>

          <div>
            <label htmlFor="create-class-teacher" className="block font-semibold text-[#0F172A] mb-1.5">
              Phân công giáo viên phụ trách (tùy chọn)
            </label>
            <select
              id="create-class-teacher"
              disabled={isCreatingClass}
              value={newClassTeacherId}
              onChange={(e) => setNewClassTeacherId(e.target.value)}
              className="w-full px-3.5 py-2 text-sm text-[#0F172A] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/20 disabled:bg-[#F3F4F6] disabled:text-[#475569] disabled:opacity-70 min-h-[44px] transition-all"
            >
              <option value="">-- Chưa phân công giáo viên --</option>
              {teachers.map((tea) => (
                <option key={tea.id} value={tea.id}>
                  {tea.name} ({tea.email || 'Giáo viên'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="create-class-course" className="block font-semibold text-[#0F172A] mb-1.5">
              Gán khóa học 14 buổi (tùy chọn)
            </label>
            <select
              id="create-class-course"
              disabled={isCreatingClass}
              value={newClassCourseId}
              onChange={(e) => setNewClassCourseId(e.target.value)}
              className="w-full px-3.5 py-2 text-sm text-[#0F172A] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/20 disabled:bg-[#F3F4F6] disabled:text-[#475569] disabled:opacity-70 min-h-[44px] transition-all"
            >
              <option value="">-- Chưa gán khóa học --</option>
              {courses.map((crs) => (
                <option key={crs.id} value={crs.id}>
                  {crs.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#CBD5E1]">
            <button
              type="button"
              disabled={isCreatingClass}
              onClick={() => {
                setCreateClassModalOpen(false);
                setCreateClassError(null);
              }}
              className="px-4 py-2 bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] rounded-xl font-semibold text-[#0F172A] disabled:opacity-50 min-h-[44px] transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isCreatingClass}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2F54C6] hover:bg-[#2443A3] text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B62D6]/40 cursor-pointer"
            >
              {isCreatingClass ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Đang tạo...</span>
                </>
              ) : (
                'Tạo lớp'
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Edit Class & Teacher Assignment (Admin only) */}
      <Modal
        isOpen={editClassModalOpen}
        onClose={() => {
          if (!isUpdatingClass) {
            setEditClassModalOpen(false);
            setUpdateClassError(null);
          }
        }}
        title="Sửa lớp / Phân công giáo viên"
      >
        {selectedClass && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (isUpdatingClass) return;
              setIsUpdatingClass(true);
              setUpdateClassError(null);
              const res = await updateClass(selectedClass.id, {
                code: editClassCode.trim().toUpperCase(),
                name: editClassName.trim(),
                teacherId: editClassTeacherId ? editClassTeacherId.trim() : null,
                courseId: editClassCourseId ? editClassCourseId.trim() : null,
              });
              setIsUpdatingClass(false);
              if (res.success) {
                setEditClassModalOpen(false);
                setAlertNotice({ text: res.message, isError: false });
              } else {
                setUpdateClassError(res.message);
              }
            }}
            className="space-y-4 text-xs"
          >
            {updateClassError && (
              <div className="p-3 rounded-xl bg-[#FEECEB] border border-[#F5B7B1] text-[#A51D14] text-xs flex items-center gap-2">
                <IconAlertCircle className="w-4 h-4 shrink-0" />
                <span className="font-semibold flex-1">{updateClassError}</span>
              </div>
            )}

            <div>
              <label htmlFor="edit-class-code" className="block font-semibold text-[#0F172A] mb-1.5">
                Mã lớp học
              </label>
              <input
                id="edit-class-code"
                type="text"
                required
                disabled={isUpdatingClass}
                value={editClassCode}
                onChange={(e) => setEditClassCode(e.target.value)}
                placeholder="Ví dụ: ROB-K14-04"
                className="w-full px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#475569] bg-white border border-[#CBD5E1] rounded-xl font-mono focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/20 disabled:bg-[#F3F4F6] disabled:text-[#475569] disabled:opacity-70 min-h-[44px] transition-all"
              />
            </div>

            <div>
              <label htmlFor="edit-class-name" className="block font-semibold text-[#0F172A] mb-1.5">
                Tên lớp học
              </label>
              <input
                id="edit-class-name"
                type="text"
                required
                disabled={isUpdatingClass}
                value={editClassName}
                onChange={(e) => setEditClassName(e.target.value)}
                placeholder="Ví dụ: Lớp Robotics K14 Chiều Thứ 5"
                className="w-full px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#475569] bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/20 disabled:bg-[#F3F4F6] disabled:text-[#475569] disabled:opacity-70 min-h-[44px] transition-all"
              />
            </div>

            <div>
              <label htmlFor="edit-class-teacher" className="block font-semibold text-[#0F172A] mb-1.5">
                Phân công giáo viên phụ trách
              </label>
              <select
                id="edit-class-teacher"
                disabled={isUpdatingClass}
                value={editClassTeacherId}
                onChange={(e) => setEditClassTeacherId(e.target.value)}
                className="w-full px-3.5 py-2 text-sm text-[#0F172A] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/20 disabled:bg-[#F3F4F6] disabled:text-[#475569] disabled:opacity-70 min-h-[44px] transition-all"
              >
                <option value="">-- Chưa phân công giáo viên (Để trống) --</option>
                {teachers.map((tea) => (
                  <option key={tea.id} value={tea.id}>
                    {tea.name} ({tea.email || 'Giáo viên'})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[#475569] mt-1">
                Chọn giáo viên phụ trách lớp từ danh sách tài khoản đã kích hoạt. Chọn trống để hủy phân công.
              </p>
            </div>

            <div>
              <label htmlFor="edit-class-course-info" className="block font-semibold text-[#0F172A] mb-1.5">
                Khóa học liên kết (14 buổi)
              </label>
              <select
                id="edit-class-course-info"
                disabled={isUpdatingClass}
                value={editClassCourseId}
                onChange={(e) => setEditClassCourseId(e.target.value)}
                className="w-full px-3.5 py-2 text-sm text-[#0F172A] border border-[#CBD5E1] rounded-xl bg-white focus:outline-none focus:border-[#2F54C6] focus:ring-2 focus:ring-[#3B62D6]/20 disabled:bg-[#F3F4F6] disabled:text-[#475569] disabled:opacity-70 min-h-[44px] transition-all"
              >
                <option value="">-- Chưa gán khóa học (Để trống) --</option>
                {courses.map((crs) => (
                  <option key={crs.id} value={crs.id}>
                    {crs.title}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[#475569] mt-1">
                Chọn khóa học 14 buổi áp dụng cho lớp (ví dụ sau khi đồng bộ lớp mới từ Teaching).
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#CBD5E1]">
              <button
                type="button"
                disabled={isUpdatingClass}
                onClick={() => {
                  setEditClassModalOpen(false);
                  setUpdateClassError(null);
                }}
                className="px-4 py-2 bg-white border border-[#CBD5E1] hover:border-[#94A3B8] hover:bg-[#F1F5F9] rounded-xl font-semibold text-[#0F172A] disabled:opacity-50 min-h-[44px] transition-colors cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={isUpdatingClass}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2F54C6] hover:bg-[#2443A3] text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B62D6]/40 cursor-pointer"
              >
                {isUpdatingClass ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Đang lưu...</span>
                  </>
                ) : (
                  'Lưu thay đổi'
                )}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Confirmation Dialog: Course Close & Permanent Wipe */}
      <ConfirmDialog
        isOpen={closeConfirmModalOpen}
        onClose={() => setCloseConfirmModalOpen(false)}
        onConfirm={() => handleExecuteClose(false)}
        title={`Xác nhận kết thúc khóa lớp ${selectedClass?.code || ''}?`}
        message={`Hành động này sẽ XÓA VĨNH VIỄN toàn bộ điểm số quiz, bài nộp thực hành, tiến độ và nhận xét của lớp ${selectedClass?.code || ''} thuộc khóa "${selectedCourse?.title || '14 buổi'}". Lưu ý tệp CSV chỉ là báo cáo tổng kết, không phải bản backup và không thể khôi phục dữ liệu đã xóa!`}
        confirmText="Tôi hiểu và Xác nhận Xóa dữ liệu cũ"
        cancelText="Hủy bỏ"
        isDanger={true}
        isLoading={isClosingCourse}
      />
    </div>
  );
}

export default function ClassesManagementPage() {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-[#475569] text-sm">Đang tải dữ liệu lớp học...</div>}>
      <ClassesManagementContent />
    </React.Suspense>
  );
}
