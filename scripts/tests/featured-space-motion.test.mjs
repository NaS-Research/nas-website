import test from 'node:test';
import assert from 'node:assert/strict';
import {Group, PerspectiveCamera, Vector3} from 'three';
import {HOME_MODEL_ROSTER} from '../../src/lib/anatomy-studio/home-model-roster.mjs';
import {INSTITUTE_MODEL_ROSTER} from '../../src/lib/anatomy-studio/institute-model-roster.mjs';
import {hasFeaturedMotion, watchFeaturedMotion} from '../../src/lib/anatomy-studio/featured-motion.mjs';
import {solarMotionDelta} from '../../src/lib/anatomy-studio/solar-motion.mjs';

function fixture() {
  const target = () => {
    const events = new Map();
    return {
      addEventListener: (type, fn) => events.set(type,fn),
      removeEventListener: (type, fn) => { if (events.get(type) === fn) events.delete(type); },
      fire: (type, pointerId, key) => events.get(type)?.({pointerId,key}),
      count: () => events.size,
    };
  };
  const host = target(), doc = target(), element = {...target(),ownerDocument:doc};
  let now = 0, timer, intersect, speed;
  Object.assign(host, {
    performance: {now: () => now},
    IntersectionObserver: class {
      constructor(fn) { intersect = isIntersecting => fn([{isIntersecting}]); }
      observe(node) { assert.equal(node,element); }
      disconnect() { intersect = null; }
    },
    setTimeout(fn, ms) { assert.equal(timer,undefined); timer = {fn, at:now+ms}; return 1; },
    clearTimeout() { timer = undefined; },
  });
  const dispose = watchFeaturedMotion(element, fn => { speed = fn; }, host);
  return {
    host, doc, element, intersect, gain: (...args) => speed?.(...args) ?? 0,
    tick(ms) {
      const end = now + ms;
      if (timer && timer.at <= end) {
        now = timer.at;
        timer.fn();
        timer = undefined;
      }
      now = end;
    },
    dispose() {
      dispose();
      assert.equal(host.count()+element.count()+doc.count(),0);
      assert.ok(!timer && !intersect && !speed);
    },
  };
}

test('no motion while loading offscreen, hidden, interacting, or after cleanup', () => {
  const f = fixture();
  f.tick(3000);
  assert.equal(f.gain(),0);
  f.intersect(true);
  f.tick(1650);
  assert.equal(f.gain(),1);
  f.element.fire('pointerdown',1);
  f.element.fire('pointerdown',2);
  f.host.fire('pointerup',1);
  f.tick(3000);
  assert.equal(f.gain(),0);
  f.host.fire('pointercancel',2);
  f.tick(1050);
  assert.equal(f.gain(),.5);
  f.element.fire('keydown',null,'ArrowLeft');
  f.tick(449);
  f.element.fire('wheel');
  f.tick(449);
  assert.equal(f.gain(),0);
  f.tick(1201);
  assert.equal(f.gain(),1);
  f.intersect(false);
  f.tick(60000);
  assert.equal(f.gain(),0);
  f.intersect(true);
  f.doc.hidden = true;
  f.doc.fire('visibilitychange');
  f.tick(60000);
  assert.equal(f.gain(),0);
  f.doc.hidden = false;
  f.doc.fire('visibilitychange');
  f.tick(1650);
  assert.equal(f.gain(),1);
  f.element.fire('pointerdown',3);
  f.element.fire('lostpointercapture',3);
  f.dispose();
});

