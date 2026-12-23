"use strict";
const byId = Object.fromEntries(NODES.map(n => [n.id, n]));
const $ = s => document.getElementById(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const KEY = "qa-knowledge-tree-v1";

/* ---- saved progress (this browser only) ---- */
let S = {done:{}, ans:{}, who:""};
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const done = id => !!S.done[id];
const missing = n => n.needs.filter(x => !done(x));
const status = n => done(n.id) ? "done" : missing(n).length ? "locked" : "open";
const WORD = {done:"Mastered", open:"Ready to learn", locked:"Needs earlier topics"};

/* ---- positions, in a 1200 x 1330 drawing ---- */
const POS = {
  R1:[600,1130], R2:[330,1160], R3:[870,1160], R4:[215,1245], R5:[985,1245],
  T1:[600,1000], T2:[600,940], T3:[600,880], T4:[600,820], T5:[600,760], T6:[600,700], T7:[600,640],
  Q1:[245,960], Q2:[180,880], Q3:[280,800], Q4:[185,720], Q5:[285,640],
  Q6:[965,940], Q7:[985,850], Q8:[950,760], Q9:[975,670],
  S1:[405,500], S2:[195,430], S3:[395,350], S4:[170,280], S5:[370,205],
  A0:[795,500], A1:[1035,440], A2:[1040,365], B1:[790,335], B2:[990,270], B3:[810,195]
};
/* where each limb leaves the tree */
const FROM = {Q1:[600,985],Q2:[600,925],Q3:[600,865],Q4:[600,805],Q5:[600,740],Q6:[600,965],Q7:[600,895],Q8:[600,820],Q9:[600,740],
  S1:[590,625],S2:"S1",S3:"S1",S4:"S3",S5:"S3",A0:[610,625],A1:"A0",A2:"A0",B1:"A0",B2:"B1",B3:"B1",
  R1:[600,1050],R2:[590,1060],R3:[610,1060],R4:[590,1055],R5:[610,1055]};
const SHORT = {Q3:"Function and journeys",Q4:"API and integration",Q6:"Performance",Q8:"Bug investigation",Q9:"Automation",S2:"Identity and access",S3:"Input and injection",
  A1:"AI-assisted testing",B1:"Evaluating output",B2:"AI security",B3:"Bias and drift",T6:"See and control",Q7:"Usability and access"};
const label = n => SHORT[n.id] || n.n;
const width = n => Math.max(110, label(n).length * 10.4 + 44);

function limb(id) {
  let f = FROM[id]; const p = POS[id], base = typeof f !== "string";
  if (!base) f = POS[f];
  const root = byId[id].g === "root";
  const w = root ? 20 : base ? (byId[id].g === "qa" ? 15 : 30) : 11;
  const d = base && !root ? `M${f[0]} ${f[1]}C${(f[0]*.55+p[0]*.45)} ${f[1]-20} ${(f[0]*.3+p[0]*.7)} ${p[1]+10} ${p[0]} ${p[1]}`
    : `M${f[0]} ${f[1]}C${f[0]} ${(f[1]+p[1])/2} ${p[0]} ${(f[1]+p[1])/2} ${p[0]} ${p[1]}`;
  return `<path class="limb" stroke-width="${w}" d="${d}"${root ? ' style="stroke:#8a6448"' : ""}/>`;
}
function leaves(w) { /* a sprig that appears when a node is mastered */
  const l = (x, y, r) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0C6-11 20-11 28 0C20 11 6 11 0 0Z" fill="#6fae5c" stroke="#22693f" stroke-width="1.5"/>`;
  const h = w / 2;
  return `<g class="leafs" aria-hidden="true">${l(h-12,-16,-50)}${l(h-4,-10,-12)}${l(-h+12,-16,-130)}${l(-h+4,-10,-168)}</g>`;
}
function drawTree() {
  const pill = n => {
    const [x, y] = POS[n.id], w = width(n);
    return `<g class="node" data-id="${n.id}" tabindex="0" role="button" transform="translate(${x} ${y})" style="--c:var(--${n.g})">
      ${n.g === "root" ? "" : leaves(w)}<rect x="${-w/2}" y="-22" width="${w}" height="44" rx="22"/><text>${esc(label(n))}</text></g>`;
  };
  const blob = (c, o, list) => `<g fill="${c}" opacity="${o}">${list.map(b => `<ellipse cx="${b[0]}" cy="${b[1]}" rx="${b[2]}" ry="${b[3]}"/>`).join("")}</g>`;
  $("tree").innerHTML = `<svg viewBox="0 0 1200 1330" role="group" aria-label="Tree of ${NODES.length} topics. Use Tab to move between them.">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0ea"/><stop offset="1" stop-color="#f1f6f8"/></linearGradient>
  <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b372d"/><stop offset="1" stop-color="#2a1e19"/></linearGradient></defs>
  <rect width="1200" height="1330" fill="url(#sky)"/>
  ${blob("#bcd9b8", .75, [[200,900,185,130],[260,740,215,150],[190,660,150,90],[980,890,190,130],[960,740,205,150]])}
  ${blob("#edc3c4", .7, [[320,440,240,130],[270,310,235,150],[300,205,190,85]])}
  ${blob("#c9c8ec", .8, [[900,440,240,130],[920,310,240,150],[880,205,190,85]])}
  <path d="M0 1050Q300 1030 600 1048T1200 1044V1330H0Z" fill="url(#soil)"/>
  ${NODES.filter(n => n.g !== "trunk").map(n => limb(n.id)).join("")}
  <path d="M520 1068C556 1020 556 900 562 780C566 700 566 640 572 590H628C634 640 634 700 638 780C644 900 644 1020 680 1068Q600 1046 520 1068Z" fill="var(--bark)"/>
  <text class="cap" x="285" y="92" fill="var(--sec)">Cybersecurity</text><text class="capd" x="285" y="120" fill="#5b3338">Add someone who wants it to fail</text>
  <text class="cap" x="905" y="92" fill="var(--ai)">AI</text><text class="capd" x="905" y="120" fill="#36356b">When the right answer varies</text>
  <text class="cap" x="600" y="1206" fill="#f3e6da" style="font-size:26px">Roots</text><text class="capd" x="600" y="1232" fill="#e2cfc0">How the system works</text>
  <text class="cap" x="150" y="1022" fill="var(--qa)" style="font-size:26px">QA branches</text>
  <g id="deps"></g>${NODES.map(pill).join("")}</svg>`;
  $("tree").querySelectorAll(".node").forEach(g => {
    g.onclick = () => open_(g.dataset.id);
    g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open_(g.dataset.id); } };
  });
}
function drawList() {
  $("list").innerHTML = Object.entries(GROUPS).map(([g, v]) => `<h2 style="--c:var(--${g})">${v.n}</h2><p>${v.d}</p>` +
    NODES.filter(n => n.g === g).map(n => `<button type="button" class="item ${status(n)}" data-id="${n.id}" style="--c:var(--${g})" ${n.id === cur ? 'aria-current="true"' : ""}><b>${esc(n.n)}</b><span>${WORD[status(n)]}</span></button>`).join("")).join("");
  $("list").querySelectorAll(".item").forEach(b => b.onclick = () => open_(b.dataset.id));
}

