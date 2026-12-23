import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarDays, MessageSquareText, Sparkles } from 'lucide-react';
import { useFreelancerGigs, useFreelancerReviews, usePublicProfile } from '../hooks/useProfile.js';
import GigCard from '../components/gigs/GigCard.jsx';
import AiReviewSummaryBox from '../components/ai/AiReviewSummaryBox.jsx';
import { Avatar, BackLink, EmptyState, ErrorState, PageHeading, Rating } from '../components/common/UI.jsx';
import { formatRelativeDate } from '../utils/formatters.js';

export default function FreelancerProfilePage() {
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const profile = usePublicProfile(id);
  const reviews = useFreelancerReviews(id, page);
  const gigs = useFreelancerGigs(id);
  if (profile.isLoading) return <div className="page-shell py-12"><div className="skeleton h-64" /><div className="skeleton mt-6 h-48" /></div>;
  if (profile.isError || !profile.data) return <main className="page-shell py-12"><BackLink to="/gigs">Back to services</BackLink><EmptyState title="Profile not found" description={profile.error?.message || 'This freelancer profile is unavailable.'} /></main>;
  const user = profile.data;
  return <main className="page-shell py-8 sm:py-12">
    <BackLink to="/gigs">Explore services</BackLink>
    <section className="surface overflow-hidden"><div className="h-28 bg-gradient-to-r from-[#dcebe1] via-[#f2f2e7] to-[#e5e9f1]" /><div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-end sm:p-8"><div className="-mt-16 rounded-full border-4 border-white"><Avatar user={user} size="lg" /></div><div className="flex-1"><p className="eyebrow">Independent freelancer</p><h1 className="display-font mt-1 text-3xl font-extrabold">{user.name}</h1><p className="mt-1 flex items-center gap-2 text-sm text-muted"><CalendarDays size={15} />Member since {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</p></div><div className="flex gap-4 rounded-2xl bg-paper px-5 py-3"><div className="text-center"><Rating value={user.ratingAvg} /><p className="mt-1 text-xs text-muted">Overall rating</p></div><div className="border-l border-line pl-4 text-center"><p className="font-extrabold">{user.reviewCount || 0}</p><p className="mt-1 text-xs text-muted">Client reviews</p></div></div></div>
      <div className="grid gap-8 border-t border-line p-5 sm:p-8 lg:grid-cols-[1fr_1fr]"><div><h2 className="display-font text-xl font-extrabold">About</h2><p className="mt-3 whitespace-pre-line leading-7 text-muted">{user.bio || 'This freelancer is ready to share more about their work.'}</p><div className="mt-5 flex flex-wrap gap-2">{(user.skills || []).map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div></div><AiReviewSummaryBox freelancerId={user.id} summary={user.aiReviewSummary} reviewCount={user.reviewCount} /></div>
    </section>
    <section className="mt-12"><PageHeading eyebrow="What they do" title="Services" description={`Explore active services from ${user.name.split(' ')[0]}.`} />{gigs.isLoading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"><div className="skeleton h-72" /><div className="skeleton h-72" /><div className="skeleton h-72" /></div> : gigs.isError ? <ErrorState error={gigs.error} onRetry={gigs.refetch} /> : gigs.data.items.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{gigs.data.items.map((gig) => <GigCard key={gig.id} gig={gig} />)}</div> : <EmptyState title="No active services" description="This freelancer hasn’t published active service listings yet." />}</section>
    <section className="mt-12"><div className="mb-5 flex items-center gap-3"><span className="rounded-xl bg-brand-soft p-2 text-brand"><MessageSquareText size={19} /></span><div><p className="eyebrow">Client feedback</p><h2 className="display-font text-2xl font-extrabold">Reviews</h2></div></div>{reviews.isLoading ? <div className="skeleton h-40" /> : reviews.isError ? <ErrorState error={reviews.error} onRetry={reviews.refetch} /> : reviews.data.reviews?.length ? <div className="space-y-3">{reviews.data.reviews.map((review) => <article key={review.id} className="surface p-5"><div className="flex flex-wrap items-center justify-between gap-2"><Rating value={review.rating} /><span className="text-xs text-muted">{formatRelativeDate(review.createdAt)}</span></div><p className="mt-3 leading-7 text-slate-600">{review.comment}</p><p className="mt-2 text-xs text-muted">— {review.client?.name || 'Verified client'}</p></article>)}</div> : <EmptyState title="Reviews will show up here" description="Completed work builds a strong profile, one collaboration at a time." />}{reviews.data?.meta?.totalPages > page && <button className="btn btn-secondary mt-4" onClick={() => setPage((value) => value + 1)}><Sparkles size={14} />Load more reviews</button>}</section>
  </main>;
}
