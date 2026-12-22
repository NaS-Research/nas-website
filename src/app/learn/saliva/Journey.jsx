"use client";

import GuidedLearningModule from "@/components/learn/GuidedLearningModule";
import {entry, sections, STORAGE_KEY} from "./catalog.mjs";
import {course, film, lessons, sources, teaching} from "./course.mjs";
import {AcinusExplorer, BiteCase, DuctComparison, GlandMap} from "./Activities";
import * as progressApi from "./progress.mjs";

const moduleConfig = {
  entry, sections, lessons, teaching, course, sources, film,
  narration: {
    "glands-and-signals": "/learn/saliva/glands-and-signals-c368b12050.mp3",
    "acinus-and-duct": "/learn/saliva/acinus-and-duct-14d8a394b4.mp3",
    "duct-modification": "/learn/saliva/duct-modification-d9fb420eb1.mp3",
    "applied-case": "/learn/saliva/applied-case-5897ebffd0.mp3",
  },
  storageKey: STORAGE_KEY,
  eyebrow: "Digestive physiology · 20–30 min",
  intro: "Why can just thinking about a lemon make your mouth water? Follow one stream of saliva as your nerves set the glands to work and the ducts prepare the fluid for its jobs in the mouth.",
  coverAlt: "Side profile with a cutaway showing three major salivary glands",
  reviewTitle: "Saliva in review.",
  footer: "Saliva module",
  resources: [
    ["Parotid acinus and duct in Anatomy Studio", "/institute/3d-studio?model=parotid-acinus-and-duct-cutaway"],
    ["Taste bud in Anatomy Studio", "/institute/3d-studio?model=taste-bud-cutaway"],
  ],
};

export default function SalivaJourney({model}) {
  function renderActivity(id) {
    if (id === sections[0]) return <GlandMap/>;
    if (id === sections[1]) return <AcinusExplorer model={model} poster="/studio/anatomy/discovery-previews/parotid-acinus-and-duct-cutaway-76570beae1789582-640.webp"/>;
    if (id === sections[2]) return <DuctComparison/>;
    return <BiteCase/>;
  }
  return <GuidedLearningModule module={moduleConfig} progressApi={progressApi} renderActivity={renderActivity}/>;
}
