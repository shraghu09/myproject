import { AlertCircle, BriefcaseBusiness, LoaderCircle } from 'lucide-react';

export function LoadingState({ label = 'Loading your workspace…' }) {
  return <div className="state-card"><LoaderCircle className="spin text-brand-500" size={24} /><span>{label}</span></div>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-card error-state">
      <AlertCircle size={23} />
      <div><strong>We couldn’t load this data</strong><span>{message}</span></div>
      {onRetry && <button className="button button-secondary button-small" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', description = 'Your information will appear here when it is available.' }) {
  return <div className="empty-state"><span className="empty-icon"><BriefcaseBusiness size={22} /></span><strong>{title}</strong><p>{description}</p></div>;
}
