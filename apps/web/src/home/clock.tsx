import { useEffect, useState } from "react";
import { useSettings } from "../settings-context";
import { loadConfig } from "./widget-config";

/** La hora actual, que se renueva sola. */
export function useNow(everyMs = 10_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), everyMs);
    return () => clearInterval(timer);
  }, [everyMs]);
  return now;
}

export function Clock() {
  const { settings } = useSettings();
  const now = useNow();
  const { style, model, date } = loadConfig().clock;
  const time = now.toLocaleTimeString(settings.language, { hour: "2-digit", minute: "2-digit" });
  return (
    <div className={`clock ${model}`}>
      {style !== "digital" && <Dial now={now} label={time} />}
      {style !== "analog" && <p className="big-figure">{time}</p>}
      {date && (
        <p className="muted">
          {now.toLocaleDateString(settings.language, {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
      )}
    </div>
  );
}

function Dial({ now, label }: { now: Date; label: string }) {
  const minutes = now.getMinutes();
  const hours = (now.getHours() % 12) + minutes / 60;
  return (
    <svg className="dial" viewBox="0 0 100 100" role="img" aria-label={label}>
      <circle cx="50" cy="50" r="46" />
      <line x1="50" y1="50" x2="50" y2="26" transform={`rotate(${hours * 30} 50 50)`} />
      <line x1="50" y1="50" x2="50" y2="14" transform={`rotate(${minutes * 6} 50 50)`} />
    </svg>
  );
}
