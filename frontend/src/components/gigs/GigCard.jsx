import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock3 } from 'lucide-react';
import { Avatar, Rating } from '../common/UI.jsx';
import { resolveAssetUrl } from '../../utils/assetUrl.js';
import { formatCurrency } from '../../utils/formatters.js';

export default function GigCard({ gig }) {
  const image = resolveAssetUrl(gig.thumbnailUrl);
  return (
    <article className="group overflow-hidden rounded-[20px] border border-line bg-white transition duration-200 hover:-translate-y-1 hover:shadow-card">
      <Link to={`/gigs/${gig.id}`} className="block">
        <div className="relative h-48 overflow-hidden bg-gradient-to-br from-[#dcebe1] via-[#f2f2e7] to-[#e5e9f1]">
          {image ? <img src={image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="absolute inset-0 flex items-center justify-center"><span className="display-font text-7xl font-extrabold text-brand/15">{gig.category?.slice(0, 1) || 'W'}</span></div>}
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-brand-dark backdrop-blur">{gig.category}</span>
          <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand opacity-0 shadow transition group-hover:opacity-100"><ArrowUpRight size={17} /></span>
        </div>
        <div className="p-4">
          <div className="flex items-center gap-2"><Avatar user={gig.freelancer} size="sm" /><span className="text-sm font-bold">{gig.freelancer?.name || 'Independent freelancer'}</span>{Number(gig.freelancer?.ratingAvg) > 0 && <span className="ml-auto"><Rating value={gig.freelancer.ratingAvg} count={gig.freelancer.reviewCount} /></span>}</div>
          <h3 className="mt-3 min-h-[48px] font-bold leading-6 group-hover:text-brand">{gig.title}</h3>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <span className="flex items-center gap-1.5 text-xs text-muted"><Clock3 size={14} />{gig.deliveryDays} day delivery</span>
            <span className="text-sm font-extrabold">From {formatCurrency(gig.priceBasic)}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function GigTierSelector({ gig, selected, onSelect }) {
  const tiers = [
    { key: 'BASIC', price: gig.priceBasic, label: 'Basic' },
    { key: 'STANDARD', price: gig.priceStandard, label: 'Standard' },
    { key: 'PREMIUM', price: gig.pricePremium, label: 'Premium' },
  ];
  return <div className="grid gap-2 sm:grid-cols-3">{tiers.map((tier) => <button key={tier.key} type="button" onClick={() => onSelect(tier.key)} className={`rounded-2xl border p-4 text-left transition ${selected === tier.key ? 'border-brand bg-brand-soft ring-1 ring-brand' : 'border-line hover:border-brand/50'}`}><span className="block text-xs font-bold uppercase tracking-wider text-muted">{tier.label}</span><span className="mt-2 block text-xl font-extrabold">{formatCurrency(tier.price)}</span><span className="mt-1 flex items-center gap-1 text-xs text-muted"><Clock3 size={13} />{gig.deliveryDays} days</span></button>)}</div>;
}
