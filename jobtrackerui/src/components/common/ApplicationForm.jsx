import { useState } from 'react';
import { APPLICATION_SOURCES, APPLICATION_STATUSES, EMPLOYMENT_TYPES, SALARY_UNITS, WORK_MODES } from '../../utils/options';

const blank = {
  companyName: '', jobRole: '', location: '', jobLink: '', jobDescription: '',
  salary: '', salaryUnit: '', employmentType: '', workMode: '', applicationSource: '',
  status: 'APPLIED', appliedDate: new Date().toISOString().slice(0, 10), notes: '',
};

export default function ApplicationForm({ initialValue, onSubmit, onCancel, busy = false, errorMessage = '' }) {
  const [form, setForm] = useState(() => ({ ...blank, ...initialValue, salary: initialValue?.salary ?? '' }));
  const [errors, setErrors] = useState({});
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  function submit(event) {
    event.preventDefault();
    const next = {};
    if (!form.companyName.trim()) next.companyName = 'Company name is required.';
    if (form.companyName.length > 100) next.companyName = 'Must be 100 characters or fewer.';
    if (!form.jobRole.trim()) next.jobRole = 'Job role is required.';
    if (form.jobRole.length > 150) next.jobRole = 'Must be 150 characters or fewer.';
    if (!form.location.trim()) next.location = 'Location is required.';
    if (form.location.length > 100) next.location = 'Must be 100 characters or fewer.';
    if (form.jobLink && !/^https?:\/\/.+/i.test(form.jobLink)) next.jobLink = 'Enter a valid HTTP(S) URL.';
    if (form.salary !== '' && (Number(form.salary) < 0 || !/^\d{1,10}(\.\d{1,2})?$/.test(form.salary))) next.salary = 'Use a non-negative amount with up to 2 decimal places.';
    setErrors(next);
    if (Object.keys(next).length) return;

    const payload = {
      ...form,
      companyName: form.companyName.trim(),
      jobRole: form.jobRole.trim(),
      location: form.location.trim(),
      salary: form.salary === '' ? null : Number(form.salary),
      salaryUnit: form.salaryUnit || null,
      employmentType: form.employmentType || null,
      workMode: form.workMode || null,
      applicationSource: form.applicationSource || null,
      status: form.status || null,
      appliedDate: form.appliedDate || null,
      jobLink: form.jobLink.trim() || null,
      jobDescription: form.jobDescription || null,
      notes: form.notes || null,
    };
    onSubmit(payload);
  }

  return (
    <form onSubmit={submit} className="form-content">
      {errorMessage && <div role="alert" className="inline-error">{errorMessage}</div>}
      <div className="form-grid">
        <Field label="Company name" required error={errors.companyName}><input autoFocus maxLength="100" value={form.companyName} onChange={set('companyName')} placeholder="e.g. Linear" /></Field>
        <Field label="Job title" required error={errors.jobRole}><input maxLength="150" value={form.jobRole} onChange={set('jobRole')} placeholder="e.g. Product Designer" /></Field>
        <Field label="Location" required error={errors.location}><input maxLength="100" value={form.location} onChange={set('location')} placeholder="e.g. Remote, New York" /></Field>
        <Field label="Job link" error={errors.jobLink}><input maxLength="1000" type="url" value={form.jobLink} onChange={set('jobLink')} placeholder="https://" /></Field>
        <Field label="Salary" error={errors.salary}><div className="inline-input"><input type="number" min="0" step="0.01" value={form.salary} onChange={set('salary')} placeholder="0.00" /><select value={form.salaryUnit} onChange={set('salaryUnit')}><option value="">Unit</option>{SALARY_UNITS.map((item) => <option key={item} value={item}>{item}</option>)}</select></div></Field>
        <Field label="Applied date"><input type="date" value={form.appliedDate || ''} onChange={set('appliedDate')} /></Field>
        <Field label="Status"><select value={form.status} onChange={set('status')}>{APPLICATION_STATUSES.map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}</select></Field>
        <Field label="Employment type"><select value={form.employmentType} onChange={set('employmentType')}><option value="">Select type</option>{EMPLOYMENT_TYPES.map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}</select></Field>
        <Field label="Work mode"><select value={form.workMode} onChange={set('workMode')}><option value="">Select mode</option>{WORK_MODES.map((item) => <option key={item} value={item}>{item}</option>)}</select></Field>
        <Field label="Found via"><select value={form.applicationSource} onChange={set('applicationSource')}><option value="">Select source</option>{APPLICATION_SOURCES.map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}</select></Field>
        <Field label="Job description" className="form-full"><textarea rows="3" maxLength="5000" value={form.jobDescription} onChange={set('jobDescription')} placeholder="What caught your eye about this role?" /></Field>
        <Field label="Notes" className="form-full"><textarea rows="3" maxLength="5000" value={form.notes} onChange={set('notes')} placeholder="Add any useful context…" /></Field>
      </div>
      <div className="form-actions"><button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button><button type="submit" className="button button-primary" disabled={busy}>{busy ? 'Saving…' : initialValue ? 'Save changes' : 'Add application'}</button></div>
    </form>
  );
}

function Field({ label, required, error, className = '', children }) {
  return <label className={`field ${className}`}><span>{label}{required && <i> *</i>}</span>{children}{error && <small className="field-error">{error}</small>}</label>;
}
