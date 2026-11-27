import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles, X } from 'lucide-react';
import { useAi } from '../../hooks/useAi.js';
import { Avatar, Button, Rating } from '../common/UI.jsx';
import { formatCurrency } from '../../utils/formatters.js';

export default function AiMatchDrawer({ open, onClose, jobRequestId, freelancerId, mode = 'jobs' }) {
  const { match } = useAi();
  const [result, setResult] = useState(null);
  const run = async () => {
    try {
      setResult(await match.mutateAsync(jobRequestId ? { jobRequestId, limit: 5 } : { freelancerId, limit: 5 }));
    } catch { /* Mutation feedback is shown by the AI hook. */ }
  };
  if (!open) return null;
  const recommendations = result?.recommendations || [];
  return <div className="fixed inset-0 z-50 bg-slate-950/40" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <aside className="absolute right-0 top-0 h-full w-full max-w-xl overflow-y-auto bg-white p-5 shadow-2xl sm:p-8">
      <div className="flex items-start justify-between"><div><p className="eyebrow flex items-center gap-1"><Sparkles size={14} />Workfolk AI</p><h2 className="display-font mt-2 text-2xl font-extrabold">{mode === 'gigs' ? 'Talent that fits your project' : 'Projects that fit your skills'}</h2><p className="mt-2 text-sm leading-6 text-muted">Ranked suggestions with context to help you find the right fit.</p></div><button onClick={onClose} aria-label="Close recommendations" className="rounded-full p-2 hover:bg-paper"><X size={20} /></button></div>
      {!result ? <div className="mt-8 rounded-2xl bg-brand-soft/60 p-5"><p className="text-sm leading-6 text-brand-dark">{mode === 'gigs' ? 'We’ll compare this project with active freelancer services.' : 'We’ll compare your profile skills with currently open projects.'}</p><Button className="mt-4" onClick={run} loading={match.isPending}><Sparkles size={16} />Find my matches</Button></div> : recommendations.length === 0 ? <div className="mt-8 rounded-2xl bg-paper p-6 text-center"><p className="font-bold">No matches found just yet</p><p className="mt-2 text-sm text-muted">Try again later as new listings are added.</p></div> : <div className="mt-6 space-y-4">{recommendations.map((item, index) => {
        const entity = item.gig || item.job;
        const gig = Boolean(item.gig);
        return <article key={entity.id} className="rounded-2xl border border-line p-4"><div className="flex items-center justify-between"><span className="tag">#{index + 1} match · {item.matchScore}%</span><Link className="rounded-full p-2 text-brand hover:bg-brand-soft" to={`${gig ? '/gigs' : '/jobs'}/${entity.id}`} onClick={onClose} aria-label="Open match"><ArrowUpRight size={17} /></Link></div><Link to={`${gig ? '/gigs' : '/jobs'}/${entity.id}`} onClick={onClose} className="mt-3 block font-bold hover:text-brand">{entity.title}</Link><p className="mt-2 text-sm leading-6 text-muted">{item.reason}</p><div className="mt-3 flex items-center justify-between text-xs text-muted">{gig ? <><span className="flex items-center gap-2"><Avatar user={entity.freelancer} size="sm" />{entity.freelancer?.name}</span><span><Rating value={entity.freelancer?.ratingAvg} /> · from {formatCurrency(entity.priceBasic)}</span></> : <><span>{entity.category}</span><span>{formatCurrency(entity.budgetMin)}–{formatCurrency(entity.budgetMax)}</span></>}</div></article>;
      })}</div>}
      {result && <Button variant="secondary" className="mt-5" onClick={run} loading={match.isPending}>Refresh matches</Button>}
    </aside>
  </div>;
}
