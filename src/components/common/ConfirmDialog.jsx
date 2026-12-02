import { AlertTriangle } from 'lucide-react';

const ConfirmDialog = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirmar',
  isPending = false,
  onCancel,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="ui-motion-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
        className="ui-motion-panel w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-start gap-3 p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
            <AlertTriangle size={20} aria-hidden="true" />
          </div>
          <div>
            <h2 id="confirm-dialog-title" className="m-0 text-base font-semibold text-slate-900">
              {title}
            </h2>
            <p id="confirm-dialog-message" className="mb-0 mt-1 text-sm leading-5 text-slate-600">
              {message}
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50/70 p-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="page-action-button border border-slate-200 bg-white text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="page-action-button border border-rose-700 bg-rose-700 text-white transition-colors hover:border-rose-800 hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? 'Eliminando…' : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
};

export default ConfirmDialog;
