import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowDownRight, MapPin, Target, TrendingUp, ArrowUpRight } from 'lucide-react';
import { applicationService } from '../services/applicationService';
import { dashboardService } from '../services/dashboardService';
import { enumLabel } from '../utils/format';
import { getApiError } from '../services/api';
import { EmptyState, ErrorState, LoadingState } from '../components/common/States';

const colors = ['#7b9af6', '#587ef1', '#77c5ad', '#f3bd6c', '#9c87e7', '#54afa3', '#e58a8b', '#a8b0c1'];
const interviewStatuses = new Set(['INTERVIEW', 'OFFER']);

export default function Analytics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  async function load() {
    setError('');
    try {
      const [summary, statuses, months, applications] = await Promise.all([
        dashboardService.summary(), dashboardService.statusStatistics(), dashboardService.monthlyStatistics(), applicationService.all(),
      ]);
      setData({ summary, statuses, months, applications });
    } catch (requestError) {
      setError(getApiError(requestError));
    }
  }
  useEffect(() => { load(); }, []);
  if (error && !data) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <LoadingState label="Preparing your insights…" />;

  const total = data.applications.length;
  const offers = data.applications.filter((item) => item.status === 'OFFER').length;
  const interviewProgress = data.applications.filter((item) => interviewStatuses.has(item.status)).length;
  const interviewRate = total ? Math.round((interviewProgress / total) * 100) : 0;
  const offerRate = total ? Math.round((offers / total) * 100) : 0;
  const byStatus = data.statuses.map((item) => ({ name: enumLabel(item.status), value: item.count, status: item.status }));
  const locations = Object.entries(data.applications.reduce((result, item) => {
    const key = item.location?.trim() || 'Not specified';
    result[key] = (result[key] || 0) + 1;
    return result;
  }, {})).map(([location, count]) => ({ location, count })).sort((a, b) => b.count - a.count).slice(0, 6);
  const months = data.months.map((item) => {
    const [year, month] = item.month.split('-').map(Number);
    return { month: new Date(year, month - 1, 1).toLocaleDateString(undefined, { month: 'short', year: '2-digit' }), applications: item.count };
  });

  return (
    <div className="page-stack">
      <section className="page-intro-row"><div><span className="eyebrow">YOUR SEARCH, IN PERSPECTIVE</span><h2>Progress has a pattern.</h2><p>Insights built from the applications you’ve tracked.</p></div><div className="as-of-label"><span className="live-dot" /> Live data</div></section>
      {error && <div className="page-inline-error">{error}<button onClick={load}>Refresh</button></div>}
      <section className="analytics-kpis"><Kpi icon={Target} label="Applications tracked" value={total} detail="All recorded opportunities" /><Kpi icon={TrendingUp} label="Interview progress" value={`${interviewRate}%`} detail={`${interviewProgress} in interview or offer stage`} /><Kpi icon={ArrowUpRight} label="Offer rate" value={`${offerRate}%`} detail={`${offers} offer${offers === 1 ? '' : 's'} from applications`} /><Kpi icon={MapPin} label="Locations explored" value={new Set(data.applications.map((item) => item.location?.trim()).filter(Boolean)).size} detail="Distinct locations tracked" /></section>
      <section className="analytics-charts">
        <article className="panel analytics-panel"><div className="panel-heading"><div><h3>Application momentum</h3><p>Applications by month, from your records</p></div></div>{months.length ? <ResponsiveContainer width="100%" height={280}><BarChart data={months} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}><CartesianGrid stroke="#edf0f5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b94a6', fontSize: 12 }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#8b94a6', fontSize: 12 }} /><Tooltip cursor={{ fill: '#f5f7fb' }} contentStyle={{ borderRadius: 12, border: '1px solid #e8ebf2' }} /><Bar dataKey="applications" fill="#6488f1" radius={[6, 6, 0, 0]} maxBarSize={38} /></BarChart></ResponsiveContainer> : <EmptyState title="Not enough history yet" description="Monthly activity appears once applications have applied dates." />}</article>
        <article className="panel analytics-panel"><div className="panel-heading"><div><h3>Status distribution</h3><p>Where applications stand today</p></div></div>{byStatus.length ? <div className="analytics-donut-wrap"><ResponsiveContainer width="100%" height={230}><PieChart><Pie data={byStatus} dataKey="value" nameKey="name" innerRadius={63} outerRadius={93} paddingAngle={3} stroke="none">{byStatus.map((item, index) => <Cell key={item.status} fill={colors[index % colors.length]} />)}</Pie><Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e8ebf2' }} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{total}</strong><span>tracked</span></div></div> : <EmptyState title="No applications yet" description="Add applications to see your status breakdown." />}</article>
      </section>
      <section className="panel location-panel"><div className="panel-heading"><div><h3>Location landscape</h3><p>How your tracked opportunities are distributed</p></div><MapPin size={18} className="subtle-icon" /></div>{locations.length ? <div className="location-bars">{locations.map((item) => <div className="location-row" key={item.location}><span>{item.location}</span><div className="location-track"><i style={{ width: `${Math.max(4, item.count / locations[0].count * 100)}%` }} /></div><strong>{item.count}</strong></div>)}</div> : <EmptyState title="No locations to compare" description="Add location details to your applications to see this view." />}</section>
      <p className="analytics-footnote"><ArrowDownRight size={14} /> Conversion rates use each application's current status, not status history.</p>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, detail }) {
  return <article className="analytics-kpi"><span className="kpi-icon"><Icon size={18} /></span><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></article>;
}
