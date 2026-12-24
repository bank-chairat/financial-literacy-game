// The rules of the game. No screen code here, so they can be tested on their own.
// Everything is in today's money: returns, pay and prices are all after inflation.
export const FIRST = 2027, MONTHS = 180, LAST = FIRST + MONTHS / 12, FUTURES = 1000
export const AT = [0, 12, 24, 48, 84, 120] // the month each stop happens
const STOCKS = { mean: 0.065, sd: 0.16 }, SAVINGS = 0.01, CARD = 0.19, LOAN = 0.035, JOB = 78000, COOP = 46000
export const COSTS = 0.82 // share of take-home pay that goes to rent, food and the rest
export const TIRED = 34 // below this, you burn out

/** Repeatable random numbers, so the same future can be replayed with a different choice. */
export function dice(seed, skip = 0) {
  let a = (Math.imul(skip, 0x6d2b79f5) + seed) >>> 0
  const u = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  return { u, n: () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(6.283185307 * u()) }
}
const mix = (salt, i, k) => { let h = Math.imul(salt ^ Math.imul(i + 1, 0x9e3779b1), 0x85ebca6b) ^ Math.imul(k, 0xc2b2ae35); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); return (h ^ (h >>> 13)) >>> 0 }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const takeHome = (pay) => pay * (pay < 60000 ? 0.79 : 0.75)

export const begin = () => ({ month: 0, raise: 1, cash: 900, stocks: 0, retire: 0, card: 0, slow: 0, loan: 31000, loanPay: 320, plan: 0, planPay: 0, share: 0, out: 0, gig: 0, off: 0, extra: 0, life: 62, shop: null, side: 0, sideLeft: 0, drip: 0, self: false, burnt: 0, flags: {}, told: {} })
export const copy = (s) => ({ ...s, shop: s.shop && { ...s.shop }, flags: { ...s.flags }, told: { ...s.told } })
export const owed = (s) => s.card + s.loan + s.plan
export const worth = (s) => s.cash + s.stocks + s.retire - owed(s)
export const pay = (s) => (s.month < 12 ? COOP : JOB * s.raise * (1 + (s.month - 12) * 0.0012))
export const costs = (s) => (takeHome(pay(s)) / 12) * COSTS + s.extra
/** How many months the savings would cover, after what is on the credit card. */
export const covered = (s) => Math.max(0, s.cash - s.card) / costs(s)

/** Finds money for something: savings first, then stocks, then the credit card. */
export function spend(s, x) { const a = Math.min(s.cash, x), b = Math.min(s.stocks, x - a); s.cash -= a; s.stocks -= b; s.card += x - a - b }
const feel = (s, d) => { s.life = clamp(s.life + d, 0, 100) }

