import {HOME_MODEL_ROSTER} from './home-model-roster.mjs';
import {REGIONS} from './regions.mjs';

// Give visitors who browse both pages two different subjects each day.
const offset = Math.floor(HOME_MODEL_ROSTER.length / 2);
export const INSTITUTE_MODEL_ROSTER = HOME_MODEL_ROSTER.slice(offset).concat(HOME_MODEL_ROSTER.slice(0,offset))
  .map(model => ({...model, regions:REGIONS[model.id] ?? []}));
