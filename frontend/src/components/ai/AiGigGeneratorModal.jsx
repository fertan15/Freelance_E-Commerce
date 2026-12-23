import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useAi } from '../../hooks/useAi.js';
import { Button, Input, Modal, Textarea } from '../common/UI.jsx';

export default function AiGigGeneratorModal({ open, onClose, onApply }) {
  const { generateGig } = useAi();
  const [skills, setSkills] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [notes, setNotes] = useState('');
  const [draft, setDraft] = useState(null);
  const generate = async (event) => {
    event.preventDefault();
    try {
      const result = await generateGig.mutateAsync({ skills: skills.split(',').map((item) => item.trim()).filter(Boolean), targetAudience, notes });
      setDraft(result);
    } catch { /* Mutation feedback is shown by the AI hook. */ }
  };
  const apply = () => {
    if (!draft) return;
    onApply({
      title: draft.title,
      description: draft.description,
      category: draft.category,
      tags: (draft.tags || []).join(', '),
      priceBasic: draft.suggestedPricing?.basic,
      priceStandard: draft.suggestedPricing?.standard,
      pricePremium: draft.suggestedPricing?.premium,
    });
    onClose();
  };
  return <Modal open={open} onClose={onClose} title="Create a service with AI" wide>
    {!draft ? <form onSubmit={generate} className="space-y-4">
      <p className="text-sm leading-6 text-muted">Share your skills and we’ll draft a clear service listing with tiered pricing. You can edit everything before publishing.</p>
      <Textarea label="Your skills (comma separated)" rows={3} minLength={3} required value={skills} onChange={(event) => setSkills(event.target.value)} placeholder="React, product design, accessible interfaces" />
      <Input label="Who do you want to work with? (optional)" value={targetAudience} onChange={(event) => setTargetAudience(event.target.value)} placeholder="Early-stage startups" />
      <Textarea label="Extra notes (optional)" rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Any deliverables, tools, or approach to highlight" />
      <div className="flex justify-end"><Button loading={generateGig.isPending}><Sparkles size={16} />Generate draft</Button></div>
    </form> : <div>
      <p className="text-sm leading-6 text-muted">Review your draft before applying it to the form.</p>
      <div className="mt-4 rounded-2xl bg-paper p-5"><p className="eyebrow">{draft.category}</p><h3 className="display-font mt-2 text-xl font-extrabold">{draft.title}</h3><p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted">{draft.description}</p><div className="mt-3 flex flex-wrap gap-2">{(draft.tags || []).map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div><div className="mt-4 grid grid-cols-3 gap-2 text-xs"><span>Basic · ${draft.suggestedPricing?.basic}</span><span>Standard · ${draft.suggestedPricing?.standard}</span><span>Premium · ${draft.suggestedPricing?.premium}</span></div></div>
      <div className="mt-5 flex justify-between"><Button variant="secondary" onClick={() => setDraft(null)}>Edit inputs</Button><Button onClick={apply}>Apply to form</Button></div>
    </div>}
  </Modal>;
}
