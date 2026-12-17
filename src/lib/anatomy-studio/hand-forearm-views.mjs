// Two individually approved assets, one public library subject. Preserve the
// original URLs so old shares still open in the edition the visitor expects.
export const HAND_FOREARM_ID='hand-and-forearm';
export const WRIST_CUTAWAY_ID='human-wrist-cutaway';
export const HAND_FOREARM_VIEWS=Object.freeze([
 Object.freeze({id:HAND_FOREARM_ID,label:'Intact'}),
 Object.freeze({id:WRIST_CUTAWAY_ID,label:'Cutaway'}),
]);
export const HAND_FOREARM_SEARCH=Object.freeze(['wrist','wrist cutaway','intact hand','distal forearm','palm','surface anatomy']);
export function handForearmView(id) {
 return HAND_FOREARM_VIEWS.find(view=>view.id===id)??null;
}
export function studioLibraryId(id) {
 return handForearmView(id)?HAND_FOREARM_ID:id;
}
export function studioPublicLibraryModels(models) {
 const ids=new Set(models.map(model=>model.id));
 return ids.has(HAND_FOREARM_ID)&&ids.has(WRIST_CUTAWAY_ID)
  ? models.filter(model=>model.id!==WRIST_CUTAWAY_ID)
  : models;
}
