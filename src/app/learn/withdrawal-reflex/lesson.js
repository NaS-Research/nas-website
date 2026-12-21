import {resumeAtQuiz} from "@/components/learn/LearningSession";
import lessons from "./lessons.json";
import bank from "./questions.json";
import { PATH, readProgress } from "./catalog.mjs";
import { shell } from "./shell.mjs";
const videoId = "91gz3Ylq8Ho";
const media = {
  hdr: Object.fromEntries(["hook", "heat", "nerve", "cleft", "parallel", "recap"].map(id => [id, PATH + "/hdr/" + id + ".mp4"]))
};
const src = id => PATH + "/media/" + id + (Object.hasOwn(media.hdr, id) ? ".mp4" : ".jpg");
export function mountLesson(root, onSave, session, onLesson, terms) {
  const ac = new AbortController();
  const {
    signal
  } = ac;
  root.innerHTML = shell;
  const $ = id => root.getElementById(id),
    pad = n => String(n).padStart(2, '0'),
    label = i => lessons[i].tab;
  const state=readProgress(session.read());
  let page=-1, step=0;
  function persist() {
    onSave(!!state.saved);
    session.write(state);
    $('saved').textContent = '';
    $('save').setAttribute('aria-pressed', !!state.saved);
    $('save').innerHTML = '<svg viewBox="0 0 20 24" fill="' + (state.saved ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.5"><path d="M3 2h14v19l-7-4-7 4z"/></svg>' + (state.saved ? 'Bookmarked' : 'Bookmark');
  }
  function saveToggle() {
    state.saved = !state.saved;
    persist();
  }
  function termLink(t, name, style) {
    const title=t.definition.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
    if (!t.href) return style === 'pill'
      ? '<details><summary>' + name + '</summary><p>' + title + '</p></details>'
      : '<span title="' + title + '">' + name + '</span>';
    return '<a class="' + style + '" href="' + t.href + '" title="' + title + '">' + name + '</a>';
  }
  function word(i, name = terms[i].term) {
    return termLink(terms[i], name, 'word');
  }
  const pat = new RegExp('\\b(' + terms.map(t => t.term).sort((a, b) => b.length - a.length).join('|') + ')(s)?\\b', 'gi');
  function linkify(s) {
    return s.replace(pat, (m, v) => word(terms.findIndex(t => t.term.toLowerCase() === v.toLowerCase()), m));
  }
  function vocab(list) {
    return list.map(t => termLink(t, t.term, 'pill')).join('');
  }
  function film(id, poster, title) {
    return '<video ' + (id === 'parallel' ? 'loop' : 'controls') + ' muted playsinline preload="none" aria-label="' + title + '" poster="' + src(poster) + '" data-clip="' + id + '" data-range="sdr" src="' + src(id) + '"></video>';
  }
  const videoHDR = matchMedia('(video-dynamic-range: high)'),
    videoStandard = matchMedia('(video-dynamic-range: standard)'),
    displayHDR = matchMedia('(dynamic-range: high)');
  const hdrConfig = {
    contentType: 'video/mp4; codecs="hvc1.2.4.L120.90"',
    width: 1920,
    height: 1080,
    bitrate: 5000000,
    framerate: 30,
    colorGamut: 'rec2020',
    transferFunction: 'pq',
    hdrMetadataType: 'smpteSt2086'
  };
  let generation = 0,
    rejectHDR = false;
  function setupLoop() {
    const v = root.querySelector('video[loop]');
    if (!v) return;
    const toggle = document.createElement('button');
    toggle.className = 'motionButton';
    toggle.textContent = 'Play animation';
    toggle.type = 'button';
    v.closest('figure').append(toggle);
    toggle.onclick = () => {
      if (v.paused) v.play().catch(() => {});else v.pause();
    };
    v.onplay = () => toggle.textContent = 'Pause animation';
    v.onpause = () => toggle.textContent = 'Play animation';
    const start = () => {
      if (!v.isConnected || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      v.muted = true;
      v.autoplay = true;
      v.play().catch(() => {});
    };
    const ready = selectClips();
    Promise.race([ready, new Promise(r => setTimeout(r, 400))]).then(start);
  }
  async function selectClips() {
    const id = ++generation;
    let hdr = false;
    try {
      if (!rejectHDR && media.hdr && displayHDR.matches && (videoHDR.matches || !videoStandard.matches) && document.createElement('video').canPlayType(hdrConfig.contentType) && navigator.mediaCapabilities?.decodingInfo) {
        const result = await navigator.mediaCapabilities.decodingInfo({
          type: 'file',
          video: hdrConfig
        });
        hdr = result.supported === true && result.smooth === true;
      }
    } catch {}
    if (signal.aborted || id !== generation) return;
    root.querySelectorAll('video[data-clip]').forEach(v => {
      const range = hdr ? 'hdr' : 'sdr';
      if (v.dataset.range === range) return;
      if (hdr && (!v.paused || v.currentTime > 0)) return;
      const playing = !v.paused,
        pos = v.currentTime;
      v.dataset.range = range;
      v.src = hdr ? media.hdr[v.dataset.clip] : src(v.dataset.clip);
      if (pos > 0) v.currentTime = pos;
      if (playing) v.play().catch(() => {});
    });
  }
  for (const m of [displayHDR, videoHDR, videoStandard]) m.addEventListener?.('change', selectClips, {
    signal
  });
  root.addEventListener('error', e => {
    const v = e.target;
    if (v?.dataset?.range !== 'hdr' || !v.isConnected) return;
    rejectHDR = true;
    const pos = v.currentTime;
    selectClips();
    if (pos > 0) v.currentTime = pos;
    v.play().catch(() => {});
  }, {
    capture: true,
    signal
  });
  const yt = t => videoId ? '<a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=' + videoId + '&amp;t=' + t + 's">Watch on YouTube</a>' : '';
  function nav() {
    return '<nav class="tabs" aria-label="Lessons">' + lessons.map((l, i) => '<button aria-current="' + (i === page) + '" data-action="go(' + i + ')"><b>' + pad(i + 1) + '</b>' + l.tab + '</button>').join('') + '</nav>';
  }
  function summary() {
    let a = Object.values(state.attempts).flatMap(s => s.answers);
    return {
      n: a.length,
      c: a.filter(x => x === 0).length
    };
  }
  function overview() {
    let {
        n,
        c
      } = summary(),
      complete = n === 24;
    return `<section class="hero"><div><div class="eyebrow">Neuroscience · 4 lessons</div><h1>The withdrawal reflex</h1><p class="lead">Your hand pulls away from a hot pan. How did it move before you could decide what to do?</p><div class="actions"><button class="btn gold" data-action="go(${state.last ?? 0})">${state.last == null ? 'Start learning' : 'Continue lesson ' + (state.last + 1)} →</button>${yt(0)}</div><p class="sub">20–25 min · 4 activities · 24 questions</p></div><figure>${film('hook', '1.7', 'Maya touches the pan and pulls her hand away')}<figcaption>Watch the first movement. We’ll slow it down, from skin to spinal cord and back. Use the simulation only. Never test this with heat.</figcaption></figure></section>
<section class="block"><div class="line"><h2>${complete ? c >= 22 ? 'Module mastered' : 'Review your results' : 'Your learning path'}</h2><span class="status">${n} of 24 answered</span></div><p>${complete ? c + ' correct · ' + Math.round(c / 24 * 100) + '%. ' : ''}Mastery requires at least 90% across all four quizzes. That’s 22 of 24 correct.</p>
<div class="list">${lessons.map((l, i) => {
      const a = state.attempts[i]?.answers || [];
      return `<button class="row" data-action="go(${i})"><img src="${src(l.poster)}" alt=""><div><div class="tag">${pad(i + 1)} · ${a.length === 6 ? a.filter(x => x === 0).length + ' of 6 correct' : a.length ? a.length + ' answered' : state.visited.includes(i) ? 'In progress' : 'Lesson'}</div><h3>${l.title}</h3><p>${l.goal}</p></div><span class="arrow">→</span></button>`;
    }).join('')}</div></section>
<section class="block"><div class="split"><figure>${film('recap', 309, 'Review the sensory, motor and ascending pathways')}<figcaption>Skin → spinal cord → muscles, with another pathway to the brain.</figcaption></figure><div><div class="eyebrow">Recap · 14 seconds</div><h2 style="margin-top:12px">Trace the whole reflex</h2><p>Pause as the signal enters the cord. Tell the story twice, once from the muscle’s point of view and once from the brain’s.</p><details class="panel"><summary>Compare your explanation</summary><p>Local connections recruit motor neurons that help withdraw the hand. Other neurons carry information upward for processing in the brain. The two routes can be active together.</p></details></div></div></section>
<section class="block"><details><summary>Glossary · ${terms.length} entries</summary><dl class="definitions">${[...terms].sort((a, b) => a.term.localeCompare(b.term)).map(t => '<dt>' + termLink(t, t.term, 'word') + '</dt><dd>' + t.definition + '</dd>').join('')}</dl></details><details class="more" style="margin-top:18px"><summary>NaS reference directories</summary><a href="/institute/clinical-signs" target="_blank" rel="noopener">Clinical Signs ↗</a><a href="/institute/conditions-library" target="_blank" rel="noopener">Conditions Library ↗</a><a href="/institute/medical-terminology/glossary" target="_blank" rel="noopener">Medical Terminology ↗</a></details><details class="more" style="margin-top:18px"><summary>References and further study</summary>
<a href="https://www.iasp-pain.org/resources/terminology/" target="_blank" rel="noopener">IASP · Pain and nociception</a>
<a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/12-4-the-action-potential" target="_blank" rel="noopener">OpenStax · The action potential</a>
<a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/14-3-central-processing" target="_blank" rel="noopener">OpenStax · Central processing</a>
<a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/14-4-central-control" target="_blank" rel="noopener">OpenStax · Central control</a>
<p>Film excerpts from NaS Institute, Why You Pull Away Before You Think. Illustrations simplify anatomy and timing.</p></details></section>`;
  }
  function lesson() {
    let l = lessons[page];
    return nav() + `<section><div class="eyebrow">Lesson ${page + 1} of 4 · ${l.tab}</div><h1>${l.title}</h1><p class="lead">${l.goal}</p>
<slot name="narration"></slot>
<div class="split film"><figure>${film(l.clip, l.poster, l.caption)}<figcaption>${linkify(l.caption)} ${yt([58, 76, 137, 220][page])}</figcaption></figure><div><div class="tag">Maya’s story</div><p>${linkify(l.story)}</p></div></div></section>
<section class="block"><div class="eyebrow">Explore the anatomy</div><h2>${l.lead}</h2><p>Choose a stop to see what changes. Select underlined words for a definition.</p>
<div class="split wide"><figure><img class="still" id="still" alt=""><figcaption id="stillcap"></figcaption></figure><div class="stops"><div id="points">${l.steps.map((s, i) => '<button data-action="selectStep(' + i + ')"><span class="num">' + (i + 1) + '</span>' + s[1] + '</button>').join('')}</div><p id="explain" aria-live="polite"></p></div></div></section>
<section class="block"><div class="eyebrow">Try it yourself</div><h2>${l.lab}</h2><p>${l.instruction}</p><div id="lab" class="lab"></div><p>${linkify(l.take)}</p><details class="panel"><summary>${l.ask}</summary><p>${linkify(l.answer)}</p></details></section>
<section class="block" id="quiz"></section><section class="block"><h2>Review the language</h2><div class="ctrl">${vocab(l.terms.split('|').map(s => terms.find(t => t.term === s)))}</div>
${page === 0 ? '<div class="panel"><h3>Thermal burn</h3><p>Heat can injure tissue. A person can also pull away before an injury occurs, so the movement alone cannot establish a burn. The film shows a protective response and leaves the question of injury open.</p></div>' : ''}
${page >= 2 ? '<div class="panel"><h3>Observation and interpretation</h3><p>Withdrawal is a visible, protective movement away from a potentially harmful stimulus. The movement alone cannot tell you how much pain someone feels. Pain is a symptom Maya can describe. Neither alone identifies a condition.</p></div>' : ''}
<div class="actions line"><button class="btn" data-action="go(${page - 1})">← ${page ? label(page - 1) : 'Overview'}</button><button class="btn gold" data-action="go(${page === 3 ? -1 : page + 1})">${page === 3 ? 'Module review' : label(page + 1)} →</button></div></section>`;
  }
  function selectStep(i) {
    step = i;
    let [id, title, text] = lessons[page].steps[i];
    $('still').src = src(id);
    $('still').alt = title;
    $('stillcap').textContent = pad(i + 1) + ' / ' + pad(lessons[page].steps.length) + '   ·   ' + title;
    $('explain').innerHTML = linkify(text);
    Array.from($('points').children).forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  }
  const gold = '#f1c581',
    aqua = '#72dcca',
    coral = '#ed9385';
  const svg = (body, title) => `<svg viewBox="0 0 500 310" role="img" aria-label="${title}"><defs><linearGradient id="sheath" x2="0" y2="1"><stop stop-color="#726951"/><stop offset=".33" stop-color="#fff4d2"/><stop offset="1" stop-color="#988464"/></linearGradient><linearGradient id="muscle" x2="0" y2="1"><stop stop-color="#ef9c79"/><stop offset="1" stop-color="#8e3c3a"/></linearGradient></defs>${body}</svg>`;
  const tx = (x, y, s, c = '#dededb', a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" style="fill:${c}">${s}</text>`;
  const path = (d, c, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
  const circle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const range = (id, name, v, run) => `<label>${name}<span id="${id}value"></span><input type="range" id="${id}" value="${v}" min="0" max="100" data-range-action="${run}()"></label>`;
  function choices(a, fn) {
    return '<div class="ctrl" id="switches">' + a.map((s, i) => '<button class="pill" data-action="' + fn + '(' + i + ')">' + s + '</button>').join('') + '</div>';
  }
  function pick(i) {
    Array.from($('switches').children).forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  }
  function result(title, txt) {
    $('result').innerHTML = '<h3>' + title + '</h3><p>' + txt + '</p>';
  }
  function initLab() {
    $('lab').innerHTML = '<div class="split"><div id="drawing"></div><div><div id="controls"></div><div class="answer" id="result" aria-live="polite"></div></div></div>';
    if (page === 0) {
      $('controls').innerHTML = range('stim', 'Stimulus strength', 32, 'stimulus') + choices(['Below', 'Threshold', 'Stronger'], 'setStim');
      stimulus();
    }
    if (page === 1) {
      $('controls').innerHTML = choices(['Node 1', 'Node 2', 'Node 3', 'No myelin'], 'hop');
      hop(0);
    }
    if (page === 2) {
      $('controls').innerHTML = range('flex', 'Flexor drive', 45, 'elbow') + range('extend', 'Extensor drive', 45, 'elbow') + choices(['Both active', 'Withdraw'], 'posture');
      elbow();
    }
    if (page === 3) {
      $('controls').innerHTML = choices(['To muscle', 'To brain', 'Both paths'], 'branches');
      branches(0);
    }
  }
  function setStim(i) {
    $('stim').value = [32, 50, 88][i];
    stimulus();
  }
  let stopTrace = () => {};
  function stimulus() {
    stopTrace();
    const v = +$('stim').value,
      n = v < 50 ? 0 : 1 + Math.floor((v - 50) / 12);
    pick(v < 50 ? 0 : v === 50 ? 1 : 2);
    $('stimvalue').textContent = v + ' / 100';
    const voltage = x => 142 - v * (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, (x - 55) / 100, (455 - x) / 95)))) / 2;
    const crossing = n ? 55 + 100 * Math.acos(1 - 100 / v) / Math.PI : Infinity;
    const peaks = Array.from({
      length: n
    }, (_, i) => crossing + 17 + i * (360 - crossing) / n);
    const axon = x => peaks.reduce((y, p) => {
      const t = x - p;
      if (t <= -12 || t >= 23) return y;
      if (t < 0) return y - 63 * ((t + 12) / 12) ** 3;
      if (t < 10) return y - 63 + 72 * (1 - (1 - t / 10) ** 2);
      return y + 4.5 * (1 + Math.cos(Math.PI * (t - 10) / 13));
    }, 263);
    const line = fn => Array.from({
      length: 871
    }, (_, i) => {
      const x = 35 + i / 2;
      return (i ? 'L' : 'M') + x + ' ' + fn(x).toFixed(2);
    }).join('');
    const traces = path(line(voltage), gold, 2.8) + path(line(axon), aqua, 2.8);
    const dot = (id, c) => '<g id="' + id + '">' + circle(0, 0, 10, c + '35') + circle(0, 0, 4.7, c) + circle(0, 0, 2, '#fff') + '</g>';
    const marks = peaks.map(x => circle(x, 200, 3, aqua)).join('');
    const title = n ? n + ' spike' + (n > 1 ? 's' : '') : 'Below threshold';
    $('drawing').innerHTML = svg(tx(25, 24, 'Local voltage', gold) + tx(472, 24, 'Trigger region', gold, 'end') + path('M35 142 H470 M35 263 H470', '#43474d', 1) + path('M35 92 H470', '#bbb', 1, 'stroke-dasharray="5 6"') + tx(468, 82, 'Threshold', '#ccc', 'end') + tx(25, 180, 'Axon spikes', aqua) + tx(470, 301, 'Time →', '#aaa', 'end') + tx(25, 301, 'Illustrative units', '#aaa') + '<defs><clipPath id="elapsed"><rect id="trail" x="32" width="0" height="305"/></clipPath></defs>' + '<g opacity=".16">' + traces + '</g><g clip-path="url(#elapsed)">' + traces + marks + '</g>' + (n ? '<g id="crossed">' + circle(crossing, 92, 8, '#f1c58144') + circle(crossing, 92, 3.7, gold) + '</g>' : '') + path('M0 35 V151 M0 190 V281', '#ffffff64', 1.15, 'id="timeLine"') + dot('probe', gold) + dot('pulse', aqua) + '<text x="470" y="180" text-anchor="end" id="count" style="fill:' + aqua + '"></text>', 'Local voltage and action potentials over time. ' + title + ' at this stimulus.') + '<div class="transport"><button type="button" id="runTrace" class="pill">Play</button><input type="range" min="0" max="1000" step="1" id="traceTime" aria-label="Time in the signal animation"></div>';
    result(title, !n ? 'The voltage stays below the dashed line. No action potential travels along the axon.' : n === 1 ? 'As the voltage reaches threshold, the axon fires once. Try a stronger stimulus.' : 'The spikes come closer together. Each reaches the same height in this example.');
    const time = $('traceTime'),
      run = $('runTrace'),
      duration = 5400,
      reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let t = 0,
      frame = 0,
      last = 0,
      observer,
      started = false;
    function paint(f) {
      t = Math.min(1, Math.max(0, f));
      const x = 35 + t * 435;
      time.value = Math.round(t * 1000);
      time.setAttribute('aria-valuetext', Math.round(t * 100) + ' percent');
      $('trail').setAttribute('width', x - 32 + (t === 1 ? 3 : 0));
      $('timeLine').setAttribute('transform', 'translate(' + x + ' 0)');
      $('probe').setAttribute('transform', 'translate(' + x + ' ' + voltage(x) + ')');
      $('pulse').setAttribute('transform', 'translate(' + x + ' ' + axon(x) + ')');
      if (n) $('crossed').setAttribute('opacity', x >= crossing ? 1 : 0);
      const k = peaks.filter(p => x >= p).length;
      $('count').textContent = k + ' fired';
    }
    function pause() {
      cancelAnimationFrame(frame);
      frame = 0;
      run.textContent = t >= 1 ? 'Replay' : t ? 'Resume' : 'Play';
    }
    function tick(now) {
      if (!time.isConnected) return;
      paint(t + Math.min(80, now - last) / duration);
      last = now;
      if (t >= 1) pause();else frame = requestAnimationFrame(tick);
    }
    function play() {
      started = true;
      if (t >= 1) paint(0);
      last = performance.now();
      run.textContent = 'Pause';
      frame = requestAnimationFrame(tick);
    }
    run.onclick = () => frame ? pause() : play();
    time.oninput = () => {
      started = true;
      paint(+time.value / 1000);
      pause();
    };
    function motion() {
      if (reduce.matches) {
        started = true;
        paint(1);
        pause();
      }
    }
    reduce.addEventListener?.('change', motion);
    paint(0);
    motion();
    if (!started && window.IntersectionObserver) {
      observer = new IntersectionObserver(([e]) => {
        if (!time.isConnected) return;
        if (e.isIntersecting && !started) play();
        if (!e.isIntersecting && frame) pause();
      }, {
        threshold: 0.35
      });
      observer.observe($('drawing'));
    } else if (!started) play();
    stopTrace = () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      reduce.removeEventListener?.('change', motion);
    };
  }
  function hop(i) {
    pick(i);
    const bare = i === 3,
      xs = [115, 250, 385];
    let art = path('M22 153 H478', '#a05838', 34) + path('M22 147 H478', '#efb277', 15) + path('M22 156 H478', '#e09158', 9);
    if (!bare) for (let [x, w] of [[15, 89], [126, 113], [261, 113], [396, 89]]) art += `<rect x="${x}" y="117" width="${w}" height="72" rx="23" fill="url(#sheath)"/>` + path('M' + (x + 10) + ' 177 h' + (w - 19), '#cabfa1', 2);
    if (!bare) xs.forEach((x, j) => {
      art += tx(x, 63, 'Node ' + (j + 1), i === j ? gold : '#a9a9a9', 'middle') + path('M' + x + ' 74 V126', i === j ? gold : '#555', 1.5) + circle(x, 152, i === j ? 9 : 4, i === j ? gold : '#ccc');
    });
    let start = bare ? 30 : xs[i];
    art += path('M' + start + ' 204 H' + (bare ? 460 : start + 88) + ' l-9 -6 m9 6 l-9 6', aqua, 3) + tx(250, 246, bare ? 'Renewal along the membrane' : 'Local current →', aqua, 'middle') + tx(250, 285, bare ? 'Unmyelinated axon' : 'Myelin insulates the stretches between gaps', '#ddd', 'middle');
    if (!bare) art += circle(start, 152, 19, '#f9c87750') + path('M' + (start - 6) + ' 156 l9 -15 -3 10 7 -2 -10 15 2 -10 Z', '#fff', 2);
    $('drawing').innerHTML = svg(art, bare ? 'Unmyelinated axon' : 'Node ' + (i + 1) + ' highlighted');
    result(bare ? 'Continuous conduction' : 'Node ' + (i + 1), ['Voltage-gated channels renew the spike here. Current spreads forward under the first long wrap.', 'The current from node 1 brings this gap to threshold. A new spike restores the signal’s amplitude.', 'A spike forms again here. The same process repeats toward the spinal cord.', 'Without myelin, adjacent patches of excitable membrane regenerate the signal along the way. Compare this with the separated nodes.'][i]);
  }
  function posture(i) {
    $('flex').value = 85;
    $('extend').value = i ? 15 : 85;
    elbow();
  }
  function elbow() {
    const f = +$('flex').value,
      e = +$('extend').value,
      angle = -12 - (f - e) * .23;
    pick(f === 85 && e === 85 ? 0 : f === 85 && e === 15 ? 1 : -1);
    $('flexvalue').textContent = f + '%';
    $('extendvalue').textContent = e + '%';
    if (!$('arm')) $('drawing').innerHTML = svg(path('M33 78 L230 144', '#9e8068', 27) + path('M33 75 L230 141', '#f7dfb8', 19) + path('M55 84 L95 64 M189 95 L241 142 M55 87 L95 139 M189 170 L227 146', '#ead3b6', 6) + '<ellipse id="upper" cx="142" cy="79" transform="rotate(18 142 79)" rx="78" ry="20" fill="url(#muscle)"/><ellipse id="lower" cx="142" cy="154" transform="rotate(18 142 154)" rx="78" ry="20" fill="url(#muscle)"/>' + tx(42, 47, 'Flexor', coral) + path('M95 43 L115 60', coral, 1) + tx(42, 254, 'Extensor', coral) + path('M122 243 L136 188', coral, 1) + '<g id="arm" style="transform-origin:230px 144px">' + path('M230 136 L410 135 M230 154 L410 151', '#debe98', 12) + path('M230 133 L410 132 M230 151 L410 148', '#fff0d0', 5) + path('M415 140 Q435 137 441 143', '#debe98', 30) + [0, 1, 2, 3].map(j => path('M434 ' + (130 + j * 8) + ' L' + (473 - Math.abs(j - 1) * 6) + ' ' + (126 + j * 11), '#f7d8ad', 6)).join('') + path('M421 133 l15 -17 17 -4', '#f7d8ad', 8) + '</g>' + circle(230, 144, 17, '#f4dcbb') + circle(230, 144, 8, '#a48768') + tx(250, 303, 'Relative drive · simplified hinge', '#aaa', 'middle'), 'Elbow movement depends on the balance of flexor and extensor drive');
    $('upper').setAttribute('ry', 9 + f * .2);
    $('lower').setAttribute('ry', 9 + e * .2);
    $('arm').style.transform = 'rotate(' + angle + 'deg)';
    result(f > e ? 'Flexion' : f < e ? 'Extension' : f > 60 ? 'Co-contraction' : 'Balanced drive', f > e ? 'Flexor drive wins. The forearm bends up in this view, carrying the hand clear.' : f < e ? 'Extensor drive wins. The elbow straightens, which may help in a different starting position.' : f > 60 ? 'Both muscle groups are pulling strongly. Their opposing actions tend to stiffen the joint.' : 'The pulls balance. The joint shows no net movement in this simplified model.');
  }
  function branches(i) {
    pick(i);
    let m = i !== 1,
      b = i !== 0;
    let art = tx(20, 127, 'Skin', gold) + path('M23 157 H182', gold, 4) + circle(26, 157, 9, gold) + '<rect x="152" y="110" width="128" height="95" rx="44" fill="#2b3035" stroke="#858585"/>' + circle(190, 157, 8, gold) + tx(213, 237, 'Spinal cord', '#eee', 'middle') + path('M190 157 Q233 157 241 112 Q251 51 320 51 H455', b ? aqua : '#414447', 4, b ? 'class="active"' : '') + path('M190 157 Q235 157 256 191 Q298 257 374 256 H455', m ? coral : '#414447', 4, m ? 'class="active"' : '') + circle(342, 51, 8, b ? aqua : '#555') + circle(455, 51, 12, b ? aqua : '#555') + circle(455, 256, 12, m ? coral : '#555') + tx(342, 88, 'Thalamus', b ? aqua : '#777', 'middle') + tx(476, 24, 'Brain networks', b ? aqua : '#777', 'end') + tx(459, 294, 'Muscle', m ? coral : '#777', 'end') + tx(374, 222, 'Motor output', m ? coral : '#777', 'middle') + tx(270, 26, 'Ascent', b ? aqua : '#777', 'middle');
    $('drawing').innerHTML = '<div id="route">' + svg(art, ['Local branch', 'Ascending branch', 'Both pathways active'][i]) + '</div>';
    result(['Protective movement', 'Sensory processing', 'Parallel activity'][i], ['Follow the lower path. Spinal interneurons recruit motor neurons. Muscles can start pulling the hand away.', 'Follow the upper path through the brainstem toward the thalamus and brain networks. The person can locate and interpret the sensation.', 'The two paths overlap in time. A conscious decision is unnecessary for the first movement. The moving dashes show direction, not speed.'][i]);
  }
  function shuffle(list) {
    let a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function draw(i, prev = []) {
    return {
      ids: shuffle(Array.from({
        length: 6
      }, (_, k) => shuffle([0, 1, 2].map(j => 18 * i + k * 3 + j).filter(id => !prev.includes(id)))[0])),
      orders: Array.from({
        length: 6
      }, () => shuffle([0, 1, 2])),
      answers: []
    };
  }
  function startQuiz() {
    state.attempts[page] = draw(page, state.attempts[page]?.ids);
    persist();
    showQuiz();
    $('quiz').scrollIntoView();
  }
  function answer(n) {
    let a = state.attempts[page];
    if (a.answers.length !== a.pos) return;
    a.answers.push(n);
    persist();
    showQuiz();
    $('proceed').focus({
      preventScroll: true
    });
  }
  function nextQ() {
    let a = state.attempts[page];
    a.pos = a.answers.length;
    persist();
    showQuiz();
    $('quiz').scrollIntoView();
    $('quiz').querySelector('button')?.focus({
      preventScroll: true
    });
  }
  function showQuiz() {
    let a = state.attempts[page],
      q = $('quiz');
    const title = '<div class="eyebrow">Check your understanding</div>';
    if (!a) {
      q.innerHTML = title + '<h2>Try six questions</h2><p>Each question covers a different idea from this lesson. You’ll get feedback after each answer.</p><button class="btn gold" data-action="startQuiz()">Start quiz →</button>';
      return;
    }
    a.pos ??= 0;
    let i = a.pos;
    if (i === 6) {
      let hits = a.answers.filter(v => v === 0).length,
        {
          n,
          c
        } = summary();
      q.innerHTML = title + '<h2>' + hits + ' of 6 correct</h2><p>' + (n === 24 ? (c >= 22 ? 'Module mastered. ' : 'Keep reviewing. ') + c + ' of 24 correct across the module. Mastery requires 22.' : n + ' of 24 answered across the module. Mastery requires at least 90% correct.') + '</p>' + a.ids.map((id, j) => a.answers[j] === 0 ? '' : '<details class="panel"><summary>' + bank[id][0] + '</summary><p>Your answer was “' + bank[id][a.answers[j] + 1] + '”.</p><p><strong>' + bank[id][1] + '.</strong> ' + bank[id][4] + '</p></details>').join('') + '<div class="actions"><button class="btn gold" data-action="go(' + (page === 3 ? -1 : page + 1) + ')">' + (page === 3 ? 'Review module' : 'Continue to ' + label(page + 1)) + ' →</button><button class="btn" data-action="startQuiz()">New set</button></div><div class="sub">Starting a new set replaces this lesson’s result.</div>';
      return;
    }
    let question = bank[a.ids[i]],
      given = a.answers[i],
      done = given !== undefined;
    q.innerHTML = `<div class="quiz"><div class="line"><span class="eyebrow">Question ${i + 1}</span><span class="status">${label(page)}</span></div><div class="track"><div style="width:${a.answers.length * 100 / 6}%"></div></div><h3>${question[0]}</h3>
${a.orders[i].map((j, k) => '<button class="choice ' + (done ? j === 0 ? 'correct' : given === j ? 'miss' : '' : '') + '" ' + (done ? 'disabled' : '') + ' data-action="answer(' + j + ')"><b>' + ['A', 'B', 'C'][k] + '</b><span>' + question[j + 1] + (done && given === j ? ' · Your answer' : '') + '</span></button>').join('')}
${done ? '<div class="feedback" role="status"><strong>' + (given === 0 ? 'Correct.' : 'Correct answer · ' + question[1]) + '</strong><p>' + question[4] + '</p></div><button id="proceed" data-action="nextQ()" class="btn gold">' + (i === 5 ? 'View results' : 'Next question') + ' →</button>' : ''}</div>`;
  }
  function render() {
    stopTrace();
    page = lessons.findIndex(l => l.key === location.hash.slice(1));
    if (page !== -1) {
      state.last = page;
      if (!state.visited.includes(page)) state.visited.push(page);
    }
    $('root').innerHTML = page === -1 ? overview() : lesson();
    onLesson?.(lessons[page] ?? null);
    if (root.querySelector('video[loop]')) setupLoop();else selectClips();
    if (page !== -1) {
      selectStep(0);
      initLab();
      showQuiz();
    }
    persist();
    document.title = (page === -1 ? 'The withdrawal reflex' : lessons[page].title) + ' · NaS Institute';
    window.scrollTo(0, 0);
    let h = root.querySelector('h1');
    h.tabIndex = -1;
    h.focus({
      preventScroll: true
    });
  }
  function go(i) {
    const hash = i < 0 ? 'overview' : lessons[i].key;
    if (location.hash === '#' + hash) render();else location.hash = hash;
  }
  window.addEventListener('hashchange', render, {
    signal
  });
  root.addEventListener('play', e => root.querySelectorAll('video').forEach(v => {
    if (v !== e.target) v.pause();
  }), {
    capture: true,
    signal
  });
  render();
  if(page!==-1 && new URLSearchParams(location.search).get('resume')==='quiz'){
    const attempt=state.attempts[page];
    if(attempt && attempt.pos<attempt.answers.length) {
      attempt.pos=attempt.answers.length;
      persist();
      showQuiz();
    }
    requestAnimationFrame(()=>{if(!signal.aborted)resumeAtQuiz(root);});
  }
  const actions = {
    go,
    saveToggle,
    selectStep,
    startQuiz,
    answer,
    nextQ,
    setStim,
    hop,
    posture,
    branches
  };
  root.addEventListener("click", e => {
    const action = e.target.closest("[data-action]")?.dataset.action;
    if (!action) return;
    const [, name, arg] = action.match(/^(\w+)\((-?\d*)\)$/) || [];
    if (Object.hasOwn(actions, name)) actions[name](Number(arg));
  }, {
    signal
  });
  root.addEventListener("input", e => {
    const handlers = {
      stimulus,
      elbow
    };
    const name = e.target.dataset.rangeAction?.replace('()', '');
    if (Object.hasOwn(handlers, name)) handlers[name]();
  }, {
    signal
  });
  return () => {
    ac.abort();
    stopTrace();
    root.replaceChildren();
  };
}
