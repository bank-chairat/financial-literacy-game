// Maya, the people who walk with her, the things she carries, and the small scene at each stop. All drawn by hand as SVG.
const INK = "#2b2b33"
const Eyes = ({ mood }) => mood < 0 ? <><path d="M15.500 14.200h3M21.500 14.200h3" stroke={INK} strokeWidth=".9" strokeLinecap="round" /><path d="M17.800 17.900q2.200-1.100 4.400 0" stroke={INK} strokeWidth=".9" fill="none" strokeLinecap="round" /></>
  : <><circle cx="17" cy="14" r=".95" fill={INK} /><circle cx="23" cy="14" r=".95" fill={INK} /><path d={mood > 0 ? "M16.800 16.800q3.200 3 6.400 0" : "M17.600 17.200q2.400 1.300 4.800 0"} stroke={INK} strokeWidth=".9" fill="none" strokeLinecap="round" /></>

const THINGS = {
  box: <><rect x="13" y="32" width="20" height="13" rx="1.500" fill="#cdb493" /><path d="M13 36h20" stroke="#b29a7a" /><path d="M18 32q-1-7 2-9 1 5 0 9M22 32q0-6 4-8 0 5-2 8" fill="#6fa457" /></>,
  laptop: <><path d="M22 34h13l2 10H20z" fill="#8d99a8" /><path d="M23.500 35.500h10l1.300 7H22.300z" fill="#dbe8f5" /></>,
  smoke: <><path d="M22 34h13l2 10H20z" fill="#6b7480" /><path d="M23.500 35.500h10l1.300 7H22.300z" fill="#2f3743" /><g className="puff"><circle cx="28" cy="29" r="3" fill="#b9bfc7" /><circle cx="31.500" cy="24" r="2.400" fill="#cbd0d6" /><circle cx="28.500" cy="20" r="1.800" fill="#dde1e5" /></g></>,
  card: <><rect x="27" y="35" width="13" height="8.500" rx="1.500" fill="#4a5fc1" transform="rotate(-10 33 39)" /><path d="M27.500 38.300l12.800-2.300" stroke="#26367f" strokeWidth="1.600" /></>,
  pig: <g transform="translate(25 32)"><ellipse cx="9" cy="7" rx="8" ry="6.200" fill="#eba5bd" /><circle cx="16.200" cy="7.300" r="2.200" fill="#d9849f" /><path d="M4 12v3M13 12v3" stroke="#d9849f" strokeWidth="2.200" strokeLinecap="round" /><path d="M7 2.300h4" stroke="#a34c6b" strokeWidth="1.200" strokeLinecap="round" /><circle cx="13" cy="5" r=".8" fill={INK} /></g>,
  smallpig: <g transform="translate(29 36) scale(.6)"><ellipse cx="9" cy="7" rx="8" ry="6.200" fill="#eba5bd" /><circle cx="16.200" cy="7.300" r="2.200" fill="#d9849f" /><path d="M4 12v3M13 12v3" stroke="#d9849f" strokeWidth="2.200" strokeLinecap="round" /><circle cx="13" cy="5" r=".9" fill={INK} /></g>,
  phone: <rect x="29.500" y="26" width="5" height="9" rx="1.200" fill="#37414e" transform="rotate(12 32 30)" />,
  paper: <><rect x="28" y="32" width="10" height="13" rx="1" fill="#fff" stroke="#c4ccd4" strokeWidth=".7" /><path d="M30 35.500h6M30 38h6M30 40.500h4" stroke="#9aa5b1" strokeWidth=".8" /></>,
  case: <><path d="M31.500 41v-2.500h5V41" fill="none" stroke="#4d3f38" strokeWidth="1.300" /><rect x="26.500" y="41" width="15" height="10.500" rx="1.800" fill="#6d574c" /><path d="M26.500 45.500h15" stroke="#4d3f38" /></>,
  coffee: <><path d="M30.500 34.500h7l-1 9.500h-5z" fill="#fff" stroke="#c4ccd4" strokeWidth=".7" /><rect x="30.800" y="37.500" width="6.400" height="3" fill="#0b6e66" /><rect x="30" y="33" width="8" height="1.800" rx=".9" fill="#8d99a8" /></>,
  umbrella: <><path d="M31 42V6" stroke="#37414e" strokeWidth="1.300" /><path d="M9 9.500C11-3 51-3 53 9.500q-3.700-3-7.300 0-3.700-3-7.300 0-3.700-3-7.400 0-3.600-3-7.300 0-3.700-3-7.300 0-3.700-3-7.400 0z" fill="#3f63b5" /></>,
  bags: <><rect x="28" y="41" width="11" height="12" rx="1" fill="#3b7df0" /><path d="M31 41q2.500-6 5 0" fill="none" stroke="#1f55b8" /><rect x="1" y="42" width="10" height="11" rx="1" fill="#8fb4f5" /><path d="M3.500 42q2.500-6 5 0" fill="none" stroke="#3b7df0" /></>,
  cash: <><rect x="27" y="37" width="13" height="7" rx="1" fill="#8fbf9a" transform="rotate(-8 33 40)" /><circle cx="33.500" cy="40.500" r="1.900" fill="#5a9568" /></>,
  sandwich: <><path d="M26 41.500q8-7 14.500 0z" fill="#d6b27c" /><path d="M25.500 41.500h15.500" stroke="#6fa457" strokeWidth="2" /><rect x="26" y="42.400" width="14.500" height="2.800" rx="1.400" fill="#c79f66" /></>,
  ladder: <path d="M31 6L27 62M38.500 6L42 62M30.500 14h8.500M30 23h9.500M29.300 32h10.800M28.600 41h12M28 50h13" stroke="#b08c5c" strokeWidth="1.800" fill="none" strokeLinecap="round" />,
  suitcase: <><path d="M33 40v-9h5v9" fill="none" stroke="#5b6775" strokeWidth="1.200" /><rect x="28.500" y="40" width="14" height="20" rx="2.500" fill="#d9578c" /><path d="M32.500 43v14M38.500 43v14" stroke="#b03e6e" /><circle cx="31.500" cy="61.500" r="1.500" fill={INK} /><circle cx="39.500" cy="61.500" r="1.500" fill={INK} /></>,
  sprout: <><path d="M29 38h9l-1.300 7h-6.400z" fill="#b07a74" /><path d="M33.500 38v-7M33.500 33q-6 0-6-5 6 0 6 5M33.500 31q6 0 6-5-6 0-6 5" fill="#6fa457" stroke="#5a8f45" strokeWidth=".7" /></>,
}

