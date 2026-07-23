export function Loader() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="relative flex flex-col items-center gap-6">
        {/* Spinning rings */}
        <div className="relative h-20 w-20">
          <div className="absolute inset-0 rounded-full border-2 border-neon-violet/20" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-neon-violet animate-spin [animation-duration:1.2s]" />
          <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-neon-cyan animate-spin [animation-duration:0.8s] [animation-direction:reverse]" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-2 w-2 rounded-full bg-neon-cyan animate-pulse-glow" />
          </div>
        </div>
        <div className="flex flex-col items-center gap-1">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-neon-cyan">
            Initializing
          </p>
          <p className="font-display text-sm text-slate-400">Loading 3D Scene</p>
        </div>
      </div>
    </div>
  );
}
