import { motion } from 'framer-motion';
import {
  Boxes,
  Cpu,
  Eye,
  Gauge,
  Globe,
  Layers,
  Orbit,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { TiltCard } from '@/components/ui/TiltCard';
import { cn } from '@/lib/utils';

interface Project {
  title: string;
  description: string;
  tags: string[];
  icon: typeof Boxes;
  accent: 'violet' | 'cyan' | 'blue';
}

const PROJECTS: Project[] = [
  {
    title: 'Reactive Particle Engine',
    description:
      'A GPU-accelerated particle system with 120K vertices reacting to cursor input in real time. Built on custom shaders.',
    tags: ['Three.js', 'GLSL', 'WebGL2'],
    icon: Boxes,
    accent: 'violet',
  },
  {
    title: 'Physics Simulation Grid',
    description:
      'Verlet-integrated cloth and soft-body simulations rendered at 60 FPS with instanced meshes and compute buffers.',
    tags: ['Physics', 'Instancing', 'R3F'],
    icon: Orbit,
    accent: 'cyan',
  },
  {
    title: 'Adaptive Lighting Rig',
    description:
      'Dynamic environment maps and PBR materials that shift based on user-selected scene presets and time of day.',
    tags: ['PBR', 'HDR', 'Drei'],
    icon: Eye,
    accent: 'blue',
  },
  {
    title: 'Edge Render Pipeline',
    description:
      'Server-side pre-rendering of 3D thumbnails streamed to the client, cutting initial load by 40% on mobile.',
    tags: ['Edge', 'SSR', 'Vercel'],
    icon: Cpu,
    accent: 'violet',
  },
  {
    title: 'Performance Monitor',
    description:
      'Real-time FPS, draw-call, and memory tracking overlay with adaptive quality scaling for low-power devices.',
    tags: ['DX', 'Profiling', 'Metrics'],
    icon: Gauge,
    accent: 'cyan',
  },
  {
    title: 'Global Deployment Mesh',
    description:
      'Static 3D assets distributed across 18 edge regions with lazy-loaded geometry chunks for instant TTI.',
    tags: ['CDN', 'Lazy', 'Edge'],
    icon: Globe,
    accent: 'blue',
  },
];

const ACCENT_MAP = {
  violet: {
    text: 'text-neon-violet',
    glow: 'group-hover:shadow-glow-violet',
    border: 'group-hover:border-neon-violet/40',
    chip: 'bg-neon-violet/10 text-neon-violet',
  },
  cyan: {
    text: 'text-neon-cyan',
    glow: 'group-hover:shadow-glow-cyan',
    border: 'group-hover:border-neon-cyan/40',
    chip: 'bg-neon-cyan/10 text-neon-cyan',
  },
  blue: {
    text: 'text-neon-blue',
    glow: 'group-hover:shadow-glow-blue',
    border: 'group-hover:border-neon-blue/40',
    chip: 'bg-neon-blue/10 text-neon-blue',
  },
} as const;

export function ProjectsSection() {
  return (
    <section id="projects" className="relative z-10 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="mb-14 flex flex-col items-center text-center"
        >
          <span className="mb-4 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 font-mono text-xs uppercase tracking-[0.25em] text-neon-violet">
            <Layers className="h-3.5 w-3.5" />
            Feature Grid
          </span>
          <h2 className="font-display text-4xl font-bold text-white sm:text-5xl">
            Crafted <span className="gradient-text">Experiences</span>
          </h2>
          <p className="mt-4 max-w-xl text-balance text-slate-400">
            A collection of interactive modules engineered for performance,
            realism, and delight.
          </p>
        </motion.div>

        {/* Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((p, i) => {
            const a = ACCENT_MAP[p.accent];
            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.6, delay: (i % 3) * 0.1 }}
              >
                <TiltCard className="h-full">
                  <div
                    className={cn(
                      'group relative h-full overflow-hidden rounded-2xl glass border border-white/[0.08] p-6 transition-all duration-500',
                      a.glow,
                      a.border,
                    )}
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {/* Hover glow gradient */}
                    <div
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 0%, rgba(139,92,246,0.08), transparent 70%)',
                      }}
                    />

                    {/* Icon */}
                    <div
                      className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.03] border border-white/[0.08]"
                      style={{ transform: 'translateZ(40px)' }}
                    >
                      <p.icon className={cn('h-6 w-6', a.text)} />
                    </div>

                    {/* Title */}
                    <h3
                      className="font-display text-lg font-semibold text-white"
                      style={{ transform: 'translateZ(30px)' }}
                    >
                      {p.title}
                    </h3>

                    {/* Description (reveal on hover) */}
                    <div className="relative mt-3 overflow-hidden">
                      <p className="text-sm leading-relaxed text-slate-400 opacity-70 transition-opacity duration-500 group-hover:opacity-100">
                        {p.description}
                      </p>
                    </div>

                    {/* Tags */}
                    <div
                      className="mt-5 flex flex-wrap gap-2"
                      style={{ transform: 'translateZ(20px)' }}
                    >
                      {p.tags.map((tag) => (
                        <span
                          key={tag}
                          className={cn(
                            'rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider',
                            a.chip,
                          )}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Bottom accent line */}
                    <div
                      className={cn(
                        'absolute bottom-0 left-0 h-[2px] w-0 transition-all duration-500 group-hover:w-full',
                        a.text,
                      )}
                      style={{
                        background:
                          'linear-gradient(90deg, transparent, currentColor, transparent)',
                      }}
                    />
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom row mini-features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3"
        >
          {[
            { icon: Workflow, label: 'Modular Architecture' },
            { icon: Sparkles, label: 'Micro-interactions' },
            { icon: Gauge, label: 'Sub-1s Load Times' },
          ].map((f) => (
            <div key={f.label} className="inline-flex items-center gap-2 text-slate-500">
              <f.icon className="h-4 w-4 text-neon-cyan" />
              <span className="text-sm">{f.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
