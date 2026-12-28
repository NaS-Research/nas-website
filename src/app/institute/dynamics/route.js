// Dynamics owns its full viewport and query-string navigation. Serve the library
// and both experiences as one static document, with no member or session data.
export const dynamic = "force-static";

export function GET() {
  return new Response(documentHTML, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

const documentHTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="Explore dopamine pathways in the brain and trace one heartbeat through the heart’s electrical system with interactive 3D anatomy.">
<link rel="canonical" href="https://nasresearch.bio/institute/dynamics">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#0b0b0b">
<title>NaS Dynamics · Body systems</title>
<link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/dynamics/v6/style.css">
<link rel="stylesheet" href="/dynamics/v6/library.css">
<script type="module" src="/dynamics/v6/library.js"></script>
</head>
<body>
<header>
 <a class="wordmark" href="/institute" aria-label="Return to NaS Institute"><b>NaS</b> Dynamics</a><nav aria-label="Main"><a id="home" href="/institute/dynamics">Library</a></nav>
 <div class="utility"><button hidden id="sources"><i data-icon="book"></i>Sources</button></div>
</header>
<div id="mount"></div>
<template id="brainTemplate">
<main>
<section class="stage" aria-label="Interactive brain">
 <div class="stageHead">
  <div><div class="eyebrow">Neural circuits</div><h1>Dopamine pathways</h1></div>
  <div class="views"><div class="switch" aria-label="Viewpoint" role="group"><button data-view="side" aria-pressed="true">Side</button><button data-view="front" aria-pressed="false">Front</button><button data-view="top" aria-pressed="false">Top</button></div>
   <button id="cut" aria-label="Cutaway" aria-pressed="false" aria-describedby="cut-note" title="Reveal the deep structures"><svg width="17" height="17" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="10" cy="10" r="8"/><path d="M10 2v16M10 5h6m-6 3h7m-7 3h8m-8 3h7"/></svg>Cutaway</button></div>
   <span id="cut-note" class="sr-only">Switch to a separate MRI reconstruction to see the left caudate, putamen, nucleus accumbens, brainstem and cerebellum.</span>
 </div>
 <div id="viewport">
  <div id="drag" tabindex="0" role="group" aria-label="Rotate brain" aria-describedby="gesture">
    <canvas id="mesh" aria-hidden="true"></canvas><canvas id="drawing" aria-hidden="true"></canvas>
  </div>
  <div id="labels"></div>
  <div id="loader" role="status">Loading brain…</div>
 </div>
 <div class="stageFoot">
  <span class="gesture" id="gesture"><i data-icon="move"></i><span>Drag to rotate<span class="desktop"> or use arrow keys</span></span></span>
  <span class="modelKey"><span id="surfaceSource" role="status"></span><span> · Schematic paths</span></span>
  <div class="tools">
    <button id="spin" aria-label="Auto-rotate" title="Auto-rotate" aria-pressed="false"><i data-icon="orbit"></i></button>
    <button id="out" aria-label="Zoom out" title="Zoom out"><i data-icon="minus"></i></button>
    <button id="in" aria-label="Zoom in" title="Zoom in"><i data-icon="plus"></i></button>
    <button id="reset" aria-label="Reset view" title="Reset view"><i data-icon="reset"></i></button>
  </div>
 </div>
</section>
<aside aria-label="Pathway controls">
 <div class="tray">
 <section class="modes">
   <div class="row"><h2>Compare pathways</h2><button id="both">Show both</button></div>
   <div id="pairs" role="group" aria-label="Compare pathways">
    <button data-pair="overview" aria-pressed="true" aria-controls="layers detail">Overview</button>
    <button data-pair="vta" aria-pressed="false" aria-controls="layers detail">From VTA</button>
    <button data-pair="striatum" aria-pressed="false" aria-controls="layers detail">Striatum</button>
   </div>
   <div id="layers"></div>
 </section>
 <section id="inspection">
   <div class="row"><div class="eyebrow" id="type">Explore</div><button id="deselect" hidden aria-label="Clear selection"><i data-icon="close"></i></button></div>
   <div id="detail" aria-live="polite"><h2>From the midbrain</h2><p>Trace two dopamine pathways from the midbrain. Choose a label to explore a region or open Cutaway to look inside.</p></div>
   <div id="nuclei" role="group" aria-label="Left striatal structures" hidden>
    <button data-part="Left-Caudate" aria-pressed="false" title="Focus on the left caudate">Caudate</button>
    <button data-part="Left-Putamen" aria-pressed="false" title="Focus on the left putamen">Putamen</button>
    <button data-part="Left-Accumbens-area" aria-pressed="false" title="Focus on the left nucleus accumbens">Accumbens</button>
   </div>
   <div id="practice"><button id="challenge" aria-controls="task" aria-expanded="false">Test yourself</button><p id="task" hidden aria-live="polite"></p></div>
 </section>
 <section class="settings">
  <div class="row"><label for="opacity">Brain opacity</label><input id="opacity" type="range" min="0" max="100" value="94"></div>
  <div class="row" id="openingControl" hidden><label for="opening">Window size</label><input id="opening" type="range" min="0" max="100" value="66"></div>
  <div class="row"><span>Show direction</span><button id="play" aria-label="Animate projection direction" aria-pressed="true"><i data-icon="pause"></i><span>Pause</span></button></div>
 </section>
 </div>
 <div class="caveat"><i data-icon="info"></i><p>Left-sided schematic. The paths, timing and midbrain markers are illustrative. They do not show measured fibers or brain activity.</p></div>
</aside>
</main>
<dialog id="references" aria-labelledby="refTitle">
 <div class="row"><h2 id="refTitle">Sources &amp; scope</h2><button id="close" aria-label="Close sources" autofocus><i data-icon="close"></i></button></div>
 <div class="scroll">
 <p>Each comparison shows two of three selected projections. A shared origin in the ventral tegmental area (VTA) does not imply a single branching neuron. Midbrain dopamine projections overlap. Neurons near the ventral tegmental area, including in the substantia nigra, also contribute to prefrontal projections.</p>
 <p>Primate tracing studies inform the connections shown. The human imaging study below could neither separate the two parts of the substantia nigra nor resolve individual synapses. Colored areas mark approximate regions. Lines, counts and speeds carry no quantitative meaning.</p>
 <div class="eyebrow">Further reading</div><ol id="reading"></ol>
 <div class="eyebrow">Anatomy &amp; rendering</div>
 <p>The exterior uses the <a href="https://nasresearch.bio/institute/3d-studio?model=brain" target="_blank" rel="noreferrer">NaS BioBank brain</a> from <a id="atelier" target="_blank" rel="noreferrer">thebuggeddev/anatomy</a>. This single surface illustrates gross anatomy. The frontal tint and deep markers are approximate teaching locations.</p>
 <p>Cutaway uses a separate MRI model, <a id="asset" target="_blank" rel="noreferrer">Brain for Blender</a> by Anderson Winkler. Both cortical surfaces, the cerebellum, brainstem, left caudate, left putamen and left accumbens area come from the same MRI reconstruction. NaS aligned and simplified the meshes, added shading and applied a regional color mask. The original and adapted anatomy are available under the <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0 license</a>. <a href="/dynamics/v6/anatomy-LICENSE.txt" target="_blank" rel="noreferrer">Anatomy credits and reuse</a>.</p>
 <p>In the MRI view, the blue area uses the left rostral middle frontal parcel from the Desikan–Killiany atlas as one prefrontal example. Gold marks the caudate, coral the putamen and rose the accumbens area. Select a name in Cutaway to examine one structure. Select it again to restore the visible structures. The nigrostriatal projection illustrates the dorsal territory. The midbrain origins are approximate markers. The lines are teaching illustrations drawn independently of the MRI.</p>
 <p>The adjustable window fades the cortex. Dashed leaders indicate deep locations. Fibers remain visible through tissue for teaching and fade with depth. The models share a viewing direction, but they come from different sources. This is neither a measured section nor an anatomical registration. The MRI model also serves as a fallback if the exterior is unavailable.</p>
 <p class="small"><a href="/dynamics/v6/three-LICENSE.txt" target="_blank" rel="noreferrer">Three.js license</a> · <a href="/dynamics/v6/meshopt-LICENSE.txt" target="_blank" rel="noreferrer">meshoptimizer license</a></p>
 </div>
</dialog>
</template>
<noscript><section><h1>Body systems</h1><p>Enable JavaScript for the interactive Brain and Heart lessons.</p><h2>Heart</h2><p>Normal conduction starts at the sinoatrial node. After atrial activation and a delay at the AV node, the bundle of His, its branches and Purkinje fibers conduct the impulse through the ventricles.</p><h2>Brain</h2>Mesocortical dopamine neurons in the ventral tegmental area project to the prefrontal cortex, supporting working memory and learning. Nigrostriatal dopamine neurons in the substantia nigra pars compacta project to the dorsal striatum, supporting action selection. The mesolimbic example connects the ventral tegmental area to the nucleus accumbens in the ventral striatum. Enable JavaScript to interact with the schematic.<ul><li><a href="https://www.frontiersin.org/journals/neural-circuits/articles/10.3389/fncir.2014.00093/full">M. V. Puig et al. · 2014</a></li><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3055449/">S. N. Haber & B. Knutson · 2010</a></li><li><a href="https://www.frontiersin.org/journals/systems-neuroscience/articles/10.3389/fnsys.2015.00140/full">J.-S. Provost et al. · 2015</a></li><li><a href="https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2014.00041/full">H. G. Kwon & S. H. Jang · 2014</a></li></ul></section></noscript>
</body></html>`;
