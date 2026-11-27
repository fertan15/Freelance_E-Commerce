import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, ExternalLink, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useProfileMutations } from '../hooks/useProfile.js';
import { Avatar, Button, Input, PageHeading, Textarea } from '../components/common/UI.jsx';
import { IMAGE_ACCEPT, validateImageUpload } from '../utils/uploadValidation.js';
import { profileSchema } from '../validations/auth.schema.js';

export default function ProfileSettingsPage() {
  const { user } = useAuth();
  const { updateProfile, uploadAvatar: uploadAvatarMutation } = useProfileMutations();
  const fileRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user?.name || '', bio: user?.bio || '', skills: (user?.skills || []).join(', ') } });
  useEffect(() => { reset({ name: user?.name || '', bio: user?.bio || '', skills: (user?.skills || []).join(', ') }); }, [user, reset]);
  const submit = async ({ skills, ...fields }) => {
    setSaving(true);
    try {
      await updateProfile.mutateAsync({ ...fields, skills: (skills || '').split(',').map((skill) => skill.trim()).filter(Boolean) });
    } catch { /* Mutation feedback is shown by the profile hook. */ } finally { setSaving(false); }
  };
  const uploadAvatar = async (file) => {
    if (!file) return;
    const error = validateImageUpload(file);
    if (error) { toast.error(error); return; }
    setAvatarLoading(true);
    try {
      await uploadAvatarMutation.mutateAsync(file);
    } catch { /* Mutation feedback is shown by the profile hook. */ } finally { setAvatarLoading(false); }
  };
  return <main className="page-shell max-w-4xl py-10 sm:py-14">
    <PageHeading eyebrow="Your account" title="Profile settings" description="A clear profile helps clients and freelancers feel confident working with you." action={user?.role === 'FREELANCER' && <Link className="btn btn-secondary" to={`/freelancers/${user.id}`}>View public profile<ExternalLink size={15} /></Link>} />
    <div className="surface mb-5 flex flex-wrap items-center gap-4 p-5 sm:p-7"><Avatar user={user} size="lg" /><div className="flex-1"><p className="font-bold">{user?.name}</p><p className="mt-1 text-sm text-muted">{user?.email}</p></div><input ref={fileRef} type="file" accept={IMAGE_ACCEPT} className="hidden" onChange={(event) => { uploadAvatar(event.target.files?.[0]); event.target.value = ''; }} /><Button variant="secondary" onClick={() => fileRef.current?.click()} loading={avatarLoading}><Camera size={16} />Update photo</Button></div>
    <form className="surface space-y-5 p-5 sm:p-8" onSubmit={handleSubmit(submit)}><Input label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} /><Textarea label="Short bio" rows={5} maxLength={1000} placeholder="What kind of work do you do? What matters to you?" error={errors.bio?.message} {...register('bio')} />{user?.role === 'FREELANCER' && <Input label="Skills (comma separated)" placeholder="React, product design, writing" {...register('skills')} />}<div className="flex justify-end border-t border-line pt-5"><Button type="submit" loading={saving}><Save size={16} />Save profile</Button></div></form>
  </main>;
}
