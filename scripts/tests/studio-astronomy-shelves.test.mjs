import assert from 'node:assert/strict';
import test from 'node:test';
import {PUBLIC_STUDIO_MODELS} from '../../src/lib/anatomy-studio/public-registry.mjs';
import {astronomyMoonParent, studioAstronomyShelves} from '../../src/lib/anatomy-studio/astronomy-shelves.mjs';
import {getNextChicagoMidnight, watchChicagoDay} from '../../src/lib/anatomy-studio/model-of-the-day.mjs';

const models = PUBLIC_STUDIO_MODELS.filter(model=>model.taxonomy?.collection==='astronomy');
const coverIds = now=>studioAstronomyShelves(models,now).map(shelf=>shelf.cover?.id);

test('Astronomy shelves use curated order and only include registered models',()=>{
 const shelves=studioAstronomyShelves(models,new Date('2026-12-16T12:00:00Z'));
 const byId=Object.fromEntries(shelves.map(shelf=>[shelf.id,shelf]));
 assert.deepEqual(shelves.map(({label})=>label),['Galaxies','Black Holes','Stars','Planets','Moons','Dwarf Planets','Asteroids','Comets']);
 assert.deepEqual(byId.planets.entries.map(({id})=>id),['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune']);
 assert.deepEqual(byId.moons.entries.map(model=>[model.id,astronomyMoonParent(model)]),[['moon','Earth'],['io','Jupiter'],['europa','Jupiter'],['ganymede','Jupiter'],['callisto','Jupiter'],['titan','Saturn'],['enceladus','Saturn'],['triton','Neptune'],['charon','Pluto']]);
 assert.deepEqual(byId['dwarf-planets'].entries.map(({id})=>id),['ceres','pluto']);
 assert.deepEqual(byId['small-bodies'].entries.map(({id})=>id),['bennu','vesta']);
 assert.deepEqual(byId.comets.entries.map(({id})=>id),['active-comet']);
 assert.equal(byId.comets.cover.id,'active-comet');
 assert.deepEqual(byId.galaxies.entries.map(({id})=>id),['milky-way']);
 assert.equal(byId.galaxies.cover.id,'milky-way');
 assert.deepEqual(shelves.flatMap(({entries})=>entries.map(({id})=>id)).sort(),models.map(({id})=>id).sort());
 assert.deepEqual(studioAstronomyShelves(models.filter(({id})=>id==='europa')).map(({id,cover})=>[id,cover.id]),[['moons','europa']]);
 assert.deepEqual(studioAstronomyShelves([]),[]);
});

test('Initial Chicago date rotates covers exactly once per day across DST',()=>{
 for(const [previous,current,next] of [
  ['2027-03-14T05:59:59.999Z','2027-03-14T06:00:00Z','2027-03-15T05:00:00Z'],
  ['2027-11-07T04:59:59.999Z','2027-11-07T05:00:00Z','2027-11-08T06:00:00Z'],
 ]){
  const before=coverIds(new Date(previous));
  const after=coverIds(new Date(current));
  assert.equal(getNextChicagoMidnight(new Date(previous)),Date.parse(current));
  assert.equal(getNextChicagoMidnight(new Date(current)),Date.parse(next));
  assert.deepEqual(after,coverIds(new Date(Date.parse(next)-1)));
  for(const index of [3,4,5,6]) assert.notEqual(before[index],after[index]);
  assert.equal(before[0],after[0]);
  assert.equal(before[1],after[1]);
  assert.equal(before[2],after[2]);
 }
});

test('An already-open tab updates at Chicago midnight and unsubscribes cleanly',t=>{
 t.mock.timers.enable({apis:['Date','setTimeout'],now:new Date('2027-11-07T04:59:59.990Z')});
 const priorWindow=globalThis.window;
 const priorDocument=globalThis.document;
 globalThis.window={setTimeout,clearTimeout};
 globalThis.document=new EventTarget();
 try{
  const seen=[];
  const stop=watchChicagoDay(now=>seen.push(coverIds(now)));
  assert.equal(seen.length,1);
  t.mock.timers.tick(9);
  assert.equal(seen.length,1);
  t.mock.timers.tick(1);
  assert.equal(seen.length,2);
  assert.notEqual(seen[0][3],seen[1][3]);
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(seen.length,2);
  stop();
  t.mock.timers.tick(26*60*60*1000);
  assert.equal(seen.length,2);
 }finally{
  globalThis.window=priorWindow;
  globalThis.document=priorDocument;
 }
});
