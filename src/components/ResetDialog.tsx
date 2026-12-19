import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { chains } from '../data/dictionary';
import { XIcon } from './Icons';

interface ResetDialogProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ResetDialog({ open, onCancel, onConfirm }: ResetDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<Element | null>(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = window.requestAnimationFrame(() => {
      cancelRef.current?.focus();
    });

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancelRef.current();
        return;
      }

      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(frame);
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus();
      }
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        ref={panelRef}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onCancel}
          aria-label="关闭重置确认窗口"
        >
          <XIcon size={18} />
        </button>
        <span className="modal-mark" aria-hidden="true">
          !
        </span>
        <h2 id={titleId}>确定重置学习进度吗？</h2>
        <p id={descriptionId}>
          全部 {chains.length} 条词串的学习和复习记录会被清空，自动朗读设置会保留。此操作无法撤销。
        </p>
        <div className="modal-actions">
          <button
            type="button"
            className="button button--secondary"
            onClick={onCancel}
            ref={cancelRef}
          >
            先不重置
          </button>
          <button
            type="button"
            className="button button--danger"
            onClick={onConfirm}
          >
            确认重置
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
