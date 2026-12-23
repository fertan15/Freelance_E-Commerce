import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ImagePlus, Sparkles, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useGig, useGigMutations } from '../hooks/useGigs.js';
import { gigSchema } from '../validations/gig.schema.js';
import { Button, Input, PageHeading, Textarea } from '../components/common/UI.jsx';
import AiGigGeneratorModal from '../components/ai/AiGigGeneratorModal.jsx';
import { resolveAssetUrl } from '../utils/assetUrl.js';
import { IMAGE_ACCEPT, validateImageUpload } from '../utils/uploadValidation.js';

const emptyValues = { title: '', description: '', category: '', tags: '', priceBasic: '', priceStandard: '', pricePremium: '', deliveryDays: 5 };

export default function ManageGigPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const query = useGig(id);
  const { createGig, updateGig, uploadThumbnail, deleteGig } = useGigMutations();
  const [savedId, setSavedId] = useState(id);
  const [file, setFile] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({ resolver: zodResolver(gigSchema), defaultValues: emptyValues });
  const preview = useMemo(() => file ? URL.createObjectURL(file) : '', [file]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => {
    if (query.data) reset({ ...query.data, tags: (query.data.tags || []).join(', ') });
  }, [query.data, reset]);

  const applyDraft = (draft) => Object.entries(draft).forEach(([key, value]) => setValue(key, value, { shouldDirty: true, shouldValidate: true }));
  const submit = async ({ tags, ...fields }) => {
    setSaving(true);
    try {
      const payload = { ...fields, tags: (tags || '').split(',').map((tag) => tag.trim()).filter(Boolean) };
      const gig = savedId
        ? await updateGig.mutateAsync({ id: savedId, payload })
        : await createGig.mutateAsync(payload);
      setSavedId(gig.id);
      if (file) await uploadThumbnail.mutateAsync({ id: gig.id, file });
      toast.success(file ? 'Your service and cover image are ready.' : 'Your service is ready.');
      navigate(`/gigs/${gig.id}`);
    } catch { /* Mutation feedback is shown by the domain hooks. */ } finally { setSaving(false); }
  };
  const remove = async () => {
    if (!savedId || !window.confirm('Delete this service listing? This cannot be undone.')) return;
    try {
      await deleteGig.mutateAsync(savedId);
      navigate('/gigs');
    } catch { /* Mutation feedback is shown by the domain hook. */ }
  };
  if (editing && query.isLoading) return <div className="page-shell py-12"><div className="skeleton h-10 w-1/3" /><div className="skeleton mt-5 h-96" /></div>;
  if (editing && query.isError) return <main className="page-shell py-12"><div className="surface p-8 text-center"><h1 className="text-xl font-bold">Couldn’t load this service</h1><p className="mt-2 text-sm text-muted">{query.error.message}</p><Link className="btn btn-secondary mt-4" to="/gigs">Back to services</Link></div></main>;
  const currentImage = preview || resolveAssetUrl(query.data?.thumbnailUrl);
  return <main className="page-shell max-w-4xl py-10 sm:py-14">
    <PageHeading eyebrow={editing ? 'Your service' : 'Share what you do'} title={editing ? 'Edit your service' : 'Create a service listing'} description="Make it easy for clients to understand what you offer, how you work, and what they can expect." action={<Button variant="secondary" onClick={() => setAiOpen(true)}><Sparkles size={16} />Generate with AI</Button>} />
    <form className="surface space-y-6 p-5 sm:p-8" onSubmit={handleSubmit(submit)}>
      <Input label="Service title" maxLength={150} placeholder="I will design a clear, conversion-focused landing page" error={errors.title?.message} {...register('title')} />
      <div className="grid gap-5 sm:grid-cols-2"><Input label="Category" maxLength={80} placeholder="Frontend Development" error={errors.category?.message} {...register('category')} /><Input label="Tags (comma separated)" placeholder="react, accessibility, web design" error={errors.tags?.message} {...register('tags')} /></div>
      <Textarea label="Describe your service" rows={7} maxLength={5000} placeholder="Explain what you deliver, your process, and what makes your work a good fit…" error={errors.description?.message} {...register('description')} />
      <div className="grid gap-4 sm:grid-cols-3"><Input label="Basic price (USD)" type="number" step="1" min="1" error={errors.priceBasic?.message} {...register('priceBasic')} /><Input label="Standard price (USD)" type="number" step="1" min="1" error={errors.priceStandard?.message} {...register('priceStandard')} /><Input label="Premium price (USD)" type="number" step="1" min="1" error={errors.pricePremium?.message} {...register('pricePremium')} /></div>
      {errors.priceStandard?.message && <p className="-mt-4 text-xs text-rose-600">{errors.priceStandard.message}</p>}
      <div className="grid gap-5 sm:grid-cols-2"><Input label="Delivery time (days)" type="number" min="1" max="180" error={errors.deliveryDays?.message} {...register('deliveryDays')} /><label className="block"><span className="field-label">Service cover image</span><button type="button" onClick={() => document.getElementById('gig-cover-upload')?.click()} className="flex h-[47px] w-full items-center gap-2 rounded-xl border border-dashed border-line px-3 text-sm text-muted hover:border-brand"><ImagePlus size={17} />{file?.name || 'Choose an image'}</button><input id="gig-cover-upload" type="file" accept={IMAGE_ACCEPT} className="hidden" onChange={(event) => { const selected = event.target.files?.[0]; const error = selected ? validateImageUpload(selected) : ''; if (error) { toast.error(error); event.target.value = ''; return; } setFile(selected || null); }} /></label></div>
      {currentImage && <div className="overflow-hidden rounded-2xl bg-paper"><img src={currentImage} alt="Service cover preview" className="max-h-64 w-full object-cover" /></div>}
      <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-5">{editing ? <Button type="button" variant="ghost" className="!text-rose-600" onClick={remove} loading={deleteGig.isPending}><Trash2 size={15} />Delete listing</Button> : <span className="self-center text-xs text-muted">You can edit your listing any time.</span>}<div className="ml-auto flex gap-2"><Link className="btn btn-secondary" to={editing ? `/gigs/${id}` : '/gigs'}>Cancel</Link><Button type="submit" loading={saving}>{editing || savedId ? 'Save changes' : 'Publish service'}</Button></div></div>
    </form>
    <AiGigGeneratorModal open={aiOpen} onClose={() => setAiOpen(false)} onApply={applyDraft} />
  </main>;
}
