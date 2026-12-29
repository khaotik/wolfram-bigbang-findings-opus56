"use strict";
const $ = id => document.getElementById(id);
const chart = $("chart");
const M = { left: 74, right: 18, top: 16, bottom: 48 };
const cache = new Map();
let list = [], rule = null, graph = null, data = null, pointer = null, view = null;

const show = n => n.toLocaleString("en-US");
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const fixed = (v, digits) => v === null || v === undefined ? "–" : v.toFixed(digits);
const middle = v => { v.sort((a, b) => a - b); const h = v.length >> 1; return v.length % 2 ? v[h] : (v[h - 1] + v[h]) / 2; };

/* The three charts. A set is one group of lines that share a colour and their x values: { id, colour, x, lines }.
   `boxes` are the check boxes that show or hide sets: [id, label, colour]. */
const KINDS = {
  dimension: {
    x: "ball radius r", y: "vertex_count", log: [true, true], legend: "Events",
    boxes: [["10000", "10k", 0], ["30000", "30k", 1], ["90000", "90k", 2]],
    sets: d => d.dimension.sizes.map((s, i) => ({ id: String(s.size), colour: i, x: s.radii, lines: s.counts, size: s })),
    heads: r => ["Events", "Vertices", "Largest piece", "Farthest radius", at("Median vertex count", "r", r),
      ["Local slope", "d log(count) / d log(r), around the radius under the pointer"],
      ["δ", "Tree test: half the gap between the two largest pair sums, averaged over sets of four vertices within r"],
      ["δ / r", "Tree test relative to the radius"]],
    row: (s, i, r) => {
      const z = s.size, q = i === null ? null : delta(z, r);
      return [show(z.size), show(z.vertices), z.component === z.vertices ? "all" : (100 * z.component / z.vertices).toFixed(1) + "%",
        show(Math.max(...lines(s).map(v => s.x[v.length - 1]))), i === null ? "–" : show(Math.round(median(s, i))),
        fixed(i === null ? null : slope(s, i), 2), fixed(q, 2), fixed(q === null ? null : q / r, 3)];
    },
    facts: () => data.dimension.note ? [["Note", data.dimension.note]] : [],
    hints: ["Each chart line is one starting vertex. Point at the chart to read a radius. The local slope is d log(vertex_count) / d log(r), the local " +
      "dimension. Lines flatten on the right because the hypergraph ends, not because its dimension falls.",
      "δ is the tree test: near 0 in a tree, even one with small loops, and a constant in a hyperbolic sheet. In a flat sheet or a solid it " +
      "grows with r, so δ / r stays level instead."],
  },
  activity: {
    x: "events", y: "active sites", log: [false, false], legend: "Initial condition",
    boxes: [["first", "same as in the picture", 0], ["other", "others", 3]],
    sets: d => ["first", "other"].map(id => {
      const runs = d.activity.runs.filter(r => r.first === (id === "first")).map(r => r.y);
      return { id, colour: id === "first" ? 0 : 3, lines: runs, x: runs.length ? runs[0].map((_, i) => i * d.activity.every) : [] };
    }),
    heads: r => ["Initial condition", "Worldlines shown", at("Median active sites", "event", r), "Fewest", "Most"],
    row: (s, i) => {
      const v = i === null ? null : lines(s).map(l => l[i]);
      return [s.id === "first" ? "same as in the picture" : "others", show(lines(s).length), ...(v === null ? ["–", "–", "–"] :
        [show(median(s, i)), show(Math.min(...v)), show(Math.max(...v))])];
    },
    facts: () => {
      const a = graph.activity;
      return [["Worldlines measured", show(a.universes)], ["Active sites after 10,000 events", `${fixed(a.sites_end, 1)} ± ${fixed(a.sites_end_sd, 1)}`],
        ["Growth: sites ~ events^a", `a = ${fixed(Math.abs(a.sites_growth), 2)}`], ["Choice per event", `${fixed(a.choice_bits, 1)} bits`],
        ["Parallelism", fixed(a.parallelism, 1)]];
    },
    hints: ["An active site is a set of hyperedges that the rule can be applied to right now. Each chart line represents one worldline: one " +
      "chain of valid events, chosen by the PRNG. Lines of the same initial condition are worldlines of the same universe.",
      "Parallelism is the number of events divided by the longest chain of events that depend on each other: 1 means strictly one after another. " +
      "The numbers above summarise all measured worldlines of the rule."],
  },
  dispersion: {
    x: "radius", y: "vertices within radius", log: [true, true], legend: "Vertices",
    boxes: [["active", "active, around an active one", 1], ["all", "all, around any one", 3]],
    sets: d => ["active", "all"].map(id => {
      const v = d.dispersion.runs.map(r => r[id].slice(0, Math.min(r.active.length, r.all.length)));
      return { id, colour: id === "active" ? 1 : 3, lines: v, x: Array.from({ length: Math.max(0, ...v.map(l => l.length)) }, (_, i) => i) };
    }),
    heads: r => ["Vertices", "Worldlines shown", at("Median count", "r", r), ["Local slope", "d log(count) / d log(r), around the radius under the pointer"]],
    row: (s, i) => [s.id === "active" ? "active, around an active one" : "all, around any one", show(lines(s).length),
      i === null ? "–" : show(+median(s, i).toPrecision(3)), fixed(i === null ? null : slope(s, i), 2)],
    facts: () => {
      const d = graph.dispersion;
      return [["Worldlines measured", show(d.universes)], ["Active dimension", fixed(d.active_dim, 2)], ["Space dimension", fixed(d.all_dim, 2)],
        ["Dispersion ratio", fixed(d.ratio, 2)], ["Rimness", fixed(d.rimness, 2)], ["Gap", fixed(d.gap, 2)], ["Frozen", fixed(d.frozen, 2)]];
    },
    hints: ["Active vertices are those used by the next 1,000 events, after 10,000. If their lines are less steep than the grey ones, activity is concentrated: on the " +
      "rim of a sheet the slope is about 1, while the sheet itself has 2. Where both run side by side, activity is everywhere.",
      "Dispersion ratio: active dimension over space dimension, with an estimator that suits sparse sets; not measured for A and B. Rimness: 1 " +
      "anywhere, about 0.5 on a straight rim. Gap: distance to the nearest active vertex relative to random ones, above 1 when clumped. " +
      "Frozen: share of vertices never used again up to 40,000 events."],
  },
};
const kind = () => KINDS[$("kind").value];
const at = (text, name, r) => r === null ? text : `${text} at ${name}${name === "r" ? " =" : ""} ${show(r)}`;
const boxes = () => [...document.querySelectorAll("#sets input")];

