import { enumLabel } from '../../utils/format';

export default function StatusBadge({ status }) {
  const normalized = (status || 'unknown').toLowerCase();
  return <span className={`status-badge status-${normalized}`}>{enumLabel(status)}</span>;
}
