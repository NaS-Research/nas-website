import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{createHash}from'node:crypto';import{modelPreviewStills}from'../src/lib/anatomy-release-preview/model-preview-stills.mjs';import{articleModelAssets}from'../src/lib/anatomy-release-preview/interactive-model.mjs';
const source=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
import { articleHeaderDate } from '../src/lib/articleHeaderDate.mjs';

test('publication dates belong to article headers, not library or related cards', () => {
  const page = source('src/app/research/[slug]/page.jsx');
  const library = source('src/components/research/ResearchLibrary.jsx');
  for (const template of [page, source('src/app/research/the-milky-way-collection/page.jsx')]) {
    assert.equal(template.match(/<PublicationDate /g)?.length, 1);
    assert(!template.includes('<time'));
  }
  for (const surface of [library, source('src/components/research/RelatedResearch.jsx'), source('src/app/research/projects/[slug]/page.jsx')]) {
    assert(!/<time\b|<PublicationDate\b/.test(surface));
    assert(!surface.includes('Web version') && !surface.includes('Public record updated'));
  }
  assert(!/\{item\.date(?:ISO)?\}/.test(library));
  assert(!page.includes('Web version') && !page.includes('Public record updated'));
  assert(page.includes('datePublished: item.publishedAt || item.dateISO'));
  assert(page.includes('version: item.version'));
  assert(!source('src/components/research/PublicationActions.jsx').includes('pdfVersion'));
  assert(library.includes('dateISO.localeCompare'));
});

test('article headers use the first publication day from December 1, never the revision date', () => {
  const now = new Date('2026-12-21T18:00:00Z');
  const item = {slug: 'example', title: 'Example', dateISO: '2026-12-01', updatedDateISO: '2026-12-20'};
  const date = fields => articleHeaderDate({...item, ...fields}, now);
  assert.deepEqual(date({}), {iso: '2026-12-01', label: 'December 1, 2026'});
  for (const dateISO of [undefined, '2026-11-30', '2026-12-32', '2027-02-29', '2026-12-22']) {
    assert.equal(date({dateISO}), null);
  }
  for (const flags of [{visibility: 'unlisted'}, {publicationStatus: 'draft'}, {status: 'scheduled'}, {listed: false}]) {
    assert.equal(date(flags), null);
  }
  const release = {...item, dateISO: '2026-12-21', publishedAt: '2026-12-21T19:00:00Z'};
  assert.equal(articleHeaderDate(release, now), null);
  assert.equal(articleHeaderDate(release, new Date(release.publishedAt)).label, 'December 21, 2026');
});
test('internal revision and noindex retained without visible preview/version label',()=>{const s=source('src/components/research/anatomy-release-preview/AnatomyStudioReleasePreview.jsx');assert(!s.includes('Private article preview'));assert(!s.includes('<time'));assert(s.includes('data-publication-version={article.version}'));assert(!s.includes('styles.demo'));assert(source('src/app/preview/introducing-anatomy-studio/page.jsx').includes('index:false,follow:false'));});
test('small reviewed posters retain exact original image and model hashes',()=>{assert.deepEqual(Object.keys(modelPreviewStills),articleModelAssets.map(a=>a.id));let total=0;for(const a of articleModelAssets){const p=modelPreviewStills[a.id],bytes=readFileSync(new URL('../public'+p.src,import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),p.sha256);assert.equal(p.capturedModelSHA256,a.sourceSHA256);assert.match(p.reviewedDecisionSHA256,/^[a-f0-9]{64}$/);assert(bytes.length<300000);total+=bytes.length;assert.equal(bytes.readUInt32BE(16),p.width);assert.equal(bytes.readUInt32BE(20),p.height);}assert(total<500000);});
test('silent progress hides technical sizes but preserves real failure/retry',()=>{const s=source('src/components/research/anatomy-release-preview/ArticleInteractiveModel.jsx');assert(!s.includes('modelPayloadLabel'));assert(!s.includes('status.total'));assert(s.includes('className={styles.srOnly} role="status"'));assert(s.includes('eligible&&failed'));assert(s.includes('role="alert"'));assert(s.includes('Try again'));assert(s.includes('poster&&!ready&&!failed'));assert(s.includes("status.status==='ready'&&status.frameReady===true"));});
test('poster dismissal follows renderer frame and is cancelled on unmount',()=>{const s=source('src/components/research/anatomy-release-preview/ArticleModelRuntime.jsx');assert(s.includes('const reportView=useCallback(view=>'));assert(s.includes("onStatus?.({status:'ready',frameReady:true})"));assert(s.includes('requestAnimationFrame'));assert(s.includes('if(!disposed.current)'));assert(s.includes('cancelAnimationFrame(presentationFrame.current)'));assert(s.includes('autoRotate={false}'));});
test('surroundings/inactive cards use black and genuine model stills',()=>{assert(source('src/components/research/anatomy-release-preview/release.module.css').includes('.slideImage,.assetPending,.catalogFallback{background:#000}'));assert(source('src/components/research/anatomy-release-preview/ModelImageDeck.jsx').includes('slide.interactiveAsset&&modelPreviewStill(slide.id)'));});
test('confirmed eye/lungs use a staggered asymmetric grid before the quote',()=>{const css=source('src/components/research/anatomy-release-preview/editorial-stills.module.css');assert(css.includes('1.8fr'));assert(css.includes('figure:last-child{margin-top:25%}'));assert(css.includes('width:78%'));assert(source('src/lib/anatomy-release-preview/editorial-media.mjs').includes("['eyeball','lungs']"));const c=source('src/components/research/anatomy-release-preview/AnatomyStudioReleasePreview.jsx');assert(c.indexOf('<ModelEditorialStills')<c.indexOf('className={styles.perspective}'));});
