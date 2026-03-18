import { useState, useEffect } from 'react';

export default function InputDialog({ open, title, message, placeholder, onSubmit, onCancel, submitText = 'Add', cancelText = 'Cancel' }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    if (open) setValue('');
  }, [open]);

  if (!open) return null;

  function handleSubmit(e) {
    e.preventDefault();
    if (value.trim()) onSubmit(value.trim());
  }

  return (
    <div className="modal" style={{ display: 'block' }}>
      <div className="modal-content confirm-dialog">
        <div className="modal-header">
          <h2>{title || 'Enter Value'}</h2>
          <span className="close-modal" onClick={onCancel}>&times;</span>
        </div>
        {message && <p className="confirm-message">{message}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <input
              type="text"
              autoFocus
              placeholder={placeholder || ''}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onCancel}>{cancelText}</button>
            <button type="submit" className="btn-primary" disabled={!value.trim()}>{submitText}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
