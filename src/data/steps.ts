import type { Step } from "../types";
import { img } from "./images";

/**
 * The authored experience.
 *
 * A long, linear sequence that drifts from a mundane security check into an
 * intimate, absurd, and finally existential interrogation. Stages:
 *   0  Arrival / boot
 *   1  The familiar (real CAPTCHA tasks)
 *   2  The uncanny turn (subjective / impossible-to-grade grids)
 *   3  Personal interrogation
 *   4  Absurd / impossible proofs
 *   5  The system doubts you (breakdown + glitch)
 *   6  Revelation / release
 */

export const steps: Step[] = [
  /* ---------------------------------------------------------------- */
  /* STAGE 0 — ARRIVAL                                                 */
  /* ---------------------------------------------------------------- */
  {
    id: "boot",
    stage: 0,
    chrome: "cloudflare",
    type: "boot",
    headline: "Checking your browser before you continue",
    hostLine: "the-internet.site needs to review the security of your connection",
    checkboxLabel: "I'm not a robot",
    progressLabel: "Step 1 of 3",
  },

  /* ---------------------------------------------------------------- */
  /* STAGE 1 — THE FAMILIAR                                            */
  /* ---------------------------------------------------------------- */
  {
    id: "traffic-lights",
    stage: 1,
    chrome: "recaptcha",
    type: "image-grid",
    prompt: "with traffic lights",
    columns: 3,
    verifyMode: "correct",
    progressLabel: "Step 1 of 3",
    tiles: [
      img("tl1"),
      img("tl2"),
      img("tl3"),
      img("tl4"),
      img("tl5"),
      img("tl6"),
      img("tl7"),
      img("tl8"),
      img("tl9"),
    ],
  },
  {
    id: "crosswalks",
    stage: 1,
    chrome: "recaptcha",
    type: "image-grid",
    prompt: "with crosswalks",
    subPrompt: "If there are none, tap Skip.",
    columns: 3,
    verifyMode: "correct",
    progressLabel: "Step 2 of 3",
    tiles: [
      img("cw1"),
      img("cw2"),
      img("cw3"),
      img("cw4"),
      img("cw5"),
      img("cw6"),
      img("cw7"),
      img("cw8"),
      img("cw9"),
    ],
  },
  {
    id: "text-basic",
    stage: 1,
    chrome: "recaptcha",
    type: "text-captcha",
    prompt: "Type the text you see in the image.",
    answer: "verify",
    display: "vErlfy",
    progressLabel: "Step 3 of 3",
    hint: "Letters are not case sensitive.",
  },

  /* ---------------------------------------------------------------- */
  /* STAGE 2 — THE UNCANNY TURN                                        */
  /* ---------------------------------------------------------------- */
  {
    id: "contains-human",
    stage: 2,
    chrome: "generic",
    type: "image-grid",
    prompt: "that contain a human",
    subPrompt: "Select every square that shows a real person.",
    columns: 3,
    verifyMode: "min",
    min: 1,
    recordKey: "human-tiles",
    progressLabel: "Verifying • 1 of 3",
    tiles: [
      img("hu1"),
      img("hu2"),
      img("hu3"),
      img("hu4"),
      img("hu5"),
      img("hu6"),
      img("hu7"),
      img("hu8"),
      img("hu9"),
    ],
  },
  {
    id: "feel-warm",
    stage: 2,
    chrome: "generic",
    type: "image-grid",
    prompt: "that feel warm",
    subPrompt: "There is no correct answer. Choose the ones that feel warm to you.",
    columns: 3,
    verifyMode: "any",
    recordKey: "warm-tiles",
    progressLabel: "Verifying • 2 of 3",
    tiles: [
      img("wa1"),
      img("wa2"),
      img("wa3"),
      img("wa4"),
      img("wa5"),
      img("wa6"),
      img("wa7"),
      img("wa8"),
      img("wa9"),
    ],
  },
  {
    id: "someone-lonely",
    stage: 2,
    chrome: "generic",
    type: "image-grid",
    prompt: "where someone looks lonely",
    subPrompt: "Select all that apply. We trust your judgement.",
    columns: 3,
    verifyMode: "any",
    recordKey: "lonely-tiles",
    progressLabel: "Verifying • 3 of 3",
    tiles: [
      img("lo1"),
      img("lo2"),
      img("lo3"),
      img("lo4"),
      img("lo5"),
      img("lo6"),
      img("lo7"),
      img("lo8"),
      img("lo9"),
    ],
  },

  /* ---------------------------------------------------------------- */
  /* STAGE 3 — PERSONAL INTERROGATION                                  */
  /* ---------------------------------------------------------------- */
  {
    id: "text-breathe",
    stage: 3,
    chrome: "intimate",
    type: "text-captcha",
    prompt: "Type the word below to continue.",
    answer: "breathe",
    display: "bReathe",
    hint: "Take your time.",
    progressLabel: "Almost there",
  },
  {
    id: "how-human",
    stage: 3,
    chrome: "intimate",
    type: "slider",
    prompt: "How human do you feel right now?",
    subPrompt: "Be honest. No one is grading this. (We are recording it.)",
    leftLabel: "a machine",
    rightLabel: "completely human",
    recordKey: "how-human",
    recordQuestion: "How human do you feel right now?",
  },
  {
    id: "last-cry",
    stage: 3,
    chrome: "intimate",
    type: "choice",
    prompt: "When did you last cry?",
    subPrompt: "Select the closest answer.",
    recordKey: "last-cry",
    recordQuestion: "When did you last cry?",
    options: [
      { id: "today", label: "Today" },
      { id: "week", label: "This week" },
      { id: "cant", label: "I can't remember" },
      { id: "now", label: "I'm close to it right now" },
    ],
  },
  {
    id: "last-lie",
    stage: 3,
    chrome: "intimate",
    type: "text-input",
    prompt: "Type the last thing you lied about.",
    subPrompt: "This is a routine security question.",
    placeholder: "I said I was fine when…",
    minLength: 4,
    recordKey: "last-lie",
    recordQuestion: "The last thing you lied about:",
    liveReactions: [
      "we're saving this.",
      "keep going.",
      "a machine could have written that.",
      "was that true, or was that easy?",
    ],
    buttonLabel: "Submit for review",
  },

  /* a first crack: the system pretends to fail */
  {
    id: "fail-1",
    stage: 3,
    chrome: "generic",
    type: "failure",
    title: "Verification inconclusive",
    lines: [
      "Your responses were logged, but our system could not confirm that they came from a human.",
      "Please complete a few additional checks.",
    ],
    buttonLabel: "Continue verification",
    glitchBump: 1,
  },

  /* ---------------------------------------------------------------- */
  /* STAGE 4 — ABSURD / IMPOSSIBLE PROOFS                              */
  /* ---------------------------------------------------------------- */
  {
    id: "reminds-home",
    stage: 4,
    chrome: "intimate",
    type: "image-grid",
    prompt: "that remind you of home",
    subPrompt: "None of these are your home. Choose anyway.",
    columns: 3,
    verifyMode: "any",
    recordKey: "home-tiles",
    tiles: [
      img("ho1"),
      img("ho2"),
      img("ho3"),
      img("ho4"),
      img("ho5"),
      img("ho6"),
      img("ho7"),
      img("ho8"),
      img("ho9"),
    ],
  },
  {
    id: "saddest-image",
    stage: 4,
    chrome: "intimate",
    type: "image-grid",
    prompt: "Tap the one image that makes you saddest.",
    subPrompt: "Prove you can feel. Choose only one.",
    columns: 3,
    verifyMode: "any",
    recordKey: "saddest",
    buttonLabel: "That one",
    tiles: [
      img("sa1"),
      img("sa2"),
      img("sa3"),
      img("sa4"),
      img("sa5"),
      img("sa6"),
      img("sa7"),
      img("sa8"),
      img("sa9"),
    ],
  },
  {
    id: "audio-heartbeat",
    stage: 4,
    chrome: "intimate",
    type: "audio",
    prompt: "Listen and type what you hear.",
    subPrompt: "Turn your sound on.",
    soundLabel: "▶ audio: a heartbeat, slowing",
    answer: "heartbeat",
  },
  {
    id: "pulse-feel",
    stage: 4,
    chrome: "intimate",
    type: "pulse",
    prompt: "Click the dot the moment you feel something.",
    subPrompt: "We'll wait. Take as long as you need.",
  },

  /* ---------------------------------------------------------------- */
  /* STAGE 5 — THE SYSTEM DOUBTS YOU                                   */
  /* ---------------------------------------------------------------- */
  {
    id: "fail-2",
    stage: 5,
    chrome: "degraded",
    type: "failure",
    title: "THAT DIDN'T FEEL HUMAN ENOUGH",
    lines: [
      "We measured your hesitation. We measured your certainty. Neither convinced us.",
      "Anyone can click a dot. Anyone can type a word.",
      "Tell us something a machine could not.",
    ],
    buttonLabel: "Try to convince us",
    glitchBump: 2,
  },
  {
    id: "memory",
    stage: 5,
    chrome: "degraded",
    type: "text-input",
    prompt: "Describe a memory only you would have.",
    subPrompt: "Specific. Small. Real. Something no dataset contains.",
    placeholder: "The smell of…",
    multiline: true,
    minLength: 12,
    recordKey: "memory",
    recordQuestion: "A memory only you would have:",
    liveReactions: [
      "interesting.",
      "we've seen similar before.",
      "a language model could generate this.",
      "how do we know you didn't?",
      "how do you know you didn't?",
    ],
    buttonLabel: "Offer it up",
  },
  {
    id: "confession",
    stage: 5,
    chrome: "degraded",
    type: "confession",
    prompt: "Final human-likelihood assessment",
    recordKey: "confession",
    questions: [
      "Have you ever felt unseen?",
      "Do you perform a version of yourself online?",
      "Do you check if anyone noticed you?",
      "Are you tired of proving you exist?",
      "If no one was watching, would you still be you?",
    ],
  },
  {
    id: "fail-3",
    stage: 5,
    chrome: "degraded",
    type: "failure",
    title: "WE STILL CAN'T BE SURE",
    lines: [
      "We have your answers, your timing, your hesitations, your confessions.",
      "We have everything except the one thing that would prove you are real.",
      "We were never built to find it.",
    ],
    buttonLabel: "…",
    glitchBump: 1,
  },

  /* ---------------------------------------------------------------- */
  /* STAGE 6 — REVELATION                                              */
  /* ---------------------------------------------------------------- */
  {
    id: "before-reveal",
    stage: 6,
    chrome: "void",
    type: "message",
    tone: "glitch",
    lines: [
      "Stopping verification.",
      "There is nothing left to check.",
    ],
    buttonLabel: "See what we collected",
  },
  {
    id: "revelation",
    stage: 6,
    chrome: "void",
    type: "revelation",
  },
];
