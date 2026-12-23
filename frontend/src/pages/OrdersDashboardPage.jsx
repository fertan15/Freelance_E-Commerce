import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BriefcaseBusiness, Clock3 } from 'lucide-react';
import { useOrders } from '../hooks/useOrders.js';
import { Avatar, Badge, EmptyState, ErrorState, PageHeading, Pagination, Select } from '../components/common/UI.jsx';
import { formatCurrency, formatRelativeDate } from '../utils/formatters.js';

const statuses = ['PENDING', 'IN_PROGRESS', 'DELIVERED', 'COMPLETED', 'CANCELLED'];

export default function OrdersDashboardPage() {
  const [status, setStatus] = useState('');
  const [sourceType, setSourceType] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const query = useOrders({ status: status || undefined, sourceType: sourceType || undefined, role: role || undefined, page, limit: 10 });
  return <main className="page-shell py-10 sm:py-14">
    <PageHeading eyebrow="Your workspace" title="Orders & projects" description="Keep an eye on delivery, timelines, and the next step for every collaboration." />
    <div className="surface mb-6 grid gap-3 p-4 sm:grid-cols-3">
      <Select label="Status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All statuses</option>{statuses.map((item) => <option value={item} key={item}>{item.replace('_', ' ')}</option>)}</Select>
      <Select label="Contract type" value={sourceType} onChange={(event) => { setSourceType(event.target.value); setPage(1); }}><option value="">All contracts</option><option value="GIG_DIRECT">Service order</option><option value="JOB_PROPOSAL">Project proposal</option></Select>
      <Select label="Your role" value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }}><option value="">Client or freelancer</option><option value="client">Client</option><option value="freelancer">Freelancer</option></Select>
    </div>
    {query.isLoading ? <div className="space-y-3">{Array.from({ length: 4 }, (_, index) => <div key={index} className="skeleton h-32" />)}</div> : query.isError ? <ErrorState error={query.error} onRetry={query.refetch} /> : query.data.items.length ? <div className="space-y-3">{query.data.items.map((order) => {
      const title = order.gig?.title || order.jobRequest?.title || (order.sourceType === 'GIG_DIRECT' ? 'Freelance service order' : 'Project contract');
      const other = role === 'freelancer' ? order.client : order.freelancer;
      return <Link key={order.id} to={`/orders/${order.id}`} className="surface group flex flex-wrap items-center gap-4 p-4 transition hover:border-brand/30 hover:shadow-card sm:p-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand"><BriefcaseBusiness size={20} /></div>
        <div className="min-w-[180px] flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold group-hover:text-brand">{title}</h2><Badge status={order.status}>{order.status?.replace('_', ' ')}</Badge></div><p className="mt-1 text-xs text-muted">{order.sourceType === 'GIG_DIRECT' ? `${order.tier} service package` : 'Accepted project proposal'} · {formatRelativeDate(order.createdAt)}</p></div>
        <div className="flex items-center gap-3 sm:min-w-36"><Avatar user={other} size="sm" /><span><small className="block text-xs text-muted">Collaborating with</small><strong className="text-sm">{other?.name || 'Marketplace member'}</strong></span></div>
        <div className="flex items-center gap-4 sm:min-w-32 sm:justify-end"><span className="text-right"><small className="block text-xs text-muted">Contract</small><strong>{formatCurrency(order.totalPrice)}</strong></span><ArrowUpRight size={17} className="text-slate-400 group-hover:text-brand" /></div>
      </Link>;
    })}</div> : <EmptyState title="Your workspace is clear" description="When you place an order or start a project, you’ll find it here." action={<Link className="btn btn-primary" to="/gigs">Explore services</Link>} />}
    <Pagination page={page} totalPages={query.data?.meta.totalPages} onChange={setPage} />
  </main>;
}
