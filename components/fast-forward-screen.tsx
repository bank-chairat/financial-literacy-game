'use client'

import { useEffect, useState } from 'react'
import PhillySkyline from '@/components/philly-skyline'

interface FastForwardScreenProps {
  onComplete: () => void
  playerBalance: number
}

const YEARS = [2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034]

export default function FastForwardScreen({ onComplete, playerBalance }: FastForwardScreenProps) {
  const [yearIndex, setYearIndex] = useState(0)

  useEffect(() => {
    if (yearIndex >= YEARS.length - 1) {
      const t = setTimeout(onComplete, 1200)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setYearIndex((i) => i + 1), 350)
    return () => clearTimeout(t)
  }, [yearIndex, onComplete])

  return (
    <div className="min-h-screen bg-[oklch(0.12_0.025_55)] flex flex-col items-center justify-center gap-8 p-8">
      {/* Year ticker */}
      <div className="text-center">
        <p className="font-data text-[10px] tracking-[0.4em] uppercase text-[oklch(0.52_0.16_50)] mb-3">
          Fast-forwarding
        </p>
        <div className="font-display font-black text-[oklch(0.92_0.04_80)] text-7xl md:text-9xl tabular-nums leading-none transition-all duration-300">
          {YEARS[yearIndex]}
        </div>
      </div>

      {/* Skyline preview */}
      <div className="w-full max-w-2xl">
        <PhillySkyline balance={playerBalance} animated className="h-48 md:h-64" />
      </div>

      <p className="font-sans text-[oklch(0.55_0.03_70)] text-sm text-center max-w-sm leading-relaxed">
        Ten years of compound interest, market cycles, medical bills, rent hikes, and decisions — all playing out across the city of Philadelphia.
      </p>
    </div>
  )
}
