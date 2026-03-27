import React from 'react';
import { 
  LayoutDashboard, 
  Search, 
  Globe, 
  Key, 
  Link2, 
  ShieldCheck, 
  BarChart3, 
  Settings,
  PlusCircle,
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { cn, useToast } from './UI';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { addToast } = useToast();
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'domain', label: 'Domain Overview', icon: Globe },
    { id: 'keyword', label: 'Keyword Research', icon: Key },
    { id: 'backlinks', label: 'Backlink Analytics', icon: Link2 },
    { id: 'audit', label: 'Site Audit', icon: ShieldCheck },
    { id: 'tracking', label: 'Position Tracking', icon: BarChart3 },
    { id: 'aeo', label: 'AEO Visibility', icon: HelpCircle },
    { id: 'geo', label: 'GEO Visibility', icon: Sparkles },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
          S
        </div>
        <h1 className="text-xl font-bold tracking-tight text-slate-800">SEOIntel</h1>
      </div>

      <nav className="flex-1 px-4 py-2 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
              activeTab === item.id 
                ? "bg-brand-50 text-brand-700" 
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <item.icon size={20} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <button 
          onClick={() => addToast('Settings coming soon!', 'info')}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <Settings size={20} />
          Settings
        </button>
      </div>
    </aside>
  );
}

interface HeaderProps {
  title: string;
  onSearch: (query: string) => void;
}

export function Header({ title, onSearch }: HeaderProps) {
  const [query, setQuery] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query) {
      onSearch(query);
      setQuery('');
    }
  };

  return (
    <header className="h-16 bg-white border-bottom border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
      <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
      <div className="flex items-center gap-4">
        <form onSubmit={handleSubmit} className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for domain, keyword or URL..." 
            className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm w-80 focus:ring-2 focus:ring-brand-500/20 outline-none"
          />
        </form>
        <button className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 overflow-hidden">
          <img src="https://picsum.photos/seed/user/32/32" alt="User" referrerPolicy="no-referrer" />
        </button>
      </div>
    </header>
  );
}