/* ---- state to screen ---- */
let cur = null;
const nextId = () => ORDER.find(id => !done(id) && !missing(byId[id]).length);
function paint() {
  const near = new Set(cur ? byId[cur].needs.concat(byId[cur].links.map(l => l[1])) : []);
  document.querySelectorAll(".node").forEach(g => {
    const n = byId[g.dataset.id], st = status(n);
    g.setAttribute("class", `node ${st}${n.id === cur ? " sel" : ""}${near.has(n.id) ? " rel" : ""}`);
    g.setAttribute("aria-label", `${n.n}. ${GROUPS[n.g].n}. ${WORD[st]}.`);
  });
  $("tree").classList.toggle("dim", !!cur);
  $("deps").innerHTML = cur ? byId[cur].needs.map(id => {
    const a = POS[id], b = POS[cur], bend = a[0] === b[0] ? 170 : 0;
    return `<path class="dep" d="M${a[0]} ${a[1]}Q${(a[0]+b[0])/2+bend} ${(a[1]+b[1])/2-(bend?0:30)} ${b[0]} ${b[1]}"/>`;
  }).join("") : "";
  const c = NODES.filter(n => done(n.id)).length, k = CORE.filter(done).length;
  $("count").textContent = k < CORE.length ? `${c} of ${NODES.length} mastered. Core path: ${k} of ${CORE.length}` : `${c} of ${NODES.length} mastered. Core path complete`;
  $("fill").style.width = (100 * c / NODES.length) + "%";
  $("next").disabled = !nextId();
  drawList();
}
const chip = id => `<button type="button" class="chip ${done(id) ? "done" : ""}" data-go="${id}" style="--c:var(--${byId[id].g})">${esc(byId[id].n)}</button>`;

