import { useEffect, useState } from "react";
import { Check, Flag } from "lucide-react";
import "./TargetMotivationBanner.css";

const QUOTES = [
  "Every project is one step closer to the goal.",
  "Finish today's work today. Tomorrow brings a new target.",
  "One more push, the target is within reach.",
  "No target is too big when the team works together.",
  "Start now and momentum will follow.",
  "Consistency today builds results this month.",
];

// One node per project up to this many; larger targets are shown as milestones.
const MAX_STEPS = 8;
const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const Gauge = ({ percent }) => (
  <div className="relative h-32 w-32 shrink-0">
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
      <circle
        className="motivation-orbit"
        cx="60"
        cy="60"
        r="57"
        fill="none"
        stroke="#cbd5e1"
        strokeWidth="1.5"
        strokeDasharray="2 7"
      />
      <circle cx="60" cy="60" r={RADIUS} fill="none" stroke="#e0f2fe" strokeWidth="10" />
      <circle
        className="motivation-arc"
        cx="60"
        cy="60"
        r={RADIUS}
        fill="none"
        stroke="#0284c7"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={CIRCUMFERENCE * (1 - percent / 100)}
        // Nothing done yet: no stray dot from the round line cap.
        strokeOpacity={percent ? 1 : 0}
        transform="rotate(-90 60 60)"
      />
    </svg>
    <div className="absolute inset-0 grid place-content-center text-center">
      <span className="text-2xl font-black text-slate-900">{percent}%</span>
      <span className="text-[10px] font-semibold uppercase text-slate-500">
        today
      </span>
    </div>
  </div>
);

const Milestones = ({ done, target }) => {
  const steps = Math.min(target, MAX_STEPS);
  const values = Array.from({ length: steps + 1 }, (_, index) =>
    Math.round((index * target) / steps),
  );
  const next = values.findIndex((value) => value > done);

  return (
    <ol className="flex items-start" aria-label={`${done} of ${target} completed`}>
      {values.map((value, index) => {
        const reached = value <= done;
        const isTarget = index === steps;
        return (
          <li key={value} className={`flex items-start ${index ? "flex-1" : ""}`}>
            {index > 0 && (
              <span
                className={`mx-1 mt-4 h-0.5 flex-1 ${reached ? "bg-sky-600" : "motivation-flow"}`}
              />
            )}
            <span className="flex w-14 flex-col items-center gap-1.5">
              <span
                className={`grid h-8 w-8 place-items-center rounded-full border-2 text-xs font-bold ${
                  reached
                    ? "border-sky-600 bg-sky-600 text-white"
                    : index === next
                      ? "motivation-next border-sky-600 bg-white text-sky-700"
                      : "border-slate-300 bg-white text-slate-500"
                }`}
              >
                {isTarget ? (
                  <Flag className="h-3.5 w-3.5" />
                ) : reached && index > 0 ? (
                  <Check className="h-4 w-4" />
                ) : (
                  value
                )}
              </span>
              <span className="text-[10px] font-semibold text-slate-500">
                {index === 0 ? "Start" : isTarget ? `Target ${value}` : value}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
};

// Shown only while some of today's target is still pending.
const TargetMotivationBanner = ({ summary }) => {
  const [quote, setQuote] = useState(0);
  const targeted = (summary?.categories || [])
    .filter((category) => category.daily?.target > 0)
    .map((category) => ({
      ...category,
      done: Math.min(category.daily.achieved, category.daily.target),
    }));
  const target = targeted.reduce((sum, c) => sum + c.daily.target, 0);
  const done = targeted.reduce((sum, c) => sum + c.done, 0);
  const left = target - done;

  useEffect(() => {
    const timer = setInterval(
      () => setQuote((current) => (current + 1) % QUOTES.length),
      5000,
    );
    return () => clearInterval(timer);
  }, []);

  if (left === 0) return null;

  return (
    <section
      aria-label="Today's target is pending"
      className="motivation overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="motivation-accent h-1" />
      <div className="flex flex-col items-center gap-6 p-5 sm:p-6 md:flex-row">
        <Gauge percent={Math.round((done / target) * 100)} />

        <div className="w-full min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-700">
            <span className="motivation-live h-2 w-2 rounded-full bg-amber-600" />
            Today&apos;s target in progress
          </p>
          <h2 className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">
            {left} {left === 1 ? "project" : "projects"} remaining to meet
            today&apos;s target
          </h2>
          <p key={quote} className="motivation-quote mt-1 min-h-5 text-sm text-slate-500">
            {QUOTES[quote]}
          </p>
          <div className="mt-5 overflow-x-auto px-1 pt-2 pb-1">
            <Milestones done={done} target={target} />
          </div>
        </div>
      </div>

      <ul className="grid gap-x-8 gap-y-3 border-t border-slate-100 bg-slate-50/70 p-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {targeted.map((category) => (
          <li key={category.key}>
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-800">{category.label}</span>
              <span className="font-semibold text-slate-500">
                {category.done}/{category.daily.target} ·{" "}
                {category.done < category.daily.target
                  ? `${category.daily.target - category.done} left`
                  : "done"}
              </span>
            </div>
            <div className="motivation-track h-2 rounded-full bg-sky-100">
              <div
                className="h-full rounded-full bg-sky-600"
                style={{ width: `${(category.done / category.daily.target) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default TargetMotivationBanner;
