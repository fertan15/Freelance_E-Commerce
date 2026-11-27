import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, Menu, Plus, UserRound, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Avatar, Button } from '../common/UI.jsx';

export default function Navbar() {
  const { user, logout, isClient, isFreelancer } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const links = [
    { to: '/gigs', label: 'Explore services' },
    { to: '/jobs', label: isClient ? 'Browse talent projects' : 'Find work' },
    ...(isClient ? [{ to: '/jobs/new', label: 'Post a project' }, { to: '/my-jobs', label: 'My projects' }] : []),
    ...(isFreelancer ? [{ to: '/gigs/new', label: 'Create a service' }] : []),
    ...(user ? [{ to: '/orders', label: 'Orders' }] : []),
  ];
  const closeMenu = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
      <div className="page-shell flex h-[72px] items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5" onClick={closeMenu}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white"><BriefcaseBusiness size={19} /></span>
          <span className="display-font text-xl font-extrabold tracking-tight">workfolk<span className="text-brand">.</span></span>
        </Link>
        <nav className="hidden items-center gap-7 md:flex">
          {links.map((link) => <NavLink key={link.to} to={link.to} className={({ isActive }) => `text-sm font-semibold transition hover:text-brand ${isActive ? 'text-brand' : 'text-slate-600'}`}>{link.label}</NavLink>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {user ? <>
            <Link to="/profile" className="flex items-center gap-2 text-sm font-semibold"><Avatar user={user} />{user.name.split(' ')[0]}</Link>
            <Button variant="ghost" onClick={() => { logout(); navigate('/'); }}>Log out</Button>
          </> : <><Link to="/login" className="text-sm font-bold text-slate-700">Log in</Link><Link to="/register" className="btn btn-primary">Join Workfolk<Plus size={15} /></Link></>}
        </div>
        <button className="rounded-xl p-2 md:hidden" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && <div className="border-t border-line bg-white px-5 py-4 md:hidden"><nav className="flex flex-col gap-1">{links.map((link) => <NavLink key={link.to} onClick={closeMenu} to={link.to} className="rounded-xl px-3 py-3 text-sm font-semibold hover:bg-paper">{link.label}</NavLink>)}</nav><div className="mt-3 flex gap-2 border-t border-line pt-4">{user ? <><Link className="btn btn-secondary flex-1" to="/profile" onClick={closeMenu}><UserRound size={16} />Profile</Link><Button variant="ghost" onClick={() => { logout(); closeMenu(); navigate('/'); }}>Log out</Button></> : <><Link className="btn btn-secondary flex-1" to="/login" onClick={closeMenu}>Log in</Link><Link className="btn btn-primary flex-1" to="/register" onClick={closeMenu}>Join Workfolk</Link></>}</div></div>}
    </header>
  );
}
