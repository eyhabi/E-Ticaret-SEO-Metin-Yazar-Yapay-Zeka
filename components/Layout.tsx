import React, { useState } from 'react';

type NavSection = 'nasil-calisir' | 'ozellikler' | 'seo-araci';

const NAV_ITEMS: Array<{ id: NavSection; label: string }> = [
  { id: 'nasil-calisir', label: 'Nasıl Çalışır?' },
  { id: 'ozellikler', label: 'Özellikler' },
  { id: 'seo-araci', label: 'SEO Aracı' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeSection, setActiveSection] = useState<NavSection>('seo-araci');

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: NavSection) => {
    e.preventDefault();
    setActiveSection(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#seo-araci"
            onClick={(e) => handleNavClick(e, 'seo-araci')}
            className="flex items-center gap-2 flex-shrink-0"
          >
            <div className="bg-indigo-600 p-2 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              SEO<span className="text-indigo-600">Copywriter</span>
            </h1>
          </a>
          <nav className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-medium text-gray-500">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleNavClick(e, item.id)}
                className={`transition-colors whitespace-nowrap ${
                  activeSection === item.id
                    ? 'text-indigo-600 font-semibold'
                    : 'text-gray-500 hover:text-indigo-600'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-grow">
        {children}
      </main>

      <footer className="bg-gray-50 border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>© 2024 AI E-Ticaret SEO Uzmanı. Tüm hakları saklıdır.</p>
        </div>
      </footer>
    </div>
  );
};
