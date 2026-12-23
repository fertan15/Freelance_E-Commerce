import { Link } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, CheckCircle2, Compass, Sparkles, UsersRound } from 'lucide-react';
import { useGigs } from '../hooks/useGigs.js';
import { useJobs } from '../hooks/useJobs.js';
import { useAuth } from '../context/AuthContext.jsx';
import GigCard from '../components/gigs/GigCard.jsx';
import JobCard from '../components/jobs/JobCard.jsx';
import { ErrorState, PageHeading, SkeletonGrid } from '../components/common/UI.jsx';

export default function HomePage() {
  const { user, isClient, isFreelancer } = useAuth();
  const gigs = useGigs({ page: 1, limit: 3, sortBy: 'newest' });
  const jobs = useJobs({ page: 1, limit: 2, status: 'OPEN' });
  return <main>
    <section className="relative overflow-hidden bg-[#eff4ef]">
      <div className="page-shell grid min-h-[510px] items-center gap-8 py-16 md:grid-cols-[1.05fr_.95fr] md:py-20">
        <div className="relative z-10"><p className="eyebrow flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-accent" />A more human way to get work done</p><h1 className="display-font mt-5 max-w-2xl text-5xl font-extrabold leading-[1.08] sm:text-6xl">Good work happens <span className="text-brand">together.</span></h1><p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">Find independent talent for your next big idea—or discover projects that let your best work shine.</p><div className="mt-8 flex flex-wrap gap-3"><Link className="btn btn-primary" to="/gigs">Explore services<ArrowRight size={16} /></Link><Link className="btn btn-secondary" to="/jobs">Browse projects</Link></div><div className="mt-9 flex flex-wrap gap-5 text-sm font-semibold text-slate-600"><span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-brand" />Independent talent</span><span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-brand" />Direct collaboration</span></div></div>
        <div className="relative mx-auto w-full max-w-[500px]">
          <div className="absolute -left-7 top-8 h-40 w-40 rounded-full bg-[#dbe9df]" /><div className="absolute -right-4 bottom-1 h-52 w-52 rounded-full bg-[#ede5d7]" />
          <div className="relative grid gap-3 rounded-[30px] border border-white/80 bg-white/70 p-4 shadow-card backdrop-blur sm:grid-cols-2 sm:p-5">
            <div className="rounded-3xl bg-[#315e49] p-5 text-white sm:col-span-2"><span className="inline-flex rounded-full bg-white/15 p-2"><Sparkles size={18} /></span><p className="mt-5 text-sm text-white/70">A little more focus. A lot more flow.</p><p className="display-font mt-1 text-2xl font-extrabold">Your next great thing starts here.</p></div>
            <Link to="/gigs" className="rounded-3xl bg-[#f7f5ef] p-5 hover:bg-[#f1eee5]"><Compass className="text-brand" /><p className="mt-4 font-bold">Find your expert</p><p className="mt-1 text-xs leading-5 text-muted">Explore focused services, ready when you are.</p></Link>
            <Link to="/jobs" className="rounded-3xl bg-[#f2f5f2] p-5 hover:bg-[#eaf1eb]"><UsersRound className="text-brand" /><p className="mt-4 font-bold">Find your next project</p><p className="mt-1 text-xs leading-5 text-muted">Bring your skills to good work.</p></Link>
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-brand/10" />
    </section>

    <section className="page-shell py-16">
      <PageHeading eyebrow="Curated for you" title="Services worth a closer look" description="Explore practical, focused expertise from talented independents." action={<Link to="/gigs" className="btn btn-ghost">All services<ArrowRight size={15} /></Link>} />
      {gigs.isLoading ? <SkeletonGrid count={3} /> : gigs.isError ? <ErrorState error={gigs.error} onRetry={gigs.refetch} /> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{(gigs.data?.items || []).map((gig) => <GigCard key={gig.id} gig={gig} />)}</div>}
    </section>

    <section className="bg-white py-16">
      <div className="page-shell">
        <PageHeading eyebrow="Open opportunities" title="Projects looking for a good fit" description="See what clients are building and find a project that matches your strengths." action={<Link to="/jobs" className="btn btn-ghost">Explore projects<ArrowRight size={15} /></Link>} />
        {jobs.isLoading ? <div className="grid gap-5 md:grid-cols-2"><div className="skeleton h-64" /><div className="skeleton h-64" /></div> : jobs.isError ? <ErrorState error={jobs.error} onRetry={jobs.refetch} /> : <div className="grid gap-5 md:grid-cols-2">{(jobs.data?.items || []).map((job) => <JobCard key={job.id} job={job} />)}</div>}
      </div>
    </section>
    <section className="page-shell py-16"><div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-[#1f4937] p-8 text-white sm:flex-row sm:items-center sm:p-10"><div><p className="flex items-center gap-2 text-sm font-bold text-white/70"><BriefcaseBusiness size={15} />MAKE IT WORK, TOGETHER</p><h2 className="display-font mt-3 max-w-2xl text-3xl font-extrabold">{user ? (isClient ? 'Your next project deserves the right partner.' : isFreelancer ? 'Your next project is out there.' : 'Find the people who make great work possible.') : 'Find the people who make great work possible.'}</h2></div><Link className="btn border-white !bg-white !text-brand" to={user ? (isClient ? '/jobs/new' : '/jobs') : '/register'}>{user && isClient ? 'Post a project' : 'Get started'}<ArrowRight size={16} /></Link></div></section>
  </main>;
}
