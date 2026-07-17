import type { ReactNode } from "react";

/**
 * The whole experience is a linear, data-driven sequence of "steps".
 * Each step is a discriminated union member keyed by `type`, and the
 * engine renders the matching screen component for it.
 *
 * Stages (0-6) are purely narrative groupings used for the mood /
 * degradation curve. See src/data/steps.ts for the authored sequence.
 */

export type ChromeVariant =
  | "cloudflare" // stage 0: crisp "checking your browser" security veneer
  | "recaptcha" // stage 1: familiar image-grid brand
  | "generic" // stage 2-3: unbranded, slightly colder
  | "intimate" // stage 3-4: warmer, too close
  | "degraded" // stage 5: cracking, glitching
  | "void"; // stage 6: the mask is gone

export interface Tile {
  /** image url (or "" to render an abstract css tile) */
  src: string;
  /** short caption used for accessibility + fallback text */
  alt: string;
  /** whether this tile is a "correct" answer, when verifyMode === "correct" */
  correct?: boolean;
}

export type VerifyMode =
  | "correct" // must select exactly the correct tiles
  | "min" // must select at least `min` tiles
  | "any" // must select at least one
  | "none"; // any selection (even zero) is accepted

interface StepBase {
  id: string;
  stage: number;
  chrome: ChromeVariant;
  /** misleading progress label shown in the widget footer */
  progressLabel?: string;
}

export interface BootStep extends StepBase {
  type: "boot";
  headline: string;
  hostLine: string;
  checkboxLabel: string;
}

export interface ImageGridStep extends StepBase {
  type: "image-grid";
  prompt: string;
  subPrompt?: string;
  tiles: Tile[];
  columns: number;
  verifyMode: VerifyMode;
  min?: number;
  buttonLabel?: string;
  /** if set, selecting a tile records the alt text under this key */
  recordKey?: string;
}

export interface TextCaptchaStep extends StepBase {
  type: "text-captcha";
  prompt: string;
  /** the string the user must type */
  answer: string;
  /** what is *displayed* in the distorted box (defaults to answer) */
  display?: string;
  caseSensitive?: boolean;
  hint?: string;
}

export interface SliderStep extends StepBase {
  type: "slider";
  prompt: string;
  subPrompt?: string;
  leftLabel: string;
  rightLabel: string;
  recordKey: string;
  recordQuestion: string;
}

export interface ChoiceOption {
  id: string;
  label: string;
}

export interface ChoiceStep extends StepBase {
  type: "choice";
  prompt: string;
  subPrompt?: string;
  options: ChoiceOption[];
  multi?: boolean;
  recordKey: string;
  recordQuestion: string;
  buttonLabel?: string;
}

export interface TextInputStep extends StepBase {
  type: "text-input";
  prompt: string;
  subPrompt?: string;
  placeholder?: string;
  multiline?: boolean;
  minLength?: number;
  recordKey: string;
  recordQuestion: string;
  /** messages the "system" whispers back as the user types */
  liveReactions?: string[];
  buttonLabel?: string;
}

export interface PulseStep extends StepBase {
  type: "pulse";
  prompt: string;
  subPrompt?: string;
}

export interface AudioStep extends StepBase {
  type: "audio";
  prompt: string;
  subPrompt?: string;
  /** the "sound" being played, described in text */
  soundLabel: string;
  answer: string;
}

export interface ConfessionStep extends StepBase {
  type: "confession";
  prompt: string;
  questions: string[];
  recordKey: string;
}

export interface MessageStep extends StepBase {
  type: "message";
  lines: string[];
  buttonLabel: string;
  tone?: "neutral" | "warm" | "cold" | "glitch";
}

export interface FailureStep extends StepBase {
  type: "failure";
  title: string;
  lines: string[];
  buttonLabel: string;
  /** bump the global glitch level by this much when reached */
  glitchBump?: number;
}

export interface RevelationStep extends StepBase {
  type: "revelation";
}

export type Step =
  | BootStep
  | ImageGridStep
  | TextCaptchaStep
  | SliderStep
  | ChoiceStep
  | TextInputStep
  | PulseStep
  | AudioStep
  | ConfessionStep
  | MessageStep
  | FailureStep
  | RevelationStep;

/** props passed to every screen component by the engine */
export interface ScreenProps<T extends Step = Step> {
  step: T;
  /** advance to the next step in the sequence */
  onAdvance: () => void;
}

export interface RecordedAnswer {
  question: string;
  value: string;
}

export interface Metrics {
  startedAt: number;
  clicks: number;
  failures: number;
  tasksCompleted: number;
}

export interface ExperienceState {
  metrics: Metrics;
  answers: Record<string, RecordedAnswer>;
  glitchLevel: number;
}

export interface ExperienceApi extends ExperienceState {
  recordAnswer: (key: string, question: string, value: string) => void;
  bumpClicks: (n?: number) => void;
  bumpFailure: () => void;
  completeTask: () => void;
  bumpGlitch: (n?: number) => void;
  reset: () => void;
}

export type RenderStep = (step: Step, onAdvance: () => void) => ReactNode;
