export const shell = `<style>
*{box-sizing:border-box}
:host{display:block;padding-top:72px;color-scheme:dark;scroll-padding-top:74px;background:#050505;color:#f5f3ed;font:16px/1.62 -apple-system,BlinkMacSystemFont,Inter,"Helvetica Neue",Arial,sans-serif;--gold:#edc98c;--muted:#b9b7b4;--line:#303030}
body,h1,h2,h3,p,figure{margin:0}
main,.bound{width:min(1130px,90%);margin:auto}
button,a,input,summary{touch-action:manipulation}
button,a{color:inherit;font:inherit;cursor:pointer}
button{background:none;border:0;padding:0;text-align:inherit}
button:focus-visible,a:focus-visible,input:focus-visible,summary:focus-visible{outline:2px solid var(--gold);outline-offset:4px}
button:hover,a:hover,[aria-pressed=true]{color:var(--gold)}
a{color:var(--gold);text-underline-offset:4px}
button:disabled{cursor:default}
h1:focus{outline:0}
.hero figure{min-width:0}
.bar,.line,.actions,.tabs,.ctrl,.status{display:flex;align-items:center;gap:18px}
.bar,.line,.status{justify-content:space-between}
.bar{height:64px;font-size:14px}
.brand{letter-spacing:-.055em;font-weight:600;font-size:23px}
.brand small{font-weight:400;font-size:14px;letter-spacing:0;color:var(--gold);margin-left:8px}
header,footer{border-bottom:1px solid var(--line)}
.bar button{display:flex;gap:8px;align-items:center}
.bar svg{width:17px}
.tabs{position:sticky;top:64px;z-index:3;background:#050505f7;gap:0;border-bottom:1px solid var(--line);margin-bottom:52px}
.tabs button{flex:1;text-align:center;line-height:1.3;font-size:14px;padding:17px 0;color:#bbb;border-bottom:2px solid transparent}
.tabs button[aria-current=true]{border-color:var(--gold);color:var(--gold)}
.tabs b{margin-right:7px;font-size:11px;letter-spacing:.07em;font-weight:500}
.hero,.split{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:5%}
.hero{padding:75px 0;grid-template-columns: .83fr 1.17fr}
.hero h1{font-size:clamp(45px,5.4vw,78px)}
h1,h2,h3{font-weight:550;letter-spacing:-.05em;line-height:1.07;text-wrap:balance}
h1{font-size:clamp(40px,5vw,68px);max-width:950px;margin:17px 0 20px}
h2{font-size:clamp(30px,3.4vw,44px);margin-bottom:16px}
h3{font-size:24px;letter-spacing:-.035em;margin:10px 0}
p{color:#c6c3bf;max-width:74ch}
p+p{margin-top:1em}
.lead{font-size:clamp(18px,1.65vw,22px);line-height:1.46;color:#e6e3dc;max-width:63ch}
.eyebrow, .tag{color:var(--gold);font-weight:550;text-transform:uppercase;font-size:12px;letter-spacing:.13em}
.tag{font-size:11px}
.btn,.pill{padding:11px 19px;display:inline-flex;align-items:center;justify-content:center;gap:10px;border-radius:30px;border:1px solid #484744;font-size:15px;line-height:1.35}
.gold{background:var(--gold);color:#19150f;border-color:var(--gold);font-weight:600}
.gold:hover{background:#ffe0a8;color:black}
.actions,.ctrl{flex-wrap:wrap;margin-top:26px;gap:12px}
.pill{font-size:14px;padding:10px 15px}
.pill[aria-pressed=true]{border-color:var(--gold);background:#241e17}
.sub,figcaption,small,.status{color:#a9a69f;font-size:14px}
figcaption{margin-top:12px;line-height:1.5}
.sub{margin-top:14px}
.block{padding:52px 0;border-top:1px solid var(--line)}
.block>p{margin-bottom:22px}
.block>.eyebrow{margin-bottom:15px}
.list{border-top:1px solid var(--line)}
.row{display:grid;width:100%;grid-template-columns:128px 1fr auto;gap:24px;align-items:center;padding:22px 0;border-bottom:1px solid var(--line)}
.row img{width:100%;border-radius:10px;aspect-ratio:1.55;object-fit:cover}
.arrow{color:var(--gold);font-size:22px}
.row p{font-size:15px}
.row h3{margin:4px 0 7px}
.hero video,.still,video{display:block;width:100%;border-radius:18px;aspect-ratio:16/9;background:#101111;object-fit:cover}
video{object-fit:contain}
.film{margin:32px 0 55px;grid-template-columns:1.16fr .84fr}
.film p{font-size:18px}
.film .tag{margin:0 0 12px}
.film h3{margin-bottom:15px}
.wide{grid-template-columns:1.22fr .78fr}
.stops button{width:100%;padding:12px 0;display:flex;gap:14px;align-items:center;font-size:17px;border-bottom:1px solid var(--line)}
.stops button:first-child{border-top:1px solid var(--line)}
.num{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;border:1px solid #666;font-size:13px}
[aria-pressed=true] .num{background:var(--gold);color:#111;border-color:var(--gold)}
.stops p{min-height:9em;margin-top:18px}
.word{color:#eee1ca;text-decoration:underline dotted #bd955b;text-underline-offset:4px;display:inline}
.lab{border-radius:18px;background:linear-gradient(140deg,#10161a,#0f1012 60%);padding:clamp(18px,3vw,38px);margin:28px 0}
.lab .split{grid-template-columns:1.28fr .72fr}
.lab svg{width:100%;display:block;overflow:visible}
.lab svg text{font:15px system-ui;fill:#ddd}
.lab input{width:100%;accent-color:var(--gold);height:32px;margin:5px 0}
.lab label{display:block;margin:16px 0}
.lab .ctrl{margin:10px 0 18px}
.lab p{font-size:15px}
.lab .answer{min-height:7em}
.lab h3{color:var(--gold)}
.lab label span{float:right;color:var(--gold)}
.panel{border-left:2px solid var(--gold);padding:0 0 0 22px;margin:34px 0 0}
.panel p{margin-top:10px}
.panel summary{font-size:18px}
summary{cursor:pointer}
.resources{margin-top:32px}
.resources button{font-size:14px}
.quiz{max-width:830px;margin:0 auto}
.quiz h3{font-size:clamp(23px,2.6vw,33px);margin:24px 0;line-height:1.24}
.choice{border:1px solid #3b3b3b;padding:16px 20px;border-radius:13px;margin:9px 0;display:flex;width:100%;gap:18px;align-items:center}
.choice b{color:#aaa;font-weight:400}
.choice.correct{border-color:#89cfb8;background:#0d211c;color:#a2e5d1}
.choice.miss{border-color:#ce9c85;color:#ffcfbb}
.feedback{padding:12px 0}
.track{height:4px;background:#292825;border-radius:4px;margin-top:15px}
.track div{height:100%;background:var(--gold);border-radius:4px}
.big{font-size:48px;letter-spacing:-.05em;color:var(--gold);line-height:1.2}
.end{text-align:center;padding:30px 0}
.end p,.end .actions{justify-content:center;margin-inline:auto}
.tiny{font-size:13px;color:#aaa}
a.pill{text-decoration:none;color:inherit}
a.pill:hover{color:var(--gold);border-color:var(--gold)}
.definitions dt{margin-top:12px}
.definitions dd{margin:0 0 1em;color:var(--muted)}
footer{padding:24px 0 60px;border-top:1px solid var(--line)}
footer button{font-size:14px;color:#b3b0a9}
details p{margin-top:12px}
.more a{display:block;margin:14px 0}
 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.hide{display:none}
#arm{transition:transform .55s ease}
#route svg .active{stroke-dasharray:8 9;animation:flow 1.45s linear infinite}
@keyframes flow{to{stroke-dashoffset:-68}
}
@media(prefers-reduced-motion:reduce){#arm{transition:none}
#route svg .active{animation:none}
}
@media(max-width:840px){.hero,.split,.lab .split{grid-template-columns:1fr;gap:24px}
.hero{padding:36px 0 40px}
.hero figure{order:-1}
.tabs{margin-bottom:35px}
.tabs button{font-size:12px;padding:13px 0}
.tabs b{display:block;margin:0 0 4px}
.row{grid-template-columns:90px 1fr auto;gap:13px}
.row p{font-size:14px}
.row h3{font-size:20px}
.row img{aspect-ratio:1}
.film{margin:24px 0 38px}
.block{padding:36px 0}
.stops p,.lab .answer{min-height:0}
.bar{height:55px}
.status{font-size:13px}
.bar .brand small{font-size:12px}
.lab .split{gap:14px}
.lab svg text{font-size:18px}
.line{flex-wrap:wrap}
}
@media(max-width:500px){.row{grid-template-columns:1fr auto}
.row img{display:none}
.tabs button{font-size:11px}
.hero h1{font-size:44px}
.bar{font-size:13px}
.hero figure{order:0}
.lab{margin-inline:-2%}
.lab .pill{padding:10px 13px}
.quiz .line{gap:4px}
.bar .brand{font-size:20px}
}

.lab .transport{display:flex;gap:15px;align-items:center;margin:15px 5% 0}
.lab .transport button{flex:none;min-width:92px;font-size:15px}
.lab .transport input{min-width:40px;accent-color:#72dcca;cursor:pointer}
#count{font-variant-numeric:tabular-nums}
.motionButton{font-size:14px;font-weight:500;color:var(--gold);padding:10px 0;min-height:44px}

.bar a{text-decoration:none}
#quiz{scroll-margin-top:146px}
.bar{gap:10px}
#drawing{scroll-margin-top:150px}
#save svg{flex-shrink:0}
#root{min-height:65vh}
 .bar a:hover{text-decoration:underline}
</style><header><div class="bound bar"><a href="/institute/library">← Library</a><button data-action="go(-1)">Overview</button><button id="save" data-action="saveToggle()"></button></div></header><main id="root"></main><footer><div class="bound status"><button data-action="go(-1)">NaS Institute · Neuroscience</button><span id="saved"></span></div></footer>`;
