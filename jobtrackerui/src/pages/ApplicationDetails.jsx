import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, ExternalLink, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { interviewService } from '../services/interviewService';
import { followupService } from '../services/followupService';
import { enumLabel, formatDate, formatDateTime, formatSalary } from '../utils/format';
import { getApiError } from '../services/api';
import { EmptyState, ErrorState, LoadingState } from '../components/common/States';
import StatusBadge from '../components/common/StatusBadge';
import ApplicationForm from '../components/common/ApplicationForm';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [edit, setEdit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const [application, history, interviews, followups] = await Promise.all([
        applicationService.get(id), applicationService.statusHistory(id),
        interviewService.forApplication(id), followupService.list(),
      ]);
      setData({ application, history, interviews, followups: followups.filter((item) => String(item.applicationId) === String(id)) });
    } catch (requestError) {
      setError(getApiError(requestError));
    }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  async function save(payload) {
    setBusy(true);
    setFormError('');
    try {
      await applicationService.update(id, payload);
      setEdit(false);
      await load();
    } catch (requestError) {
      setFormError(getApiError(requestError));
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    setDeleteBusy(true);
    try {
      await applicationService.remove(id);
      navigate('/applications', { replace: true });
    } catch (requestError) {
      setError(getApiError(requestError));
      setConfirmDelete(false);
    } finally {
      setDeleteBusy(false);
    }
  }

  if (error && !data) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <LoadingState label="Loading application…" />;
  const { application: item, history, interviews, followups } = data;

  return (
    <div className="page-stack">
      {error && <div className="page-inline-error">{error}<button onClick={load}>Retry</button></div>}
      <Link to="/applications" className="back-link"><ArrowLeft size={16} /> Back to applications</Link>
      <section className="panel detail-hero">
        <div className="detail-company-mark">{(item.companyName || '?')[0]}</div>
        <div className="detail-title"><div className="detail-title-row"><h2>{item.jobRole}</h2><StatusBadge status={item.status} /></div><p>{item.companyName}</p><div className="detail-meta"><span><MapPin size={14} />{item.location}</span>{item.employmentType && <span>{enumLabel(item.employmentType)}</span>}{item.workMode && <span>{enumLabel(item.workMode)}</span>}</div></div>
        <div className="detail-actions"><button className="button button-secondary" onClick={() => { setFormError(''); setEdit(true); }}><Pencil size={15} /> Edit</button><button className="icon-button danger-hover" aria-label="Delete application" onClick={() => setConfirmDelete(true)}><Trash2 size={17} /></button></div>
      </section>
      <div className="details-grid">
        <div className="detail-main">
          <section className="panel detail-section"><div className="section-title"><h3>Opportunity details</h3>{item.jobLink && <a className="text-link" href={item.jobLink} target="_blank" rel="noreferrer">Job listing <ExternalLink size={14} /></a>}</div><div className="detail-facts"><Fact label="Applied on" value={formatDate(item.appliedDate)} /><Fact label="Salary" value={formatSalary(item.salary, item.salaryUnit)} /><Fact label="Source" value={enumLabel(item.applicationSource) || '—'} /><Fact label="Added" value={formatDate(item.createdAt)} /></div>{item.jobDescription && <div className="long-copy"><h4>About the role</h4><p>{item.jobDescription}</p></div>}{item.notes && <div className="long-copy"><h4>Notes</h4><p>{item.notes}</p></div>}</section>
          <section className="panel detail-section"><div className="section-title"><div><h3>Interviews</h3><p>{interviews.length} {interviews.length === 1 ? 'conversation' : 'conversations'}</p></div><Link className="text-link" to="/interviews"><Plus size={15} /> Manage</Link></div>{interviews.length ? <div className="timeline-list">{interviews.map((interview) => <div className="timeline-item" key={interview.id}><span className="timeline-marker interview-marker"><CalendarDays size={15} /></span><div><strong>{enumLabel(interview.interviewType)} · Round {interview.interviewRound}</strong><span>{formatDateTime(interview.interviewDateTime)}</span>{interview.interviewerName && <small>with {interview.interviewerName}</small>}{interview.notes && <p>{interview.notes}</p>}</div></div>)}</div> : <EmptyState title="No interviews yet" description="When you have a conversation scheduled, it’ll appear here." />}</section>
          <section className="panel detail-section"><div className="section-title"><div><h3>Follow-ups</h3><p>{followups.length} reminders</p></div><Link className="text-link" to="/follow-ups"><Plus size={15} /> Manage</Link></div>{followups.length ? <div className="timeline-list">{followups.map((followup) => <div className="timeline-item" key={followup.id}><span className="timeline-marker followup-marker"><CalendarDays size={15} /></span><div><strong>{followup.description}</strong><span>{formatDate(followup.followUpDate)} · {enumLabel(followup.status)}</span></div></div>)}</div> : <EmptyState title="No follow-ups planned" description="Add a reminder when it’s time to check back in." />}</section>
        </div>
        <aside className="detail-aside"><section className="panel detail-section"><h3>Status history</h3>{history.length ? <div className="timeline-list status-timeline">{history.map((event) => <div className="timeline-item" key={event.id}><span className="timeline-marker status-marker" /><div><strong>{enumLabel(event.newStatus)}</strong><span>{event.previousStatus ? `Moved from ${enumLabel(event.previousStatus)}` : 'Application created'}</span><small>{formatDateTime(event.changedAt)}</small></div></div>)}</div> : <EmptyState title="A fresh start" description="Status changes will show here as this application progresses." />}</section><section className="panel aside-tip"><div className="tip-icon"><CalendarDays size={18} /></div><strong>Keep the momentum</strong><p>A thoughtful follow-up can help you stand out. Add a reminder when you’re ready.</p><Link to="/follow-ups" className="text-link">See follow-ups <span>→</span></Link></section></aside>
      </div>
      {edit && <Modal title="Edit application" description="Update the details for this opportunity." onClose={() => setEdit(false)} wide><ApplicationForm initialValue={item} onSubmit={save} onCancel={() => setEdit(false)} busy={busy} errorMessage={formError} /></Modal>}
      {confirmDelete && <ConfirmDialog title="Delete application?" description={`This will permanently delete the application at ${item.companyName}. This action cannot be undone.`} onCancel={() => setConfirmDelete(false)} onConfirm={remove} busy={deleteBusy} />}
    </div>
  );
}

function Fact({ label, value }) {
  return <div><span>{label}</span><strong>{value}</strong></div>;
}
