// The full Studio model and the article study share a +Y galactic disk normal.
export const MILKY_WAY_EDGE_VIEW='edge-on';
export const MILKY_WAY_EDGE_CAMERA=Object.freeze({az:22,elev:1});
export const MILKY_WAY_EDGE_HREF='/institute/3d-studio?model=milky-way&view='+MILKY_WAY_EDGE_VIEW;
export const MILKY_WAY_EDGE_POSTER='/research/the-milky-way-collection/milky-way-edge.webp';
const radians=degrees=>degrees*Math.PI/180;
const az=radians(MILKY_WAY_EDGE_CAMERA.az),elev=radians(MILKY_WAY_EDGE_CAMERA.elev);
const openingDirection=Object.freeze([
 Math.sin(az)*Math.cos(elev),Math.sin(elev),Math.cos(az)*Math.cos(elev),
]);

export function studioMilkyWayEdgeProfile(modelId, view, viewProfile) {
 if(modelId!=='milky-way'||view!==MILKY_WAY_EDGE_VIEW||!viewProfile?.volumetricGalaxy)return null;
 return {...viewProfile,openingDirection};
}
