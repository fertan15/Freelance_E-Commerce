import { Link } from 'react-router-dom';

export default function Footer() {
  return <footer className="mt-20 border-t border-line bg-white"><div className="page-shell flex flex-col justify-between gap-4 py-8 text-sm text-muted sm:flex-row sm:items-center"><p>© {new Date().getFullYear()} Workfolk. Made for independent work.</p><div className="flex gap-5"><Link to="/gigs" className="hover:text-brand">Explore services</Link><Link to="/jobs" className="hover:text-brand">Find projects</Link></div></div></footer>;
}
