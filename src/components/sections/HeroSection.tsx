import { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Sparkles, Zap } from 'lucide-react';
import { HeroScene } from '@/components/three/HeroScene';
import { Loader } from '@/components/ui/Loader';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.15 * i, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function HeroSection() {
  const scrollProgress = useRef(0);

  function handleScroll() {
    const scrolled = window.scrollY;
    const max = window.innerHeight;
    scrollProgress.current = Math.min(scrolled / max, 1);
  }

  return (
    <section
      id="hero"
      className="relative h-screen w-full overflow-hidden"
      onWheel={handleScroll}
      onTouchMove={handleScroll}
    >
      {/* 3D Canvas — masked to fade out at bottom so the ambient-glow
          background shows through uniformly, matching Section 2 (no seam) */}
      <div
        className="absolute inset-0"
        style={{
          maskImage: 'linear-gradient(to bottom, black 68%, transparent 94%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 68%, transparent 94%)',
        }}
      >
        <Suspense fallback={<Loader />}>
          <Canvas
            camera={{ position: [0, 0, 6], fov: 45 }}
            dpr={[1, 2]}
            gl={{ antialias: true, alpha: true }}
            style={{ touchAction: 'none' }}
          >
            <Suspense fallback={null}>
              <HeroScene scrollProgress={scrollProgress} />
            </Suspense>
          </Canvas>
        </Suspense>
      </div>

      {/* Glassmorphic overlay — pb-24 reserves space for scroll indicator */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 pb-36 sm:pb-24">
        <motion.div
          initial="hidden"
          animate="show"
          className="flex flex-col items-center text-center"
        >
          {/* Floating badge — pushed down to clear navbar */}
          <motion.div
            variants={fadeUp}
            custom={0}
            className="pointer-events-auto mb-8 mt-4 sm:mt-20 inline-flex items-center gap-2 rounded-full glass px-4 py-2"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-cyan opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-neon-cyan" />
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-slate-300">
              Next-Gen 3D Experience
            </span>
            <Sparkles className="h-3.5 w-3.5 text-neon-violet" />
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={fadeUp}
            custom={1}
            className="font-display text-5xl font-bold leading-[1.05] tracking-tight text-white sm:text-7xl md:text-8xl"
          >
            <span className="block text-balance">Design Beyond</span>
            <span className="block gradient-text glow-text-violet">Dimensions</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            variants={fadeUp}
            custom={2}
            className="mt-6 max-w-xl text-balance text-base text-slate-400 sm:text-lg"
          >
            An immersive interactive showcase powered by real-time WebGL,
            reactive physics, and cinematic motion design.
          </motion.p>

          {/* CTAs */}
          <motion.div
            variants={fadeUp}
            custom={3}
            className="pointer-events-auto mt-10 flex flex-col items-center gap-4 sm:flex-row"
          >
            <a
              href="#configurator"
              className="btn-glow group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-neon-violet to-neon-blue px-7 py-3.5 text-sm font-semibold text-white shadow-glow-violet transition-transform hover:scale-105"
            >
              Explore Work
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#projects"
              className="btn-glow group inline-flex items-center gap-2 rounded-full glass px-7 py-3.5 text-sm font-semibold text-slate-200 transition-all hover:border-neon-cyan/40 hover:text-neon-cyan hover:shadow-glow-cyan"
            >
              <BookOpen className="h-4 w-4" />
              View Docs
            </a>
          </motion.div>

          {/* Floating stat badges */}
          <motion.div
            variants={fadeUp}
            custom={4}
            className="pointer-events-auto mt-14 flex flex-wrap items-center justify-center gap-3"
          >
            {[
              { icon: Zap, label: '60 FPS', color: 'text-neon-cyan' },
              { icon: Sparkles, label: '4K Textures', color: 'text-neon-violet' },
              { icon: BookOpen, label: 'Open Source', color: 'text-neon-blue' },
            ].map((b) => (
              <div
                key={b.label}
                className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5"
              >
                <b.icon className={`h-3.5 w-3.5 ${b.color}`} />
                <span className="font-mono text-xs text-slate-300">{b.label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll indicator — icon only, no text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <div className="flex h-10 w-6 justify-center rounded-full border border-white/15 p-1">
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="h-1.5 w-1.5 rounded-full bg-neon-cyan"
          />
        </div>
      </motion.div>
    </section>
  );
}
