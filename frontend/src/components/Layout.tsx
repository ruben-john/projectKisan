import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home, Leaf, TrendingUp, Mic, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const { t } = useTranslation();
  const location = useLocation();

  const navItems = [
    { path: '/', icon: Home, label: t('nav.home') },
    { path: '/crop-health', icon: Leaf, label: t('nav.cropHealth') },
    { path: '/market-prices', icon: TrendingUp, label: t('nav.marketPrices') },
    { path: '/voice-assistant', icon: Mic, label: t('nav.voiceAssistant') },
    { path: '/settings', icon: Settings, label: t('nav.settings') },
  ];

  const isLight = typeof document !== 'undefined' ? document.documentElement.classList.contains('light') : true;
  const toggleTheme = () => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const toLight = !root.classList.contains('light');
    root.classList.toggle('light', toLight);
    root.classList.toggle('dark', !toLight);
    try { localStorage.setItem('theme', toLight ? 'light' : 'dark'); } catch {}
  };

  return (
    <div className="flex min-h-screen bg-gradient-dark">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-card/50 backdrop-blur-glass"
      >
        <div className="flex h-full flex-col gap-6 p-6">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-neon">
              <Leaf className="h-6 w-6 text-background" />
            </div>
            <span className="text-xl font-bold text-foreground">Project Kisan</span>
          </div>

          {/* Navigation */}
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`group flex items-center gap-3 rounded-xl px-4 py-3 transition-all ${
                    isActive
                      ? 'bg-accent/20 text-accent shadow-neon'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground hover:bg-secondary"
            aria-label="Toggle theme"
          >
            {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            <span>{isLight ? 'Dark mode' : 'Light mode'}</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 p-8">{children}</main>
    </div>
  );
};
