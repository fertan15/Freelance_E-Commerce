import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, Check, UserRound, UsersRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { loginSchema, registerSchema } from '../validations/auth.schema.js';
import { Button, Input } from '../components/common/UI.jsx';

const demoAccounts = [
  { role: 'CLIENT', label: 'Try as a client', email: 'alice.client@example.com', detail: 'Post projects and find talent' },
  { role: 'FREELANCER', label: 'Try as a freelancer', email: 'clara.freelancer@example.com', detail: 'Showcase services and bid on work' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });
  const submit = async (values) => {
    setBusy(true);
    try {
      await login(values);
      toast.success('Welcome back.');
      navigate(location.state?.from?.pathname || '/gigs', { replace: true });
    } catch (error) {
      toast.error(error.message);
    } finally { setBusy(false); }
  };
  const demo = (email) => {
    setValue('email', email);
    setValue('password', 'Password123!');
  };
  return <main className="page-shell grid min-h-[calc(100vh-160px)] items-center gap-12 py-12 md:grid-cols-[.9fr_1.1fr]">
    <div><p className="eyebrow">Good to have you back</p><h1 className="display-font mt-3 text-4xl font-extrabold sm:text-5xl">Welcome back to your kind of work.</h1><p className="mt-4 max-w-md leading-7 text-muted">Log in to pick up where you left off and keep great work moving.</p><div className="mt-8 hidden space-y-4 md:block"><p className="text-xs font-bold uppercase tracking-widest text-muted">Quick local demo</p>{demoAccounts.map((account) => <button key={account.email} type="button" onClick={() => demo(account.email)} className="flex w-full items-center gap-4 rounded-2xl border border-line bg-white p-4 text-left transition hover:border-brand/40 hover:shadow-card"><span className="rounded-xl bg-brand-soft p-3 text-brand">{account.role === 'CLIENT' ? <UsersRound size={20} /> : <BriefcaseBusiness size={20} />}</span><span className="flex-1"><strong className="block text-sm">{account.label}</strong><span className="mt-1 block text-xs text-muted">{account.detail}</span></span><Check size={17} className="text-brand" /></button>)}<p className="text-xs text-muted">Demo password: <code className="rounded bg-white px-1.5 py-1">Password123!</code></p></div></div>
    <div className="surface mx-auto w-full max-w-lg p-6 sm:p-9"><h2 className="display-font text-2xl font-extrabold">Log in</h2><p className="mt-2 text-sm text-muted">Your next chapter is one click away.</p><form className="mt-7 space-y-5" onSubmit={handleSubmit(submit)}><Input label="Email address" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} /><Input label="Password" type="password" autoComplete="current-password" placeholder="Your password" error={errors.password?.message} {...register('password')} /><Button className="w-full" type="submit" loading={busy}>Log in</Button></form><p className="mt-6 text-center text-sm text-muted">New to Workfolk? <Link to="/register" className="font-bold text-brand hover:underline">Create an account</Link></p></div>
  </main>;
}

export function RegisterPage() {
  const { register: createAccount } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({ resolver: zodResolver(registerSchema), defaultValues: { role: 'CLIENT' } });
  const role = watch('role');
  const submit = async (values) => {
    setBusy(true);
    try {
      await createAccount(values);
      toast.success('Your account is ready.');
      navigate(values.role === 'CLIENT' ? '/jobs' : '/gigs', { replace: true });
    } catch (error) { toast.error(error.message); } finally { setBusy(false); }
  };
  return <main className="page-shell grid min-h-[calc(100vh-160px)] items-center gap-12 py-12 md:grid-cols-[.85fr_1.15fr]">
    <div><p className="eyebrow">Start something good</p><h1 className="display-font mt-3 text-4xl font-extrabold sm:text-5xl">A better kind of work starts with you.</h1><p className="mt-4 max-w-md leading-7 text-muted">Join a community that values thoughtful collaboration and work well done.</p></div>
    <div className="surface mx-auto w-full max-w-xl p-6 sm:p-9"><h2 className="display-font text-2xl font-extrabold">Create your account</h2><p className="mt-2 text-sm text-muted">First, how would you like to use Workfolk?</p><form className="mt-6 space-y-5" onSubmit={handleSubmit(submit)}>
      <div className="grid gap-3 sm:grid-cols-2">{[{ role: 'CLIENT', icon: UsersRound, title: 'Hire talent', text: 'I want to bring a project to life.' }, { role: 'FREELANCER', icon: BriefcaseBusiness, title: 'Offer services', text: 'I want to share my skills and find work.' }].map((option) => <button type="button" key={option.role} onClick={() => setValue('role', option.role)} className={`rounded-2xl border p-4 text-left transition ${role === option.role ? 'border-brand bg-brand-soft/60 ring-1 ring-brand' : 'border-line hover:border-brand/40'}`}><option.icon className={role === option.role ? 'text-brand' : 'text-muted'} size={21} /><strong className="mt-3 block">{option.title}</strong><span className="mt-1 block text-xs leading-5 text-muted">{option.text}</span></button>)}</div>
      <input type="hidden" {...register('role')} /><Input label="Your name" autoComplete="name" placeholder="Alex Morgan" error={errors.name?.message} {...register('name')} /><Input label="Email address" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} /><Input label="Password" type="password" autoComplete="new-password" placeholder="At least 8 characters" error={errors.password?.message} {...register('password')} /><Button className="w-full" type="submit" loading={busy}>Create account<UserRound size={16} /></Button>
    </form><p className="mt-6 text-center text-sm text-muted">Already have an account? <Link to="/login" className="font-bold text-brand hover:underline">Log in</Link></p></div>
  </main>;
}
