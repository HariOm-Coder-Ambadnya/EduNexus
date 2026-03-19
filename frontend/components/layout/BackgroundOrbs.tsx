export default function BackgroundOrbs() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div
        className="absolute rounded-full"
        style={{
          width: '700px',
          height: '700px',
          top: '-250px',
          right: '-200px',
          background: 'radial-gradient(circle, rgba(255,255,255,0.025) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: '500px',
          height: '500px',
          bottom: '-150px',
          left: '-100px',
          background: 'radial-gradient(circle, rgba(255,255,255,0.018) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: '300px',
          height: '300px',
          top: '40%',
          left: '40%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.012) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }}
      />
    </div>
  );
}