/** A person, about 70 tall. `side` things hang from the right hand; hats and aprons go on top. */
export function Person({ skin = "#f0c8a0", hair = "#2c2430", shirt = "#0b6e66", pants = "#3d4a5c", long, mood = 0, thing, hat, apron, pack, bike, beard, late = 0, small }) {
  const up = ["phone", "umbrella"].includes(thing), front = ["box", "laptop", "smoke"].includes(thing), delay = { animationDelay: `${-late}s` }
  return <svg className="person" viewBox="0 0 40 70" style={{ height: small ? "88%" : undefined }} aria-hidden="true">
    <ellipse cx="20" cy="67.500" rx={bike ? 22 : 11} ry="2.200" fill="#1d2733" opacity=".22" />
    {bike && <g fill="none" stroke="#37414e" strokeWidth="1.700"><circle cx="5" cy="58" r="8" /><circle cx="36" cy="58" r="8" /><path d="M5 58l9-12h15l7 12M14 46l6 12 9-12M20 58H5M29 46l-2-6h5" stroke="#0b8278" /></g>}
    <g className="bob" style={delay} transform={bike ? "translate(0 -9)" : undefined}>
      {long && <path d="M11 13.500a9 9.500 0 0 1 18 0V27H11z" fill={hair} />}
      {pack && <rect x="8" y="26" width="10" height="17" rx="4" fill="#5573c9" />}
      <g className="leg a" style={delay}><path d="M17 43v20" stroke={pants} strokeWidth="5.400" strokeLinecap="round" /><path d="M16.500 65.500h4" stroke="#fff" strokeWidth="3.400" strokeLinecap="round" /></g>
      <g className="leg b" style={delay}><path d="M23 43v20" stroke={pants} strokeWidth="5.400" strokeLinecap="round" /><path d="M22.500 65.500h4" stroke="#fff" strokeWidth="3.400" strokeLinecap="round" /></g>
      <g className={front || up ? "" : "arm a"} style={delay}><path d={front ? "M13 29q-2 8 5 9" : "M12.800 28.500L10 41"} stroke={shirt} strokeWidth="4.200" strokeLinecap="round" fill="none" /></g>
      <rect x="11.500" y="24.500" width="17" height="21" rx="6" fill={shirt} />
      {apron && <path d="M15 28h10v3h2.500v15h-15V31H15z" fill="#fff" stroke="#d5dbe1" strokeWidth=".6" />}
      <rect x="17.500" y="20" width="5" height="6" rx="2" fill={skin} /><circle cx="20" cy="13.500" r="7.600" fill={skin} />
      <path d="M11.800 13.500C11 6 15 3.500 20 3.500s9 2.500 8.200 10c-1-3.600-2.700-5-5.200-5.300-3 .5-6.500.3-8.200.8-1.400.7-2.300 2-3 4.500z" fill={hair} />
      {beard && <path d="M13 15q0 7 7 7t7-7q-2 2.300-3.500 2.300h-7Q15 17.300 13 15z" fill={hair} />}<Eyes mood={mood} />
      {hat === "hard" && <><path d="M11.500 9.500q0-8 8.500-8t8.500 8z" fill="#f3cf4a" /><path d="M10 9.700h21" stroke="#d9b32e" strokeWidth="1.800" strokeLinecap="round" /></>}
      <g className={thing ? "" : "arm b"} style={delay}><path d={front ? "M27 29q2 8-4 9" : up ? "M27.200 28.500L31.500 36 31 31" : "M27.200 28.500L31 41"} stroke={shirt} strokeWidth="4.200" strokeLinecap="round" strokeLinejoin="round" fill="none" />{!front && <circle cx={up ? 31 : 31.300} cy={up ? 30 : 42} r="2.200" fill={skin} />}{THINGS[thing]}</g>
    </g></svg>
}
const Robot = () => <svg className="person" viewBox="0 0 34 70" style={{ height: "80%" }} aria-hidden="true"><ellipse cx="17" cy="67.500" rx="11" ry="2" fill="#1d2733" opacity=".22" /><g className="bob"><path d="M17 33v-5" stroke="#6b7480" strokeWidth="1.500" /><circle cx="17" cy="27" r="2" fill="#0bb39f" /><rect x="7" y="33" width="20" height="14" rx="5" fill="#dfe6ed" /><rect x="10" y="36.500" width="14" height="7" rx="3.500" fill="#29323d" /><circle cx="14" cy="40" r="1.500" fill="#7fe3d6" /><circle cx="20" cy="40" r="1.500" fill="#7fe3d6" /><rect x="9.500" y="49" width="15" height="10" rx="3" fill="#b9c5d0" /></g><circle cx="11" cy="63" r="4" fill="#37414e" /><circle cx="23" cy="63" r="4" fill="#37414e" /></svg>

