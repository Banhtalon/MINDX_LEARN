'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import {
  IconUsers,
  IconPlus,
  IconShield,
  IconCheckCircle,
  IconAlertCircle,
  IconX,
} from '@/components/icons';
import { Modal } from '@/components/modal';

export default function AdminTeachersPage() {
  const router = useRouter();
  const { currentUser, users, classes, createTeacher } = useStore();

  // Teachers derived directly from store users state (persisted in RAM across pages)
  const teachers = users.filter((u) => u.role === 'teacher');

  // Only offer active unassigned classes; later changes use existing Manage/classes flow
  const availableClasses = classes.filter((c) => c.status === 'active' && !c.teacherId);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [alertNotice, setAlertNotice] = useState<{ text: string; isError: boolean } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto my-12 text-center p-8 bg-white rounded-3xl border border-[#E5E7EB] shadow-[0_1px_2px_rgba(24,28,36,0.04)]">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F] flex items-center justify-center mx-auto mb-4">
          <IconAlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-extrabold text-[#181C24] tracking-tight mb-2">Quyền truy cập hạn chế</h2>
        <p className="text-xs text-[#525866] mb-6 leading-relaxed">
          Chỉ có Admin mới có quyền quản lý danh sách và phân công giáo viên.
        </p>
        <button
          type="button"
          onClick={() => router.push('/login')}
          className="px-5 py-2.5 bg-[#1F2430] hover:bg-[#11151C] text-white rounded-xl text-xs font-semibold min-h-[44px] transition-all active:scale-[0.98] cursor-pointer"
        >
          Đăng nhập vai trò Admin
        </button>
      </div>
    );
  }

  const handleCloseModal = () => {
    if (isSaving) return;
    setCreateModalOpen(false);
    setModalError(null);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    setModalError(null);

    try {
      const res = await createTeacher({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        assignedClassIds: selectedClassIds,
      });

      if (res.success) {
        setAlertNotice({ text: res.message, isError: false });
        setCreateModalOpen(false);
        setName('');
        setEmail('');
        setSelectedClassIds([]);
      } else {
        setModalError(res.message);
      }
    } catch {
      setModalError('Đã xảy ra lỗi không mong muốn khi kết nối tài khoản. Vui lòng thử lại.');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleClassSelect = (classId: string) => {
    if (selectedClassIds.includes(classId)) {
      setSelectedClassIds(selectedClassIds.filter((id) => id !== classId));
    } else {
      setSelectedClassIds([...selectedClassIds, classId]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-[#E5E7EB] p-6 sm:p-8 shadow-[0_1px_2px_rgba(24,28,36,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-[#F6F7F9] text-[#1F2430] border border-[#E5E7EB]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B83227]" />
            <span>Quản trị Giáo viên (Admin)</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#181C24] tracking-tight">
            Quản lý Giáo viên &amp; Phân công lớp
          </h1>
          <p className="text-xs sm:text-[13px] text-[#525866] max-w-2xl leading-relaxed">
            Kết nối tài khoản giáo viên bằng email, cập nhật hồ sơ và phân công các lớp học phụ trách.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setModalError(null);
            setCreateModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1F2430] hover:bg-[#11151C] text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] self-start sm:self-auto min-h-[44px] shrink-0 cursor-pointer"
        >
          <IconPlus className="w-4 h-4" />
          <span>Kết nối giáo viên</span>
        </button>
      </div>

      {/* Alert Notice */}
      {alertNotice && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-start gap-2.5 ${
            alertNotice.isError
              ? 'bg-[#FEF2F2] border border-[#F8C9C5] text-[#B42318]'
              : 'bg-[#ECFDF3] border border-[#BFEAD2] text-[#0F6B43]'
          }`}
        >
          {alertNotice.isError ? (
            <IconAlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B42318]" />
          ) : (
            <IconCheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#0F6B43]" />
          )}
          <span className="font-semibold flex-1 leading-relaxed">{alertNotice.text}</span>
          <button
            type="button"
            onClick={() => setAlertNotice(null)}
            className="text-current opacity-60 hover:opacity-100 p-1 cursor-pointer"
            aria-label="Đóng thông báo"
          >
            <IconX className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Teacher List Table */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_2px_rgba(24,28,36,0.04)] overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#EEF3FE] text-[#3B62D6] border border-[#CBD9FA] flex items-center justify-center">
              <IconUsers className="w-4 h-4" />
            </div>
            <h3 className="text-base font-extrabold text-[#181C24] tracking-tight">
              Danh sách Giáo viên ({teachers.length})
            </h3>
          </div>
          <span className="text-xs text-[#6B7280] font-medium">
            {availableClasses.length > 0
              ? `${availableClasses.length} lớp đang hoạt động chờ phân công`
              : 'Tất cả lớp đang hoạt động đã có giáo viên phụ trách'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F6F7F9] text-[#525866] font-bold border-b border-[#E5E7EB] uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-6 py-3.5">Họ và tên</th>
                <th className="px-6 py-3.5">Email tài khoản</th>
                <th className="px-6 py-3.5">Các lớp được phân công</th>
                <th className="px-6 py-3.5">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF2]">
              {teachers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-[#6B7280] italic">
                    Chưa có giáo viên nào được kết nối. Bấm &ldquo;Kết nối giáo viên&rdquo; để bắt đầu.
                  </td>
                </tr>
              ) : (
                teachers.map((tea) => {
                  const assigned = classes.filter((c) => (tea.assignedClassIds || []).includes(c.id));

                  return (
                    <tr key={tea.id} className="hover:bg-[#FAFBFC] transition-colors">
                      <td className="px-6 py-4 font-bold text-[#181C24]">{tea.name}</td>
                      <td className="px-6 py-4 font-mono text-[#525866]">{tea.email}</td>
                      <td className="px-6 py-4">
                        {assigned.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {assigned.map((cls) => (
                              <span
                                key={cls.id}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-[#EEF3FE] text-[#3B62D6] border border-[#CBD9FA]"
                              >
                                {cls.code}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF7E6] text-[#8F5B0A] border border-[#F6DF9F]">
                            Chưa phân công lớp nào
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#ECFDF3] text-[#0F6B43] border border-[#BFEAD2]">
                          Đang hoạt động
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Connect Teacher Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={handleCloseModal}
        title="Kết nối tài khoản giáo viên"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          {modalError && (
            <div
              role="alert"
              aria-live="assertive"
              id="teacher-modal-error"
              className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#F8C9C5] text-[#B42318] text-xs flex items-center gap-2"
            >
              <IconAlertCircle className="w-4 h-4 shrink-0 text-[#B42318]" />
              <span className="font-semibold flex-1 leading-relaxed">{modalError}</span>
            </div>
          )}

          {/* Concise Step-by-Step Instructions */}
          <div className="p-4 bg-[#F6F7F9] border border-[#E5E7EB] rounded-2xl space-y-2 text-[#525866]">
            <div className="font-bold text-[#181C24] flex items-center gap-1.5 text-xs">
              <IconShield className="w-4 h-4 shrink-0 text-[#3B62D6]" />
              <span>Quy trình tạo tài khoản trước khi kết nối:</span>
            </div>
            <ol className="list-decimal list-inside space-y-1 leading-relaxed text-xs">
              <li>
                Truy cập <strong className="text-[#181C24]">Supabase → Authentication → Users → Add user → Create new user</strong>.
              </li>
              <li>
                Nhập email và mật khẩu tại đó và bật <strong className="text-[#181C24]">Auto Confirm User</strong>.
              </li>
              <li>
                Sau đó nhập chính xác địa chỉ email và họ tên đó tại biểu mẫu dưới đây để kết nối vai trò Giáo viên và phân công lớp.
              </li>
            </ol>
            <p className="text-[11px] text-[#6B7280] italic pt-0.5">
              Hệ thống không thu thập mật khẩu tại ứng dụng và không gửi email kích hoạt tự động.
            </p>
          </div>

          <div>
            <label htmlFor="teacher-name-input" className="block font-bold text-[#181C24] mb-1.5">
              Họ và tên giáo viên <span className="text-[#B83227]">*</span>
            </label>
            <input
              id="teacher-name-input"
              type="text"
              required
              disabled={isSaving}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Thầy Trần Quốc Tuấn"
              className="w-full px-3.5 py-2.5 text-sm text-[#181C24] placeholder:text-[#6B7280] border border-[#E5E7EB] rounded-xl bg-white focus:outline-none focus:border-[#3B62D6] focus:ring-4 focus:ring-[#3B62D6]/10 disabled:bg-[#F6F7F9] disabled:opacity-70 min-h-[44px]"
            />
          </div>

          <div>
            <label htmlFor="teacher-email-input" className="block font-bold text-[#181C24] mb-1.5">
              Email tài khoản Supabase <span className="text-[#B83227]">*</span>
            </label>
            <input
              id="teacher-email-input"
              type="email"
              required
              disabled={isSaving}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tuantran@mindx.edu.vn"
              aria-describedby="teacher-email-hint"
              className="w-full px-3.5 py-2.5 text-sm text-[#181C24] placeholder:text-[#6B7280] border border-[#E5E7EB] rounded-xl bg-white font-mono focus:outline-none focus:border-[#3B62D6] focus:ring-4 focus:ring-[#3B62D6]/10 disabled:bg-[#F6F7F9] disabled:opacity-70 min-h-[44px]"
            />
            <p id="teacher-email-hint" className="text-[11px] text-[#6B7280] mt-1">
              Địa chỉ email phải trùng khớp với tài khoản đã tạo trên Supabase Auth.
            </p>
          </div>

          <div>
            <label id="teacher-classes-label" className="block font-bold text-[#181C24] mb-0.5">
              Phân công lớp phụ trách (Tùy chọn)
            </label>
            <p id="teacher-classes-hint" className="text-[11px] text-[#6B7280] mb-2">
              Chỉ hiển thị các lớp đang hoạt động chưa có giáo viên phụ trách. Thay đổi sau này thực hiện tại Quản lý lớp.
            </p>
            <div
              role="group"
              aria-labelledby="teacher-classes-label"
              aria-describedby="teacher-classes-hint"
              className="space-y-1.5 max-h-40 overflow-y-auto border border-[#E5E7EB] p-3 rounded-2xl bg-[#F6F7F9]"
            >
              {availableClasses.length === 0 ? (
                <p className="text-[#6B7280] italic py-2 text-center">
                  Không có lớp học chưa phân công nào đang hoạt động.
                </p>
              ) : (
                availableClasses.map((cls) => {
                  const isChecked = selectedClassIds.includes(cls.id);

                  return (
                    <label
                      key={cls.id}
                      htmlFor={`class-checkbox-${cls.id}`}
                      className="flex items-center gap-2.5 cursor-pointer hover:bg-white p-2 rounded-xl transition-colors"
                    >
                      <input
                        id={`class-checkbox-${cls.id}`}
                        type="checkbox"
                        disabled={isSaving}
                        checked={isChecked}
                        onChange={() => toggleClassSelect(cls.id)}
                        className="w-4 h-4 accent-[#3B62D6] rounded border-[#D1D5DB] focus:ring-[#3B62D6]"
                      />
                      <span className="font-mono font-bold text-[#181C24]">{cls.code}</span>
                      <span className="text-[#525866]">— {cls.name}</span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#ECEEF2]">
            <button
              type="button"
              disabled={isSaving}
              onClick={handleCloseModal}
              className="px-4 py-2 bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] hover:bg-[#F6F7F9] text-[#181C24] rounded-xl font-semibold disabled:opacity-50 min-h-[44px] transition-all cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#1F2430] hover:bg-[#11151C] text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] transition-all active:scale-[0.98] cursor-pointer"
            >
              {isSaving ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Đang kết nối...</span>
                </>
              ) : (
                'Kết nối tài khoản'
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