export const market = (d) => STOCKS.mean / 12 + (STOCKS.sd / Math.sqrt(12)) * d.n()
/** One month of life. `m` is this month's return on stocks, `l` rolls the personal luck (always three rolls). Returns what broke, if anything. */
export function month(s, m, l) {
  const gross = s.off > 0 ? 0 : pay(s) / 12, home = s.off > 0 ? 0 : takeHome(pay(s)) / 12, put = s.month < 12 ? 0 : gross * s.share
  if (s.off > 0) s.off--
  const r = s.out > 0 ? SAVINGS / 12 : m; if (s.out > 0) s.out--
  s.stocks *= 1 + r; s.retire = s.retire * (1 + r) + put + (s.self ? 0 : Math.min(s.share, 0.06) * 0.5 * (put ? gross : 0))
  s.cash = s.cash * (1 + SAVINGS / 12) + home - costs(s) - put * 0.76; s.card *= 1 + CARD / 12
  if (s.month >= 12 && s.loan > 0) { s.loan *= 1 + LOAN / 12; const p = Math.min(s.loan, s.loanPay); s.loan -= p; s.cash -= p }
  if (s.plan > 0) { const p = Math.min(s.plan, s.planPay); s.plan -= p; s.cash -= p }
  if (s.sideLeft > 0) { s.sideLeft--; s.cash += s.side }
  if (s.drip && s.cash > s.drip) { s.cash -= s.drip; s.stocks += s.drip }
  if (s.gig > 0) { s.gig--; s.cash += 420 }
  // Things break. About every year and a half, something costs a week or two of pay.
  const breaks = l.u() < 1 / 18 && s.month > 3, cost = Math.round((pay(s) / 52) * (0.4 + 1.1 * l.u())); l.u()
  if (breaks) { if (s.cash < cost) feel(s, -3); spend(s, cost) }
  if (s.shop && --s.shop.left === 0) { s.cash += s.shop.back; s.flags.stand = s.shop.back; s.shop = null }
  if (s.cash < 0) { const x = -s.cash; s.cash = 0; spend(s, x) }
  if (s.card > 0) { const p = Math.min(s.cash, s.card, s.slow > 0 ? Math.max(35, s.card * 0.03) : s.card); s.card -= p; s.cash -= p }
  if (s.slow > 0) s.slow--
  // Past four months of costs, spare savings go into stocks.
  const enough = costs(s) * 4; if (s.cash > enough && !s.card && !s.out) { s.stocks += s.cash - enough; s.cash = enough }
  s.life += (56 - s.life) * 0.007
  s.month++
  return breaks ? cost : 0
}
/** Plays the rest of a life from here. Future number i has the same luck whatever you choose. */
export function future(state, pick, salt, i, each) {
  const s = copy(state), m = dice(mix(salt, i, 1), state.month * 2), l = dice(mix(salt, i, 2), state.month * 3)
  if (pick) pick(s, dice(mix(salt, i, 3)))
  while (s.month < MONTHS) { month(s, market(m), l); each?.(s) }
  return s
}
export function futures(state, pick, salt, n = FUTURES) { const o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = worth(future(state, pick, salt, i)); return o }
export const middle = (a) => { const b = Float64Array.from(a).sort(); return (b[(b.length - 1) >> 1] + b[b.length >> 1]) / 2 }

const usd = (v) => "$" + Math.round(v).toLocaleString("en-US")
/** Says how a cost would really be paid, so the button never promises savings you don't have. */
const today = (x) => (s) => (x <= s.cash ? `${usd(x)} today` : x <= s.cash + s.stocks ? `${usd(x)} today, some of it from stocks` : s.cash + s.stocks < 100 ? `${usd(x)}, all of it on a card` : `${usd(x)} today, ${usd(x - s.cash - s.stocks)} of it on a card`)
const paid = (text, x) => (s) => (x <= s.cash + s.stocks ? text : `${text}, partly on a card`)
const owns = (s) => s.stocks + s.retire

