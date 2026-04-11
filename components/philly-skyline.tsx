'use client'

import { useMemo } from 'react'
import { getWealthTier } from '@/lib/game-data'

interface PhillySkylineProps {
  balance: number
  className?: string
  animated?: boolean
}

/**
 * Hand-drawn style SVG Philadelphia skyline.
 * The scene is composed of 5 wealth tiers:
 *   0 = bare ground, no buildings
 *   1 = row houses only
 *   2 = mid-rises emerging, a few trees
 *   3 = Center City towers growing, more pedestrians, cars
 *   4 = full skyline with Comcast tower, One Liberty, sun blazing
 *
 * All building heights are driven by the `tier` value so CSS transitions
 * animate the city growing and decaying smoothly.
 */
export default function PhillySkyline({ balance, className = '', animated = true }: PhillySkylineProps) {
  const tier = getWealthTier(balance)

  // Building heights scale with tier: [t0, t1, t2, t3, t4]
  const bh = useMemo(
    () => ({
      // Comcast Tower (tallest — right of center)
      comcast: [0, 0, 40, 110, 185],
      // One Liberty Place (second tallest — left of center)
      liberty: [0, 0, 30, 90, 155],
      // Two Liberty Place (slightly shorter)
      twoLiberty: [0, 0, 25, 72, 128],
      // BNY Mellon Center / mid block
      bnymell: [0, 0, 20, 58, 100],
      // Cira Centre (left edge, angled top)
      cira: [0, 0, 15, 50, 88],
      // 1818 Market mid-rise
      market: [0, 0, 18, 55, 92],
      // Convention Center / block buildings
      conv1: [0, 15, 28, 42, 55],
      conv2: [0, 12, 22, 36, 48],
      // Row houses
      row1: [20, 22, 22, 22, 22],
      row2: [18, 20, 20, 20, 20],
      row3: [16, 18, 18, 18, 18],
      row4: [20, 22, 22, 22, 22],
      row5: [18, 20, 20, 20, 20],
      // Church steeple
      steeple: [22, 28, 28, 28, 28],
    }),
    []
  )

  const t = tier

  // Tree opacity: grows with tier
  const treeOpacity = [0, 0.2, 0.5, 0.8, 1][t]
  // Pedestrian opacity
  const personOpacity = [0, 0, 0.4, 0.75, 1][t]
  // Car opacity
  const carOpacity = [0, 0, 0.3, 0.65, 1][t]
  // Sun radius
  const sunR = [10, 14, 20, 28, 38][t]
  // Sky color — from dim gray-blue to warm amber
  const skyStops = [
    ['#c5c0b8', '#9a9590'],         // tier 0: overcast
    ['#d4cfc5', '#aea99e'],         // tier 1: flat
    ['#dbd4c4', '#b8b0a0'],         // tier 2: hazy warmth
    ['#e8d9b8', '#c9b88a'],         // tier 3: golden hour
    ['#f2e4b8', '#e8c86a'],         // tier 4: blazing
  ]
  const [skyTop, skyBot] = skyStops[t]

  // Window lights (only tier 3+)
  const windowOpacity = [0, 0, 0.1, 0.35, 0.65][t]

  const transitionClass = animated ? 'transition-all duration-[1200ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]' : ''

  const groundY = 220 // baseline y in SVG units (viewBox height = 260)

  function building(
    x: number,
    width: number,
    height: number,
    fillClass: string,
    extraProps?: React.SVGProps<SVGRectElement>
  ) {
    return (
      <rect
        x={x}
        y={groundY - height}
        width={width}
        height={height}
        className={`${fillClass} ${transitionClass}`}
        {...extraProps}
      />
    )
  }

  return (
    <svg
      viewBox="0 0 520 260"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`Philadelphia skyline — wealth tier ${t}`}
      className={`w-full h-full select-none ${className}`}
      style={{ fontFamily: 'inherit' }}
    >
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} className={transitionClass} />
          <stop offset="100%" stopColor={skyBot} className={transitionClass} />
        </linearGradient>
        <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5c5245" />
          <stop offset="100%" stopColor="#3d3228" />
        </linearGradient>
        {/* Window pattern */}
        <pattern id="windows" x="0" y="0" width="6" height="8" patternUnits="userSpaceOnUse">
          <rect x="1" y="1" width="2" height="3" fill="#f5e68a" opacity={windowOpacity} className={transitionClass} />
          <rect x="4" y="1" width="2" height="3" fill="#f5e68a" opacity={windowOpacity} className={transitionClass} />
          <rect x="1" y="5" width="2" height="3" fill="#f5e68a" opacity={windowOpacity * 0.7} className={transitionClass} />
          <rect x="4" y="5" width="2" height="3" fill="#f5e68a" opacity={windowOpacity * 0.8} className={transitionClass} />
        </pattern>
        <clipPath id="skyClip">
          <rect x="0" y="0" width="520" height={groundY} />
        </clipPath>
      </defs>

      {/* Sky background */}
      <rect x="0" y="0" width="520" height="260" fill="url(#skyGrad)" className={transitionClass} />

      {/* Sun */}
      <circle
        cx="420"
        cy="55"
        r={sunR}
        fill="#f5c842"
        opacity={[0.25, 0.4, 0.6, 0.8, 1][t]}
        className={transitionClass}
      />
      {/* Sun rays — only tier 4 */}
      {t === 4 && (
        <g opacity="0.45">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <line
              key={angle}
              x1={420 + Math.cos((angle * Math.PI) / 180) * 42}
              y1={55 + Math.sin((angle * Math.PI) / 180) * 42}
              x2={420 + Math.cos((angle * Math.PI) / 180) * 56}
              y2={55 + Math.sin((angle * Math.PI) / 180) * 56}
              stroke="#f5c842"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ))}
        </g>
      )}

      {/* Birds — tier 3+ */}
      {t >= 3 && (
        <g opacity={[0, 0, 0, 0.5, 0.85][t]} fill="none" stroke="#3d3228" strokeWidth="1.2">
          <path d="M 60 40 Q 64 36 68 40" />
          <path d="M 72 32 Q 76 28 80 32" />
          <path d="M 90 48 Q 94 44 98 48" />
          <path d="M 140 25 Q 144 21 148 25" />
          <path d="M 155 35 Q 159 31 163 35" />
        </g>
      )}

      {/* ── BUILDINGS (back layer) ─────────────────── */}

      {/* Cira Centre (left, angled spire) */}
      {bh.cira[t] > 0 && (
        <g className={transitionClass}>
          {building(28, 28, bh.cira[t], 'fill-[#8a8070]')}
          {/* angled top */}
          <polygon
            points={`28,${groundY - bh.cira[t]} 56,${groundY - bh.cira[t]} 42,${groundY - bh.cira[t] - 12}`}
            fill="#7a7262"
            className={transitionClass}
          />
          <rect x="28" y={groundY - bh.cira[t]} width="28" height={bh.cira[t]} fill="url(#windows)" className={transitionClass} />
        </g>
      )}

      {/* Mid block buildings left */}
      {building(62, 22, bh.conv2[t], 'fill-[#6e6457]')}
      {building(88, 18, bh.conv1[t], 'fill-[#7a6e5f]')}

      {/* BNY Mellon / 1818 cluster */}
      {bh.bnymell[t] > 0 && (
        <g>
          {building(112, 30, bh.bnymell[t], 'fill-[#8c7e6e]')}
          <rect x="112" y={groundY - bh.bnymell[t]} width="30" height={bh.bnymell[t]} fill="url(#windows)" className={transitionClass} />
        </g>
      )}
      {bh.market[t] > 0 && (
        <g>
          {building(146, 25, bh.market[t], 'fill-[#9a8c7c]')}
          <rect x="146" y={groundY - bh.market[t]} width="25" height={bh.market[t]} fill="url(#windows)" className={transitionClass} />
        </g>
      )}

      {/* One Liberty Place (spire) */}
      {bh.liberty[t] > 0 && (
        <g>
          {building(176, 36, bh.liberty[t], 'fill-[#5a7a96]')}
          {/* Hat */}
          <polygon
            points={`176,${groundY - bh.liberty[t]} 212,${groundY - bh.liberty[t]} 194,${groundY - bh.liberty[t] - 28}`}
            fill="#4a6a84"
            className={transitionClass}
          />
          <rect x="176" y={groundY - bh.liberty[t]} width="36" height={bh.liberty[t]} fill="url(#windows)" className={transitionClass} />
        </g>
      )}

      {/* Two Liberty Place */}
      {bh.twoLiberty[t] > 0 && (
        <g>
          {building(218, 30, bh.twoLiberty[t], 'fill-[#6a8aaa]')}
          <polygon
            points={`218,${groundY - bh.twoLiberty[t]} 248,${groundY - bh.twoLiberty[t]} 233,${groundY - bh.twoLiberty[t] - 20}`}
            fill="#5a7898"
            className={transitionClass}
          />
          <rect x="218" y={groundY - bh.twoLiberty[t]} width="30" height={bh.twoLiberty[t]} fill="url(#windows)" className={transitionClass} />
        </g>
      )}

      {/* Comcast Technology Center (tallest, center-right) */}
      {bh.comcast[t] > 0 && (
        <g>
          {building(254, 42, bh.comcast[t], 'fill-[#3d5a78]')}
          {/* Comcast flat top with antenna */}
          <rect x="270" y={groundY - bh.comcast[t] - 14} width="4" height="14" fill="#2d4a68" className={transitionClass} />
          <rect x="254" y={groundY - bh.comcast[t]} width="42" height={bh.comcast[t]} fill="url(#windows)" className={transitionClass} />
          {/* Comcast logo hint — just a small accent at top */}
          {t === 4 && (
            <rect x="268" y={groundY - bh.comcast[t] + 4} width="8" height="1.5" fill="#f5c842" opacity="0.8" />
          )}
        </g>
      )}

      {/* Mid-rise right block */}
      {building(302, 20, [0, 12, 24, 40, 62][t], 'fill-[#7a6e5f]')}
      {building(326, 18, [0, 14, 20, 35, 55][t], 'fill-[#8a7e6e]')}
      {building(348, 16, [0, 10, 18, 30, 48][t], 'fill-[#9a8e7e]')}

      {/* Right edge buildings */}
      {building(370, 30, [0, 16, 26, 44, 72][t], 'fill-[#6e6254]')}
      {building(404, 22, [0, 12, 20, 36, 58][t], 'fill-[#7e7264]')}
      {building(430, 26, [0, 14, 24, 40, 66][t], 'fill-[#8e8274]')}
      {building(460, 18, [0, 10, 16, 28, 44][t], 'fill-[#9e9282]')}
      {building(482, 30, [0, 15, 22, 38, 60][t], 'fill-[#7a6e60]')}

      {/* ── ROW HOUSES ────────────────────────────── */}
      {/* Left side row houses */}
      <g>
        {/* Row 1 */}
        {building(0, 14, bh.row1[t], 'fill-[#a0836a]')}
        {/* chimney */}
        <rect x="3" y={groundY - bh.row1[t] - 5} width="3" height="5" fill="#8a6e58" className={transitionClass} />
        {building(14, 14, bh.row2[t], 'fill-[#b4907a]')}
        {building(0, 14, bh.row1[t], 'fill-[#a0836a]')}
      </g>

      {/* Right side row houses */}
      {building(490, 12, bh.row3[t], 'fill-[#a0836a]')}
      {building(502, 12, bh.row4[t], 'fill-[#b4907a]')}
      {building(514, 6, bh.row5[t], 'fill-[#a0836a]')}

      {/* Church steeple */}
      <g>
        <rect x="454" y={groundY - bh.steeple[t]} width="16" height={bh.steeple[t]} fill="#8a7060" className={transitionClass} />
        {/* Steeple point */}
        <polygon
          points={`454,${groundY - bh.steeple[t]} 470,${groundY - bh.steeple[t]} 462,${groundY - bh.steeple[t] - 14}`}
          fill="#7a6050"
          className={transitionClass}
        />
        {/* Cross */}
        <rect x="460" y={groundY - bh.steeple[t] - 18} width="2" height="7" fill="#6a5040" className={transitionClass} />
        <rect x="458" y={groundY - bh.steeple[t] - 15} width="6" height="2" fill="#6a5040" className={transitionClass} />
      </g>

      {/* ── GROUND / STREET ───────────────────────── */}
      <rect x="0" y={groundY} width="520" height="40" fill="url(#groundGrad)" />
      {/* Broad Street line */}
      <rect x="0" y={groundY + 2} width="520" height="28" fill="#4a4238" opacity="0.7" />
      {/* Road markings */}
      <rect x="0" y={groundY + 14} width="520" height="2" fill="#e8d8a0" opacity="0.3" />
      {/* Dashes */}
      {[0, 60, 120, 180, 240, 300, 360, 420, 480].map((x) => (
        <rect key={x} x={x} y={groundY + 14} width="35" height="1.5" fill="#e8d8a0" opacity="0.4" />
      ))}
      {/* Sidewalk */}
      <rect x="0" y={groundY} width="520" height="2" fill="#c8b898" />

      {/* ── TREES ─────────────────────────────────── */}
      <g opacity={treeOpacity} className={transitionClass}>
        {[30, 80, 130, 200, 330, 400, 450, 490].map((tx, i) => (
          <g key={i}>
            {/* trunk */}
            <rect x={tx + 4} y={groundY - 18} width="2" height="18" fill="#5a4530" />
            {/* canopy — two overlapping circles approximated as ellipses */}
            <ellipse cx={tx + 5} cy={groundY - 22} rx="8" ry="7" fill="#3a6e3a" />
            <ellipse cx={tx + 5} cy={groundY - 26} rx="6" ry="6" fill="#4a8a4a" />
          </g>
        ))}
      </g>

      {/* ── PEDESTRIANS ───────────────────────────── */}
      <g opacity={personOpacity} className={transitionClass}>
        {[55, 145, 240, 350, 440].map((px, i) => (
          <g key={i}>
            {/* body */}
            <rect x={px} y={groundY - 14} width="4" height="9" fill={['#c4824a', '#5a7a5a', '#7a5a9a', '#c47a4a', '#5a8a7a'][i]} />
            {/* head */}
            <circle cx={px + 2} cy={groundY - 16} r="3" fill={['#d4a278', '#8a9a78', '#b490c8', '#d4a278', '#80aaa0'][i]} />
            {/* legs */}
            <rect x={px} y={groundY - 5} width="1.5" height="5" fill="#4a3828" />
            <rect x={px + 2.5} y={groundY - 5} width="1.5" height="5" fill="#4a3828" />
          </g>
        ))}
      </g>

      {/* ── CARS ──────────────────────────────────── */}
      <g opacity={carOpacity} className={transitionClass}>
        {/* Car 1 */}
        <g>
          <rect x="100" y={groundY + 8} width="30" height="12" rx="3" fill="#c43a3a" />
          <rect x="106" y={groundY + 5} width="18" height="8" rx="2" fill="#d45050" />
          <circle cx="106" cy={groundY + 20} r="4" fill="#2a2220" />
          <circle cx="124" cy={groundY + 20} r="4" fill="#2a2220" />
          {/* headlights */}
          <rect x="128" y={groundY + 11} width="3" height="4" rx="1" fill="#f5e68a" opacity="0.8" />
        </g>
        {/* Car 2 */}
        <g>
          <rect x="280" y={groundY + 8} width="28" height="12" rx="3" fill="#3a5a8a" />
          <rect x="286" y={groundY + 5} width="16" height="8" rx="2" fill="#4a6a9a" />
          <circle cx="285" cy={groundY + 20} r="4" fill="#2a2220" />
          <circle cx="302" cy={groundY + 20} r="4" fill="#2a2220" />
          <rect x="306" y={groundY + 11} width="3" height="4" rx="1" fill="#f5e68a" opacity="0.7" />
        </g>
        {/* Car 3 — tier 4 only */}
        {t >= 3 && (
          <g>
            <rect x="390" y={groundY + 8} width="28" height="12" rx="3" fill="#4a7a4a" />
            <rect x="396" y={groundY + 5} width="16" height="8" rx="2" fill="#5a8a5a" />
            <circle cx="395" cy={groundY + 20} r="4" fill="#2a2220" />
            <circle cx="412" cy={groundY + 20} r="4" fill="#2a2220" />
          </g>
        )}
      </g>

      {/* ── WEALTH TIER LABEL ─────────────────────── */}
      <text
        x="8"
        y="16"
        fontSize="7"
        fill="#3d3228"
        opacity="0.55"
        fontFamily="monospace"
        letterSpacing="0.05em"
      >
        {['BARE', 'STRUGGLING', 'GROWING', 'THRIVING', 'SKYLINE'][t]} · ${balance.toLocaleString()}
      </text>

      {/* Sketch/ink style overlay lines */}
      <line x1="0" y1={groundY} x2="520" y2={groundY} stroke="#3d3228" strokeWidth="1.5" />
    </svg>
  )
}
