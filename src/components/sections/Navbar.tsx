import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const LINKS = [
  { label: 'Home', href: '#hero' },
  { label: 'Configurator', href: '#configurator' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#footer' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('Home');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -64, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-300',
          scrolled
            ? 'border-b border-white/[0.07] bg-obsidian-900/80 backdrop-blur-2xl'
            : 'bg-transparent',
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          {/* ── Logo ── */}
          <a href="#hero" className="group flex items-center gap-3 shrink-0">
            <div className="relative h-8 w-8">
              <motion.div
                className="absolute inset-0 rounded-lg bg-gradient-to-br from-neon-violet to-neon-cyan opacity-20"
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              />
              <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-gradient-to-br from-neon-violet to-neon-cyan">
                <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                  <polygon points="10,2 18,7 18,13 10,18 2,13 2,7" stroke="white" strokeWidth="1.5" fill="none" />
                  <polygon points="10,6 14,8.5 14,11.5 10,14 6,11.5 6,8.5" fill="white" opacity="0.6" />
                </svg>
              </div>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-[13px] font-bold tracking-[0.18em] text-white">NEXUS</span>
              <span className="font-mono text-[9px] tracking-[0.15em] text-neon-cyan">3D STUDIO</span>
            </div>
          </a>

          {/* ── Desktop nav ──
              Each link is `relative` so layoutId indicator uses it as the
              containing block — no manual getBoundingClientRect math needed.   */}
          <nav className="hidden items-center md:flex">
            {LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setActive(l.label)}
                className={cn(
                  'relative px-4 py-2 text-[13px] font-medium transition-colors duration-200',
                  active === l.label ? 'text-white' : 'text-slate-400 hover:text-slate-200',
                )}
              >
                {l.label}
                {/* layoutId causes Framer Motion to FLIP-animate this span
                    from the previous active link to the new one automatically */}
                {active === l.label && (
                  <motion.span
                    layoutId="nav-indicator"
                    className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-neon-violet to-neon-cyan"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </a>
            ))}
          </nav>

          {/* ── Right side ── */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden items-center gap-1.5 rounded-full border border-white/[0.08] px-3 py-1.5 sm:flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-cyan opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-neon-cyan" />
              </span>
              <span className="font-mono text-[10px] tracking-widest text-slate-400">LIVE</span>
            </div>

            <a
              href="#configurator"
              className="btn-glow hidden items-center gap-1.5 rounded-lg border border-neon-violet/30 bg-neon-violet/10 px-4 py-2 text-[12px] font-semibold text-neon-violet transition-all hover:border-neon-violet/60 hover:bg-neon-violet/20 hover:shadow-glow-violet sm:flex"
            >
              Try Demo
            </a>

            <button
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-slate-300 transition-colors hover:text-white md:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* ── Mobile drawer ── */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-obsidian-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="fixed inset-y-0 right-0 z-50 flex w-72 flex-col bg-obsidian-700 p-6 shadow-glass"
            >
              <div className="mb-8 flex items-center justify-between">
                <span className="font-display text-sm font-bold tracking-widest text-white">MENU</span>
                <button
                  onClick={() => setOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg glass text-slate-400"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="flex flex-col gap-1">
                {LINKS.map((l, i) => (
                  <motion.a
                    key={l.label}
                    href={l.href}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                    onClick={() => { setActive(l.label); setOpen(false); }}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                      active === l.label
                        ? 'bg-neon-violet/10 text-neon-violet'
                        : 'text-slate-400 hover:bg-white/[0.04] hover:text-white',
                    )}
                  >
                    <span className="font-mono text-[10px] text-slate-600">0{i + 1}</span>
                    {l.label}
                  </motion.a>
                ))}
              </nav>

              <div className="mt-auto pt-8">
                <a
                  href="#configurator"
                  onClick={() => setOpen(false)}
                  className="block rounded-xl bg-gradient-to-r from-neon-violet to-neon-blue py-3 text-center text-sm font-semibold text-white shadow-glow-violet"
                >
                  Try Demo
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
