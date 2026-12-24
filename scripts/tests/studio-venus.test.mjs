import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {Group, Vector3, MathUtils} from 'three';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {approvedCdnEntry} from '../../src/lib/anatomy-studio/model-cdn.mjs';
import {STUDIO_LIBRARY_THUMBNAILS} from '../../src/lib/anatomy-studio/studio-library-thumbnails.mjs';

const venus = PUBLIC_STUDIO_MODELS.find(({id}) => id === 'venus');
const location = {protocol:'https:',hostname:'nasresearch.bio',origin:'https://nasresearch.bio'};

test('Venus catalog delivery is unique, valid and uses the shared astronomy viewer', () => {
 assert.equal(PUBLIC_STUDIO_MODELS.filter(({id}) => id === 'venus').length, 1);
 assert.equal(venus.taxonomy.collection, 'astronomy');
 assert.equal(venus.taxonomy.subcollection, 'Planet');
 assert.equal(venus.lighting, 'planet-sunlight');
 const entry = approvedCdnEntry(venus, new URL(venus.deliveryURL, location.origin), location);
 assert.equal(entry.sha, venus.sourceSHA256);
 assert.equal(entry.bytes, venus.bytes);
 assert.equal(entry.key, `models/venus/${venus.sourceSHA256}/web.glb`);
 assert.match(STUDIO_LIBRARY_THUMBNAILS.venus, /^\/studio\/anatomy\/library-thumbnails\/venus-[a-f0-9]{16}\.webp$/);
 assert.ok(readFileSync(new URL('../../public'+STUDIO_LIBRARY_THUMBNAILS.venus,import.meta.url)).length);
 for (const id of ['human-wrist-cutaway','lungs','milky-way','sagittarius-a']) {
  assert.equal(PUBLIC_STUDIO_MODELS.find(m => m.id===id).viewProfile?.spinAxis, undefined);
 }
});

test('Rotate is retrograde with a fixed tilted axis and Recenter restores the unrotated pose', () => {
 const {spinAxis, spinDirection, modelTilt, openingDirection, naturalSunPosition} = venus.viewProfile;
 assert.equal(modelTilt, undefined, 'the GLB already contains the tilt');
 assert.equal(spinDirection,-1);
 const axis = new Vector3(...spinAxis);
 assert.ok(Math.abs(axis.length()-1) < 1e-8);
 const spinPole = axis.clone().multiplyScalar(spinDirection);
 assert.ok(Math.abs(MathUtils.radToDeg(spinPole.angleTo(new Vector3(0,1,0)))-177.36) < 1e-8);
 const phase = new Vector3(...openingDirection).angleTo(new Vector3(...naturalSunPosition));
 assert.ok(phase > .5 && phase < 1.5, 'opening Natural view shows the shaded limb');
 const subject = new Group();
 subject.rotateOnAxis(axis,.0628 * .05 * spinDirection);
 assert.ok(new Vector3(0,0,1).applyQuaternion(subject.quaternion).x < 0);
 assert.ok(axis.distanceTo(axis.clone().applyQuaternion(subject.quaternion)) < 1e-8);
 subject.quaternion.identity();
 assert.deepEqual(subject.quaternion.toArray(),[0,0,0,1]);
 const viewer=readFileSync(new URL('../../src/components/anatomy-studio/StudioViewport.jsx',import.meta.url),'utf8');
 const controls=readFileSync(new URL('../../src/components/anatomy-studio/StudioReview.jsx',import.meta.url),'utf8');
 assert.match(viewer,/subject\.current\.rotateOnAxis\(spinAxis,bodyRadians/);
 assert.match(viewer,/if\(spinAxis\)subject\.current\.quaternion\.identity\(\)/);
 assert.match(controls,/if\(organ\.viewProfile\?\.spinAxis\)setRotationOverride\(false\)/);
});
