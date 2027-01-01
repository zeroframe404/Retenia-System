/**
 * La planta crece con el nivel: semilla, brote, planta, árbol y bosque.
 * Es un dibujo decorativo; el nombre del nivel va escrito al lado.
 */
export function Plant({ level }: { level: number }) {
  const stage = stages[level] ?? stages[0];
  return (
    <svg className="plant" viewBox="0 0 64 64" aria-hidden="true">
      <circle className="plant-sky" cx="32" cy="32" r="31" />
      <path className="plant-soil" d="M8 52c6-8 42-8 48 0-6 13-42 13-48 0z" />
      {stage}
    </svg>
  );
}

const tree = (
  <>
    <path className="plant-trunk" d="M29 50h6l-1-20h-4z" />
    <g className="plant-leaf">
      <circle cx="32" cy="20" r="13" />
      <circle cx="22" cy="28" r="10" />
      <circle cx="42" cy="28" r="10" />
    </g>
    <g className="plant-fruit">
      <circle cx="27" cy="18" r="2.6" />
      <circle cx="39" cy="24" r="2.6" />
      <circle cx="23" cy="31" r="2.6" />
    </g>
  </>
);

const stages = [
  <ellipse className="plant-seed" key="seed" cx="32" cy="44" rx="7" ry="9" />,
  <g key="sprout">
    <path className="plant-stem" d="M32 49V33" />
    <path className="plant-leaf" d="M32 36c-2-9-9-11-15-9 1 8 8 11 15 9z" />
    <path className="plant-leaf" d="M32 33c1-10 9-13 16-11-1 9-8 13-16 11z" />
  </g>,
  <g key="plant">
    <path className="plant-stem" d="M32 49V18" />
    <path className="plant-leaf" d="M32 44c-2-9-10-11-16-9 1 8 9 11 16 9z" />
    <path className="plant-leaf" d="M32 40c1-9 10-12 17-10-1 9-9 12-17 10z" />
    <path className="plant-leaf" d="M32 30c-2-8-8-10-13-8 1 7 7 10 13 8z" />
    <path className="plant-leaf" d="M32 27c1-8 8-10 13-8-1 7-7 10-13 8z" />
    <circle className="plant-fruit" cx="32" cy="15" r="7" />
  </g>,
  <g key="tree">{tree}</g>,
  <g key="forest">
    <g transform="translate(-6 20) scale(0.6)">{tree}</g>
    <g transform="translate(31 20) scale(0.6)">{tree}</g>
    <g transform="translate(6 2) scale(0.82)">{tree}</g>
  </g>,
] as const;
