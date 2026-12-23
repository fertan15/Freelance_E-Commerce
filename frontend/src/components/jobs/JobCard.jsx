import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, UsersRound } from 'lucide-react';
import { Avatar, Badge } from '../common/UI.jsx';
import { formatCurrency, formatRelativeDate } from '../../utils/formatters.js';

export default function JobCard({ job }) {
  return <Link to={`/jobs/${job.id}`} className="surface group flex flex-col p-5 transition hover:-translate-y-1 hover:shadow-card">
    <div className="flex items-start justify-between gap-3"><Badge status={job.status}>{job.status?.replace('_', ' ')}</Badge><ArrowUpRight className="text-slate-400 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-brand" size={18} /></div>
    <h3 className="display-font mt-4 text-xl font-extrabold leading-7 group-hover:text-brand">{job.title}</h3>
    <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{job.description}</p>
    <div className="mt-4 flex flex-wrap gap-2">{(job.requiredSkills || []).slice(0, 4).map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div>
    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 mt-5">
      <div><p className="text-xs text-muted">Project budget</p><p className="mt-1 font-extrabold">{formatCurrency(job.budgetMin)} – {formatCurrency(job.budgetMax)}</p></div>
      <div className="flex flex-col items-end gap-1 text-xs text-muted"><span className="flex items-center gap-1"><CalendarDays size={13} />{job.deadlineDays} days</span><span className="flex items-center gap-1"><UsersRound size={13} />{job._count?.proposals ?? 0} proposals</span></div>
    </div>
    <div className="mt-4 flex items-center gap-2 text-xs text-muted"><Avatar user={job.client} size="sm" />{job.client?.name || 'Client'}<span className="ml-auto">{formatRelativeDate(job.createdAt)}</span></div>
  </Link>;
}
