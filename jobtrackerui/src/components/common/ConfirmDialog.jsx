import Modal from './Modal';

export default function ConfirmDialog({ title, description, onCancel, onConfirm, busy = false }) {
  function close() {
    if (!busy) onCancel();
  }

  return (
    <Modal title={title} description={description} onClose={close} role="alertdialog">
      <div className="form-actions confirm-dialog-actions">
        <button type="button" className="button button-secondary" disabled={busy} onClick={close}>Cancel</button>
        <button type="button" className="button button-danger" disabled={busy} onClick={onConfirm}>{busy ? 'Deleting…' : 'Delete'}</button>
      </div>
    </Modal>
  );
}
