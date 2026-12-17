"use client";

import GuidedLearningModule from "@/components/learn/GuidedLearningModule";
import {entry, sections, STORAGE_KEY} from "./catalog.mjs";
import {course, lessons, sources, teaching} from "./course.mjs";
import * as progressApi from "./progress.mjs";
import Rings,{SaturnCover} from "./Rings";

const moduleConfig = {
  entry, sections, lessons, teaching, course, sources,
  Cover: SaturnCover,
  narration: {rings: "/learn/saturn-rings/ring-composition.mp3"},
  film: {
    id: "9ATdg3OL-G0",
    title: "What Are Saturn’s Rings Made Of?",
    runtime: "1:09",
    prompt: "Watch how the bright bands resolve into separate pieces of ice. Then look for the moment the rings turn edge-on.",
    transcript: [
      "Saturn’s rings look like one solid sheet. But if you could get close enough, you’d see there’s no sheet at all.",
      "You’d see billions of separate pieces, made mostly of water ice, with some dust and rock mixed in. Some are smaller than a grain of sand. Others are as big as a house. And every piece is orbiting Saturn on its own.",
      "From far away, all those pieces blend into bright and dark bands. The wild part is how thin those bands are. In many places, the main rings are only about as thick as a three-story building is tall.",
      "That’s why, from the side, the rings almost disappear. Turn a little farther, and there they are again. Not a solid ring. Billions of pieces of ice going around the same planet."
]
  },
  storageKey: STORAGE_KEY,
  eyebrow: "Astronomy · 3–5 min",
  intro: "From here, Saturn looks wrapped in a ribbon. Fly closer, then look along its edge to see what a distant view hides.",
  coverAlt: "Saturn rotating with its rings",
  reviewTitle: "Saturn’s rings in review",
  footer: "Saturn’s rings",
  resources: [["Explore Saturn in 3D Studio", "/institute/3d-studio?model=saturn"]],
};

export default function SaturnJourney() {
  return <GuidedLearningModule module={moduleConfig} progressApi={progressApi} renderActivity={() => <Rings/>}/>;
}
