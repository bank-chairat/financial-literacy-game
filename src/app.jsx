import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { City } from "./city.js"
import { Crew, Plane, SETS } from "./people.jsx"
import { AT, FIRST, LAST, arrive, begin, choose, copy, covered, dice, draw, future, futures, market, middle, month, owed, parts, plan, scene, score, title, worth } from "./life.js"

const usd = (v) => (v < 0 ? "-$" : "$") + Math.abs(Math.round(v)).toLocaleString("en-US")
const k = (v) => (Math.abs(v) < 1000 ? usd(Math.round(v / 10) * 10) : `${v < 0 ? "-" : ""}$${Math.round(Math.abs(v) / 1000).toLocaleString("en-US")}k`)
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
const wait = (t) => new Promise((r) => setTimeout(r, window.quick ? 1 : t))
const lifeWord = (v) => (v < 34 ? "Worn out" : v < 44 ? "Tired" : v < 56 ? "Okay" : v < 70 ? "Good" : "Great")
const feels = (d) => (d === 0 ? "" : `Life ${d > 0 ? "up" : "down"}${Math.abs(d) <= 4 ? " a little" : Math.abs(d) >= 9 ? " a lot" : ""}`)
const best = { get: () => { try { return +localStorage.getItem("broad-street-best") || 0 } catch { return 0 } }, set: (v) => { try { localStorage.setItem("broad-street-best", v) } catch { /* private windows can refuse */ } } }

/** The way there, along the street grid. Every trip over the Schuylkill uses the Market Street Bridge. */
function route([x1, z1], [x2, z2]) {
  const p = (z1 > 14.500) !== (z2 > 14.500) ? [[x1, z1], [0.05, z1], [0.05, z2], [x2, z2]] : [[x1, z1], [x1, z2], [x2, z2]]
  const at = [0]; for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))
  return (t) => { const d = t * at[at.length - 1]; let i = 1; while (i < p.length - 1 && at[i] < d) i++; const f = Math.min(1, (d - at[i - 1]) / (at[i] - at[i - 1] || 1)); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f] }
}

export function App() {
  const box = useRef(null), canvas = useRef(null), pin = useRef(null), tag = useRef(null), city = useRef(null), where = useRef([0.35, 22.4])
  const [who, setWho] = useState({ look: "", s: begin() }), [run, setRun] = useState(0), [on, setOn] = useState(false), [broken, setBroken] = useState(false)
  useLayoutEffect(() => {
    let c; try { c = city.current = new City(canvas.current) } catch { setBroken(true); return }
    const fit = () => { const w = box.current.clientWidth, h = box.current.clientHeight; c.size(w, h); const side = w > 700 || w > h; c.aside(side ? 175 : 0, side ? 0 : -h * 0.2) }
    fit(); const o = new ResizeObserver(fit); o.observe(box.current)
    let id, last = performance.now(), slow = 0, seen = 0, inView = true
    // Rest while nobody can see the game, for example when a page around it is scrolled away.
    const eye = "IntersectionObserver" in window ? new IntersectionObserver((e) => { inView = e[e.length - 1].isIntersecting; seen = 0 }) : null; eye?.observe(box.current)
    const loop = (t) => {
      const ms = Math.min(60, t - last); last = t; if (!inView) { id = requestAnimationFrame(loop); return } if (!window.hold) c.draw(ms); place()
      // On slower computers, draw fewer pixels instead of fewer pictures.
      if (++seen > 40 && !window.hold) { slow = slow * 0.95 + ms * 0.05; if (slow > 30 && (c.crisp ?? 1) > 0.5) { c.crisp = (c.crisp ?? 1) - 0.25; slow = 0; seen = 0; fit() } }
      id = requestAnimationFrame(loop)
    }
    const place = () => { const [x, y, ok] = c.spot(where.current[0], 0.12, where.current[1]); pin.current.style.transform = `translate(${x}px,${y}px)`; pin.current.style.opacity = ok && c.one < 0 ? 1 : 0
      if (tag.current) { const [a, b] = c.spot(c.you.x, c.you.y, c.you.z); tag.current.style.transform = `translate(${a}px,${b - 8}px) translate(-50%,-100%)` } }
    window.city = c; window.place = place; id = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(id); o.disconnect(); eye?.disconnect() }
  }, [])
  const world = { city, where, tag, setWho }, Set = who.set && SETS[who.set]
  return <main ref={box}><canvas ref={canvas} />
    {who.rain && <div className="rain" />}
    <div className="pin" ref={pin}><Crew {...who} />{Set && <div className="set" key={who.set}><Set /></div>}{who.look === "trip" && <Plane />}</div>
    {broken ? <section className="card"><h2>This needs 3D graphics</h2><p>Your browser has them turned off. Try Chrome, Safari, Edge or Firefox with hardware acceleration on.</p></section>
      : on ? <Game key={run} world={world} again={() => setRun(run + 1)} /> : <Start world={world} go={() => setOn(true)} />}
    <p className="from">Buildings: City of Philadelphia. Map: OpenStreetMap contributors, Overture Maps, SEPTA</p>
  </main>
}

