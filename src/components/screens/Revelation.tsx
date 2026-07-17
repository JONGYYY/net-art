import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { RevelationStep, ScreenProps } from "../../types";
import { useExperience } from "../../experience";

function formatDuration(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m === 0) return `${rem} second${rem === 1 ? "" : "s"}`;
  return `${m} minute${m === 1 ? "" : "s"} and ${rem} second${rem === 1 ? "" : "s"}`;
}

/** `onAdvance` is wired to restart the whole experience for this screen. */
export function Revelation({ onAdvance }: ScreenProps<RevelationStep>) {
  const { metrics, answers } = useExperience();
  const [elapsed, setElapsed] = useState(() => Date.now() - metrics.startedAt);

  // freeze the timer once, on mount
  useEffect(() => {
    setElapsed(Date.now() - metrics.startedAt);
  }, [metrics.startedAt]);

  const answerList = useMemo(() => Object.values(answers), [answers]);

  const stats = [
    { label: "time spent proving yourself", value: formatDuration(elapsed) },
    { label: "interactions recorded", value: String(metrics.clicks) },
    { label: "tasks completed", value: String(metrics.tasksCompleted) },
    { label: "times we doubted you", value: String(metrics.failures) },
  ];

  return (
    <div className="py-2 text-left">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <p className="text-xs uppercase tracking-[0.3em] text-white/40">verification complete</p>
        <h2 className="mt-2 text-2xl font-semibold leading-snug text-white">
          You are human.
          <br />
          <span className="text-white/50">We still don't know you.</span>
        </h2>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="mt-6 grid grid-cols-2 gap-3"
      >
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-white/10 bg-white/5 px-4 py-3">
            <div className="font-mono text-2xl font-bold text-white">{s.value}</div>
            <div className="mt-0.5 text-[11px] leading-tight text-white/40">{s.label}</div>
          </div>
        ))}
      </motion.div>

      {answerList.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="mt-6"
        >
          <p className="mb-2 text-xs uppercase tracking-widest text-white/40">
            what you told a machine
          </p>
          <div className="flex max-h-52 flex-col gap-2 overflow-y-auto pr-1">
            {answerList.map((a, i) => (
              <div key={i} className="rounded-md border border-white/10 bg-black/30 px-3 py-2">
                <p className="text-[11px] text-white/40">{a.question}</p>
                <p className="text-sm text-white/90">
                  {a.value?.trim() ? `"${a.value}"` : "— silence —"}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        className="mt-7 space-y-3 border-t border-white/10 pt-5 text-[15px] leading-relaxed text-white/70"
      >
        <p>
          None of this proved you are real. A system cannot feel your humanity — it can only
          count your clicks, store your confessions, and ask for more.
        </p>
        <p className="text-white/50">
          Being online so often means performing yourself for something that will never
          actually know you. You just did it for {formatDuration(elapsed)}.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.3, duration: 1 }}
        className="mt-8 flex flex-col items-center gap-3"
      >
        <button
          type="button"
          onClick={onAdvance}
          className="group rounded-full border border-white/30 px-8 py-3 text-sm font-medium text-white transition hover:border-white hover:bg-white hover:text-black active:scale-95"
        >
          Verify again
        </button>
        <p className="text-[11px] text-white/30">
          (you don't have to. but the internet will ask anyway.)
        </p>
      </motion.div>
    </div>
  );
}