function welcome() {
  const started = Object.keys(S.done).length;
  $("panel").innerHTML = `<h2>${started ? "Welcome back" : "Learn the trunk before the leaves"}</h2>
  <p class="idea">Tools change every few years. The ideas underneath them hardly change at all. Start at the roots, climb the trunk, and every branch will make sense.</p>
  <h3>How to use the tree</h3>
  <p>Pick a topic and read it. Write your own answer to the mastery check before you look at the strong answer. When you could explain it to a colleague, mark it as mastered and the tree grows a leaf.</p>
  <ul class="legend"><li><i class="key"></i>Ready to learn</li><li><i class="key l"></i>Needs earlier topics first (you can still read it)</li><li><i class="key d"></i>Mastered</li></ul>
  <h3>Your path</h3>
  <p>Everyone completes the core path: the roots, the trunk, and the first four QA branches plus Bug investigation. After that, choose where to go deeper.</p>
  <div class="row"><button class="primary" type="button" id="go">${started ? "Continue with" : "Start with"} ${esc(byId[nextId() || "R1"].n)}</button></div>`;
  $("go").onclick = () => open_(nextId() || "R1");
}

function open_(id, focus = true) {
  cur = id; const n = byId[id], miss = missing(n), P = $("panel");
  try { history.replaceState(null, "", "#" + id); } catch (e) {}
  P.style.setProperty("--c", `var(--${n.g})`);
  P.innerHTML = `<button type="button" class="back" id="back">Back to the tree</button>
  <p class="where">${n.track || GROUPS[n.g].n}${n.from ? `, grown from: ${esc(n.from.charAt(0).toLowerCase() + n.from.slice(1))}` : ""}</p>
  <h2>${esc(n.n)}</h2><p class="idea">${esc(n.idea)}</p>
  <h3>Why it exists</h3><p>${esc(n.why)}</p>
  <h3>Learn first</h3><p>${n.needs.length ? n.needs.map(chip).join("") : "Nothing. This is where the tree begins."}</p>
  <h3>How it connects</h3><ul class="rels">${n.links.map(([r, t]) => `<li><span>${esc(r)}</span>${chip(t)}</li>`).join("")}</ul>
  <h3>In an online store</h3><p>${esc(n.ex)}</p>
  <h3>Common misconception</h3><p class="myth">${esc(n.myth)}</p>
  <h3>Smaller ideas inside it</h3>
  ${n.twigs.map(t => `<details><summary>${esc(t[0])}</summary><p>${esc(t[1])}</p><p><b>Try this:</b> ${esc(t[2])}</p></details>`).join("")}
  <h3>Words and tools</h3><dl>${n.leaves.map(l => `<dt>${esc(l[0])}</dt><dd>${esc(l[1])}</dd>`).join("")}</dl>
  <section class="check"><h3>Mastery check</h3><p>${esc(n.check)}</p>
    <label for="ans">Your answer</label><textarea id="ans" rows="5">${esc(S.ans[id] || "")}</textarea>
    <div class="row"><button type="button" id="show">Compare with a strong answer</button></div>
    <div id="good" class="good" hidden><p><b>A strong answer</b></p><p>${esc(n.good)}</p><p class="note">Yours can differ and still be right. Ask whether you could defend it to a colleague.</p></div>
    <div class="row" id="act"></div><p class="note" id="msg" role="status"></p></section>`;
  P.querySelectorAll("[data-go]").forEach(b => b.onclick = () => open_(b.dataset.go));
  $("back").onclick = () => $("map").scrollIntoView();
  const act = $("act"), msg = $("msg"), ans = $("ans");
  let seen = done(id);
  const sync = () => {
    $("show").disabled = ans.value.trim().length < 20 && !seen;
    $("good").hidden = !seen; $("show").hidden = seen;
    if (done(id)) {
      const nx = nextId();
      act.innerHTML = (nx ? `<button type="button" class="primary" id="fwd">Next: ${esc(byId[nx].n)}</button>` : "") + `<button type="button" class="quiet" id="undo">Mark as not mastered</button>`;
      if (nx) $("fwd").onclick = () => open_(nx);
      $("undo").onclick = () => { delete S.done[id]; save(); paint(); sync(); msg.textContent = "Marked as not mastered."; };
      msg.textContent = "Mastered.";
    } else if (miss.length) {
      act.innerHTML = ""; msg.innerHTML = "You can practise now. To mark this as mastered, first master " + esc(miss.map(x => byId[x].n).join(", ")) + ".";
    } else if (seen) {
      act.innerHTML = `<button type="button" class="primary" id="ok">I can explain this: mark as mastered</button>`;
      $("ok").onclick = () => { S.done[id] = new Date().toISOString().slice(0, 10); save(); paint(); sync(); };
      msg.textContent = "";
    } else { act.innerHTML = ""; msg.textContent = "Write at least a sentence to unlock the strong answer."; }
  };
  ans.oninput = () => { S.ans[id] = ans.value; save(); if (!seen) $("show").disabled = ans.value.trim().length < 20; };
  $("show").onclick = () => { seen = true; sync(); };
  sync(); paint(); P.scrollTop = 0;
  if (focus) { P.focus({preventScroll:true}); if (matchMedia("(max-width:900px)").matches) P.scrollIntoView(); }
}

