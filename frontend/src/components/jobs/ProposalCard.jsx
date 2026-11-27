import { Avatar, Button, Rating, Badge } from '../common/UI.jsx';
import { Check, X } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters.js';

export default function ProposalCard({ proposal, onAccept, onReject, busy, allowDecision = true }) {
  const person = proposal.freelancer;
  return <article className="surface p-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-center gap-3"><Avatar user={person} /><div><p className="font-bold">{person?.name}</p><div className="mt-1 flex items-center gap-2"><Rating value={person?.ratingAvg} count={person?.reviewCount} /></div></div></div><Badge status={proposal.status}>{proposal.status}</Badge></div>
    <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">{proposal.coverLetter}</p>
    <div className="mt-4 flex flex-wrap gap-2">{(person?.skills || []).slice(0, 5).map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div>
    {person?.aiReviewSummary && <div className="mt-4 rounded-xl bg-brand-soft/60 p-3 text-sm leading-6 text-brand-dark"><strong>AI review highlights</strong><p className="mt-1 whitespace-pre-line">{person.aiReviewSummary}</p></div>}
    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4"><div className="flex gap-5 text-sm"><span><small className="block text-muted">Bid</small><strong>{formatCurrency(proposal.proposedPrice)}</strong></span><span><small className="block text-muted">Delivery</small><strong>{proposal.deliveryDays} days</strong></span></div>{proposal.status === 'PENDING' && allowDecision && <div className="flex gap-2"><Button variant="secondary" disabled={busy} onClick={() => onReject(proposal.id)}><X size={15} />Decline</Button><Button disabled={busy} onClick={() => onAccept(proposal.id)}><Check size={15} />Accept & start</Button></div>}</div>
  </article>;
}