// ---------------------------------------------------------------- the selection lives in the page address

/** Check boxes and log scales start afresh whenever the kind of chart changes. */
function setKind(name) {
  $("kind").value = name;
  const k = kind(), legend = document.createElement("legend");
  legend.textContent = k.legend;
  $("sets").replaceChildren(legend, ...k.boxes.map(([id, text, colour]) => {
    const label = document.createElement("label"), box = document.createElement("input"), key = document.createElement("i");
    box.type = "checkbox"; box.value = id; box.checked = true; key.className = "s" + colour;
    box.addEventListener("change", changed);
    label.append(box, key, text);
    return label;
  }));
  [$("logx").checked, $("logy").checked] = k.log;
  $("hints").replaceChildren(...k.hints.map(t => { const p = document.createElement("p"); p.className = "hint"; p.textContent = t; return p; }));
}

function readAddress() {
  const p = new URLSearchParams(location.hash.slice(1));
  setKind(Object.hasOwn(KINDS, p.get("chart") ?? "") ? p.get("chart") : "dimension");
  rule = list.some(g => g.name === p.get("rule")) ? p.get("rule") : (rule ?? list[0].name);
  if ([...$("samples").options].some(o => o.value === p.get("samples"))) $("samples").value = p.get("samples");
  for (const a of ["x", "y"]) if (p.has(a)) $("log" + a).checked = p.get(a) === "log";
  if (p.has("show")) boxes().forEach(b => b.checked = p.get("show").split(",").includes(b.value));
}

function writeAddress() {
  const p = new URLSearchParams({ chart: $("kind").value, rule, samples: $("samples").value,
    x: $("logx").checked ? "log" : "linear", y: $("logy").checked ? "log" : "linear" });
  history.replaceState(null, "", `#${p}&show=${boxes().filter(b => b.checked).map(b => b.value).join(",")}`);
}