/* ---- views, report ---- */
function view(v) {
  $("tree").hidden = v !== "tree"; $("list").hidden = v !== "list";
  $("vTree").setAttribute("aria-pressed", v === "tree"); $("vList").setAttribute("aria-pressed", v === "list");
}
$("vTree").onclick = () => view("tree"); $("vList").onclick = () => view("list");
$("next").onclick = () => { const x = nextId(); if (x) open_(x); };
function report() {
  const d = NODES.filter(n => done(n.id));
  return `QA Knowledge Tree report${S.who ? " for " + S.who : ""}\nMastered: ${d.length} of ${NODES.length}. Core path: ${CORE.filter(done).length} of ${CORE.length}.\nNext to learn: ${nextId() ? byId[nextId()].n : "nothing, the tree is complete"}\n` +
    NODES.filter(n => done(n.id) || (S.ans[n.id] || "").trim()).map(n => `\n${n.n} (${done(n.id) ? "mastered " + S.done[n.id] : "in progress"})\nQuestion: ${n.check}\nAnswer: ${(S.ans[n.id] || "").trim() || "(none written)"}\n`).join("");
}
let armed = false;
const calm = () => { armed = false; $("reset").textContent = "Clear my progress"; };
$("report").onclick = () => { $("who").value = S.who; $("rep").value = report(); $("dlgMsg").textContent = ""; calm(); $("dlg").showModal(); };
$("who").oninput = () => { S.who = $("who").value; save(); $("rep").value = report(); };
$("copy").onclick = async () => {
  try { await navigator.clipboard.writeText($("rep").value); $("dlgMsg").textContent = "Report copied."; }
  catch (e) { $("rep").select(); $("dlgMsg").textContent = "Press Ctrl+C or Cmd+C to copy the selected report."; }
};
$("closeDlg").onclick = () => $("dlg").close();
$("reset").onclick = () => {
  if (!armed) { armed = true; $("reset").textContent = "Press again to clear all answers and progress"; return; }
  S = {done:{}, ans:{}, who:""}; save(); cur = null; paint(); welcome(); $("dlg").close();
};

drawTree(); paint();
view(matchMedia("(max-width:900px)").matches ? "list" : "tree");
const h = location.hash.slice(1);
if (byId[h]) open_(h, matchMedia("(max-width:900px)").matches); else welcome();
if (!$("tree").hidden && !matchMedia("(max-width:900px)").matches) $("map").scrollTop = 1e5;
