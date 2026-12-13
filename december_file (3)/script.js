const UNLOCK_AT = Date.parse("2026-12-14T00:00:00+05:00");
const PREVIEW = window.FORCE_PREVIEW || new URLSearchParams(location.search).has("preview");
const petal = `<svg class="petal" viewBox="0 0 60 70" aria-hidden="true"><path d="M30 66C4 48 2 18 20 6c6-4 9 3 11 6 4-7 12-11 19-4 14 16 3 45-20 58Z" fill="#D7A4AD"/><path d="M30 62Q27 36 33 17" stroke="#8a3f50" fill="none"/></svg>`;
const peak = `<svg viewBox="0 0 400 190" role="img" aria-label="Illustration of a snow peak"><path d="M0 190 90 105l38 25 76-112 24 32 18-10 68 92 30-20 56 78Z" fill="#76505B"/><path d="M204 18l24 32 18-10 34 46-27-13-13 20-16-32-20 29-6-24-24 21Z" fill="#F2E9DC"/><path d="M0 190v-35q100-28 200 0t200-6v41Z" fill="#210B13" opacity=".85"/></svg>`;
// Edit clues here. Answers are compared with spaces, dots and capitals removed.
const CLUES = [
 {name:"The Rose Petal", story:"Some names are not names. Some identities are hidden behind three small initials. Find what the letters are concealing.",
  evidence:`<div class="doc">${petal}<p class="label">Classified · File A-01<br>Source: leaves of heaven</p><p class="big">A.R.P.</p><p>Identity: <span class="redact" aria-label="redacted"></span></p><p class="note">white roses, always signed the same way</p></div>`,
  hint:"Think of a flower, then think of a secret agent.", answers:["agentrosepetal","abdulrehmanpasha","abdurrehmanpasha","abdulrahmanpasha"], reveal:"The initials give way. Behind a name, another name."},
 {name:"The Name in the Snow", story:"Some people enter a story like a distant mountain: quietly, but impossible to overlook. Find the name attached to this expedition.",
  evidence:`<div class="doc"><p class="label">Expedition journal · Karakoram</p>${peak}<p>Climber, from Turkey.<br>Also on the page: Dr Parishay.</p><p class="big" aria-label="First name four letters starting U, surname seven letters starting A">U _ _ _<br>A _ _ _ _ _ _</p><p class="note">the snow has taken the rest</p></div>`,
  hint:"The Turkish mountaineer whose story crosses Dr Parishay’s.", answers:["ufaqarsalan","ufukarsalan","afaqarsalan","ufaqarslan","ufukarslan","afaqarslan"], reveal:"The ink returns: Ufaq Arsalan."},
 {name:"The White Giant", story:"Some places remain in your mind long after the story ends. A mountain with a snow-covered face, remembered almost like a monument. Find its name.",
  evidence:`${peak}<p class="label">Last map fragment · summit name torn away</p>`,
  hint:"It rises in the Karakoram range, above the Hunza region.", answers:["rakaposhi","rakaposhee","rakapushi","rakiposhi","mountrakaposhi","rakaposhipeak"], reveal:"Rakaposhi · 7,788 m · 36.14° N, 74.49° E"}
];
const stage = document.getElementById("stage");
let timer;
function page(html){ clearInterval(timer); stage.innerHTML=`<section class="page">${html}</section>`; scrollTo(0,0); stage.focus({preventScroll:true}); }
const on = fn => stage.querySelector("#go").onclick = fn;
const btn = text => `<button type="button" class="btn" id="go">${text}</button>`;

