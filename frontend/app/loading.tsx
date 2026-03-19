export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border border-white/20 flex items-center justify-center animate-pulse">
          <div className="w-3 h-3 bg-white/40" />
        </div>
        <p className="text-xs font-mono text-white/20 uppercase tracking-widest">Loading</p>
      </div>
    </div>
  );
}