const FOLK = {
  jordan: { skin: "#8d5a3b", hair: "#1f1a1c", shirt: "#4b6fcf", beard: true, mood: 1 }, ada: { skin: "#7a4a31", hair: "#1b1618", shirt: "#d9578c", long: true, mood: 1 }, leo: { skin: "#f0c8a0", hair: "#b08c5c", shirt: "#7f8fa3", mood: 1 }, min: { skin: "#e9c39b", hair: "#221a20", shirt: "#8a6be0", mood: 1 },
  mom: { hair: "#a9a5a8", shirt: "#8f6f9f", long: true, mood: 1 }, dad: { hair: "#8f8b8f", shirt: "#5b7d6a", mood: 1 }, sister: { hair: "#4a3226", shirt: "#c96f8f", long: true, thing: "ladder" },
}
/** Who walks with her and what she has on her, for every choice. */
export const LOOKS = {
  power: { hat: "hard", thing: "paper" }, lab: { robot: true }, house: { with: ["ada", "leo", "min"], thing: "box" }, studio: { thing: "box" }, parents: { with: ["mom", "dad"], thing: "box" },
  roomies: { with: ["ada", "leo", "min"], mood: 1 }, family: { with: ["mom", "dad"], mood: 1 },
  lent: { with: ["jordan", "ada"], mood: 1 }, saidno: { with: ["ada", "leo"], mood: 1 }, home: { mood: -1 }, laptop: { thing: "laptop" }, slowcard: { thing: "card" }, old: { thing: "smoke", mood: -1 },
  full: { thing: "pig" }, half: { thing: "smallpig" }, nomatch: {}, plan: { thing: "phone" }, paidbill: { thing: "paper" }, billcard: { thing: "card" },
  tookfirst: { thing: "case", mood: -1 }, waited: { thing: "coffee" }, free: { bike: true, mood: 1 }, still: { thing: "umbrella", mood: -1 }, aside: { thing: "umbrella" }, buy: { thing: "bags" }, drip: { thing: "smallpig" }, sold: { thing: "cash", mood: 1 },
  invested: { with: ["jordan"], thing: "sandwich", mood: 1 }, saturdays: { with: ["jordan"], apron: true, thing: "sandwich" }, wished: {}, roof: { thing: "ladder", mood: 1 }, split: { with: ["sister"], thing: "ladder" }, loan: { thing: "paper", mood: -1 },
  debt: { thing: "paper" }, sprout: { thing: "sprout" }, trip: { thing: "suitcase", mood: 1 }, burnt: { mood: -1, tired: true }, jordan: { with: ["jordan"], mood: 1 },
}
export function Crew({ look, s, year, walking, left }) {
  const L = LOOKS[look] ?? {}, mood = L.mood ?? (s.life < 44 ? -1 : s.life > 68 ? 1 : 0), folks = L.with ?? []
  const wear = L.tired ? { shirt: "#8b93a0", pants: "#6b7480" } : s.month < 12 ? { shirt: "#0b6e66", pack: !L.thing } : s.self ? { shirt: "#8a6be0" } : { shirt: "#2f4a73", pants: "#29323d" }
  return <div className={`crew${walking ? " walk" : ""}${left ? " left" : ""}`}>
    {folks.map((f, i) => <span key={look + f} className="pal" style={{ right: `${72 + i * 78}%` }}><Person {...FOLK[f]} late={0.2 + i * 0.27} small /></span>)}
    {L.robot && <span className="pal" key="robot" style={{ right: "78%" }}><Robot /></span>}
    <span className="me" key={look}><Person long {...wear} {...L} mood={mood} /></span>
  </div>
}

