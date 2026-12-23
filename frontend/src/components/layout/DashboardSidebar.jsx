import { NavLink } from 'react-router-dom';
import { ClipboardList, UserRound } from 'lucide-react';

export default function DashboardSidebar() {
  return <aside className="surface flex gap-2 p-2 sm:w-56 sm:flex-col"><NavLink to="/orders" className={({ isActive }) => `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold ${isActive ? 'bg-brand-soft text-brand' : 'text-muted'}`}><ClipboardList size={16} />Orders</NavLink><NavLink to="/profile" className={({ isActive }) => `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold ${isActive ? 'bg-brand-soft text-brand' : 'text-muted'}`}><UserRound size={16} />Profile settings</NavLink></aside>;
}
