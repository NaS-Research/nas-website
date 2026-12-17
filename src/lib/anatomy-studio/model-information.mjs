import entries from './model-information-records.mjs';
import {validateStudioModelInformation} from './model-information-schema.mjs';
export const STUDIO_MODEL_INFORMATION=validateStudioModelInformation(entries);
