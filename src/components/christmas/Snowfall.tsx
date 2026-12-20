const FLAKES = Array.from({ length: 18 }, (_, i) => {
  const seed = (i * 37) % 100;
  return {
    left: (i * 5.6 + 2) % 100,
    size: 2 + (seed % 4),
    duration: 15 + (seed % 12),
    delay: -(seed % 20),
    drift: (i % 2 === 0 ? 1 : -1) * (2 + (seed % 4)),
    opacity: 0.3 + (seed % 4) / 10,
  };
});

/** Neve decorativa do especial de Natal: não captura cliques e respeita prefers-reduced-motion. */
export function Snowfall() {
  return (
    <div className="nrg-snowfall" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="nrg-snowflake"
          style={{
            left: `${f.left}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            ["--snow-drift" as string]: `${f.drift}vw`,
            ["--snow-opacity" as string]: f.opacity,
          }}
        />
      ))}
    </div>
  );
}
