export default function ConfirmDialog({ open, title, message, onConfirm, onCancel, confirmText = 'Confirm', cancelText = 'Cancel', variant = 'danger' }) {
  if (!open) return null;

  return (
    <div className="modal" style={{ display: 'block' }}>
      <div className="modal-content confirm-dialog">
        <div className="modal-header">
          <h2>{title || 'Confirm Action'}</h2>
          <span className="close-modal" onClick={onCancel}>&times;</span>
        </div>
        <p className="confirm-message">{message}</p>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onCancel}>{cancelText}</button>
          <button className={`btn-primary ${variant === 'danger' ? 'btn-danger-action' : ''}`} onClick={onConfirm}>{confirmText}</button>
        </div>
      </div>
    </div>
  );
}
