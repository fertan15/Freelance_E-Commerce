import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDownToLine, CheckCircle2, Clock3, ShieldCheck, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useDeliverableUrl, useOrder, useOrderMutations } from '../hooks/useOrders.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatCurrency, formatRelativeDate } from '../utils/formatters.js';
import { Avatar, BackLink, Badge, Button, EmptyState } from '../components/common/UI.jsx';
import OrderStatusStepper from '../components/orders/OrderStatusStepper.jsx';
import DeliverableUploader from '../components/orders/DeliverableUploader.jsx';
import ReviewModal from '../components/orders/ReviewModal.jsx';

export default function OrderWorkspacePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isClient, isFreelancer } = useAuth();
  const query = useOrder(id);
  const deliverableUrl = useDeliverableUrl();
  const order = query.data;
  const { acceptOrder, deliverOrder, completeOrder, cancelOrder, createReview } = useOrderMutations();
  const [reviewOpen, setReviewOpen] = useState(false);
  const [downloadBusy, setDownloadBusy] = useState(false);
  const isClientOrder = order?.clientId === user?.id;
  const isFreelancerOrder = order?.freelancerId === user?.id;
  const orderTitle = order?.gig?.title || order?.jobRequest?.title || 'Marketplace project';
  const run = async (action, successRoute) => {
    try {
      const result = await action();
      if (successRoute) navigate(successRoute(result));
    } catch { /* Mutation feedback is shown by the domain hooks. */ }
  };
  const download = async () => {
    setDownloadBusy(true);
    try {
      const result = await deliverableUrl.mutateAsync(id);
      if (!result.downloadUrl) throw new Error('The server did not return a download link.');
      window.location.assign(result.downloadUrl);
    } catch (error) { toast.error(error.message); } finally { setDownloadBusy(false); }
  };
  const review = async (values) => createReview.mutateAsync({ orderId: id, ...values });
  if (query.isLoading) return <div className="page-shell py-12"><div className="skeleton h-10 w-1/3" /><div className="skeleton mt-5 h-80" /></div>;
  if (query.isError || !order) return <main className="page-shell py-12"><BackLink to="/orders">Back to orders</BackLink><EmptyState title="Order not found" description={query.error?.message || 'You may not have access to this order.'} action={<Link className="btn btn-primary" to="/orders">Go to orders</Link>} /></main>;
  return <main className="page-shell py-8 sm:py-12">
    <BackLink to="/orders">Orders</BackLink>
    <div className="grid items-start gap-7 lg:grid-cols-[1fr_360px]">
      <section>
        <div className="surface p-5 sm:p-8"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="eyebrow">{order.sourceType === 'GIG_DIRECT' ? 'Service order' : 'Project contract'}</p><h1 className="display-font mt-2 text-2xl font-extrabold sm:text-3xl">{orderTitle}</h1></div><Badge status={order.status}>{order.status.replace('_', ' ')}</Badge></div>
          <div className="mt-8 rounded-2xl bg-paper px-4 py-6 sm:px-7"><OrderStatusStepper status={order.status} /></div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-line p-4"><p className="text-xs font-bold uppercase tracking-wider text-muted">{isClientOrder ? 'Your freelancer' : 'Your client'}</p><div className="mt-3 flex items-center gap-3"><Avatar user={isClientOrder ? order.freelancer : order.client} /><div><p className="font-bold">{isClientOrder ? order.freelancer?.name : order.client?.name}</p><p className="text-xs text-muted">Workfolk member</p></div></div></div><div className="rounded-2xl border border-line p-4"><p className="text-xs font-bold uppercase tracking-wider text-muted">Order details</p><p className="mt-3 font-bold">{formatCurrency(order.totalPrice)}{order.tier ? ` · ${order.tier} package` : ''}</p><p className="mt-1 text-xs text-muted">Started {formatRelativeDate(order.createdAt)}</p></div></div>
          <div className="mt-7"><h2 className="font-bold">Project requirements</h2><p className="mt-2 whitespace-pre-line text-sm leading-7 text-muted">{order.requirements || 'No additional requirements were added.'}</p></div>
        </div>
        {order.status === 'IN_PROGRESS' && isFreelancer && <div className="surface mt-5 p-5 sm:p-7"><h2 className="display-font text-xl font-extrabold">Ready to deliver?</h2><p className="mt-2 text-sm leading-6 text-muted">Upload the final work. The client will receive a secure download link.</p><div className="mt-5"><DeliverableUploader loading={deliverOrder.isPending} onSubmit={(file, note) => run(() => deliverOrder.mutateAsync({ id, file, note }))} /></div></div>}
        {order.status === 'DELIVERED' && <div className="surface mt-5 p-5 sm:p-7"><div className="flex items-start gap-3"><span className="rounded-xl bg-violet-50 p-2 text-violet-600"><CheckCircle2 size={20} /></span><div><h2 className="font-bold">Work delivered</h2><p className="mt-1 text-sm leading-6 text-muted">{order.deliveryNote || 'Your freelancer has submitted the final deliverable.'}</p></div></div><div className="mt-5 flex flex-wrap gap-3"><Button variant="secondary" onClick={download} loading={downloadBusy}><ArrowDownToLine size={16} />Download deliverable</Button>{isClientOrder && <Button onClick={() => { if (window.confirm('Approve the work and complete this order?')) run(() => completeOrder.mutateAsync(id)); }} loading={completeOrder.isPending}><CheckCircle2 size={16} />Approve & complete</Button>}</div></div>}
        {order.status === 'COMPLETED' && <div className="surface mt-5 p-5 sm:p-7"><div className="flex items-center gap-3"><span className="rounded-xl bg-emerald-50 p-2 text-emerald-700"><CheckCircle2 size={20} /></span><div><h2 className="font-bold">This order is complete</h2><p className="mt-1 text-sm text-muted">{order.review ? 'Thanks for sharing your feedback.' : 'The work is complete. You can still download the deliverable.'}</p></div></div><div className="mt-5 flex flex-wrap gap-3">{order.deliveryFileObjectPath && <Button variant="secondary" onClick={download} loading={downloadBusy}><ArrowDownToLine size={16} />Download deliverable</Button>}{isClientOrder && !order.review && <Button onClick={() => setReviewOpen(true)}>Leave a review</Button>}</div>{order.review && <div className="mt-5 rounded-2xl bg-paper p-4"><p className="font-bold">Your review · {order.review.rating}/5</p><p className="mt-1 text-sm text-muted">{order.review.comment}</p></div>}</div>}
      </section>
      <aside className="space-y-4">
        <div className="surface p-5"><h2 className="font-bold">Next steps</h2><div className="mt-4 space-y-4 text-sm">
          {order.status === 'PENDING' && isFreelancerOrder && <Button className="w-full" onClick={() => run(() => acceptOrder.mutateAsync(id))} loading={acceptOrder.isPending}>Accept order</Button>}
          {order.status === 'PENDING' && isClientOrder && <p className="flex gap-2 text-muted"><Clock3 size={16} className="mt-0.5 shrink-0 text-amber-500" />Your freelancer will review the order request shortly.</p>}
          {order.status === 'IN_PROGRESS' && <p className="flex gap-2 text-muted"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-brand" />{isFreelancerOrder ? 'Upload your finished work when it’s ready.' : 'Your freelancer is working on your project.'}</p>}
          {order.status === 'DELIVERED' && <p className="flex gap-2 text-muted"><ArrowDownToLine size={16} className="mt-0.5 shrink-0 text-brand" />Download and review the submitted work.</p>}
          {order.status === 'COMPLETED' && <p className="flex gap-2 text-muted"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-brand" />This collaboration is complete.</p>}
          {order.status === 'CANCELLED' && <p className="flex gap-2 text-muted"><XCircle size={16} className="mt-0.5 shrink-0 text-rose-500" />This order was cancelled.</p>}
        </div>
        {order.status === 'PENDING' && <Button variant="ghost" className="mt-5 w-full !text-rose-600" onClick={() => { if (window.confirm('Cancel this pending order?')) run(() => cancelOrder.mutateAsync(id)); }} loading={cancelOrder.isPending}><XCircle size={16} />Cancel order</Button>}
        </div>
        <div className="rounded-2xl bg-brand-soft/60 p-5 text-sm leading-6 text-brand-dark"><p className="flex items-center gap-2 font-bold"><ShieldCheck size={17} />Secure by design</p><p className="mt-2">Private files are only available through short-lived signed download links. Request a fresh link each time you download.</p></div>
      </aside>
    </div>
    <ReviewModal open={reviewOpen} onClose={() => setReviewOpen(false)} onSubmit={review} loading={createReview.isPending} />
  </main>;
}
