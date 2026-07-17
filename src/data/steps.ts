import type { Step, Tile } from "../types";
import { flickr, picsum } from "./images";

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

let lock = 1000;
const t = (keywords: string, alt: string, correct = false): Tile => ({
  src: flickr(keywords, lock++),
  alt,
  correct,
});
const abstract = (alt: string, correct = false): Tile => ({
  src: picsum(lock++),
  alt,
  correct,
});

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
      t("traffic,light", "traffic light", true),
      t("street,road", "empty street"),
      t("traffic,light,city", "traffic light", true),
      t("car,road", "parked car"),
      t("traffic,signal", "traffic signal", true),
      t("building,city", "office building"),
      t("crosswalk,street", "crosswalk"),
      t("traffic,light,night", "traffic light", true),
      t("tree,park", "park tree"),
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
      t("crosswalk", "crosswalk", true),
      t("bus,city", "city bus"),
      t("crosswalk,people", "crosswalk", true),
      t("bicycle,street", "bicycle"),
      t("zebra,crossing", "zebra crossing", true),
      t("shop,store", "storefront"),
      t("crosswalk,road", "crosswalk", true),
      t("streetlight", "street light"),
      t("sidewalk", "sidewalk"),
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
      t("mannequin", "shop mannequin"),
      t("statue,marble", "marble statue"),
      t("portrait,face", "a face"),
      t("doll,porcelain", "porcelain doll"),
      t("wax,museum", "wax figure"),
      t("portrait,person", "a face"),
      t("robot,android", "android"),
      t("crowd,blurred", "blurred crowd"),
      t("reflection,mirror", "a reflection"),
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
      t("fireplace", "a fireplace"),
      t("snow,cold", "snow"),
      t("sunlight,window", "sunlight through a window"),
      t("hospital,hallway", "empty hallway"),
      t("blanket,bed", "a bed"),
      t("neon,night", "neon at night"),
      t("coffee,morning", "morning coffee"),
      t("parking,lot", "a parking lot"),
      t("hands,holding", "held hands"),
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
      t("person,window,rain", "figure at a window"),
      t("party,crowd", "a crowd"),
      t("empty,bench", "an empty bench"),
      t("phone,night,person", "someone on a phone"),
      t("beach,sunset,alone", "someone at the shore"),
      t("subway,commute", "a commuter"),
      t("dinner,table,one", "a table set for one"),
      t("city,lights,window", "a lit window"),
      abstract("static"),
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
      t("kitchen,old", "a kitchen"),
      t("suburb,street", "a street"),
      t("window,curtain", "a window"),
      t("staircase,house", "a staircase"),
      t("garden,backyard", "a backyard"),
      t("apartment,city", "an apartment"),
      t("field,countryside", "an open field"),
      t("door,entrance", "a front door"),
      abstract("nowhere"),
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
      t("balloon,sky", "a balloon"),
      t("empty,swing", "an empty swing"),
      t("old,photograph", "an old photo"),
      t("goodbye,station", "a train station"),
      t("wilted,flower", "a wilting flower"),
      t("phone,unanswered", "a phone"),
      t("hospital,window", "a window"),
      t("shoes,child", "small shoes"),
      t("empty,chair", "an empty chair"),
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