// The stops. Each turn draws one event from its list. `life` is how the choice feels; `pick` is what it does to the money.
// Any text can be a function of the life so far, so the story always fits what happened.
// x runs south, z runs west, in hundreds of meters from City Hall.
export const TURNS = [
  [{ id: "coop", place: "Drexel", at: [0.35, 22.4], title: "Two offers", ask: "It's your last co-op. A power company pays $1,150 a week. A small robotics lab pays $750, but you'd build things that move.",
    picks: [
      { look: "power", name: "Take the power company", note: "$6,400 saved by the end", life: -10, did: "took the co-op that paid more", pick: (s) => { s.side = 533; s.sideLeft = 12; s.flags.power = 1 } },
      { look: "lab", name: "Take the robotics lab", note: "$1,200 saved by the end", life: 6, did: "took the robotics co-op", pick: (s) => { s.side = 100; s.sideLeft = 12; s.flags.lab = 1 } }],
    why: "Pay is the easy part to compare. What a job teaches you, and who remembers you, only shows up later." },
  { id: "room", place: "Powelton", at: [-4, 22.6], title: "The lease", ask: "Your lease is up and you have one year left at Drexel. Where do you live?",
    picks: [
      { look: "house", name: "A room, shared with three people", note: "Saves $300 a month", life: -4, did: "shared a house in Powelton", pick: (s) => { s.side = 300; s.sideLeft = 12; s.flags.house = 1 } },
      { look: "studio", name: "A studio of your own", note: "Costs $450 more a month", life: 7, did: "got a studio", pick: (s) => { s.side = -450; s.sideLeft = 12; s.flags.studio = 1 } },
      { look: "parents", name: "Your old room at your parents'", note: "Saves $900 a month, with house rules", life: -12, did: "moved back home for a year", pick: (s) => { s.side = 900; s.sideLeft = 12; s.flags.parents = 1 } }],
    why: "Rent is usually the biggest number you choose. Small savings help, but this one decides most of it." }],
  [{ id: "game", place: "South Street", at: [9.6, -5], title: "Sixers tickets", ask: "First month out of school. Your friends got seats for $140 each. Your friend Jordan is short, and quietly asks to borrow $300 too.",
    picks: [
      { look: "lent", name: "Go, and lend Jordan the $300", note: today(440), life: 9, did: paid("lent Jordan $300", 440), pick: (s, l) => { spend(s, 440); s.flags[l.u() < 0.7 ? "paidback" : "stiffed"] = 1 } },
      { look: "saidno", name: "Go, but say no to the loan", note: today(140), life: 4, did: paid("went to the game, but didn't lend Jordan money", 140), pick: (s) => { spend(s, 140); s.flags.saidno = 1 } },
      { look: "home", name: "Stay home and save it", note: "$0 today", life: -9, did: "stayed home to save $140", pick: (s) => { s.flags.home = 1 } }],
    why: "By 2042 the $140 hardly matters. Not every choice about money is about the money." },
  { id: "laptop", place: "University City", at: [3.2, 22], title: "The laptop", ask: "First month out of school, at your first real job. Your laptop dies the night before a deadline, and a good one costs $1,400.",
    picks: [
      { look: "laptop", name: "Buy the good one now", note: today(1400), life: 3, did: paid("bought a good laptop", 1400), pick: (s) => { spend(s, 1400); s.flags.laptop = 1 } },
      { look: "slowcard", name: "Buy it on a card, pay the minimum", note: "$35 a month", life: 4, did: "put a laptop on a card", pick: (s) => { s.card += 1400; s.slow = 48; s.flags.slowcard = 1 } },
      { look: "old", name: "Fix the old one again", note: today(180), life: -9, did: paid("kept fixing an old laptop", 180), pick: (s) => { spend(s, 180); s.flags.old = 1 } }],
    why: "The card feels lightest today. At the minimum, a $1,400 laptop takes years to pay off." }],
  [{ id: "match", place: "City Hall", at: [-0.95, 0.35], view: [6.6, 0.62, 3.6], title: "The match", ask: "Your job adds 50 cents to every dollar you put in retirement, up to 6% of your pay. The same week, your rent goes up $100.",
    arrive: (s) => { s.extra += 100 },
    picks: [
      { look: "full", name: "Put in the full 6%", note: "About $300 less a month", life: -7, did: "took the full match", pick: (s) => { s.share = 0.06 } },
      { look: "half", name: "Put in 3%", note: "About $150 less a month", life: -2, did: "took half the match", pick: (s) => { s.share = 0.03 } },
      { look: "nomatch", name: "Not now", note: "Nothing changes", life: 3, did: "skipped the match", pick: (s) => { s.flags.nomatch = 1 } }],
    why: "The 50 cents is part of your pay that you only get if you ask. No investment adds half on the first day." }],
  [{ id: "bill", place: "The hospital", at: [7.2, 25], title: "3 a.m.", ask: "Your appendix comes out in the middle of the night. You're fine. The bill, after insurance, is $6,000.",
    arrive: (s) => feel(s, -4),
    picks: [
      { look: "plan", name: "Call and ask for a payment plan", note: "$250 a month, two years", life: -3, did: "talked the hospital into a payment plan", pick: (s) => { s.plan += 6000; s.planPay = 250; s.flags.plan = 1 } },
      { look: "paidbill", name: "Pay it all now", note: today(6000), life: 2, did: paid("paid a $6,000 bill at once", 6000), pick: (s) => spend(s, 6000) },
      { look: "billcard", name: "Put it on a card, pay the minimum", note: "$180 a month at first", life: -2, did: "put a hospital bill on a card", pick: (s) => { s.card += 6000; s.slow = 72; s.flags.billcard = 1 } }],
    why: "Many hospitals will spread a bill out without interest if you call and ask. A credit card won't." },
  { id: "layoff", place: "Market Street", at: [-0.4, 8], title: "The meeting", ask: "Your whole team is cut on a Tuesday. After two months without pay, you have one offer in hand.",
    arrive: (s) => { spend(s, 2 * costs(s)); feel(s, -7) },
    picks: [
      { look: "tookfirst", name: "Take the offer", note: "Pays 10% less", life: -4, did: "took the first job after a layoff", pick: (s) => { s.raise *= 0.9; s.flags.tookfirst = 1 } },
      { look: "waited", name: "Wait for the right one", note: "Three more months without pay", life: -8, did: "waited for the right job", pick: (s) => { s.off = 3; s.raise *= 1.07; s.flags.waited = 1 } },
      { look: "free", name: "Work for yourself", note: (s) => (s.share ? "Pays 20% less, and nobody matches your retirement" : "Pays 20% less, your own hours"), life: 9, did: "went freelance", pick: (s) => { s.raise *= 0.8; s.self = true; s.flags.free = 1 } }],
    why: "Savings don't only pay bills. They let you say no to the first offer." }],
  [{ id: "drop", place: "Broad and Walnut", at: [3.4, 0.2], title: "The drop", ask: (s) => `On the train, every phone shows the same thing. Stocks fell 30% this month. ${s.lost > 400 ? `You lost ${usd(s.lost)}.` : "You barely own any, so it hurts less than it could."}`,
    arrive: (s) => { s.lost = owns(s) * 0.3; s.stocks *= 0.7; s.retire *= 0.7; feel(s, s.lost > 400 ? -3 : 0) },
    picks: [
      { look: "still", name: (s) => (s.lost > 400 ? "Leave it alone" : "Stay out of it"), note: (s) => (s.lost > 400 ? "And try to sleep" : "Nothing changes"), life: (s) => (s.lost > 400 ? -4 : 0), did: (s) => (s.lost > 400 ? "sat through a 30% drop" : "watched a crash from the side"), pick: () => {} },
      { look: "buy", name: (s) => (s.lost > 400 ? "Buy more with half your savings" : "Buy some with half your savings"), note: (s) => `${usd(s.cash / 2)}, and less to fall back on`, life: -7, did: (s) => (s.lost > 400 ? "bought more in the middle of a crash" : "bought your first stocks in a crash"), if: (s) => s.cash > 500, pick: (s) => { const x = s.cash / 2; s.cash -= x; s.stocks += x } },
      { look: "drip", name: "Start putting in $50 a month", note: "Every month from now on", life: -2, did: "started investing $50 a month", if: (s) => s.lost <= 400, pick: (s) => { s.drip = 50 } },
      { look: "sold", name: "Sell, and wait until it's calm", note: "You'll sleep tonight", life: 5, did: "sold everything in a crash", if: (s) => s.lost > 400, pick: (s) => { s.out = 36; s.flags.sold = 1 } }],
    why: (s) => (s.lost > 400 ? "Selling feels better tonight. But calm usually arrives after prices have already come back." : "Prices are lower for everyone today. Nobody knows if they go lower tomorrow.") },
  { id: "stand", place: "Reading Terminal", at: [-1.2, -3.7], title: "Jordan's stand",
    ask: (s) => `${s.flags.paidback ? "Jordan, who once borrowed $300 from you," : s.flags.home ? "Jordan, who you haven't really seen since you skipped that game," : "Your friend Jordan"} is opening a sandwich stand at Reading Terminal. A tenth of it costs $6,000, or you could work Saturdays there.`,
    picks: [
      { look: "invested", name: "Put in $6,000", note: (s) => `${today(6000)(s)}. Could pay back a lot, or nothing`, life: 4, did: paid("bought a tenth of Jordan's stand", 6000), pick: (s, l) => { spend(s, 6000); const r = l.u(); s.shop = { left: 30, back: r < 0.45 ? 0 : r < 0.8 ? 7200 : 24000 } } },
      { look: "saturdays", name: "Work Saturdays for three years", note: "$420 more a month", life: -11, did: "worked Saturdays at Jordan's stand", pick: (s) => { s.gig = 36; s.flags.saturdays = 1 } },
      { look: "wished", name: "Wish him luck", note: "Nothing changes", life: 0, did: "stayed out of Jordan's stand", pick: () => {} }],
    why: "A stand like this can close, or pay you back four times over. The usual rule is to only put in what you can lose." }],
  [{ id: "roof", place: "Bella Vista", at: [8.6, -6.5], title: "The roof", ask: (s) => `Your parents call. ${s.flags.parents ? "The roof over your old room is leaking" : "The roof of the house you grew up in is leaking"}, and fixing it costs $12,000.`,
    picks: [
      { look: "roof", name: "Pay for all of it", note: today(12000), life: 10, did: paid("paid for your parents' roof", 12000), pick: (s) => spend(s, 12000) },
      { look: "split", name: "Split it with your sister", note: today(6000), life: 4, did: paid("split your parents' roof with your sister", 6000), pick: (s) => spend(s, 6000) },
      { look: "loan", name: "Help them find a loan", note: "$0 today", life: -10, did: "helped your parents find a loan", pick: () => {} }],
    why: "There's no right answer here. It costs something either way, and now you know how much." },
  { id: "gift", place: "Penn's Landing", at: [6.4, -18.3], title: "The gift", ask: "Your grandmother left you $15,000, and a note that says: see the ocean I grew up next to.",
    picks: [
      { look: "debt", name: (s) => (owed(s) > 100 ? "Pay what you owe, save the rest" : "Save all of it"), note: (s) => (owed(s) > 100 ? `You owe ${usd(owed(s))}` : "You don't owe anyone"), life: -2, did: (s) => (owed(s) > 100 ? "used your grandmother's gift to clear debt" : "saved your grandmother's gift"), pick: (s) => { let x = 15000; for (const k of ["card", "plan", "loan"]) { const p = Math.min(x, s[k]); s[k] -= p; x -= p } s.cash += x } },
      { look: "sprout", name: "Invest all of it", note: "All $15,000 in stocks", life: -4, did: "invested your grandmother's gift", pick: (s) => { s.stocks += 15000 } },
      { look: "trip", name: "Take the trip, invest what's left", note: "The trip costs $7,000", life: 16, did: "saw the ocean your grandmother grew up next to", pick: (s) => { s.stocks += 8000 } }],
    why: "The trip isn't a mistake. It has a price, and it might still be the thing you remember in 2042." }],
]

