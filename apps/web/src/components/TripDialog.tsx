import { useEffect, useId, useRef, type ReactNode } from 'react';

export default function TripDialog({ title, onClose, children }: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog ref={dialog} className="modal-dialog trip-dialog" aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div>
        <div className="modal-header">
          <h3 id={titleId}>{title}</h3>
          <button type="button" className="close-btn" aria-label="Đóng" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
