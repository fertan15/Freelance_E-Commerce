import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Clock3, ShieldCheck, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useGig } from '../hooks/useGigs.js';
import { useOrderMutations } from '../hooks/useOrders.js';
import { useAuth } from '../context/AuthContext.jsx';
import { resolveAssetUrl } from '../utils/assetUrl.js';
import { formatCurrency } from '../utils/formatters.js';
import { Avatar, BackLink, Button, EmptyState, Modal, Rating, Textarea } from '../components/common/UI.jsx';
import GigTierSelector from '../components/gigs/GigTierSelector.jsx';
import AiReviewSummaryBox from '../components/ai/AiReviewSummaryBox.jsx';

export default function GigDetailPage() {
  const { id } = useParams();
  const { user, isClient } = useAuth();
  const { data: gig, isLoading, isError, error } = useGig(id);
  const { createOrder } = useOrderMutations();
  const navigate = useNavigate();
  const [tier, setTier] = useState('BASIC');
  const [orderOpen, setOrderOpen] = useState(false);
  const [requirements, setRequirements] = useState('');
  const [submitting, setSubmitting] = useState(false);
  if (isLoading) return <div className="page-shell py-12"><div className="skeleton h-9 w-2/5" /><div className="skeleton mt-6 h-[420px]" /></div>;
  if (isError || !gig) return <main className="page-shell py-12"><BackLink to="/gigs">Back to services</BackLink><EmptyState title="Service not found" description={error?.message || 'This service may have been removed.'} action={<Link to="/gigs" className="btn btn-primary">Explore services</Link>} /></main>;
  const ownGig = user?.id === gig.freelancerId;
  const placeOrder = async () => {
    setSubmitting(true);
    try {
      const order = await createOrder.mutateAsync({ gigId: gig.id, tier, requirements });
      setOrderOpen(false);
      navigate(`/orders/${order.id}`);
    } catch { /* The mutation displays the API error. */ } finally { setSubmitting(false); }
  };
  const openCheckout = () => {
    if (!user) { toast.error('Log in as a client to place an order.'); navigate('/login'); return; }
    if (!isClient || ownGig) return;
    setOrderOpen(true);
  };
  return <main className="page-shell py-8 sm:py-12">
    <BackLink to="/gigs">Explore services</BackLink>
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_390px]">
      <div>
        <span className="eyebrow">{gig.category}</span><h1 className="display-font mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{gig.title}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-4"><Link to={`/freelancers/${gig.freelancerId}`} className="flex items-center gap-2"><Avatar user={gig.freelancer} /><span className="font-bold hover:text-brand">{gig.freelancer?.name}</span></Link>{gig.freelancer?.ratingAvg > 0 && <Rating value={gig.freelancer.ratingAvg} count={gig.freelancer.reviewCount} />}</div>
        <div className="mt-7 flex min-h-64 items-center justify-center overflow-hidden rounded-[24px] bg-gradient-to-br from-[#dcebe1] via-[#f2f2e7] to-[#e5e9f1] sm:min-h-[410px]">{gig.thumbnailUrl ? <img src={resolveAssetUrl(gig.thumbnailUrl)} alt={gig.title} className="max-h-[520px] w-full object-cover" /> : <span className="display-font text-8xl font-extrabold text-brand/20">{gig.category.slice(0, 1)}</span>}</div>
        <section className="mt-8"><h2 className="display-font text-2xl font-extrabold">About this service</h2><p className="mt-4 whitespace-pre-line leading-8 text-slate-600">{gig.description}</p><div className="mt-5 flex flex-wrap gap-2">{(gig.tags || []).map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div></section>
        {gig.freelancer && <div className="mt-8 grid gap-4 sm:grid-cols-[.8fr_1.2fr]"><div className="surface p-5"><Link to={`/freelancers/${gig.freelancerId}`} className="flex items-center gap-3"><Avatar user={gig.freelancer} size="lg" /><div><p className="font-bold">{gig.freelancer.name}</p><p className="mt-1 text-sm text-muted">Independent freelancer</p></div></Link><div className="mt-4 flex items-center justify-between border-t border-line pt-4"><span className="text-sm text-muted">Client rating</span><Rating value={gig.freelancer.ratingAvg} count={gig.freelancer.reviewCount} /></div><Link to={`/freelancers/${gig.freelancerId}`} className="mt-4 inline-block text-sm font-bold text-brand">View profile →</Link></div><AiReviewSummaryBox freelancerId={gig.freelancerId} summary={gig.freelancer.aiReviewSummary} reviewCount={gig.freelancer.reviewCount} /></div>}
      </div>
      <aside className="surface sticky top-24 p-5 sm:p-6">
        <h2 className="display-font text-xl font-extrabold">Choose your package</h2><p className="mt-1 text-sm text-muted">Select the service level that works for you.</p>
        <div className="mt-5"><GigTierSelector gig={gig} selected={tier} onSelect={setTier} /></div>
        <div className="my-5 flex items-center justify-between border-y border-line py-4"><span className="flex items-center gap-2 text-sm text-muted"><Clock3 size={16} />Delivery time</span><strong>{gig.deliveryDays} days</strong></div>
        {ownGig ? <Link to={`/gigs/${gig.id}/edit`} className="btn btn-secondary w-full">Edit your service</Link> : <Button className="w-full" onClick={openCheckout} disabled={Boolean(user && !isClient)}>Continue to order · {formatCurrency(tier === 'BASIC' ? gig.priceBasic : tier === 'STANDARD' ? gig.priceStandard : gig.pricePremium)}</Button>}
        {!user && <p className="mt-3 text-center text-xs text-muted">You’ll need a client account to place an order.</p>}
        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted"><ShieldCheck size={15} className="text-brand" />Your payment stays protected until delivery.</div>
      </aside>
    </div>
    <Modal open={orderOpen} onClose={() => setOrderOpen(false)} title="Start a new order">
      <p className="text-sm text-muted">{gig.title}</p><p className="mt-2 font-bold">{tier} package · {formatCurrency(tier === 'BASIC' ? gig.priceBasic : tier === 'STANDARD' ? gig.priceStandard : gig.pricePremium)}</p>
      <label className="mt-5 block"><span className="field-label">What should the freelancer know? (optional)</span><Textarea rows={4} maxLength={3000} value={requirements} onChange={(event) => setRequirements(event.target.value)} placeholder="Share context, requirements, or links…" /></label>
      <div className="mt-5 flex justify-end gap-2"><Button variant="secondary" onClick={() => setOrderOpen(false)}>Not now</Button><Button onClick={placeOrder} loading={submitting}><Sparkles size={15} />Place order</Button></div>
    </Modal>
  </main>;
}
