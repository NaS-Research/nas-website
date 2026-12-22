"use client";
import GuidedLearningModule from "@/components/learn/GuidedLearningModule";
import {entry,sections,STORAGE_KEY} from "./catalog.mjs";
import {course,lessons,sources,teaching} from "./course.mjs";
import * as progressApi from "./progress.mjs";
import Activity from "./Activity";

import LipidModel from "./LipidModel";
const moduleConfig={
 Cover:LipidModel,
 narration: Object.fromEntries(sections.map(id => [id, `/learn/lipoproteins/${id}.mp3`])),
 entry,sections,lessons,teaching,course,sources,storageKey:STORAGE_KEY,
 eyebrow:"Biochemistry · 25–35 min",
 intro:"Follow the fat in a meal from the intestine into blood. Then trace a second route from the liver and see why two samples with equal LDL cholesterol can hold different numbers of particles.",
 coverAlt:"Cross section of a lipoprotein with a phospholipid coat and oily core",
 reviewTitle:"Lipoproteins in review",footer:"Lipid transport",
 resources:[["Review digestion in the saliva module","/institute/saliva"]]
};
export default function LipidJourney(){
 return <GuidedLearningModule module={moduleConfig} progressApi={progressApi} renderActivity={id=><Activity key={id} index={sections.indexOf(id)}/>}/>;
}
