'use client';

import React, { useEffect, useRef, useId } from 'react';
import { IconX, IconAlertTriangle, IconInfo } from './icons';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

function useDialogA11y({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const container = containerRef.current;
    if (container) {
      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        container.focus();
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }

      if (e.key === 'Tab' && container) {
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || document.activeElement === container) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  return containerRef;
}

export function Modal({ isOpen, onClose, title, children, maxWidth = 'md' }: ModalProps) {
  const dialogRef = useDialogA11y({ isOpen, onClose });
  const titleId = useId();

  if (!isOpen) return null;

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#181C24]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`bg-white rounded-2xl border border-[#CBD5E1] shadow-[0_24px_60px_rgba(15,23,42,0.18)] w-full ${maxWidthClasses[maxWidth]} max-h-[90vh] flex flex-col overflow-hidden outline-none`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#CBD5E1] bg-[#F1F5F9] shrink-0">
          <h3 id={titleId} className="text-base font-bold text-[#0F172A] tracking-tight">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="text-[#475569] hover:text-[#0F172A] p-1.5 rounded-lg border border-transparent hover:border-[#CBD5E1] hover:bg-white transition-colors"
          >
            <IconX className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  width?: 'md' | 'lg' | 'xl';
}

export function Drawer({ isOpen, onClose, title, children, width = 'lg' }: DrawerProps) {
  const dialogRef = useDialogA11y({ isOpen, onClose });
  const titleId = useId();

  if (!isOpen) return null;

  const widthClasses = {
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#181C24]/45 backdrop-blur-[2px]">
      <div className="absolute inset-0" aria-hidden="true" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className={`w-screen ${widthClasses[width]} max-h-screen bg-white border-l border-[#CBD5E1] shadow-[-12px_0_40px_rgba(24,28,36,0.12)] flex flex-col outline-none`}
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#CBD5E1] bg-[#F1F5F9] shrink-0">
            <h3 id={titleId} className="text-base font-bold text-[#0F172A] tracking-tight">
              {title}
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng thanh trượt"
              className="text-[#475569] hover:text-[#0F172A] p-1.5 rounded-lg border border-transparent hover:border-[#CBD5E1] hover:bg-white transition-colors"
            >
              <IconX className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
  isLoading?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy bỏ',
  isDanger = false,
  isLoading = false,
}: ConfirmDialogProps) {
  const dialogRef = useDialogA11y({ isOpen, onClose });
  const titleId = useId();
  const descId = useId();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#181C24]/45 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        className="bg-white rounded-2xl border border-[#CBD5E1] shadow-[0_24px_60px_rgba(15,23,42,0.18)] max-w-md w-full max-h-[90vh] overflow-y-auto p-6 outline-none"
      >
        <div className="flex items-start gap-4">
          <div
            className={`p-2.5 rounded-xl border shrink-0 ${
              isDanger
                ? 'bg-[#FEECEB] text-[#B83227] border-[#F5C2BE]'
                : 'bg-[#E8F0FE] text-[#2F54C6] border-[#BBD0FA]'
            }`}
          >
            {isDanger ? <IconAlertTriangle className="w-5 h-5" /> : <IconInfo className="w-5 h-5" />}
          </div>
          <div className="flex-1">
            <h3 id={titleId} className="text-base font-bold text-[#0F172A] mb-1.5 tracking-tight">
              {title}
            </h3>
            <p id={descId} className="text-[13px] text-[#334155] leading-relaxed mb-6">
              {message}
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="px-4 py-2 border border-[#CBD5E1] bg-white text-[#0F172A] rounded-xl text-xs font-semibold hover:border-[#94A3B8] hover:bg-[#F1F5F9] transition-colors disabled:opacity-50"
              >
                {cancelText}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isLoading}
                className={`px-5 py-2 text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98] ${
                  isDanger
                    ? 'bg-[#B83227] hover:bg-[#9E2A21] disabled:opacity-50'
                    : 'bg-[#1F2430] hover:bg-[#11151C] disabled:opacity-50'
                }`}
              >
                {isLoading ? 'Đang xử lý...' : confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