const House = ({ drip }) => <svg viewBox="0 0 70 70"><ellipse cx="35" cy="67" rx="28" ry="2.500" fill="#1d2733" opacity=".2" /><rect x="12" y="26" width="46" height="41" fill="#9e5450" /><path d="M8 27L35 9l27 18z" fill="#5f6b78" /><path d="M30 14l7 6-5 4 6 3" stroke="#29323d" strokeWidth="1.500" fill="none" /><rect x="18" y="34" width="10" height="12" fill="#dbe8f5" stroke="#fff" /><rect x="42" y="34" width="10" height="12" fill="#dbe8f5" stroke="#fff" /><rect x="30" y="49" width="10" height="18" fill="#0b6e66" />{drip && <g className="drip" fill="#5aa7dc"><circle cx="34" cy="30" r="1.700" /><circle cx="39" cy="33" r="1.400" /><circle cx="36" cy="37" r="1.300" /></g>}</svg>
const Stand = () => <svg viewBox="0 0 84 70"><ellipse cx="42" cy="67" rx="38" ry="2.500" fill="#1d2733" opacity=".2" /><path d="M10 22v44M74 22v44" stroke="#7a8794" strokeWidth="2.500" /><rect x="7" y="44" width="70" height="23" rx="2" fill="#f4efe6" /><path d="M7 49h70" stroke="#d8d0c2" /><path d="M4 12h76v10q-6.300 6-12.700 0-6.300 6-12.600 0-6.300 6-12.700 0-6.300 6-12.700 0-6.300 6-12.600 0-6.300 6-12.700 0z" fill="#fff" />{[4, 29.300, 54.700].map((x) => <path key={x} d={`M${x} 12h12.700v10q-6.300 6-12.700 0z`} fill="#0b8278" />)}<g transform="translate(-14 1)">{[0, 17, 34].map((x) => <g key={x} transform={`translate(${x})`}>{THINGS.sandwich}</g>)}</g></svg>
const Van = () => <svg viewBox="0 0 96 60"><ellipse cx="48" cy="56" rx="42" ry="2.500" fill="#1d2733" opacity=".2" /><rect x="28" y="8" width="62" height="40" rx="3" fill="#fff" stroke="#ccd4dc" /><path d="M6 48V32l8-12h14v28z" fill="#3b7df0" /><path d="M11 31l5-7.500h8V31z" fill="#dbe8f5" /><circle cx="22" cy="49" r="7" fill="#29323d" /><circle cx="74" cy="49" r="7" fill="#29323d" /><circle cx="22" cy="49" r="2.500" fill="#c3ccd4" /><circle cx="74" cy="49" r="2.500" fill="#c3ccd4" /></svg>
const Ambulance = () => <svg viewBox="0 0 96 60"><ellipse cx="48" cy="56" rx="42" ry="2.500" fill="#0b1020" opacity=".3" /><rect x="28" y="10" width="62" height="38" rx="3" fill="#fff" /><path d="M6 48V33l8-12h15v27z" fill="#fff" /><path d="M11 32l5-7.500h8.500V32z" fill="#9fc3e6" /><path d="M6 39h84" stroke="#d8475b" strokeWidth="3.500" /><path d="M59 17v12M53 23h12" stroke="#3b6fd0" strokeWidth="3.600" /><rect className="flash" x="33" y="5" width="10" height="5" rx="2" fill="#ff4c62" /><rect className="flash two" x="46" y="5" width="10" height="5" rx="2" fill="#5f9dff" /><circle cx="22" cy="49" r="7" fill="#29323d" /><circle cx="74" cy="49" r="7" fill="#29323d" /><circle cx="22" cy="49" r="2.500" fill="#c3ccd4" /><circle cx="74" cy="49" r="2.500" fill="#c3ccd4" /></svg>
const Pal = ({ f, ...p }) => <Person {...FOLK[f]} small {...p} />
const Thing = ({ t, w = 26 }) => <svg viewBox="22 26 22 22" style={{ width: w, height: w, alignSelf: "flex-end" }}>{THINGS[t]}</svg>
/** What is going on at each stop when she gets there. */
export const SETS = {
  coop: () => <><Pal f="leo" shirt="#5b6775" hat="hard" thing="paper" /><Robot /></>, room: () => <Van />, game: () => <><Pal f="jordan" /><Pal f="ada" /><Pal f="leo" /></>, laptop: () => <Thing t="smoke" w={40} />,
  match: () => <><Pal f="min" shirt="#5b6775" thing="pig" /></>, bill: () => <Ambulance />, layoff: () => <><Pal f="leo" shirt="#5b6775" thing="box" mood={-1} /><Pal f="ada" shirt="#5b6775" thing="box" mood={-1} /></>,
  drop: () => <><Pal f="min" shirt="#5b6775" thing="phone" mood={-1} /><Pal f="leo" shirt="#6f8a7f" thing="phone" mood={-1} /></>, stand: () => <><Stand /><Pal f="jordan" apron /></>, roof: () => <House drip />, gift: () => <><Thing t="paper" w={34} /></>,
}
export const Plane = () => <svg className="plane" viewBox="0 0 90 40" aria-hidden="true"><path d="M8 22q2-6 14-6h48q14 0 16 6-2 5-16 5H20Q9 27 8 22z" fill="#fff" stroke="#b9c5d0" /><path d="M12 17L4 4h9l12 12z" fill="#0b8278" /><path d="M42 23L26 38h9l24-14z" fill="#d5dde5" stroke="#b9c5d0" /><path d="M30 20h38" stroke="#7fa3c4" strokeWidth="2" strokeDasharray="2 3" /></svg>
