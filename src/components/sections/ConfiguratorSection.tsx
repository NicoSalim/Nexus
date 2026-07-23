import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion, AnimatePresence } from 'framer-motion';
import { Box, Layers, Lightbulb, Palette, Sparkles, Sun } from 'lucide-react';
import {
  ConfiguratorScene,
  type MaterialMode,
  type LightMode,
} from '@/components/three/ConfiguratorScene';
import { Loader } from '@/components/ui/Loader';
import { Counter } from '@/components/ui/Counter';
import { cn } from '@/lib/utils';

const MATERIALS: { id: MaterialMode; label: string; icon: typeof Box }[] = [
  { id: 'wireframe', label: 'Wireframe', icon: Box },
  { id: 'holographic', label: 'Holographic', icon: Sparkles },
  { id: 'glass', label: 'Glass', icon: Layers },
  { id: 'chrome', label: 'Chrome', icon: Palette },
];

const LIGHTS: { id: LightMode; label: string; icon: typeof Sun }[] = [
  { id: 'studio', label: 'Studio', icon: Sun },
  { id: 'sunset', label: 'Sunset', icon: Lightbulb },
  { id: 'night', label: 'Night', icon: Lightbulb },
  { id: 'neon', label: 'Neon', icon: Sparkles },
];

const STATS = [
  { value: 120, suffix: 'K+', label: 'Vertices Rendered', color: 'text-neon-violet' },
  { value: 60, suffix: ' FPS', label: 'Real-Time Performance', color: 'text-neon-cyan' },
  { value: 4, suffix: '', label: 'Material Modes', color: 'text-neon-blue' },
  { value: 99.9, suffix: '%', label: 'GPU Efficiency', decimals: 1, color: 'text-neon-violet' },
];

export function ConfiguratorSection() {
  const [material, setMaterial] = useState<MaterialMode>('holographic');
  const [light, setLight] = useState<LightMode>('neon');

  return (
    <section id="configurator" className="relative z-10 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
          className="mb-12 flex flex-col items-center text-center"
        >
          <span className="mb-4 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 font-mono text-xs uppercase tracking-[0.25em] text-neon-cyan">
            <Palette className="h-3.5 w-3.5" />
            Live Configurator
          </span>
          <h2 className="font-display text-4xl font-bold text-white sm:text-5xl">
            Shape Your <span className="gradient-text">Reality</span>
          </h2>
          <p className="mt-4 max-w-xl text-balance text-slate-400">
            Switch materials and lighting in real time. Every interaction
            renders instantly on the GPU.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          {/* 3D Viewer */}
          <div className="relative h-[420px] overflow-hidden rounded-3xl glass-strong sm:h-[520px]">
            <Suspense fallback={<Loader />}>
              <Canvas
                camera={{ position: [0, 0, 5], fov: 45 }}
                dpr={[1, 2]}
                gl={{ antialias: true, alpha: true }}
                style={{ touchAction: 'none' }}
              >
                <Suspense fallback={null}>
                  <ConfiguratorScene material={material} light={light} />
                </Suspense>
              </Canvas>
            </Suspense>

            {/* Slime interaction hint — only when Holographic is active */}
            <AnimatePresence mode="wait">
              <motion.div
                key={material}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.3 }}
                className={`pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full border px-4 py-2 whitespace-nowrap ${
                  material === 'holographic'
                    ? 'bg-neon-violet/10 border-neon-violet/20'
                    : material === 'wireframe'
                      ? 'bg-neon-cyan/10 border-neon-cyan/20'
                      : material === 'glass'
                        ? 'bg-neon-blue/10 border-neon-blue/20'
                        : 'bg-slate-400/10 border-slate-400/20'
                }`}
              >
                <span className={`font-mono text-[10px] uppercase tracking-[0.2em] ${
                  material === 'holographic'
                    ? 'text-neon-violet'
                    : material === 'wireframe'
                      ? 'text-neon-cyan'
                      : material === 'glass'
                        ? 'text-neon-blue'
                        : 'text-slate-300'
                }`}>
                  {material === 'holographic' && 'Hold & Drag to Stretch'}
                  {material === 'wireframe' && 'Click & Drag to Pinch'}
                  {material === 'glass' && 'Click to Ripple'}
                  {material === 'chrome' && 'Hold & Drag to Bulge'}
                </span>
              </motion.div>
            </AnimatePresence>

            {/* Active mode label */}
            <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">
                Material
              </span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={material}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.25 }}
                  className="font-display text-sm font-semibold capitalize text-white"
                >
                  {material}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          {/* Control panel */}
          <div className="flex flex-col gap-5">
            {/* Material selector */}
            <div className="rounded-2xl glass p-5">
              <div className="mb-4 flex items-center gap-2">
                <Palette className="h-4 w-4 text-neon-violet" />
                <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-300">
                  Material
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {MATERIALS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMaterial(m.id)}
                    className={cn(
                      'group flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition-all',
                      material === m.id
                        ? 'border-neon-violet/50 bg-neon-violet/10 text-white shadow-glow-violet'
                        : 'border-white/5 bg-white/[0.02] text-slate-400 hover:border-white/15 hover:text-slate-200',
                    )}
                  >
                    <m.icon
                      className={cn(
                        'h-3.5 w-3.5',
                        material === m.id ? 'text-neon-violet' : 'text-slate-500',
                      )}
                    />
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Light selector */}
            <div className="rounded-2xl glass p-5">
              <div className="mb-4 flex items-center gap-2">
                <Sun className="h-4 w-4 text-neon-cyan" />
                <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-slate-300">
                  Lighting
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {LIGHTS.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setLight(l.id)}
                    className={cn(
                      'group flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition-all',
                      light === l.id
                        ? 'border-neon-cyan/50 bg-neon-cyan/10 text-white shadow-glow-cyan'
                        : 'border-white/5 bg-white/[0.02] text-slate-400 hover:border-white/15 hover:text-slate-200',
                    )}
                  >
                    <l.icon
                      className={cn(
                        'h-3.5 w-3.5',
                        light === l.id ? 'text-neon-cyan' : 'text-slate-500',
                      )}
                    />
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Info card */}
            <div className="rounded-2xl glass p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-slate-500">
                Render Info
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                {material === 'holographic' &&
                  'Click and hold, then drag to stretch the mesh like slime. Release to spring back.'}
                {material === 'wireframe' &&
                  'Click near the mesh and drag to pull vertices like elastic fabric. Release for a spring-back bounce.'}
                {material === 'glass' &&
                  'Click anywhere on the mesh to emit expanding ripple shockwaves across the surface. Stack multiple clicks for layered waves.'}
                {material === 'chrome' &&
                  'Hold and drag over the mesh to push a liquid-mercury bulge that follows your cursor. Release to let it recede.'}
              </p>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="rounded-2xl glass p-6 text-center"
            >
              <div className={cn('font-display text-3xl font-bold sm:text-4xl', s.color)}>
                <Counter
                  to={s.value}
                  suffix={s.suffix}
                  decimals={s.decimals ?? 0}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
