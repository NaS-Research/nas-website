const origin='https://d2jscton1nmbq9.cloudfront.net';
const asset=(sha,bytes,file,type)=>Object.freeze({
 sha,bytes,type,key:`models/active-comet/${sha}/${file}`,
 url:`${origin}/models/active-comet/${sha}/${file}`,
});
export const ACTIVE_COMET_NUCLEUS=asset('b587075c804bf965e34dad9508d6294639f6df56a8e018e30f36b2c48efae81a',2326328,'web.glb','model/gltf-binary');
export const ACTIVE_COMET_VOLUME=asset('042b6c9a6ad450f7fad8527d00b9174c4b61291ddfc4852f1c213798fe82b518',8847360,'volume.rgb','application/octet-stream');
export const ACTIVE_COMET_POSTER=asset('eaf78a6fe9e8e481c8d069f57aef7b0978ab36b5bda40b520e3f24dcb2ee5aab',627001,'poster.jpg','image/jpeg');
export const ACTIVE_COMET_MODEL_PATH='/studio/anatomy/nas/active-comet-b587075c804bf965.glb';

// Retain the original public volume for limited GPUs, reduced-data and fallback.
export const ACTIVE_COMET_VOLUME_HD=asset('c2c6ad43b95d646ea63d5d1781793fd87b43e9ae559b4cb23cdacf6820fda71d',26320896,'volume.rgb','application/octet-stream');
