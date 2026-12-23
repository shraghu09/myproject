import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Check, Clock3, Plus, Search, Trash2 } from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { followupService } from '../services/followupService';
import { enumLabel, formatDate, relativeDay } from '../utils/format';
import { getApiError } from '../services/api';
import { EmptyState, ErrorState, LoadingState } from '../components/common/States';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';

export default function Followups() {
  const [items, setItems] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ applicationId: '', followUpDate: '', description: '' });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [followups, applicationList] = await Promise.all([followupService.list(), applicationService.all()]);
      setItems(followups);
      setApplications(applicationList);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  const visible = useMemo(() => items.filter((item) => {
    const matchesSearch = `${item.companyName} ${item.description}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filter === 'ALL' || item.status === filter;
    return matchesSearch && matchesStatus;
  }), [items, search, filter]);
  const pendingCount = items.filter((item) => item.status === 'PENDING').length;
  const overdueCount = items.filter((item) => item.status === 'PENDING' && item.followUpDate < new Date().toISOString().slice(0, 10)).length;

  function openCreate() {
    setFormError('');
    setForm({ applicationId: applications[0]?.id || '', followUpDate: '', description: '' });
    setEditing({ isNew: true });
  }
  function openEdit(item) {
    setFormError('');
    setForm({ applicationId: item.applicationId, followUpDate: item.followUpDate, description: item.description });
    setEditing(item);
  }
  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setFormError('');
    try {
      const payload = { followUpDate: form.followUpDate, description: form.description.trim() };
      if (editing.isNew) await followupService.create(form.applicationId, payload);
      else await followupService.update(editing.id, payload);
      setEditing(null);
      await load();
    } catch (requestError) {
      setFormError(getApiError(requestError));
    } finally {
      setBusy(false);
    }
  }
  async function complete(item) {
    try {
      await followupService.complete(item.id);
      await load();
    } catch (requestError) {
      setError(getApiError(requestError));
    }
  }
  async function remove() {
    setDeleteBusy(true);
    try {
      await followupService.remove(deleteTarget.id);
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
      <section className="page-intro-row"><div><span className="eyebrow">A GENTLE NUDGE</span><h2>Good timing matters.</h2><p>Keep a note of when to reach back out.</p></div><button className="button button-primary" disabled={!applications.length} onClick={openCreate}><Plus size={17} /> Add follow-up</button></section>
      <section className="followup-summary"><div className="followup-summary-card"><span className="summary-icon summary-amber"><Clock3 size={18} /></span><div><strong>{pendingCount}</strong><span>Open reminders</span></div></div><div className="followup-summary-card"><span className="summary-icon summary-rose"><CalendarDays size={18} /></span><div><strong>{overdueCount}</strong><span>Need attention</span></div></div><div className="summary-note"><span>One kind, timely note can move things along.</span></div></section>
      <section className="panel list-panel">
        <div className="list-toolbar"><div><h3>Your reminders</h3><p>A personal timeline for every follow-up</p></div><label className="search-field compact-search"><Search size={16} /><input placeholder="Search company or note…" value={search} onChange={(event) => setSearch(event.target.value)} /></label></div>
        <div className="filter-tabs"><button className={filter === 'ALL' ? 'filter-tab active' : 'filter-tab'} onClick={() => setFilter('ALL')}>All <span>{items.length}</span></button><button className={filter === 'PENDING' ? 'filter-tab active' : 'filter-tab'} onClick={() => setFilter('PENDING')}>Open <span>{pendingCount}</span></button><button className={filter === 'COMPLETED' ? 'filter-tab active' : 'filter-tab'} onClick={() => setFilter('COMPLETED')}>Completed <span>{items.length - pendingCount}</span></button></div>
        {error && <div className="page-inline-error">{error}<button onClick={load}>Retry</button></div>}
        {loading ? <LoadingState label="Loading follow-ups…" /> : visible.length ? <div className="followup-list">{visible.map((item) => {
          const overdue = item.status === 'PENDING' && item.followUpDate < new Date().toISOString().slice(0, 10);
          return <article className={`followup-card ${item.status === 'COMPLETED' ? 'followup-completed' : ''}`} key={item.id}><span className={`followup-check ${item.status === 'COMPLETED' ? 'is-completed' : ''}`}>{item.status === 'COMPLETED' && <Check size={14} />}</span><div className="followup-card-main"><div className="followup-card-title"><strong>{item.companyName}</strong><span className={`followup-state ${overdue ? 'state-overdue' : item.status === 'COMPLETED' ? 'state-done' : ''}`}>{overdue ? 'Overdue' : enumLabel(item.status)}</span></div><p>{item.description}</p><div className="followup-date"><CalendarDays size={14} /><strong>{formatDate(item.followUpDate)}</strong><span>· {relativeDay(item.followUpDate)}</span></div></div><div className="followup-card-actions">{item.status === 'PENDING' && <button className="button button-secondary button-small" onClick={() => complete(item)}><Check size={14} /> Done</button>}<button className="icon-button" title="Edit follow-up" onClick={() => openEdit(item)}><span className="edit-glyph">✎</span></button><button className="icon-button danger-hover" title="Delete follow-up" onClick={() => setDeleteTarget(item)}><Trash2 size={15} /></button></div></article>;
        })}</div> : <EmptyState title={search || filter !== 'ALL' ? 'No reminders found' : 'Nothing on your follow-up list'} description={search || filter !== 'ALL' ? 'Try clearing your search or changing the status filter.' : 'Add a reminder so you can follow up at just the right time.'} />}
      </section>
      {!applications.length && !loading && <div className="notice-banner"><CalendarDays size={18} /><span>Add an application before creating a follow-up.</span></div>}
      {editing && <Modal title={editing.isNew ? 'Add a follow-up' : 'Edit follow-up'} description="A clear reminder makes it easier to follow through." onClose={() => setEditing(null)}><form className="form-content" onSubmit={save}>{formError && <div role="alert" className="inline-error">{formError}</div>}<div className="form-grid"><label className="field form-full"><span>Application *</span><select required disabled={!editing.isNew} value={form.applicationId} onChange={(event) => setForm((value) => ({ ...value, applicationId: event.target.value }))}><option value="">Select an application</option>{applications.map((app) => <option value={app.id} key={app.id}>{app.companyName} — {app.jobRole}</option>)}</select></label><label className="field form-full"><span>Follow-up date *</span><input type="date" required value={form.followUpDate} onChange={(event) => setForm((value) => ({ ...value, followUpDate: event.target.value }))} /></label><label className="field form-full"><span>Reminder *</span><textarea required maxLength="1000" rows="4" value={form.description} onChange={(event) => setForm((value) => ({ ...value, description: event.target.value }))} placeholder="What would you like to remember?" /></label></div><div className="form-actions"><button type="button" className="button button-secondary" onClick={() => setEditing(null)}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : editing.isNew ? 'Add reminder' : 'Save changes'}</button></div></form></Modal>}
      {deleteTarget && <ConfirmDialog title="Delete follow-up?" description={`This will permanently delete the follow-up for ${deleteTarget.companyName}. This action cannot be undone.`} onCancel={() => setDeleteTarget(null)} onConfirm={remove} busy={deleteBusy} />}
    </div>
  );
}
