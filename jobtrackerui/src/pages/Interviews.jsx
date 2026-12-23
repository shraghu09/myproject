import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Clock3, ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { interviewService } from '../services/interviewService';
import { INTERVIEW_TYPES } from '../utils/options';
import { enumLabel, formatDateTime } from '../utils/format';
import { getApiError } from '../services/api';
import { EmptyState, ErrorState, LoadingState } from '../components/common/States';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';

const emptyInterview = { applicationId: '', interviewRound: 1, interviewType: 'TECHNICAL', interviewDateTime: '', interviewerName: '', meetingLink: '', notes: '', feedback: '', outcome: '' };

export default function Interviews() {
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyInterview);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const applicationList = await applicationService.all();
      const interviewList = await interviewService.all(applicationList);
      setApplications(applicationList);
      setInterviews(interviewList);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  const visible = useMemo(() => interviews.filter((item) => `${item.companyName} ${item.jobRole} ${item.interviewType}`.toLowerCase().includes(search.toLowerCase())), [interviews, search]);
  function openCreate() {
    setFormError('');
    setForm({ ...emptyInterview, applicationId: applications[0]?.id || '' });
    setEditing({ isNew: true });
  }
  function openEdit(item) {
    setFormError('');
    setForm({ ...item, applicationId: item.applicationId, interviewDateTime: item.interviewDateTime?.slice(0, 16) || '' });
    setEditing(item);
  }
  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setFormError('');
    const { applicationId, ...payload } = form;
    try {
      const normalized = {
        ...payload,
        interviewRound: Number(payload.interviewRound),
        interviewDateTime: payload.interviewDateTime,
        interviewerName: payload.interviewerName || null,
        meetingLink: payload.meetingLink || null,
        notes: payload.notes || null,
        feedback: payload.feedback || null,
        outcome: payload.outcome || null,
      };
      if (editing.isNew) await interviewService.create(applicationId, normalized);
      else await interviewService.update(editing.id, normalized);
      setEditing(null);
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
      await interviewService.remove(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (requestError) {
      setError(getApiError(requestError));
      setDeleteTarget(null);
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className="page-stack">
      <section className="page-intro-row"><div><span className="eyebrow">YOUR CONVERSATIONS</span><h2>Show up ready.</h2><p>Keep the details of every interview close at hand.</p></div><button className="button button-primary" disabled={!applications.length} onClick={openCreate}><Plus size={17} /> Schedule interview</button></section>
      <section className="panel list-panel">
        <div className="list-toolbar"><div><h3>Interview schedule</h3><p>{interviews.length} {interviews.length === 1 ? 'interview' : 'interviews'} across your applications</p></div><label className="search-field compact-search"><Search size={16} /><input placeholder="Search interviews…" value={search} onChange={(event) => setSearch(event.target.value)} /></label></div>
        {error && <div className="page-inline-error">{error}<button onClick={load}>Retry</button></div>}
        {loading ? <LoadingState label="Gathering your interviews…" /> : visible.length ? <div className="interview-list">{visible.map((item) => <article className="interview-card" key={item.id}><div className="interview-date-block"><span>{new Date(item.interviewDateTime).toLocaleDateString(undefined, { month: 'short' })}</span><strong>{new Date(item.interviewDateTime).getDate()}</strong><small>{new Date(item.interviewDateTime).toLocaleDateString(undefined, { weekday: 'short' })}</small></div><div className="interview-details"><span className="eyebrow">{enumLabel(item.interviewType)} · ROUND {item.interviewRound}</span><h3>{item.companyName}</h3><p>{item.jobRole}</p><div className="interview-meta"><span><Clock3 size={14} />{new Date(item.interviewDateTime).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</span>{item.interviewerName && <span>with {item.interviewerName}</span>}{item.outcome && <span className="meta-outcome">Outcome: {item.outcome}</span>}</div></div><div className="interview-actions">{item.meetingLink && <a className="icon-button" href={item.meetingLink} target="_blank" rel="noreferrer" title="Open meeting link"><ExternalLink size={16} /></a>}<button className="icon-button" title="Edit interview" onClick={() => openEdit(item)}><Pencil size={16} /></button><button className="icon-button danger-hover" title="Delete interview" onClick={() => setDeleteTarget(item)}><Trash2 size={16} /></button></div></article>)}</div> : <EmptyState title={search ? 'No interviews match that search' : 'Your calendar is open'} description={search ? 'Try another company or interview type.' : 'Add an interview to keep the date, format, and notes together.'} />}
      </section>
      {!applications.length && !loading && <div className="notice-banner"><CalendarDays size={18} /><span>Add an application before scheduling its interview.</span></div>}
      {editing && <Modal title={editing.isNew ? 'Schedule an interview' : 'Edit interview'} description="The interview will be attached to the selected application." onClose={() => setEditing(null)} wide><form className="form-content" onSubmit={save}>{formError && <div role="alert" className="inline-error">{formError}</div>}<div className="form-grid">
        <label className="field form-full"><span>Application *</span><select required disabled={!editing.isNew} value={form.applicationId} onChange={(event) => setForm((value) => ({ ...value, applicationId: event.target.value }))}><option value="">Select an application</option>{applications.map((item) => <option value={item.id} key={item.id}>{item.companyName} — {item.jobRole}</option>)}</select></label>
        <label className="field"><span>Interview round *</span><input type="number" min="1" step="1" required value={form.interviewRound} onChange={(event) => setForm((value) => ({ ...value, interviewRound: event.target.value }))} /></label>
        <label className="field"><span>Interview type *</span><select required value={form.interviewType} onChange={(event) => setForm((value) => ({ ...value, interviewType: event.target.value }))}>{INTERVIEW_TYPES.map((item) => <option key={item} value={item}>{enumLabel(item)}</option>)}</select></label>
        <label className="field form-full"><span>Date and time *</span><input type="datetime-local" required value={form.interviewDateTime} onChange={(event) => setForm((value) => ({ ...value, interviewDateTime: event.target.value }))} /></label>
        <label className="field"><span>Interviewer</span><input maxLength="150" value={form.interviewerName || ''} onChange={(event) => setForm((value) => ({ ...value, interviewerName: event.target.value }))} /></label>
        <label className="field"><span>Meeting link</span><input maxLength="1000" value={form.meetingLink || ''} onChange={(event) => setForm((value) => ({ ...value, meetingLink: event.target.value }))} placeholder="https://" /></label>
        <label className="field form-full"><span>Notes</span><textarea rows="3" maxLength="5000" value={form.notes || ''} onChange={(event) => setForm((value) => ({ ...value, notes: event.target.value }))} /></label>
        <label className="field form-full"><span>Feedback</span><textarea rows="2" maxLength="5000" value={form.feedback || ''} onChange={(event) => setForm((value) => ({ ...value, feedback: event.target.value }))} /></label>
        <label className="field"><span>Outcome</span><input maxLength="100" value={form.outcome || ''} onChange={(event) => setForm((value) => ({ ...value, outcome: event.target.value }))} /></label>
      </div><div className="form-actions"><button type="button" className="button button-secondary" onClick={() => setEditing(null)}>Cancel</button><button disabled={busy} className="button button-primary">{busy ? 'Saving…' : editing.isNew ? 'Schedule interview' : 'Save changes'}</button></div></form></Modal>}
      {deleteTarget && <ConfirmDialog title="Delete interview?" description={`This will permanently delete the interview at ${deleteTarget.companyName}. This action cannot be undone.`} onCancel={() => setDeleteTarget(null)} onConfirm={remove} busy={deleteBusy} />}
    </div>
  );
}
