import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, CheckCircle2, Plus, Send, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { applicationService } from '../services/applicationService';
import { dashboardService } from '../services/dashboardService';
import { followupService } from '../services/followupService';
import { interviewService } from '../services/interviewService';
import { enumLabel, formatDate, formatDateTime, relativeDay } from '../utils/format';
import { EmptyState, ErrorState, LoadingState } from '../components/common/States';
import StatusBadge from '../components/common/StatusBadge';

const colors = ['#7b9af6', '#587ef1', '#77c5ad', '#f3bd6c', '#9c87e7', '#54afa3', '#e58a8b', '#a8b0c1'];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      const [summary, statuses, months, recentResult, followups] = await Promise.all([
        dashboardService.summary(),
        dashboardService.statusStatistics(),
        dashboardService.monthlyStatistics(),
        applicationService.list({ page: 0, size: 5, sortBy: 'appliedDate', direction: 'DESC' }),
        followupService.upcoming(),
      ]);
      const recent = recentResult.content || [];
      const histories = await Promise.all(recent.map(async (application) => ({
        application,
        history: await applicationService.statusHistory(application.id),
      })));
      const activity = histories.flatMap(({ application, history }) => history.map((entry) => ({
        ...entry,
        companyName: application.companyName,
        jobRole: application.jobRole,
      }))).sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt)).slice(0, 5);
      const interviews = summary.upcomingInterviews ? await interviewService.all() : [];
      setData({ summary, statuses, months, recent, followups, activity, interviews: interviews.filter((item) => new Date(item.interviewDateTime) >= new Date()).slice(0, 4) });
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not load dashboard data.');
    }
  }
  useEffect(() => { load(); }, []);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <LoadingState />;
  const { summary, statuses, recent, followups, interviews } = data;
  const byStatus = statuses.map((item) => ({ name: enumLabel(item.status), value: item.count, status: item.status }));
  const countFor = (status) => statuses.find((item) => item.status === status)?.count || 0;
  const statCards = [
    { label: 'Total applications', value: summary.totalApplications, icon: BriefcaseBusiness, tone: 'blue', note: 'Across your search' },
    { label: 'Applied', value: countFor('APPLIED'), icon: Send, tone: 'purple', note: 'Submitted applications' },
    { label: 'Interviews', value: countFor('INTERVIEW'), icon: CalendarDays, tone: 'amber', note: `${summary.upcomingInterviews} upcoming` },
    { label: 'Offers', value: summary.offers, icon: Trophy, tone: 'green', note: 'A new possibility' },
    { label: 'Rejected', value: countFor('REJECTED'), icon: ArrowDownRight, tone: 'rose', note: 'Part of the journey' },
  ];

  return (
    <div className="page-stack">
      <div className="welcome-strip"><div><span className="eyebrow">YOUR SEARCH, AT A GLANCE</span><h2>One step at a time.</h2><p>Every application is progress. Here’s where things stand today.</p></div><Link to="/applications" className="button button-primary"><Plus size={17} /> Add an opportunity</Link></div>
      <section className="stats-grid">
        {statCards.map(({ label, value, icon: Icon, tone, note }) => <article className="stat-card" key={label}><div className={`stat-icon tone-${tone}`}><Icon size={19} /></div><div className="stat-number">{value}</div><div className="stat-label">{label}</div><div className="stat-note">{note}</div></article>)}
      </section>
      <section className="dashboard-grid">
        <article className="panel status-panel">
          <div className="panel-heading"><div><h3>Application pipeline</h3><p>How your opportunities are progressing</p></div><Link to="/applications" className="text-link">View all <ArrowRight size={15} /></Link></div>
          {byStatus.length ? <div className="chart-row"><div className="donut-wrap"><ResponsiveContainer width="100%" height={205}><PieChart><Pie data={byStatus} dataKey="value" nameKey="name" innerRadius={62} outerRadius={88} paddingAngle={3} stroke="none">{byStatus.map((entry, index) => <Cell key={entry.status} fill={colors[index % colors.length]} />)}</Pie><Tooltip formatter={(value, name) => [value, name]} contentStyle={{ borderRadius: 12, border: '1px solid #e8ebf2', boxShadow: '0 6px 20px #1e293b12' }} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{summary.totalApplications}</strong><span>applications</span></div></div><div className="legend-list">{byStatus.map((item, index) => <div className="legend-row" key={item.status}><span className="legend-dot" style={{ background: colors[index % colors.length] }} /><span>{item.name}</span><strong>{item.value}</strong></div>)}</div></div> : <EmptyState title="Your pipeline is waiting" description="Add an application to start seeing your progress here." />}
        </article>
        <article className="panel focus-panel">
          <div className="panel-heading"><div><h3>Coming up</h3><p>Upcoming interviews and follow-ups</p></div><CalendarDays size={18} className="subtle-icon" /></div>
          <div className="focus-list">
            {interviews.map((item) => <div className="focus-item" key={`i-${item.id}`}><span className="focus-icon focus-interview"><CalendarDays size={16} /></span><div className="focus-copy"><strong>{item.companyName} · {enumLabel(item.interviewType)}</strong><span>{item.jobRole} · {formatDateTime(item.interviewDateTime)}</span></div><span className="focus-date">{relativeDay(item.interviewDateTime.slice(0, 10))}</span></div>)}
            {followups.slice(0, Math.max(0, 4 - interviews.length)).map((item) => <div className="focus-item" key={`f-${item.id}`}><span className="focus-icon focus-followup"><CheckCircle2 size={16} /></span><div className="focus-copy"><strong>{item.companyName} · Follow-up</strong><span>{item.description}</span></div><span className="focus-date">{relativeDay(item.followUpDate)}</span></div>)}
            {!interviews.length && !followups.length && <EmptyState title="A little breathing room" description="No upcoming interviews or follow-ups." />}
          </div>
          <Link to="/follow-ups" className="panel-footer-link">View follow-ups <ArrowRight size={15} /></Link>
        </article>
      </section>
      <section className="panel recent-panel">
        <div className="panel-heading"><div><h3>Recent applications</h3><p>Your latest opportunities, all in one place</p></div><Link to="/applications" className="text-link">All applications <ArrowRight size={15} /></Link></div>
        {recent.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Company</th><th>Role</th><th>Location</th><th>Applied</th><th>Status</th><th /></tr></thead><tbody>{recent.map((item) => <tr key={item.id}><td><Link to={`/applications/${item.id}`} className="company-cell"><span className="company-avatar">{(item.companyName || '?')[0]}</span><strong>{item.companyName}</strong></Link></td><td>{item.jobRole}</td><td>{item.location}</td><td>{formatDate(item.appliedDate)}</td><td><StatusBadge status={item.status} /></td><td><Link to={`/applications/${item.id}`} className="row-arrow" aria-label={`View ${item.companyName}`}><ArrowRight size={16} /></Link></td></tr>)}</tbody></table></div> : <EmptyState title="Start your search here" description="Your applications will show up here once you add the first one." />}
      </section>
      <section className="panel activity-panel">
        <div className="panel-heading"><div><h3>Application activity</h3><p>Recent status changes across your opportunities</p></div><Link to="/applications" className="text-link">Applications <ArrowRight size={15} /></Link></div>
        {data.activity.length ? <div className="activity-list">{data.activity.map((item) => <div className="activity-row" key={item.id}><span className="activity-dot" /><div><strong>{item.companyName}</strong><span>{item.jobRole} · moved to {enumLabel(item.newStatus)}</span></div><time>{formatDateTime(item.changedAt)}</time></div>)}</div> : <EmptyState title="A fresh start" description="Status changes will show here as your applications progress." />}
      </section>
      {summary.totalApplications === 0 && <div className="getting-started"><span className="getting-icon"><BriefcaseBusiness size={20} /></span><div><strong>Your job search starts with one application</strong><p>Add your first opportunity and we’ll help you keep track of the details.</p></div><Link to="/applications" className="button button-primary button-small">Get started <ArrowRight size={15} /></Link></div>}
    </div>
  );
}
