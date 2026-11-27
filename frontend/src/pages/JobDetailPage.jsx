import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CalendarDays, Sparkles, UsersRound } from 'lucide-react';
import { useJob, useJobMutations, useJobProposals } from '../hooks/useJobs.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, formatRelativeDate } from '../utils/formatters.js';
import { Avatar, BackLink, Badge, Button, EmptyState, Rating } from '../components/common/UI.jsx';
import ProposalModal from '../components/jobs/ProposalModal.jsx';
import ProposalCard from '../components/jobs/ProposalCard.jsx';
import AiMatchDrawer from '../components/ai/AiMatchDrawer.jsx';

export default function JobDetailPage() {
  const { id } = useParams();
  const { user, isClient, isFreelancer } = useAuth();
  const navigate = useNavigate();
  const jobQuery = useJob(id);
  const job = jobQuery.data;
  const owner = Boolean(user && job && user.id === job.clientId);
  const proposalQuery = useJobProposals(id, owner);
  const { submitProposal, acceptProposal, rejectProposal, updateJob, deleteJob } = useJobMutations();
  const [proposalOpen, setProposalOpen] = useState(false);
  const [matchOpen, setMatchOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const apply = async (payload) => {
    setBusy(true);
    try { await submitProposal.mutateAsync({ jobId: id, payload }); setProposalOpen(false); }
    catch { /* Mutation feedback is shown by the domain hook. */ } finally { setBusy(false); }
  };
  const accept = async (proposalId) => {
    if (!window.confirm('Accept this proposal and start the project?')) return;
    try {
      const result = await acceptProposal.mutateAsync(proposalId);
      navigate(`/orders/${result.order.id}`);
    } catch { /* Mutation feedback is shown by the domain hook. */ }
  };
  const reject = async (proposalId) => {
    try { await rejectProposal.mutateAsync(proposalId); } catch { /* Mutation feedback is shown by the domain hook. */ }
  };
  const cancelPosting = async () => {
    if (!window.confirm('Close this project posting? Freelancers will no longer be able to apply.')) return;
    try { await updateJob.mutateAsync({ id, payload: { status: 'CANCELLED' } }); } catch { /* Mutation feedback is shown by the domain hook. */ }
  };
  const removePosting = async () => {
    if (!window.confirm('Delete this project posting? This cannot be undone.')) return;
    try { await deleteJob.mutateAsync(id); navigate('/my-jobs'); } catch { /* Mutation feedback is shown by the domain hook. */ }
  };
  if (jobQuery.isLoading) return <div className="page-shell py-12"><div className="skeleton h-10 w-2/3" /><div className="skeleton mt-5 h-80" /></div>;
  if (jobQuery.isError || !job) return <main className="page-shell py-12"><BackLink to="/jobs">Back to projects</BackLink><EmptyState title="Project not found" description={jobQuery.error?.message || 'This project may have been removed.'} action={<Link className="btn btn-primary" to="/jobs">Browse projects</Link>} /></main>;
  return <main className="page-shell py-8 sm:py-12">
    <BackLink to="/jobs">Project board</BackLink>
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_350px]">
      <section><div className="flex flex-wrap items-center gap-3"><Badge status={job.status}>{job.status?.replace('_', ' ')}</Badge><span className="text-sm text-muted">{formatRelativeDate(job.createdAt)}</span></div><h1 className="display-font mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">{job.title}</h1><p className="mt-5 whitespace-pre-line leading-8 text-slate-600">{job.description}</p><div className="mt-6"><p className="text-sm font-bold">Skills requested</p><div className="mt-3 flex flex-wrap gap-2">{(job.requiredSkills || []).map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div></div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-line py-5"><div className="flex items-center gap-3"><Avatar user={job.client} /><div><p className="font-bold">{job.client?.name || 'Client'}</p><p className="text-xs text-muted">Project owner</p></div></div><span className="flex items-center gap-2 text-sm text-muted"><UsersRound size={15} />{job._count?.proposals ?? 0} proposals</span></div>
      </section>
      <aside className="surface p-5 sm:p-6"><p className="eyebrow">Project budget</p><p className="display-font mt-2 text-2xl font-extrabold">{formatCurrency(job.budgetMin)} – {formatCurrency(job.budgetMax)}</p><div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-sm"><span className="flex items-center gap-2 text-muted"><CalendarDays size={16} />Timeline</span><strong>{job.deadlineDays} days</strong></div>
        {owner && job.status === 'OPEN' && <><Button className="mt-5 w-full" variant="secondary" onClick={() => setMatchOpen(true)}><Sparkles size={16} />Find matching services</Button><Link to={`/jobs/${job.id}/edit`} className="btn btn-ghost mt-2 w-full">Edit project</Link><Button variant="ghost" className="mt-1 w-full !text-rose-600" onClick={cancelPosting} loading={updateJob.isPending}>Close project posting</Button></>}
        {owner && job.status === 'CANCELLED' && <Button variant="ghost" className="mt-5 w-full !text-rose-600" onClick={removePosting} loading={deleteJob.isPending}>Delete project</Button>}
        {!owner && isFreelancer && job.status === 'OPEN' && <Button className="mt-5 w-full" onClick={() => setProposalOpen(true)}>Submit a proposal</Button>}
        {!user && <Link className="btn btn-primary mt-5 w-full" to="/login">Log in to apply</Link>}
        {user && isClient && !owner && <p className="mt-5 rounded-xl bg-paper p-3 text-center text-xs text-muted">Only the project owner can review proposals.</p>}
      </aside>
    </div>
    {owner && <section className="mt-12"><div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">Find your partner</p><h2 className="display-font mt-2 text-2xl font-extrabold">Incoming proposals</h2></div><span className="text-sm text-muted">{proposalQuery.data?.length ?? 0} proposals</span></div>{proposalQuery.isLoading ? <div className="skeleton h-36" /> : proposalQuery.isError ? <div className="surface p-5 text-sm text-rose-600">{proposalQuery.error.message}</div> : proposalQuery.data?.length ? <div className="space-y-4">{proposalQuery.data.map((proposal) => <ProposalCard key={proposal.id} proposal={proposal} onAccept={accept} onReject={reject} allowDecision={job.status === 'OPEN'} busy={acceptProposal.isPending || rejectProposal.isPending} />)}</div> : <EmptyState title="No proposals yet" description="Your project is live. Freelancers can now send their proposals." />}</section>}
    <ProposalModal open={proposalOpen} onClose={() => setProposalOpen(false)} onSubmit={apply} loading={busy} />
    <AiMatchDrawer open={matchOpen} onClose={() => setMatchOpen(false)} jobRequestId={job.id} mode="gigs" />
  </main>;
}