for (const [page,models] of [['home',HOME_MODEL_ROSTER],['institute',INSTITUTE_MODEL_ROSTER]]) {
  test(page+' respects the published profiles, with no generic spin for special scenes', () => {
    const special = [];
    for (const {asset} of models) {
      assert.equal(hasFeaturedMotion(asset),asset.astronomy,asset.id);
      if (asset.astronomy && !asset.viewProfile.solarMotion) special.push(asset.id);
    }
    assert.deepEqual(special.sort(),['active-comet','milky-way','sagittarius-a']);
    assert.equal(hasFeaturedMotion({astronomy:true,viewProfile:{}}),false);
  });
  test(page+' preserves the authored world pole and user pose across idle and resume', () => {
    for (const {asset} of models.filter(m => m.asset.viewProfile?.solarMotion)) {
      const f = fixture(), p = asset.viewProfile;
      const camera = new PerspectiveCamera(), parent = new Group(), body = new Group();
      parent.add(body);
      if (p.modelTilt) parent.rotation.set(...p.modelTilt);
      const axis = new Vector3(...(p.targetSpinAxis ?? p.spinAxis)).normalize();
      const pole = () => axis.clone().transformDirection(body.matrixWorld);
      parent.updateMatrixWorld();
      const initial = pole();
      f.intersect(true);
      f.tick(1650);
      f.element.fire('pointerdown',1);
      camera.position.set(3,1,5);
      f.tick(5000);
      assert.equal(f.gain(),0);
      f.host.fire('pointerup',1);
      f.tick(450);
      for (const expected of [0,.15625,.5,.84375,1,1]) {
        assert.equal(f.gain(),expected);
        const step = solarMotionDelta(p.solarMotion.hours,p.spinDirection??1,.02,f.gain());
        const before = camera.position.clone();
        body.rotateOnAxis(axis,step.bodyRadians);
        parent.updateMatrixWorld();
        camera.position.applyAxisAngle(camera.up,step.cameraRadians);
        assert.ok(initial.distanceTo(pole()) < 1e-10,asset.id);
        assert.ok(Math.abs(step.cameraRadians - expected*.02*Math.PI/300)<1e-12);
        assert.ok(expected ? before.distanceTo(camera.position)>0 : before.equals(camera.position));
        assert.equal(Math.sign(step.bodyRadians), expected ? (p.spinDirection??1) : Math.sign(0*(p.spinDirection??1)));
        f.tick(300);
      }
      f.dispose();
    }
  });
}

for (const models of [HOME_MODEL_ROSTER, INSTITUTE_MODEL_ROSTER]) {
  const name = models === HOME_MODEL_ROSTER ? 'home' : 'institute';
  test(name+' eases from a repeated drag to the exact authored opening before restarting', () => {
    for (const {asset} of models.filter(m => m.asset.astronomy && m.asset.viewProfile.openingDirection)) {
      const f = fixture(), p = asset.viewProfile;
      const camera = new PerspectiveCamera(), orbit = {target:new Vector3(1,-1,2)};
      if (p.openingFrame) camera.up.fromArray(p.openingFrame.up);
      const direction = new Vector3(...p.openingDirection).normalize();
      const sample = () => f.gain(camera,orbit,p.openingDirection,1/60);
      const offset = () => camera.position.clone().sub(orbit.target);
      f.intersect(true);
      f.tick(1950);
      assert.equal(sample(),1);
      for (const pointer of [1,2]) {
        f.element.fire('pointerdown',pointer);
        camera.position.copy(orbit.target).add(new Vector3(pointer,-2,-3).setLength(6));
        const dragged = camera.position.clone();
        f.tick(6000);
        assert.equal(sample(),0);
        f.host.fire('pointerup',pointer);
        f.tick(449);
        assert.equal(sample(),0);
        assert.ok(camera.position.equals(dragged));
        f.tick(1);
        for(let i=0;i<15;i++) {
          assert.equal(sample(),0);
          f.tick(1000/60);
        }
        assert.ok(camera.position.distanceTo(dragged)>1e-6);
      }
      f.intersect(false);
      const frozen = camera.position.clone();
      f.tick(60000);
      assert.equal(sample(),0);
      assert.ok(camera.position.equals(frozen));
      f.intersect(true);
      f.tick(450);
      let gain=0;
      for (let i=0;i<230 && !gain;i++) {
        const last=offset();
        gain=sample();
        assert.ok(last.angleTo(offset())<.045,asset.id);
        assert.ok(Math.abs(offset().length()-6)<1e-10);
        f.tick(1000/60);
      }
      assert.ok(gain>0 && gain<.01);
      assert.ok(offset().normalize().distanceTo(direction)<1e-9,asset.id);
      f.tick(1200);
      assert.equal(sample(),1);
      f.dispose();
    }
  });
}
