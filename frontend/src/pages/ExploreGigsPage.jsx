import { useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useGigs } from '../hooks/useGigs.js';
import GigCard from '../components/gigs/GigCard.jsx';
import { EmptyState, ErrorState, Input, PageHeading, Pagination, Select, SkeletonGrid } from '../components/common/UI.jsx';

const categories = ['All services', 'Backend Development', 'Frontend Development', 'Cloud & DevOps', 'AI & Machine Learning', 'UI/UX Design'];

export default function ExploreGigsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const params = { search: search || undefined, category: category || undefined, minPrice: minPrice || undefined, maxPrice: maxPrice || undefined, sortBy, page, limit: 9 };
  const query = useGigs(params);
  return <main className="page-shell py-10 sm:py-14">
    <PageHeading eyebrow="The talent marketplace" title="Find the right person for the work." description="Explore focused services from independent experts ready to help you move forward." />
    <div className="surface mb-7 p-4 sm:p-5">
      <div className="grid gap-3 md:grid-cols-[1.6fr_1.1fr_.7fr_.7fr_.9fr]">
        <label className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} /><input className="field pl-10" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="What are you looking for?" /></label>
        <Select aria-label="Category" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}><option value="">All categories</option>{categories.slice(1).map((item) => <option key={item}>{item}</option>)}</Select>
        <Input aria-label="Minimum price" type="number" min="0" placeholder="Min $" value={minPrice} onChange={(event) => { setMinPrice(event.target.value); setPage(1); }} />
        <Input aria-label="Maximum price" type="number" min="1" placeholder="Max $" value={maxPrice} onChange={(event) => { setMaxPrice(event.target.value); setPage(1); }} />
        <Select aria-label="Sort services" label="" value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="newest">Newest first</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></Select>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2"><SlidersHorizontal size={15} className="mr-1 text-muted" />{categories.map((item) => <button key={item} onClick={() => { setCategory(item === 'All services' ? '' : item); setPage(1); }} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${category === (item === 'All services' ? '' : item) ? 'bg-brand text-white' : 'bg-paper text-slate-600 hover:bg-brand-soft hover:text-brand'}`}>{item}</button>)}</div>
    </div>
    <div className="mb-4 text-sm text-muted">{query.data?.meta.total ?? '—'} services to explore</div>
    {query.isLoading ? <SkeletonGrid count={6} /> : query.isError ? <ErrorState error={query.error} onRetry={query.refetch} /> : query.data.items.length ? <><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{query.data.items.map((gig) => <GigCard key={gig.id} gig={gig} />)}</div><Pagination page={page} totalPages={query.data.meta.totalPages} onChange={setPage} /></> : <EmptyState title="No services found" description="Try a different search or relax your filters to see more listings." /> }
  </main>;
}
