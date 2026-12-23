import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useAi } from '../../hooks/useAi.js';
import { Button, Input, Modal, Textarea } from '../common/UI.jsx';

export default function AiJobBriefModal({ open, onClose, onApply }) {
  const { generateJobBrief } = useAi();
  const [idea, setIdea] = useState('');
  const [budgetHint, setBudgetHint] = useState('');
  const [timelineHint, setTimelineHint] = useState('');
  const [draft, setDraft] = useState(null);
  const generate = async (event) => {
    event.preventDefault();
    try {
      setDraft(await generateJobBrief.mutateAsync({ idea, budgetHint, timelineHint }));
    } catch { /* Mutation feedback is shown by the AI hook. */ }
  };
  const apply = () => {
    if (!draft) return;
    onApply({
      title: draft.title,
      description: draft.description,
      category: draft.category,
      requiredSkills: (draft.requiredSkills || []).join(', '),
      budgetMin: draft.suggestedBudgetMin,
      budgetMax: draft.suggestedBudgetMax,
      deadlineDays: draft.suggestedDeadlineDays,
    });
    onClose();
  };
  return <Modal open={open} onClose={onClose} title="Draft your project with AI" wide>
    {!draft ? <form onSubmit={generate} className="space-y-4">
      <p className="text-sm leading-6 text-muted">Describe the outcome you’re looking for. AI will draft a structured project brief for you to review.</p>
      <Textarea label="Your project idea" required minLength={10} maxLength={2000} rows={4} value={idea} onChange={(event) => setIdea(event.target.value)} placeholder="I need a product analytics dashboard for my SaaS…" />
      <div className="grid gap-3 sm:grid-cols-2"><Input label="Budget hint (optional)" value={budgetHint} onChange={(event) => setBudgetHint(event.target.value)} placeholder="Around $500" /><Input label="Timeline hint (optional)" value={timelineHint} onChange={(event) => setTimelineHint(event.target.value)} placeholder="Within two weeks" /></div>
      <div className="flex justify-end"><Button loading={generateJobBrief.isPending}><Sparkles size={16} />Draft project brief</Button></div>
    </form> : <div>
      <p className="text-sm leading-6 text-muted">Review the project brief and suggested range before applying.</p>
      <div className="mt-4 rounded-2xl bg-paper p-5"><p className="eyebrow">{draft.category}</p><h3 className="display-font mt-2 text-xl font-extrabold">{draft.title}</h3><p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted">{draft.description}</p><div className="mt-3 flex flex-wrap gap-2">{(draft.requiredSkills || []).map((skill) => <span className="tag" key={skill}>{skill}</span>)}</div><p className="mt-4 text-sm font-bold">${draft.suggestedBudgetMin}–${draft.suggestedBudgetMax} · {draft.suggestedDeadlineDays} days</p></div>
      <div className="mt-5 flex justify-between"><Button variant="secondary" onClick={() => setDraft(null)}>Edit inputs</Button><Button onClick={apply}>Apply to form</Button></div>
    </div>}
  </Modal>;
}
