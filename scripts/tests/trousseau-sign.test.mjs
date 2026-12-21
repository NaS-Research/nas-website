import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';

import {directoryHref, findClinicalExamples, getClinicalExample} from '../../src/app/institute/clinical-signs/public-study/directory.mjs';
import {libraryRelations} from '../../src/lib/clinical-relations/library.mjs';
import {signPreviews} from '../../src/lib/member/clinical-previews.mjs';

const id = 'trousseau-sign-of-latent-tetany';
const sign = getClinicalExample(id);
const key = 'sign:' + id;

test('the reviewed sign is searchable, linked both ways and distinct from Institute previews', () => {
  assert.equal(sign.media.type, 'arm-study');
  assert.deepEqual(findClinicalExamples('Trousseau', {area:'Hand'}).map(item=>item.id), [id]);
  const graph = libraryRelations();
  assert.equal(graph.href('condition:hypocalcemia','sign',id), directoryHref({},id));
  assert.equal(graph.href(key,'condition','hypocalcemia'), '/institute/conditions-library/hypocalcemia');
  assert.equal(graph.queue().some(item=>item.key===key), false);
  assert.equal(signPreviews().some(item=>item.id===id), false);
});

test('Trousseau includes the clinical case, posture and endocrine references', () => {
  for(const ref of ['PMC3091937','PMC7198088','PMC10118685']) {
    assert.ok(sign.sources.some(src=>src.href.includes(ref)), ref);
  }
});

test('guided playback pairs the approved v05 clip with its 120 frames of joint projections', () => {
  const media = sign.media;
  const bytes = url => readFileSync(new URL('../../public'+url, import.meta.url));
  for (const src of [media.cover,media.poster,...media.views.map(v=>v.asset)]) {
    assert.ok(bytes(src).length > 0);
  }
  assert.equal(createHash('sha256').update(bytes(media.clip)).digest('hex'),
    '1987770a5fd8c0cbc0302a8adacdaf0dcd8c09cc002ca0fc17e358cddb4e0b44');
  const frames = JSON.parse(readFileSync(new URL('../../src/app/institute/clinical-signs/public-study/posture-tracks.json', import.meta.url)));
  assert.equal(frames.length, 120);
  for (const joint of ['wrist','knuckle','finger','thumb']) {
    assert.notDeepEqual(frames[0][joint],frames.at(-1)[joint]);
    for(const frame of frames) {
      const [x,y] = frame[joint];
      assert.ok(x>=0 && x<640 && y>=0 && y<360);
    }
  }
});
