import { test } from "node:test"; import assert from "node:assert/strict"
import * as G from "../src/life.js"
const play = (seed, how) => { const d = G.dice(seed), m = G.dice(seed + 1), l = G.dice(seed + 2), s = G.begin(), run = G.draw(d); let burnt = 0, ready = []
  run.forEach((_, t) => { let e = run[t]; while (s.month < G.AT[t]) G.month(s, G.market(m), l); e = G.plan(run, s)[t]; const a = G.arrive(s, t, e, l); e = a.scene; ready.push(G.covered(s)); if (a.burnt) burnt++; else G.choose(s, e.picks[how(e, d, s)], l) }); s.ready = ready.slice(1).reduce((a, b) => a + b) / 5
  const mid = G.middle(G.futures(s, null, seed, 200)); return { s, burnt, mid, score: G.score(mid, s) } }
const styles = { frugal: (e) => e.picks.map((p, i) => [p.life, i]).sort((a, b) => a[0] - b[0])[0][1], happy: (e) => e.picks.map((p, i) => [p.life, i]).sort((a, b) => b[0] - a[0])[0][1], random: (e, d) => Math.floor(d.u() * e.picks.length), smart: (e, d, s) => { const v = e.picks.map((p, i) => [G.middle(G.futures(s, p.pick, 9, 60)) / 160000 * 50 + (p.life / 37) * 35, i]); return v.sort((a, b) => b[0] - a[0])[0][1] } }
test("the same future has the same luck", () => { const s = G.begin(); assert.deepEqual(G.futures(s, null, 5, 50), G.futures(s, null, 5, 50)) })
test("a thousand futures are quick", () => { const t = performance.now(); G.futures(G.begin(), null, 5); assert.ok(performance.now() - t < 400) })
test("no money turns into nonsense", () => { for (let i = 0; i < 300; i++) { const { s } = play(i, styles.random); for (const k of ["cash", "stocks", "retire", "card", "loan", "plan", "life"]) assert.ok(Number.isFinite(s[k]) && s[k] >= -1e-6, k + s[k]) } })
test("the full match beats skipping it", () => { const s = G.begin(); s.month = 24; const p = G.TURNS[2][0].picks; assert.ok(G.middle(G.futures(s, p[0].pick, 3)) > G.middle(G.futures(s, p[2].pick, 3)) + 20000) })
test("only saving burns you out, only fun does not win", () => { const avg = (h) => { let a = { b: 0, m: 0, l: 0, s: 0, r: 0 }; for (let i = 0; i < 200; i++) { const g = play(i * 7, h); a.b += g.burnt; a.m += g.mid; a.l += g.s.life; a.s += g.score; a.r += g.s.ready } for (const k in a) a[k] = +(a[k] / 200).toFixed(2); return a }; const R = Object.fromEntries(Object.entries(styles).map(([k, h]) => [k, avg(h)])); console.log(R); assert.ok(R.frugal.b > 0.35); assert.ok(R.smart.s > R.happy.s + 4 && R.smart.s > R.frugal.s + 4 && R.smart.s > R.random.s + 8) })
test("what every choice does", () => { for (const [t, list] of G.TURNS.entries()) for (const e of list) { const g = []; for (let i = 0; i < 12; i++) { const l = G.dice(i + 5), m = G.dice(i + 99), s = G.begin(); while (s.month < G.AT[t]) { if (s.month === 24) s.share = 0.03; G.month(s, G.market(m), l) } const c = G.arrive(s, t, e, l).scene; g.push([...c.picks.map((p) => G.middle(G.futures(s, p.pick, i, 200))), s.cash]) } console.log(e.id, g[0].map((_, j) => Math.round(g.reduce((a, r) => a + r[j], 0) / 12 / 100) / 10).join(" ")) } })

// Plays thousands of lives and looks for a story that contradicts itself.
test("the story always fits what you did", () => {
  const seen = {}, bad = []; let sample = []
  for (let i = 0; i < 6000; i++) {
    const d = G.dice(i), m = G.dice(i + 1e5), l = G.dice(i + 2e5), s = G.begin(), run = G.draw(d), did = [], lines = [], no = (why) => bad.push(why + " | " + lines.join(" / "))
    for (let t = 0; t < 6; t++) {
      while (s.month < G.AT[t]) G.month(s, G.market(m), l)
      G.plan(run, s); const before = G.copy(s), a = G.arrive(s, t, run[t], l), e = a.scene, all = did.join(" ")
      if (a.back) { lines.push("* " + a.back); seen[a.back.replace(/\$[\d,]+/g, "$")] = (seen[a.back.replace(/\$[\d,]+/g, "$")] ?? 0) + 1 }
      if (a.burnt) { did.push("burned"); lines.push("burned out"); continue }
      if (/stiffed/.test(Object.keys(before.flags)) && e.id === "stand") no("Jordan is gone but opens a stand")
      if (/still friends/.test(a.back) && !/didn't lend/.test(all)) no("friends line")
      if (/Nobody asked/.test(a.back) && !/stayed home/.test(all)) no("shore line")
      if (/remembered you/.test(a.back) && !/robotics/.test(all)) no("lab line")
      if (/closed last winter/.test(a.back) && s.flags.stand !== 0) no("stand closed but paid")
      if (/came back/.test(a.back) && !(s.flags.stand > 0)) no("stand paid but closed")
      if (/coworker/.test(a.back) && s.self) no("freelancer has coworkers")
      if (/still paying/.test(a.back) && s.card < 300) no("paid off already")
      if (/last hospital payment/.test(a.back) && s.plan > 0) no("plan not finished")
      if (e.picks.length < 2) no("no real choice")
      const p = e.picks[Math.floor(d.u() * e.picks.length)], had = G.copy(s); G.choose(s, p, l)
      if (/undefined|NaN|=>/.test([e.ask, e.why, p.name, p.note, p.did, a.back].join())) no("broken text")
      if (/partly on a card/.test(p.did) !== (s.card > had.card + 0.5 && !/put a/.test(p.did))) no("card not told: " + p.did)
      if (/still there/.test(a.back) && /moved to a job|run a team/.test(lines.slice(0, -1).join())) no("left that job already")
      if (/sold everything/.test(p.did) && had.stocks + had.retire < 1) no("sold nothing")
      if (/clear debt/.test(p.did) && G.owed(had) < 1) no("no debt to clear")
      did.push(p.did); lines.push(p.did)
    }
    while (s.month < 180) G.month(s, G.market(m), l)
    const pt = G.parts(G.worth(s), s), h = G.title(pt, s); lines.push("= " + h); if (/Safe|A good life, and/.test(h) && did.includes("burned")) no("headline hides the burnout")
    if (i < 4) sample.push(lines.join("\n  "))
  }
  console.log(sample.join("\n\n")); console.log(seen); assert.deepEqual([...new Set(bad)].slice(0, 5), [])
})