// ---------------------------------------------------------------- data

/** Puts text on the clipboard. The modern way works only on https and on this computer, so there is an older one as well. */
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* try the older way */ }
  const area = document.createElement("textarea"), focused = document.activeElement;
  area.value = text;
  area.style.cssText = "position: fixed; top: 0; opacity: 0";
  document.body.append(area);
  area.select();
  const done = document.execCommand("copy");
  area.remove();
  focused?.focus();
  return done;
}

function copyButton(name, text) {
  const button = document.createElement("button");
  button.type = "button"; button.className = "copy"; button.textContent = "copy";
  button.setAttribute("aria-label", `copy ${name.toLowerCase()}`);
  button.addEventListener("click", async () => {
    button.textContent = await copy(text) ? "copied" : "failed";
    clearTimeout(button.timer);
    button.timer = setTimeout(() => { button.textContent = "copy"; }, 1500);
  });
  return button;
}

/** Fills a list with [name, value, style]; style 1: as code, 2: as code with a copy button. */
function terms(target, pairs) {
  target.replaceChildren(...pairs.map(([k, v, code]) => {
    const div = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
    const inner = code ? document.createElement("code") : dd;
    dt.textContent = k;
    inner.textContent = v;
    if (code) dd.append(inner);
    if (code === 2) dt.append(copyButton(k, v));
    div.append(dt, dd);
    return div;
  }));
}

async function select() {
  const name = rule;
  graph = list.find(g => g.name === name);
  data = null;
  $("name").textContent = name;
  $("sequence").src = `sequences/${name}.jpg`;
  $("sequence").alt = `Nine snapshots of ${name} between its initial condition and 10,000 events`;
  terms($("about"), [["Rule", graph.rule, 2], ["Initial condition", graph.initial, 2], ["PRNG seed", graph.seed, 1], ["Search", graph.series]]);
  draw();
  try {
    if (!cache.has(name)) {
      const r = await fetch(`data/${name}.json`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      cache.set(name, await r.json());
    }
  } catch (e) {
    if (graph.name === name) message(`Could not load data/${name}.json (${e.message})`);
    return;
  }
  if (graph.name !== name) return;              // another one was chosen meanwhile
  data = cache.get(name);
  draw();
}

const lines = s => s.lines.slice(0, +$("samples").value);
const shown = () => data ? kind().sets(data).filter(s => s.lines.length && boxes().some(b => b.checked && b.value === s.id)) : [];

/** Median over the shown lines at stored place i. A line that has ended stays at its last value. */
const median = (s, i) => middle(lines(s).map(v => v[Math.min(i, v.length - 1)]));

function nearest(xs, x) {
  let lo = 0, hi = xs.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; xs[m] <= x ? lo = m : hi = m; }
  return x - xs[lo] <= xs[hi] - x ? lo : hi;
}

/** Slope of the median on log axes, between radii about 15% below and above, at least one step each way. */
function slope(s, i) {
  const r = s.x, a = Math.max(1, Math.min(i - 1, nearest(r, r[i] / 1.15))),
    b = Math.min(r.length - 1, Math.max(i + 1, nearest(r, r[i] * 1.15)));
  return i < 1 || b <= a ? null : Math.log(median(s, b) / median(s, a)) / Math.log(r[b] / r[a]);
}

/** Tree test at radius r: median over the shown lines, interpolated between the stored radii. */
function delta(s, r) {
  const radii = s.delta_radii, j = Math.max(1, radii.findIndex(v => v >= r)), t = (r - radii[j - 1]) / (radii[j] - radii[j - 1]);
  const v = s.deltas.slice(0, +$("samples").value).map(l => {
    const a = l[Math.min(j - 1, l.length - 1)], b = l[Math.min(j, l.length - 1)];
    return t === 0 ? a : t === 1 ? b : a === null || b === null ? null : a + t * (b - a);
  }).filter(x => x !== null);
  return r < 1 || !v.length ? null : middle(v);
}

// ---------------------------------------------------------------- chart

function message(text) {
  $("message").textContent = text;
  $("message").hidden = !text;
}