// Background music: put your audio file beside index.html and name it song.mp3
const song=new Audio("song.mp3"); song.loop=true; song.volume=.5;
let muted=false;
const sound=document.createElement("button");
sound.type="button"; sound.id="sound"; sound.textContent="♪ Play"; document.body.append(sound);
const play=()=>{ if(!muted) song.play().catch(()=>{}); };
song.onplay=()=>sound.textContent="♪ Pause"; song.onpause=()=>sound.textContent="♪ Play"; song.onerror=()=>sound.remove();
sound.onclick=()=>{ muted=!song.paused; muted?song.pause():play(); };
// Browsers usually block sound until the first tap or key press.
["click","keydown"].forEach(t=>document.addEventListener(t,e=>{ if(e.target!==sound) play(); },true));
play();
function sealed(){
  page(`<div class="seal">K</div><p class="label">A sealed note · addressed to Kiran</p><h1>Some things are worth waiting for.</h1><p class="label">The December File<br>No. 016 / 12</p><div class="count" role="timer">${["Days","Hours","Minutes","Seconds"].map(n=>`<div><b>00</b><span class="label">${n}</span></div>`).join("")}</div><p class="label">14 December · 00:00 Pakistan time</p>`);
  const cells=stage.querySelectorAll(".count b");
  const tick=()=>{const s=Math.ceil((UNLOCK_AT-Date.now())/1000);
    if(s<=0 && !PREVIEW) return opening();
    const t=Math.max(s,0);[t/86400,t%86400/3600,t%3600/60,t%60].forEach((v,i)=>cells[i].textContent=String(Math.floor(v)).padStart(2,"0"));};
  tick(); if(PREVIEW||Date.now()<UNLOCK_AT) timer=setInterval(tick,1000);
}
function opening(){
  page(`<p class="label">File opened</p><h1>Some things are worth remembering.</h1><h2>For the one who notices details.</h2><p>Kiran, this is not a test. There are three little traces hidden in a story. Follow them slowly. The answers are somewhere between a rose, a name, and a mountain.</p>${btn("Open the first clue")}`);
  on(()=>clue(0));
}
function clue(i){
  const c=CLUES[i];
  page(`<p class="label">Trace ${i+1} of 3</p><h1>${c.name}</h1><p>${c.story}</p>${c.evidence}<form novalidate><label class="label" for="ans">What did you find?</label><input id="ans" autocomplete="off" autocapitalize="words" spellcheck="false"><button class="btn">Read the trace</button></form><p id="msg" role="status"></p><button type="button" class="btn quiet" id="hint">A small hint</button>`);
  const form=stage.querySelector("form"), input=stage.querySelector("#ans"), msg=stage.querySelector("#msg"), hint=stage.querySelector("#hint");
  hint.onclick=()=>msg.textContent=c.hint;
  form.onsubmit=e=>{e.preventDefault();
    const v=input.value.toLowerCase().replace(/[^a-z]/g,"");
    if(!v) return msg.textContent="The line is still blank.";
    if(!c.answers.includes(v)) return msg.textContent="Not this one. Look at the evidence again.";
    form.remove(); hint.remove(); msg.textContent=c.reveal;
    msg.insertAdjacentHTML("afterend",btn(i<2?"Follow the next trace":"Close the map"));
    on(()=>i<2?clue(i+1):letter()); stage.querySelector("#go").focus();
  };
}
function letter(){
  page(`<article class="doc letter"><p class="ur" lang="ur" dir="rtl">نازک پری</p><h1>Happy Birthday, Kiran.</h1><p>Some people make ordinary details feel worth remembering. A favourite colour. A line from a novel. A mountain that stays in your mind long after you have closed the book.</p><p>I gathered a few of those details here—not to make a grand statement, but to give you something a little different to open.</p><p>May this year bring you quiet happiness, good stories, kind people, and views that make you stop for a moment.</p><p class="note">Someone who remembered the little things.</p><p class="ur" lang="ps" dir="rtl">د زوکړې ورځ دې مبارک شه</p><p style="text-align:center" aria-hidden="true">✿</p></article>`);
}
if(PREVIEW){const nav=document.getElementById("preview");nav.hidden=false;
  [["Seal",sealed],["Open",opening],["1",()=>clue(0)],["2",()=>clue(1)],["3",()=>clue(2)],["Letter",letter]].forEach(([t,f])=>{const b=document.createElement("button");b.textContent=t;b.onclick=f;nav.append(b)});}
Date.now()<UNLOCK_AT ? sealed() : opening();
