import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useAi } from '../../hooks/useAi.js';
import { Button } from '../common/UI.jsx';

export default function AiReviewSummaryBox({ freelancerId, summary, reviewCount = 0 }) {
  const { summarizeReviews } = useAi();
  const [text, setText] = useState(summary || '');
  const refresh = async () => {
    try {
      const result = await summarizeReviews.mutateAsync(freelancerId);
      setText(result.aiReviewSummary || '');
    } catch { /* Mutation feedback is shown by the AI hook. */ }
  };
  return <section className="rounded-2xl border border-brand/15 bg-brand-soft/60 p-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="flex items-center gap-2 font-bold text-brand-dark"><Sparkles size={17} />AI review highlights</h3>{reviewCount > 0 && <Button variant="secondary" className="!px-3 !py-2 text-xs" onClick={refresh} loading={summarizeReviews.isPending}>{text ? 'Refresh summary' : 'Summarize reviews'}</Button>}</div>
    {text ? <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">{text}</p> : <p className="mt-3 text-sm text-muted">{reviewCount ? 'Create a concise overview of client feedback.' : 'Reviews will appear here once this freelancer has reviews.'}</p>}
  </section>;
}
