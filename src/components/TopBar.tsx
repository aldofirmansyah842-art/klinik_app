import { Download } from 'lucide-react';

export type AppSection = 'simulator' | 'studio' | 'sso-guide';

interface TopBarProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  onDownloadProject: () => void;
  isDownloading: boolean;
}

export function TopBar({
  activeSection,
  onSelectSection,
  onDownloadProject,
  isDownloading,
}: TopBarProps) {
  const navItems: { id: AppSection; label: string }[] = [
    { id: 'simulator', label: 'Aplikasi Klinik' },
    { id: 'studio', label: 'Android Studio Lab' },
    { id: 'sso-guide', label: 'Panduan Google SSO' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectSection('simulator');
          }}
          className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0"
        >
          Klinik Sehat
        </a>

        <nav className="hidden md:flex items-center gap-7" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  isActive
                    ? 'text-teal-700 border-teal-700'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadProject}
            disabled={isDownloading}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{isDownloading ? 'Menyiapkan ZIP...' : 'Unduh Project (.zip)'}</span>
          </button>
        </div>
      </div>

      {/* Mobile secondary single-row nav */}
      <div className="md:hidden border-t border-slate-100 px-4 flex items-center gap-4 overflow-x-auto">
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`py-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 ${
                isActive ? 'text-teal-700 border-teal-700' : 'text-slate-600 border-transparent'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
