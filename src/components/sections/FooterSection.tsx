import { motion } from 'framer-motion';
import { ArrowUpRight, Github, Globe, Hexagon, Linkedin, Zap } from 'lucide-react';

const SOCIALS = [
  { icon: Globe, href: 'https://nico-portofolio.vercel.app', label: 'Portofolio' },
  { icon: Github, href: 'https://github.com/NicoSalim', label: 'GitHub' },
  { icon: Linkedin, href: 'https://linkedin.com/in/nicosalim1', label: 'LinkedIn' },
];

export function FooterSection() {
  return (
    <footer id="footer" className="relative z-10 px-6 pb-12 pt-20">
      <div className="mx-auto max-w-7xl">
        {/* CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8 }}
          className="relative overflow-hidden rounded-3xl glass-strong p-10 text-center sm:p-16"
        >
          {/* Ambient particle glow */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-1/4 top-0 h-40 w-40 -translate-y-1/2 rounded-full bg-neon-violet/20 blur-3xl animate-pulse-glow" />
            <div
              className="absolute right-1/4 bottom-0 h-40 w-40 translate-y-1/2 rounded-full bg-neon-cyan/20 blur-3xl animate-pulse-glow"
              style={{ animationDelay: '1.5s' }}
            />
            <div
              className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neon-blue/10 blur-3xl animate-pulse-glow"
              style={{ animationDelay: '0.7s' }}
            />
          </div>

          <div className="relative">
            <h2 className="font-display text-3xl font-bold text-white sm:text-5xl">
              Ready to Build the
              <br />
              <span className="gradient-text glow-text-cyan">Impossible?</span>
            </h2>
            <p className="mx-auto mt-5 max-w-md text-balance text-slate-400">
              Deploy production-grade 3D experiences to the edge in minutes.
              Open source, fully typed, zero config.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a
                href="#hero"
                className="btn-glow group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-violet to-neon-blue px-7 py-3.5 text-sm font-semibold text-white shadow-glow-violet transition-transform hover:scale-105"
              >
                Start Building
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a
                href="#projects"
                className="btn-glow inline-flex items-center gap-2 rounded-full glass px-7 py-3.5 text-sm font-semibold text-slate-200 transition-all hover:border-neon-cyan/40 hover:text-neon-cyan"
              >
                View Projects
              </a>
            </div>
          </div>
        </motion.div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-6 border-t border-white/[0.06] pt-8 sm:flex-row">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-neon-violet to-neon-blue">
              <Hexagon className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
            </div>
            <span className="font-display text-sm font-bold tracking-wider text-white">
              NEXUS
            </span>
          </div>

          {/* Status indicator */}
          <div className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
            </span>
            <span className="font-mono text-xs text-slate-300">All Systems Operational</span>
            <Zap className="h-3 w-3 text-green-400" />
          </div>

          {/* Socials */}
          <div className="flex items-center gap-3">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="flex h-9 w-9 items-center justify-center rounded-full glass text-slate-400 transition-all hover:border-neon-violet/40 hover:text-neon-violet hover:shadow-glow-violet"
              >
                <s.icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Copyright */}
        <p className="mt-8 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-slate-600">
          © 2026 NEXUS — Crafted with React, Three.js & Framer Motion
        </p>
      </div>
    </footer>
  );
}
