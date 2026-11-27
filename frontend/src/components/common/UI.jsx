import { forwardRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ChevronLeft, ChevronRight, LoaderCircle, Search, Star, X } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/assetUrl.js';
import { statusTone } from '../../utils/formatters.js';

export function Button({ variant = 'primary', className = '', loading = false, children, ...props }) {
  const { disabled, ...buttonProps } = props;
  const styles = { primary: 'btn-primary', secondary: 'btn-secondary', ghost: 'btn-ghost' };
  return (
    <button className={`btn ${styles[variant] || styles.primary} ${className}`} disabled={disabled || loading} {...buttonProps}>
      {loading && <LoaderCircle size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

export const Input = forwardRef(function Input({ label, error, className = '', ...props }, ref) {
  return (
    <label className="block">
      {label && <span className="field-label">{label}</span>}
      <input ref={ref} className={`field ${className}`} {...props} />
      {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
    </label>
  );
});

export const Textarea = forwardRef(function Textarea({ label, error, className = '', ...props }, ref) {
  return (
    <label className="block">
      {label && <span className="field-label">{label}</span>}
      <textarea ref={ref} className={`field min-h-28 resize-y ${className}`} {...props} />
      {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
    </label>
  );
});

export function Select({ label, className = '', children, ...props }) {
  return (
    <label className="block">
      {label && <span className="field-label">{label}</span>}
      <select className={`field ${className}`} {...props}>{children}</select>
    </label>
  );
}

export function Modal({ open, onClose, title, children, wide = false }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-label={title} className={`max-h-[90vh] w-full overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl ${wide ? 'max-w-2xl' : 'max-w-lg'}`}>
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="display-font text-xl font-extrabold">{title}</h2>
          <button type="button" className="rounded-full p-2 text-slate-500 hover:bg-slate-100" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function Badge({ children, status, className = '' }) {
  return <span className={`inline-flex rounded-full px-3 py-1 text-[.7rem] font-bold ${statusTone(status || children)} ${className}`}>{children}</span>;
}

export function Avatar({ user, size = 'md' }) {
  const dimension = size === 'lg' ? 'h-16 w-16 text-lg' : 'h-10 w-10 text-sm';
  return user?.avatarUrl
    ? <img src={resolveAssetUrl(user.avatarUrl)} alt="" className={`${dimension} rounded-full object-cover`} />
    : <span className={`${dimension} inline-flex items-center justify-center rounded-full bg-brand-soft font-bold text-brand-dark`}>{(user?.name || '?').slice(0, 1).toUpperCase()}</span>;
}

export function Rating({ value = 0, count }) {
  return <span className="inline-flex items-center gap-1 text-sm font-bold text-ink"><Star size={15} fill="#e7a64b" stroke="#e7a64b" />{Number(value || 0).toFixed(1)}{count !== undefined && <span className="font-normal text-muted">({count})</span>}</span>;
}

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div>{eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}<h1 className="display-font text-3xl font-extrabold sm:text-4xl">{title}</h1>{description && <p className="mt-2 max-w-2xl leading-7 text-muted">{description}</p>}</div>
      {action}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return <div className="surface flex flex-col items-center px-6 py-14 text-center"><div className="mb-4 rounded-full bg-brand-soft p-4 text-brand"><Search size={22} /></div><h3 className="display-font text-xl font-bold">{title}</h3><p className="mt-2 max-w-md text-sm leading-6 text-muted">{description}</p>{action && <div className="mt-5">{action}</div>}</div>;
}

export function ErrorState({ error, onRetry }) {
  return <div className="surface flex flex-col items-center px-5 py-12 text-center"><AlertCircle className="text-rose-500" size={28} /><p className="mt-3 font-semibold">We couldn’t load this right now</p><p className="mt-1 text-sm text-muted">{error?.message || 'Please try again.'}</p>{onRetry && <Button variant="secondary" className="mt-4" onClick={onRetry}>Try again</Button>}</div>;
}

export function SkeletonGrid({ count = 6 }) {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: count }, (_, index) => <div key={index} className="surface p-4"><div className="skeleton h-44 w-full" /><div className="skeleton mt-4 h-5 w-4/5" /><div className="skeleton mt-3 h-4 w-2/3" /><div className="skeleton mt-7 h-8 w-1/3" /></div>)}</div>;
}

export function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages < 2) return null;
  return <div className="mt-8 flex items-center justify-center gap-3"><Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft size={16} />Previous</Button><span className="text-sm text-muted">Page {page} of {totalPages}</span><Button variant="secondary" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next<ChevronRight size={16} /></Button></div>;
}

export function BackLink({ to = -1, children = 'Back' }) {
  return <Link to={to} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-brand"><ArrowLeft size={16} />{children}</Link>;
}

export function LoadingPage() {
  return <div className="page-shell py-12"><div className="skeleton h-10 w-1/3" /><div className="skeleton mt-5 h-64 w-full" /></div>;
}

export function useToggle(initial = false) {
  const [open, setOpen] = useState(initial);
  return [open, () => setOpen((value) => !value), setOpen];
}
