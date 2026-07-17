import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { ExperienceApi, ExperienceState, RecordedAnswer } from "./types";

const freshState = (): ExperienceState => ({
  metrics: {
    startedAt: Date.now(),
    clicks: 0,
    failures: 0,
    tasksCompleted: 0,
  },
  answers: {},
  glitchLevel: 0,
});

const ExperienceContext = createContext<ExperienceApi | null>(null);

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ExperienceState>(freshState);
  // keep a mutable ref so rapid clicks don't drop counts between renders
  const clicksRef = useRef(0);

  const recordAnswer = useCallback(
    (key: string, question: string, value: string) => {
      const entry: RecordedAnswer = { question, value };
      setState((s) => ({ ...s, answers: { ...s.answers, [key]: entry } }));
    },
    []
  );

  const bumpClicks = useCallback((n = 1) => {
    clicksRef.current += n;
    setState((s) => ({
      ...s,
      metrics: { ...s.metrics, clicks: s.metrics.clicks + n },
    }));
  }, []);

  const bumpFailure = useCallback(() => {
    setState((s) => ({
      ...s,
      metrics: { ...s.metrics, failures: s.metrics.failures + 1 },
    }));
  }, []);

  const completeTask = useCallback(() => {
    setState((s) => ({
      ...s,
      metrics: { ...s.metrics, tasksCompleted: s.metrics.tasksCompleted + 1 },
    }));
  }, []);

  const bumpGlitch = useCallback((n = 1) => {
    setState((s) => ({ ...s, glitchLevel: Math.min(6, s.glitchLevel + n) }));
  }, []);

  const reset = useCallback(() => {
    clicksRef.current = 0;
    setState(freshState());
  }, []);

  const api = useMemo<ExperienceApi>(
    () => ({
      ...state,
      recordAnswer,
      bumpClicks,
      bumpFailure,
      completeTask,
      bumpGlitch,
      reset,
    }),
    [state, recordAnswer, bumpClicks, bumpFailure, completeTask, bumpGlitch, reset]
  );

  return (
    <ExperienceContext.Provider value={api}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience(): ExperienceApi {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error("useExperience must be used within ExperienceProvider");
  return ctx;
}