function Start({ world, go }) {
  useEffect(() => { world.city.current?.look(1, world.city.current.wide > 1 ? 13 : 18, world.city.current.wide > 1 ? 50 : 34, 0.5, 0.3) }, [])
  return <section className="card start"><h1>Broad Street</h1>
    <p>You're Maya. You're 22, you study electrical engineering at Drexel, and you have $900 and $31,000 in loans.</p>
    <p>You get six choices between now and {LAST}. Money, life and safety all count, and you can't have all three every time.</p>
    <button className="go" onClick={go}>Start at Drexel</button></section>
}

function Game({ world, again }) {
  const { city, where, tag, setWho } = world
  const g = useRef(null)
  if (!g.current) { const seed = window.seed ?? (Math.random() * 1e9) | 0; g.current = { seed, market: dice(seed + 1), luck: dice(seed + 2), s: begin(), run: draw(dice(seed)), ready: [] } }
  const G = g.current, S = G.s
  const [turn, setTurn] = useState(0), [phase, setPhase] = useState("ask"), [now, setNow] = useState(() => copy(S))
  const [told, setTold] = useState(null), [seeing, setSeeing] = useState(0), [back, setBack] = useState({}), [news, setNews] = useState(""), [log, setLog] = useState([]), [end, setEnd] = useState(null)
  const alive = useRef(true); useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const [event, setEvent] = useState(() => scene(G.run[0], S)), opts = useRef([])
  const likely = useMemo(() => middle(futures(S, null, G.seed)), [turn, phase === "ride"])
  /** Weather and light belong to the moment: night for the hospital, rain for bad news. */
  const stage = (id, look) => { const rain = id === "drop" || id === "roof"; city.current.dusk = id === "bill" ? 0.86 : rain ? 0.24 : 0; setWho({ look, s: copy(S), set: id, rain }) }
  const arriveAt = (t) => { const [x, z] = G.run[t].at; where.current = [x, z]; city.current.origin = [x, z]; const [d, up, a] = G.run[t].view ?? [8.5, 0.52, 0.5]; city.current.look(x, z, d, up, a) }
  useEffect(() => { city.current.dawn(); city.current.plain(); arriveAt(0); stage(G.run[0].id, "") }, [])

  const decide = (i) => {
    const before = copy(S); opts.current = event.picks.map((p) => futures(before, p.pick, G.seed)); const mids = opts.current.map(middle)
    choose(S, event.picks[i], G.luck); G.ready.push(covered(S))
    setTold({ i, mids, was: likely }); setSeeing(i); setNow(copy(S)); setPhase("told"); setLog((l) => [...l, { year: FIRST + AT[turn] / 12, text: event.picks[i].did }])
    city.current.dusk = 0; setWho({ look: event.picks[i].look, s: copy(S) })
    const [x, z] = event.at; city.current.look(x * 0.6, z * (z > 0 ? 0.6 : 0.8) + 1.4, 22 + Math.abs(z) * 0.42, 0.46, 0.5); city.current.show(opts.current[i])
  }
  const see = (i) => { if (phase !== "told" || seeing === i) return; setSeeing(i); city.current.show(opts.current[i]) }

  const ride = async () => {
    setPhase("ride"); setNews(""); setTold(null); const c = city.current
    if (turn === G.run.length - 1) return finish()
    plan(G.run, S); c.plain(); c.led = G.run[turn].at; const way = route(G.run[turn].at, G.run[turn + 1].at), months = AT[turn + 1] - AT[turn], look = told ? event.picks[told.i].look : "burnt", start = performance.now(), T = window.quick ? 1 : calm ? 900 : 5200
    // She walks to the left or right, whichever way the street goes on screen.
    const face = (left) => setWho((w) => (w.left === left && w.walking ? w : { ...w, look, s: copy(S), walking: true, left })); face(false)
    let done = 0, year = 0, broke = 0
    await new Promise((ok) => { const step = () => {
      if (!alive.current) return ok()
      const t = Math.min(1, (performance.now() - start) / T), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; const from = where.current; where.current = way(e); const [x, z] = where.current; if (Math.hypot(x - from[0], z - from[1]) > 0.002) { const dx = c.spot(x, 0.1, z)[0] - c.spot(from[0], 0.1, from[1])[0]; if (Math.abs(dx) > 0.15) face(dx < 0) }
      if (!calm) c.follow(x, z, 8.5 + Math.sin(t * Math.PI) * 3, 0.62, 0.45)
      while (done < Math.round(t * months)) { const r = market(G.market); year += r; const cost = month(S, r, G.luck); if (cost) { broke++; setNews(`Something broke. ${usd(cost)} to fix it.`) } if (++done % 3 === 0 || done === months) setNow(copy(S)) }
      t < 1 ? (window.quick ? setTimeout(step) : requestAnimationFrame(step)) : ok() }; step() })
    if (!alive.current) return
    const t = turn + 1, had = worth(S), was = copy(S), came = arrive(S, t, G.run[t], G.luck), yrs = months / 12
    setBack({ ...came, cost: had - worth(S), time: `${yrs === 1 ? "A year" : `${["", "", "Two", "Three", "Four", "Five"][yrs]} years`} later.${broke > 1 ? ` ${["", "", "Two", "Three", "Four", "Five"][broke] ?? "Several"} things broke along the way.` : ""}` })
    if (came.burnt) { G.ready.push(covered(S)); setLog((l) => [...l, { year: FIRST + AT[t] / 12, text: "burned out, and took three months off" }]) }
    setNow(copy(S)); setEvent(came.scene); setTurn(t); setPhase(came.burnt ? "burnt" : "ask"); arriveAt(t); stage(came.burnt ? "" : G.run[t].id, came.look)
    // The crash: the city shows what she had, then loses the blue in front of her.
    if (!came.burnt && G.run[t].id === "drop" && S.lost > 400) { const [x, z] = G.run[t].at; c.look(x, z, 15, 0.5, 0.5); c.show(futures(was, null, G.seed)); await wait(1500); if (alive.current) c.show(futures(S, null, G.seed)) }
  }

  // The last five years. One of the thousand futures turns out to be the real one.
  const finish = async () => {
    setWho((w) => ({ ...w, set: "", rain: false })); const all = futures(S, null, G.seed), i = Math.floor(dice(G.seed + 777).u() * 1000), rank = all.reduce((n, v) => n + (v > all[i]), 0)
    city.current.look(-0.4, 4, 40, 0.5, 0.35); city.current.show(all); await wait(2300); if (!alive.current) return
    city.current.end(rank); const path = []; future(S, null, G.seed, i, (s) => path.push(copy(s)))
    for (let m = 0; m < path.length; m += 3) { setNow(path[m]); await wait(55); if (!alive.current) return }
    await wait(1600); if (!alive.current) return
    const last = path[path.length - 1], mid = middle(all); last.ready = G.ready.reduce((a, b) => a + b, 0) / G.ready.length
    const pts = score(mid, last), top = best.get(); if (pts > top) best.set(pts)
    setNow(last); setEnd({ last, mid, rank, pts, top, parts: parts(mid, last), worth: worth(last) }); setPhase("end")
  }

  const month_ = now.month, year = phase === "end" ? LAST : FIRST + Math.floor(month_ / 12)
  return <>
    <div className={phase === "end" ? "bars dim" : "bars"}>
      <Bar name="Money" text={`${usd(now.cash + now.stocks + now.retire)} saved`} sub={[now.retire > 500 && `${usd(now.retire)} for retirement`, owed(now) > 1 && `${usd(owed(now))} owed`].filter(Boolean)} />
      <Bar name="Life" text={lifeWord(now.life)} v={now.life / 100} c="#d9578c" />
      <Bar name="Safety" text={`${covered(now) < 0.95 ? "Under a month" : `${Math.floor(covered(now) + 0.05)} month${covered(now) >= 1.95 ? "s" : ""}`} covered`} v={covered(now) / 4} c="#0b8278" />
    </div>
    {(phase === "ask" || phase === "told") && <section className="card" key={turn}>
      <p className="when">{year}, {event.place}</p><h2>{event.title}</h2>
      {phase === "ask" && back.time && <p className="soft">{back.time}</p>}
      {phase === "ask" && back.back && <p className="back">{back.back}</p>}
      <p>{event.ask}</p>
      <div className="picks">{event.picks.map((p, i) => <button key={i} className={told ? (told.i === i ? "mine" : "other") : ""} aria-pressed={told ? seeing === i : undefined} onClick={() => (told ? see(i) : decide(i))} onPointerEnter={(e) => e.pointerType === "mouse" && see(i)}>
        <span>{p.name}</span><small>{told ? <>{k(told.mids[i])}<em>{feels(p.life) || "Life the same"}</em></> : p.note}</small></button>)}</div>
      {told && <div className="told">{turn === 0 && <p className="soft">The dollars are your likely total in {LAST}. Each blue building is one way it could go, and deeper blue is more money.</p>}<p>{event.why}</p>
        <button className="go" onClick={ride}>{turn === 5 ? `See ${LAST}` : `Go to ${FIRST + AT[turn + 1] / 12}`}</button></div>}
    </section>}
    {phase === "burnt" && <section className="card"><p className="when">{year}, {event.place}</p><h2>You burned out</h2><p>Too many hard years in a row. You stop working for three months and live on what you have. It costs about {usd(back.cost)}.</p>{now.card > 100 ? <p>There wasn't enough saved, so part of it is on a card.</p> : covered(now) < 0.5 && <p>It took almost all of your savings.</p>}<p className="soft">Whatever was going to happen here, you missed it.</p><button className="go" onClick={ride}>{turn === 5 ? `See ${LAST}` : `Go to ${FIRST + AT[turn + 1] / 12}`}</button></section>}
    {phase === "ride" && <p className={turn === 5 ? "news night" : "news"} role="status"><span>{year}</span>{turn === 5 ? "One of these thousand futures is yours." : news}</p>}
    {phase === "end" && <><p className="tag" ref={tag}>You, {LAST}</p><End end={end} log={log} again={again} /></>}
  </>
}
const Bar = ({ name, text, sub, v, c }) => <div><span>{name}</span><b>{text}{sub?.map((x) => <small key={x[x.length - 1]}>{x}</small>)}</b>{v != null && <i><u style={{ width: `${Math.max(3, Math.min(1, v) * 100)}%`, background: c }} /></i>}</div>

function End({ end, log, again }) {
  const p = end.parts, luck = Math.round(((999 - end.rank) / 999) * 100)
  return <section className="card end"><p className="when">Maya, {LAST - FIRST + 22}</p><h2>{title(p, end.last)}</h2>
    <p>You have {usd(end.worth)}{owed(end.last) > 500 ? " after what you owe" : ""}. That's better than {luck} of 100 futures you could have had from here, and that part was luck.</p>
    <ol>{log.map((x, i) => <li key={i}><span>{x.year}</span>{x.text[0].toUpperCase() + x.text.slice(1)}</li>)}</ol>
    <div className="score"><strong>{end.pts}</strong><div>{[["Money", p.money, "#3b7df0"], ["Life", p.life, "#d9578c"], ["Safety", p.safety, "#0b8278"]].map(([n, v, c]) => <p key={n}><span>{n}</span><i><u style={{ width: `${Math.max(3, v * 100)}%`, background: c }} /></i></p>)}</div></div>
    <p className="soft">{end.top ? (end.pts > end.top ? `Your best yet. It was ${end.top}.` : `Out of 100. Your best is ${end.top}.`) : "Out of 100, for your choices and not your luck."}</p>
    <button className="go" onClick={again}>Live it again</button></section>
}