function ticks(lo, hi, log, room) {
  if (log) {
    const out = [];
    for (const steps of [[1], [1, 2, 5], [1, 2, 3, 4, 5, 6, 7, 8, 9]]) {
      out.length = 0;
      for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++)
        for (const k of steps) { const v = +(k * 10 ** e).toPrecision(6); if (v >= lo * .999 && v <= hi * 1.001) out.push(v); }
      if (out.length >= 4) break;
    }
    return out;
  }
  const rough = (hi - lo) / room, p = 10 ** Math.floor(Math.log10(rough)), step = [1, 2, 5, 10].find(k => k * p >= rough) * p;
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-6; v += step) out.push(+v.toPrecision(6));
  return out;
}

function draw() {
  const box = chart.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, c = chart.getContext("2d");
  chart.width = Math.round(box.width * dpr);
  chart.height = Math.round(box.height * dpr);
  c.scale(dpr, dpr);
  const W = box.width, H = box.height, logx = $("logx").checked, logy = $("logy").checked, k = kind(), sets = shown();
  chart.setAttribute("aria-label", `${k.y} against ${k.x}${graph ? " for " + graph.name : ""}`);
  view = null;
  message(!data ? "" : sets.length ? "" : boxes().some(b => b.checked) ? "No such worldlines for this rule." : "Tick at least one box above.");
  if (sets.length) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const from = logx ? 1 : 0;                   // a logarithmic axis has no place for 0
    for (const s of sets) for (const v of lines(s)) {
      x0 = Math.min(x0, s.x[from]); x1 = Math.max(x1, s.x[v.length - 1]);
      for (let i = from; i < v.length; i++) { y0 = Math.min(y0, v[i]); y1 = Math.max(y1, v[i]); }
    }
    if (logy) y0 = Math.max(y0, .5);
    else { y0 = 0; y1 *= 1.04; }
    if (logy && y1 < y0 * 4) { y0 /= 2; y1 *= 2; }              // a constant number of sites still needs an axis
    const fx = logx ? Math.log : v => v, fy = logy ? v => Math.log(Math.max(v, y0)) : v => v;
    const X = v => M.left + (fx(v) - fx(x0)) / (fx(x1) - fx(x0)) * (W - M.left - M.right);
    const Y = v => H - M.bottom - (fy(v) - fy(y0)) / (fy(y1) - fy(y0)) * (H - M.top - M.bottom);
    view = { X, Y, x0, x1, logx, fx };

    c.font = "13px system-ui, sans-serif";
    c.lineWidth = 1;
    c.strokeStyle = css("--grid");
    c.fillStyle = css("--muted");
    c.textAlign = "center";
    c.textBaseline = "top";
    let last = -Infinity;
    for (const v of ticks(x0, x1, logx, 8)) {
      c.beginPath(); c.moveTo(X(v), M.top); c.lineTo(X(v), H - M.bottom); c.stroke();
      const w = c.measureText(show(v)).width / 2, x = Math.min(X(v), W - w - 2);
      if (x - w > last + 8) { c.fillText(show(v), x, H - M.bottom + 7); last = x + w; }
    }
    c.textAlign = "right";
    c.textBaseline = "middle";
    last = Infinity;
    for (const v of ticks(y0, y1, logy, 7)) {
      c.beginPath(); c.moveTo(M.left, Y(v)); c.lineTo(W - M.right, Y(v)); c.stroke();
      if (Y(v) < last - 15) { c.fillText(show(v), M.left - 8, Y(v)); last = Y(v); }
    }
    c.fillStyle = css("--text");
    c.textAlign = "center";
    c.fillText(k.x, (M.left + W - M.right) / 2, H - 13);
    c.save();
    c.translate(13, (M.top + H - M.bottom) / 2);
    c.rotate(-Math.PI / 2);
    c.fillText(k.y, 0, 0);
    c.restore();

    c.lineJoin = "round";
    c.lineWidth = $("samples").value > 10 ? 1.25 : 2;
    c.globalAlpha = { 1: 1, 2: .9, 5: .75, 10: .6, 50: .35 }[$("samples").value];
    for (const s of [...sets].reverse()) {        // the first set on top
      c.strokeStyle = css("--s" + s.colour);
      for (const v of lines(s)) {
        c.beginPath();
        for (let i = from; i < v.length; i++) c.lineTo(X(s.x[i]), Y(v[i]));
        c.stroke();
      }
    }
    c.globalAlpha = 1;
  }

  // the x value under the pointer
  let r = null;
  if (view && pointer !== null && pointer >= M.left - 4 && pointer <= W - M.right + 4) {
    const t = Math.min(1, Math.max(0, (pointer - M.left) / (W - M.left - M.right)));
    const u = view.fx(view.x0) + t * (view.fx(view.x1) - view.fx(view.x0));
    const longest = sets.reduce((a, b) => b.x.length > a.x.length ? b : a).x;
    r = longest[nearest(longest, view.logx ? Math.exp(u) : u)];
    c.lineWidth = 1;
    c.strokeStyle = css("--muted");
    c.beginPath(); c.moveTo(view.X(r), M.top); c.lineTo(view.X(r), H - M.bottom); c.stroke();
    for (const s of sets) if (r <= s.x.at(-1)) {
      c.beginPath(); c.arc(view.X(r), view.Y(median(s, nearest(s.x, r))), 5, 0, 7);
      c.fillStyle = css("--s" + s.colour); c.fill();
      c.lineWidth = 2; c.strokeStyle = css("--surface"); c.stroke();
    }
  }
  $("heads").replaceChildren(...k.heads(r).map(h => {
    const th = document.createElement("th");
    [th.textContent, th.title] = Array.isArray(h) ? h : [h, ""];
    return th;
  }));
  $("rows").replaceChildren(...sets.map(s => {
    const tr = document.createElement("tr"), i = r === null || r > s.x.at(-1) ? null : nearest(s.x, r);
    k.row(s, i, r).forEach((t, n) => {
      const td = document.createElement("td");
      if (!n) { const key = document.createElement("i"); key.className = "s" + s.colour; td.append(key); }
      td.append(t);
      tr.append(td);
    });
    return tr;
  }));
  terms($("facts"), data ? k.facts() : []);
}

