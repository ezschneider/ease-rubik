export function Dots({ total, current }: { total: number; current: number }) {
  return (
    <div className="dots" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < current ? 'dot dot-done' : i === current ? 'dot dot-now' : 'dot'} />
      ))}
    </div>
  );
}
