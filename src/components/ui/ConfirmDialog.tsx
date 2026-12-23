import { useEffect, useId, useRef } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isBusy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  isBusy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const action = dialog.returnValue;
    dialog.returnValue = '';
    if (action === 'confirm') {
      onConfirm();
    } else {
      onCancel();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClose={handleClose}
      className="w-full max-w-md border border-[#111111] bg-white p-0 text-[#111111] shadow-xl"
    >
      <div className="p-6 sm:p-7">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#666666]">
          Confirmation Required
        </p>
        <h1 id={titleId} className="mt-2 text-xl font-bold tracking-tight text-[#111111]">
          {title}
        </h1>
        <p id={descriptionId} className="mt-3 text-sm leading-relaxed text-[#666666]">
          {description}
        </p>

        <form method="dialog" className="mt-7 flex flex-wrap justify-end gap-3">
          <button
            type="submit"
            value="cancel"
            autoFocus
            disabled={isBusy}
            className="min-h-11 border border-[#C9CDD3] bg-white px-5 py-2.5 text-sm font-medium text-[#111111] transition-colors hover:border-[#111111]"
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            value="confirm"
            disabled={isBusy}
            className="focus-on-dark min-h-11 bg-[#111111] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#111111]/90 disabled:opacity-50"
          >
            {isBusy ? 'Processing…' : confirmLabel}
          </button>
        </form>
      </div>
    </dialog>
  );
}