/** Earlier choices come back, one at a stop. Each is told once, only from turn `from`, and only while `when` is still true. */
export const ECHOES = [
  { flag: "stand", from: 5, run: (s) => { const b = s.flags.stand; feel(s, b > 6000 * 2 ? 5 : b ? 2 : -4); return b > 12000 ? "There's a line around the corner at Jordan's stand. Your $6,000 came back as $24,000." : b ? "Jordan's stand did fine. Your $6,000 came back as $7,200." : "Jordan's stand closed last winter. Your $6,000 is gone." } },
  { flag: "power", look: "power", from: 1, to: 1, run: (s) => { s.cash += 3000; return "The power company from your co-op hired you, with $3,000 for signing." } },
  { flag: "old", look: "old", from: 2, run: (s) => { spend(s, 1400); feel(s, -3); return "The laptop you kept fixing died for good, in the middle of a meeting. The new one cost $1,400." } },
  { flag: "home", look: "home", from: 2, to: 3, run: (s) => { feel(s, -6); return "Your friends went to the shore this summer. Nobody asked you." } },
  { flag: "stiffed", from: 2, run: (s) => { feel(s, -6); return "Jordan never paid back the $300. Now he crosses the street when he sees you." } },
  { flag: "paidback", look: "jordan", from: 3, when: (s) => !s.self, run: (s) => { s.cash += 300; s.raise *= 1.06; feel(s, 3); return "Jordan paid you back, and told his boss about you. You moved to a job that pays 6% more." } },
  { flag: "paidback", look: "jordan", from: 3, when: (s) => s.self, run: (s) => { s.cash += 300; s.raise *= 1.06; feel(s, 3); return "Jordan paid you back, and sent you your best client yet. You make 6% more." } },
  { flag: "lab", look: "lab", from: 4, run: (s) => { s.raise *= s.self ? 1.4 : 1.16; const was = s.self; s.self = false; feel(s, 3); return was ? "The robotics lab remembered you. You closed your freelance business to run a team there." : "The robotics lab remembered you. You run a team there now, and your pay went up 16%." } },
  { flag: "house", look: "roomies", from: 2, run: (s) => { feel(s, 6); return "Your three old roommates still come over every Sunday." } },
  { flag: "parents", look: "family", from: 2, to: 4, run: (s) => { feel(s, 5); return "Your parents still set a place for you on Fridays. You go most weeks." } },
  { flag: "studio", from: 2, to: 3, run: (s) => { feel(s, 2); return "You still have the desk from that studio. You think better at it." } },
  { flag: "slowcard", from: 2, when: (s) => s.card > 300, run: (s) => { feel(s, -3); return `You're still paying for that laptop. ${usd(s.card)} left on the card.` } },
  { flag: "waited", look: "waited", from: 4, when: (s) => !s.told.lab && !s.told.paidback, run: (s) => { feel(s, 4); return "The job you waited for turned out to be a good one. You like Mondays now." } },
  { flag: "tookfirst", from: 4, run: (s) => { feel(s, -3); return "You never really liked the job you took after the layoff. You're still there." }, when: (s) => !s.told.lab && !s.told.paidback },
  { flag: "free", look: "free", from: 4, when: (s) => s.self, run: (s) => { feel(s, 4); return "You took a Wednesday off this week, just because you could." } },
  { flag: "billcard", from: 4, when: (s) => s.card > 500, run: (s) => { feel(s, -4); return `You're still paying for your appendix. ${usd(s.card)} left on the card.` } },
  { flag: "saturdays", from: 5, run: (s) => { feel(s, 5); return "Your last Saturday at the stand was in the spring. Jordan named a sandwich after you." } },
  { flag: "sold", from: 5, when: (s) => !s.out, run: (s) => { return "Three years after you sold, you finally bought stocks again." } },
  { flag: "nomatch", from: 4, when: (s) => !s.self, run: (s) => { feel(s, -3); return "A coworker your age showed you her retirement account. Yours is empty." } },
  { flag: "plan", from: 4, when: (s) => !s.plan, run: (s) => { feel(s, 2); return "You made the last hospital payment. You framed the letter, as a joke." } },
  { flag: "saidno", look: "jordan", from: 3, run: (s) => { feel(s, 2); return "Jordan found the $300 somewhere else. You're still friends, and you go to a game every winter." } },
  { flag: "laptop", from: 3, run: () => "The good laptop still works. You've stopped thinking about it." },
]
/** Picks the events for a run. Once Jordan stops talking to you, he can't invite you anywhere. */
export const draw = (d) => TURNS.map((t) => t[Math.floor(d.u() * t.length)])
export const plan = (run, s) => { if (s.flags.stiffed && run[4].id === "stand") run[4] = TURNS[4].find((e) => e.id === "drop"); return run }
/** Getting to a stop: what came back, or the burnout that takes the turn away. Returns the scene, written for this life. */
export function arrive(s, turn, event, l) {
  if (s.life < TIRED) { s.off = 0; s.burnt++; spend(s, 3 * costs(s)); s.life = 50; return { burnt: true, back: "", look: "burnt", scene: { ...event, picks: [] } } }
  const e = ECHOES.find((x) => x.flag in s.flags && !s.told[x.flag] && turn >= x.from && turn <= (x.to ?? 9) && (!x.when || x.when(s)))
  let back = ""; if (e) { s.told[e.flag] = 1; back = e.run(s, l) }
  event.arrive?.(s); return { burnt: false, back, look: e?.look ?? "", scene: scene(event, s) }
}
const say = (v, s) => (typeof v === "function" ? v(s) : v)
export const scene = (e, s) => ({ ...e, ask: say(e.ask, s), why: say(e.why, s), picks: e.picks.filter((p) => !p.if || p.if(s)).map((p) => ({ ...p, name: say(p.name, s), note: say(p.note, s), life: say(p.life, s), did: say(p.did, s) })) })
export function choose(s, p, l) { p.pick(s, l); feel(s, p.life) }

/** The headline has to agree with the story under it. */
export function title(p, s) {
  const money = p.money > 0.55, life = p.life > 0.6
  if (s.burnt) return life ? "You burned out, and came back" : money ? "The money cost you something" : "It was a hard road"
  if (money && life) return "A good life, and money too"
  if (money) return p.life < 0.25 ? "Plenty saved, not much lived" : p.safety > 0.6 ? "Safe and steady" : "Money, but not much cushion"
  return life ? "Not rich, and not sorry" : p.safety > 0.6 ? "Careful, and still working on it" : "It was a hard road"
}

/** Your choices, not your luck: half is the likely money, the rest is how life and safety turned out. */
export const parts = (likely, s) => ({ money: clamp((likely - 90000) / 160000, 0, 1), life: clamp((s.life - 28) / 37, 0, 1), safety: clamp((s.ready ?? covered(s)) / 4, 0, 1) })
export const score = (likely, s) => { const p = parts(likely, s); return Math.round(50 * p.money + 35 * p.life + 15 * p.safety) }
