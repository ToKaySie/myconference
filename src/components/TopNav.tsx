import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { AppView } from '../types/tutor';

interface TopNavProps {
  activeView: AppView;
  onNavigate: (view: 'courses' | 'lessons' | 'boards') => void;
  onOpenNewCourse: () => void;
}

const NAV_ITEMS: { id: 'courses' | 'lessons' | 'boards'; label: string }[] = [
  { id: 'courses', label: 'Mes cours' },
  { id: 'lessons', label: 'Mes leçons' },
  { id: 'boards', label: 'Planches' },
];

export function TopNav({ activeView, onNavigate, onOpenNewCourse }: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (view: 'courses' | 'lessons' | 'boards') => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FAFAFA]/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#mes-cours"
          onClick={(e) => {
            e.preventDefault();
            handleSelect('courses');
          }}
          className="font-display text-xl font-semibold tracking-tight text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
        >
          Précepteur
        </a>

        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] ${
                  isActive
                    ? 'border-[#111827] text-[#111827]'
                    : 'border-transparent text-zinc-600 hover:text-[#111827] hover:border-zinc-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenNewCourse}
            className="px-4 py-2 text-sm font-medium text-white bg-[#111827] rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            Nouveau cours
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden h-10 w-10 flex items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:text-[#111827]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Navigation mobile"
          className="md:hidden border-t border-zinc-200 bg-white px-4 py-3 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-zinc-100 text-[#111827]' : 'text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