// ---------------------------------------------------------------- the universe picker

function fillPicker() {
  for (const name of new Set(list.map(g => g.series))) {
    const title = document.createElement("h3"), group = document.createElement("div");
    title.textContent = name;
    group.className = "group";
    for (const g of list) if (g.series === name) {
      const card = document.createElement("button"), img = document.createElement("img"), text = document.createElement("span");
      card.type = "button"; card.className = "card"; card.dataset.rule = g.name;
      img.loading = "lazy"; img.width = 720; img.height = 540; img.alt = ""; img.src = `sequences/${g.name}.jpg`;
      text.textContent = g.name;
      card.append(img, text);
      card.addEventListener("click", () => { rule = g.name; $("picker").close(); writeAddress(); select(); });
      group.append(card);
    }
    $("cards").append(title, group);
  }
}

$("open").addEventListener("click", () => {
  if (!list.length) return;
  $("picker").showModal();
  for (const card of document.querySelectorAll(".card")) {
    card.setAttribute("aria-current", card.dataset.rule === rule);
    if (card.dataset.rule === rule) { card.focus({ preventScroll: true }); card.scrollIntoView({ block: "center" }); }
  }
});
$("close").addEventListener("click", () => $("picker").close());
$("picker").addEventListener("click", e => { if (e.target === $("picker")) $("picker").close(); });      // outside the window

// ---------------------------------------------------------------- start

$("dark").checked = document.documentElement.dataset.theme !== "light";
$("dark").addEventListener("change", () => {
  const theme = document.documentElement.dataset.theme = $("dark").checked ? "dark" : "light";
  try { localStorage.setItem("theme", theme); } catch { /* the choice just does not outlive the page */ }
  draw();
});

const changed = () => { writeAddress(); draw(); };
$("kind").addEventListener("change", () => { setKind($("kind").value); changed(); });
for (const e of [$("samples"), $("logx"), $("logy")]) e.addEventListener("change", changed);
chart.addEventListener("pointermove", e => { pointer = e.offsetX; draw(); });
chart.addEventListener("pointerleave", () => { pointer = null; draw(); });
new ResizeObserver(draw).observe($("plot"));
addEventListener("hashchange", () => { readAddress(); select(); });

fetch("data/index.json").then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); }).then(all => {
  list = all;
  fillPicker();
  readAddress();
  select();
}).catch(e => message(`Could not load data/index.json (${e.message}). Start the page with launch-http-server.py.`));
