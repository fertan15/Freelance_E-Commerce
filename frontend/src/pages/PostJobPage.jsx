import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useJob, useJobMutations } from '../hooks/useJobs.js';
import { jobSchema } from '../validations/job.schema.js';
import { Button, Input, PageHeading, Textarea } from '../components/common/UI.jsx';
import AiJobBriefModal from '../components/ai/AiJobBriefModal.jsx';

const emptyValues = { title: '', description: '', category: '', requiredSkills: '', budgetMin: '', budgetMax: '', deadlineDays: 7 };

export default function PostJobPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const query = useJob(id);
  const navigate = useNavigate();
  const { createJob, updateJob } = useJobMutations();
  const [aiOpen, setAiOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({ resolver: zodResolver(jobSchema), defaultValues: emptyValues });
  useEffect(() => { if (query.data) reset({ ...query.data, requiredSkills: (query.data.requiredSkills || []).join(', ') }); }, [query.data, reset]);
  const applyDraft = (draft) => Object.entries(draft).forEach(([key, value]) => setValue(key, value, { shouldDirty: true, shouldValidate: true }));
  const submit = async ({ requiredSkills, ...fields }) => {
    setSaving(true);
    const payload = { ...fields, requiredSkills: (requiredSkills || '').split(',').map((skill) => skill.trim()).filter(Boolean) };
    try {
      const job = editing ? await updateJob.mutateAsync({ id, payload }) : await createJob.mutateAsync(payload);
      navigate(`/jobs/${job.id}`);
    } catch { /* Mutation feedback is shown by the domain hooks. */ } finally { setSaving(false); }
  };
  if (editing && query.isLoading) return <div className="page-shell py-12"><div className="skeleton h-10 w-1/3" /><div className="skeleton mt-5 h-96" /></div>;
  if (editing && query.isError) return <main className="page-shell py-12"><div className="surface p-8 text-center"><h1 className="text-xl font-bold">Couldn’t load this project</h1><p className="mt-2 text-sm text-muted">{query.error.message}</p><Link className="btn btn-secondary mt-4" to="/my-jobs">Back to your projects</Link></div></main>;
  return <main className="page-shell max-w-4xl py-10 sm:py-14"><PageHeading eyebrow={editing ? 'Project details' : 'Hire independent talent'} title={editing ? 'Edit your project' : 'Post a project'} description="Give freelancers a clear picture of the work, the skills you need, and your expectations." action={!editing && <Button variant="secondary" onClick={() => setAiOpen(true)}><Sparkles size={16} />Draft with AI</Button>} />
    <form className="surface space-y-6 p-5 sm:p-8" onSubmit={handleSubmit(submit)}>
      <Input label="Project title" maxLength={150} placeholder="Build a modern onboarding experience for our app" error={errors.title?.message} {...register('title')} />
      <div className="grid gap-5 sm:grid-cols-2"><Input label="Category" maxLength={80} placeholder="Frontend Development" error={errors.category?.message} {...register('category')} /><Input label="Required skills (comma separated)" placeholder="React, accessibility, Figma" error={errors.requiredSkills?.message} {...register('requiredSkills')} /></div>
      <Textarea label="Project description" rows={8} maxLength={5000} placeholder="Describe the outcome, scope, deliverables, and what success looks like…" error={errors.description?.message} {...register('description')} />
      <div className="grid gap-5 sm:grid-cols-3"><Input label="Minimum budget (USD)" type="number" min="1" step="1" error={errors.budgetMin?.message} {...register('budgetMin')} /><Input label="Maximum budget (USD)" type="number" min="1" step="1" error={errors.budgetMax?.message} {...register('budgetMax')} /><Input label="Timeline (days)" type="number" min="1" max="365" error={errors.deadlineDays?.message} {...register('deadlineDays')} /></div>
      {errors.budgetMax?.message && <p className="-mt-4 text-xs text-rose-600">{errors.budgetMax.message}</p>}
      <div className="flex justify-end gap-2 border-t border-line pt-5"><Link className="btn btn-secondary" to={editing ? `/jobs/${id}` : '/jobs'}>Cancel</Link><Button type="submit" loading={saving}>{editing ? 'Save changes' : 'Publish project'}</Button></div>
    </form>
    <AiJobBriefModal open={aiOpen} onClose={() => setAiOpen(false)} onApply={applyDraft} />
  </main>;
}
