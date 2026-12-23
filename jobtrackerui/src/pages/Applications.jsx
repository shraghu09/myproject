import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ExternalLink, MoreHorizontal, Plus, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { APPLICATION_STATUSES } from '../utils/options';
import { enumLabel, formatDate, formatSalary } from '../utils/format';
import { getApiError } from '../services/api';
import { EmptyState, ErrorState, LoadingState } from '../components/common/States';
import StatusBadge from '../components/common/StatusBadge';
import ApplicationForm from '../components/common/ApplicationForm';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';

export default function Applications() {
  const location = useLocation();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [sortBy, setSortBy] = useState('appliedDate');
  const [direction, setDirection] = useState('DESC');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await applicationService.list({ search: search || undefined, status: status || undefined, location: locationFilter || undefined, page, size: 10, sortBy, direction });
      setResult(data);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, [search, status, locationFilter, page, sortBy, direction]);
  useEffect(() => {
    if (location.state?.openCreate) {
      setFormError('');
      setModal(true);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  async function save(payload) {
    setBusy(true);
    setFormError('');
    try {
      await applicationService.create(payload);
      setModal(false);
      setNotice('Application added to your tracker.');
      setPage(0);
      await load();
    } catch (requestError) {
      setFormError(getApiError(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function updateStatus(id, nextStatus) {
    try {
      await applicationService.updateStatus(id, nextStatus);
      setNotice('Application status updated.');
      await load();
    } catch (requestError) {
      setError(getApiError(requestError));
    }
  }

  async function remove() {
    setDeleteBusy(true);
    try {
      await applicationService.remove(deleteTarget.id);
      setDeleteTarget(null);
      setNotice('Application deleted.');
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
      <section className="page-intro-row"><div><span className="eyebrow">YOUR OPPORTUNITIES</span><h2>Every possibility, organized.</h2><p>Keep the details close and the momentum going.</p></div><button className="button button-primary" onClick={() => { setFormError(''); setModal(true); }}><Plus size={17} /> Add application</button></section>
      <section className="panel applications-panel">
        <div className="toolbar">
          <label className="search-field"><Search size={17} /><input placeholder="Search company or role…" value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} /></label>
          <div className="toolbar-filters">
            <label className="select-with-icon"><SlidersHorizontal size={15} /><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(0); }}><option value="">All statuses</option>{APPLICATION_STATUSES.map((item) => <option key={item} value={item}>{enumLabel(item)}</option>)}</select></label>
            <input className="filter-location" aria-label="Filter by location" placeholder="Location" value={locationFilter} onChange={(event) => { setLocationFilter(event.target.value); setPage(0); }} />
            <select className="sort-select" aria-label="Sort applications" value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="appliedDate">Applied date</option><option value="createdAt">Date added</option><option value="companyName">Company</option><option value="salary">Salary</option></select>
            <button className="icon-button sort-direction" aria-label={`Sort ${direction === 'DESC' ? 'ascending' : 'descending'}`} onClick={() => setDirection((value) => value === 'DESC' ? 'ASC' : 'DESC')}>{direction === 'DESC' ? <ArrowDown size={16} /> : <ArrowUp size={16} />}</button>
          </div>
        </div>
        {error && <div className="page-inline-error">{error}<button onClick={load}>Retry</button></div>}
        {loading ? <LoadingState label="Loading applications…" /> : result?.content?.length ? <>
          <div className="table-scroll"><table className="data-table applications-table"><thead><tr><th>Company</th><th>Job title</th><th>Location</th><th>Salary</th><th>Applied date</th><th>Status</th><th className="action-heading">Actions</th></tr></thead><tbody>{result.content.map((item) => <tr key={item.id}>
            <td><button className="company-cell company-button" onClick={() => navigate(`/applications/${item.id}`)}><span className="company-avatar">{(item.companyName || '?')[0]}</span><strong>{item.companyName}</strong></button></td><td><span className="role-text">{item.jobRole}</span>{item.employmentType && <small className="table-subtext">{enumLabel(item.employmentType)}</small>}</td><td>{item.location || '—'}</td><td>{formatSalary(item.salary, item.salaryUnit)}</td><td>{formatDate(item.appliedDate)}</td><td><select className="status-select" aria-label={`Update status for ${item.companyName}`} value={item.status} onChange={(event) => updateStatus(item.id, event.target.value)}><option value={item.status}>{enumLabel(item.status)}</option>{APPLICATION_STATUSES.filter((entry) => entry !== item.status).map((entry) => <option value={entry} key={entry}>{enumLabel(entry)}</option>)}</select><span className="sr-only"><StatusBadge status={item.status} /></span></td><td><div className="row-actions"><button title="View details" className="icon-button" onClick={() => navigate(`/applications/${item.id}`)}><MoreHorizontal size={17} /></button>{item.jobLink && <a title="Open job listing" className="icon-button" href={item.jobLink} target="_blank" rel="noreferrer"><ExternalLink size={16} /></a>}<button title="Delete application" className="icon-button danger-hover" onClick={() => setDeleteTarget(item)}><Trash2 size={16} /></button></div></td>
          </tr>)}</tbody></table></div>
          <div className="pagination"><span>Showing <strong>{result.page * result.size + 1}–{Math.min((result.page + 1) * result.size, result.totalElements)}</strong> of <strong>{result.totalElements}</strong> applications</span><div><button disabled={result.first} className="icon-button" onClick={() => setPage((value) => value - 1)} aria-label="Previous page"><ChevronLeft size={17} /></button><span className="page-count">Page {result.page + 1} of {Math.max(result.totalPages, 1)}</span><button disabled={result.last} className="icon-button" onClick={() => setPage((value) => value + 1)} aria-label="Next page"><ChevronRight size={17} /></button></div></div>
        </> : <EmptyState title={search || status || locationFilter ? 'No matching applications' : 'Your next opportunity belongs here'} description={search || status || locationFilter ? 'Try another search or clear a filter.' : 'Add an application to begin keeping your search organized.'} />}
      </section>
      {notice && <div className="toast-message" role="status" onClick={() => setNotice('')}>{notice}</div>}
      {modal && <Modal title="Add an application" description="Capture the details now. You can update them anytime." onClose={() => setModal(false)} wide><ApplicationForm onSubmit={save} onCancel={() => setModal(false)} busy={busy} errorMessage={formError} /></Modal>}
      {deleteTarget && <ConfirmDialog title="Delete application?" description={`This will permanently delete the ${deleteTarget.jobRole} application at ${deleteTarget.companyName}. This action cannot be undone.`} onCancel={() => setDeleteTarget(null)} onConfirm={remove} busy={deleteBusy} />}
    </div>
  );
}
