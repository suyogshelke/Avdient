import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import Button from './Button';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Our Work', to: '/work' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
  { label: 'Track Enquiry', to: '/track' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className={[
          'pointer-events-auto mx-auto flex max-w-6xl items-center justify-between rounded-full px-4 sm:px-6 py-2.5 transition-all duration-300',
          scrolled
            ? 'glass-surface shadow-[0_18px_40px_-14px_rgba(15,23,42,0.12)]'
            : 'bg-white/75 backdrop-blur-md border border-slate-200/70',
        ].join(' ')}
      >
        {/* Brand Logo */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-blue-600 rounded-full pr-2"
        >
          <img
            src="/images/avdient-icon.jpg"
            alt="AVDIENT mark"
            className="h-8 w-8 rounded-xl object-cover shadow-sm transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-display text-base sm:text-lg font-extrabold tracking-[0.14em] text-slate-950">
            AVDIENT
          </span>
        </Link>

        {/* Desktop Links with Motion layoutId indicator */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                [
                  'relative px-3 py-1.5 text-sm font-medium rounded-full transition-colors duration-200 whitespace-nowrap',
                  isActive ? 'text-blue-700' : 'text-slate-600 hover:text-slate-950',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-blue-50/90 border border-blue-200/70 -z-10"
                    />
                  )}
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <Button to="/contact" variant="dark" size="sm">
              Start a Project
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Glass Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto mx-auto mt-2.5 max-w-6xl rounded-3xl glass-surface p-4 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    [
                      'px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-100/80',
                    ].join(' ')
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="pt-2 mt-1 border-t border-slate-200/70">
                <Button to="/contact" variant="primary" size="md" className="w-full">
                  Start a Project
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

