import { useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useJobs } from '../hooks/useJobs.js';
import { useAuth } from '../context/AuthContext.jsx';
import JobCard from '../components/jobs/JobCard.jsx';
import AiMatchDrawer from '../components/ai/AiMatchDrawer.jsx';
import { Button, EmptyState, ErrorState, Input, PageHeading, Pagination, Select, SkeletonGrid } from '../components/common/UI.jsx';

export default function ExploreJobsPage({ mine = false }) {
  const { user, isFreelancer, isClient } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [skill, setSkill] = useState('');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [status, setStatus] = useState('OPEN');
  const [page, setPage] = useState(1);
  const [matchesOpen, setMatchesOpen] = useState(false);
  const params = {
    search: search || undefined, category: category || undefined, skill: skill || undefined,
    minBudget: minBudget || undefined, maxBudget: maxBudget || undefined,
    status: mine ? undefined : status || undefined, clientId: mine ? user?.id : undefined,
    page, limit: 9,
  };
  const query = useJobs(params);
  const heading = mine
    ? { eyebrow: 'Client workspace', title: 'Your projects', description: 'Manage your open projects and keep up with incoming proposals.' }
    : { eyebrow: 'The project board', title: 'Find work that feels right.', description: 'Explore open client projects and find a good match for your skills.' };
  return <main className="page-shell py-10 sm:py-14">
    <PageHeading {...heading} action={mine && isClient ? <Link to="/jobs/new" className="btn btn-primary">Post a project</Link> : isFreelancer ? <Button onClick={() => setMatchesOpen(true)}><Sparkles size={16} />Recommended for me</Button> : null} />
    <div className="surface mb-7 p-4 sm:p-5"><div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_.7fr_.7fr]">
      <label className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} /><input className="field pl-10" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search projects" /></label>
      <Input aria-label="Category" placeholder="Category" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} />
      <Input aria-label="Required skill" placeholder="Skill (e.g. React)" value={skill} onChange={(event) => { setSkill(event.target.value); setPage(1); }} />
      <Input aria-label="Minimum budget" placeholder="Min $" type="number" min="0" value={minBudget} onChange={(event) => { setMinBudget(event.target.value); setPage(1); }} />
      <Input aria-label="Maximum budget" placeholder="Max $" type="number" min="1" value={maxBudget} onChange={(event) => { setMaxBudget(event.target.value); setPage(1); }} />
    </div>
      {!mine && <div className="mt-4 flex flex-wrap gap-2"><Select aria-label="Project status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="OPEN">Open projects</option><option value="">All statuses</option></Select><span className="self-center text-xs text-muted">Search by skill or budget to narrow your list.</span></div>}
    </div>
    {query.isLoading ? <SkeletonGrid count={6} /> : query.isError ? <ErrorState error={query.error} onRetry={query.refetch} /> : query.data.items.length ? <><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{query.data.items.map((job) => <JobCard key={job.id} job={job} />)}</div><Pagination page={page} totalPages={query.data.meta.totalPages} onChange={setPage} /></> : <EmptyState title={mine ? 'No projects posted yet' : 'No projects match those filters'} description={mine ? 'Post your first project and find the independent talent you need.' : 'Try another search or check back when new projects are posted.'} action={mine && isClient ? <Link className="btn btn-primary" to="/jobs/new">Post your first project</Link> : undefined} />}
    <AiMatchDrawer open={matchesOpen} onClose={() => setMatchesOpen(false)} freelancerId={user?.id} mode="jobs" />
  </main>;
}
