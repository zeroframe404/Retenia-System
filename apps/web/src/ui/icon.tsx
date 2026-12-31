/** Iconos del diseño de Figma. Toman el color del texto que los rodea. */
const stroked = {
  home: { box: "-1 -1.5 17 17", width: 1.5, d: "M.75 6.75 7.5.75l6.75 6M2.25 6v7.5h10.5V6" },
  routes: {
    box: "-1 -1 16 17",
    width: 1.5,
    d: "M1.125 12.75a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M10.125 2.25a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M2.625 12.79h5.25a2.625 2.625 0 0 0 0-5.25h-4.5a2.625 2.625 0 0 1 0-5.25h5.25",
  },
  folder: { box: "-1 -2 17 15", width: 1.5, d: "M.75.75h4.5l1.5 1.5h7.5v8.25H.75z" },
  exams: {
    box: "-1.5 -1.5 16.5 17",
    width: 1.5,
    d: "M.75 6h12M3.75.75v3m6-3v3M.75 2.25h12V13.5h-12z",
  },
  progress: {
    box: "-1.5 -1.5 16.5 16.5",
    width: 1.5,
    d: "M.75.75v12h12M3 9l3-3.75L8.25 7.5 12 2.25",
  },
  shop: {
    box: "-1.5 -1.5 16.5 16.5",
    width: 1.5,
    d: "M1.5 4.5v8.25H12V4.5M4.5 12.75v-4.5H9v4.5M.75 4.5 2.25.75h9l1.5 3.75z",
  },
  settings: {
    box: "0 0 24 24",
    width: 1.8,
    d: "M10.3 3h3.4l.5 2.6 2 1.2 2.5-.9 1.7 3-2 1.7v2.4l2 1.7-1.7 3-2.5-.9-2 1.2-.5 2.6h-3.4l-.5-2.6-2-1.2-2.5.9-1.7-3 2-1.7v-2.4l-2-1.7 1.7-3 2.5.9 2-1.2zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  },
  bell: {
    box: "-1 -1 19 20",
    width: 1.8,
    d: "M6.5 16.6h3.67M2.83 12.9V6.5a5.5 5.5 0 0 1 11 0v6.4l1.84 1.85H1z",
  },
  user: {
    box: "0 0 28 28",
    width: 1.8,
    d: "M26 14a12 12 0 1 1-24 0 12 12 0 0 1 24 0zM18 11a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM6.5 23c1-4.5 4-6 7.5-6s6.5 1.5 7.5 6",
  },
  down: { box: "0 0 24 24", width: 2.2, d: "m6 9 6 6 6-6" },
  note: {
    box: "-1 -1 26 26",
    width: 2.6,
    d: "M16 22.67 22.67 16V1.33H1.33v21.34zM22.67 16H16v6.67",
  },
  fire: {
    box: "-1 -1 12.5 16.5",
    width: 1.5,
    d: "M5.25.75c.75 3 4.5 4.5 4.5 8.25a4.5 4.5 0 0 1-9 0C.75 6.75 2.25 6 3 4.5 3.75 6 4.5 6 5.25 6 6 4.5 5.25 2.25 5.25.75z",
  },
  coins: {
    box: "-1 -1 14 15.5",
    width: 1.4,
    d: "M.75 3c0-3 10.5-3 10.5 0M.75 3c0 3 10.5 3 10.5 0M.75 3v3.75M11.25 3v3.75m-10.5 0c0 3 10.5 3 10.5 0M.75 6.75v3.75c0 3 10.5 3 10.5 0V6.75",
  },
  cloud: {
    box: "-1 -1 43 29",
    width: 3.6,
    d: "M10 24.33a8 8 0 0 1 0-16 12 12 0 0 1 22 2 7 7 0 0 1 0 14z",
  },
  clock: {
    box: "0 0 24 24",
    width: 2.2,
    d: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6.5V12l4 3",
  },
  music: {
    box: "0 0 28 28",
    width: 2.3,
    d: "M10.5 21V5.8l14-2.3v15.2M10.5 21a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0zm14-2.3a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z",
  },
  check: { box: "0 0 24 24", width: 2.8, d: "m5 12.5 4.5 4.5L19 7.5" },
  close: { box: "0 0 24 24", width: 2.2, d: "M6 6l12 12M18 6 6 18" },
  back: { box: "0 0 24 24", width: 2, d: "M20 12H4m6-6-6 6 6 6" },
  upload: { box: "0 0 24 24", width: 2, d: "M12 15V4m-5 5 5-5 5 5M4 20h16" },
  more: { box: "0 0 24 24", width: 2, d: "M4 7h16M4 12h16M4 17h16" },
  lock: { box: "0 0 24 24", width: 2, d: "M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3" },
  alert: { box: "0 0 24 24", width: 2, d: "M12 4 2.5 20h19zM12 10v4m0 3v.01" },
  plus: { box: "0 0 24 24", width: 2.2, d: "M12 5v14M5 12h14" },
};

const filled = {
  play: { box: "0 0 24 24", d: "M8 5l11 7-11 7z" },
  pause: { box: "0 0 24 24", d: "M7 5h4v14H7zM13 5h4v14h-4z" },
  previous: { box: "0 0 24 24", d: "M6 6h2v12H6zM20 6v12l-11-6z" },
  next: { box: "0 0 24 24", d: "M4 6l11 6-11 6zM16 6h2v12h-2z" },
};

export type IconName = keyof typeof stroked | keyof typeof filled;

export function Icon({ name }: { name: IconName }) {
  if (name in filled) {
    const { box, d } = filled[name as keyof typeof filled];
    return (
      <svg className="icon" viewBox={box} aria-hidden="true" fill="currentColor">
        <path d={d} />
      </svg>
    );
  }
  const { box, width, d } = stroked[name as keyof typeof stroked];
  return (
    <svg
      className="icon"
      viewBox={box}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}
