'use client'

import { useState } from 'react'
import { Character } from '@/lib/game-data'

interface CharacterCreateProps {
  onComplete: (character: Character) => void
  onBack: () => void
}

const COLOR_OPTIONS = [
  { key: 'rose', hex: '#fecdd3', label: 'Careful' },
  { key: 'sky', hex: '#bae6fd', label: 'Conservative' },
  { key: 'yellow', hex: '#fef08a', label: 'Balanced' },
  { key: 'purple', hex: '#e9d5ff', label: 'Aggressive' },
  { key: 'orange', hex: '#fed7aa', label: 'Cautious' },
  { key: 'green', hex: '#bbf7d0', label: 'Disciplined' },
]

// Maps color key → riskWeights [safe, moderate, aggressive]
const COLOR_RISK_WEIGHTS: Record<string, [number, number, number]> = {
  rose: [0.50, 0.35, 0.15],
  sky: [0.60, 0.30, 0.10],
  yellow: [0.25, 0.55, 0.20],
  purple: [0.05, 0.20, 0.75],
  orange: [0.50, 0.35, 0.15],
  green: [0.45, 0.45, 0.10],
}

const NEIGHBORHOODS = [
  'Center City', 'South Philadelphia', 'West Philadelphia',
  'North Philadelphia', 'Fishtown', 'Old City', 'Kensington',
  'Germantown', 'Chestnut Hill', 'Manayunk',
]

export default function CharacterCreate({ onComplete, onBack }: CharacterCreateProps) {
  const [name, setName] = useState('')
  const [job, setJob] = useState('')
  const [age, setAge] = useState('')
  const [neighborhood, setNeighborhood] = useState(NEIGHBORHOODS[0])
  const [bio, setBio] = useState('')
  const [color, setColor] = useState('rose')
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate() {
    const e: Record<string, string> = {}
    if (!name.trim()) e.name = 'Required'
    if (!job.trim()) e.job = 'Required'
    const ageNum = parseInt(age)
    if (!age || isNaN(ageNum) || ageNum < 18 || ageNum > 80)
      e.age = 'Enter an age between 18 and 80'
    if (!bio.trim()) e.bio = 'Required'
    return e
  }

  function handleSubmit() {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }

    const character: Character = {
      id: 'player-custom',
      name: name.trim(),
      job: job.trim(),
      employer: job.trim(),
      neighborhood,
      age: parseInt(age),
      bio: bio.trim(),
      personality: ['custom', 'player-controlled'],
      riskProfile: `${name.trim()} is a custom character created by the player.`,
      riskWeights: COLOR_RISK_WEIGHTS[color],
      startingBalance: 250,
      avatarColor: color,
    }

    onComplete(character)
  }

  const selectedColor = COLOR_OPTIONS.find(c => c.key === color)!

  return (
    <div className="min-h-screen flex flex-col bg-[oklch(0.97_0.004_240)]">
      {/* Header — same as CharacterSelect */}
      <div className="bg-[oklch(0.11_0.015_250)] night-grain border-b border-[oklch(0.55_0.18_48)/50] px-6 py-5">
        <div className="max-w-2xl mx-auto">
          <p className="font-data text-[10px] tracking-[0.35em] uppercase text-[oklch(0.55_0.18_48)] mb-2">
            Broad Street Decisions
          </p>
          <h1 className="font-sans font-bold text-white text-3xl md:text-4xl leading-tight tracking-tight">
            Build your Philadelphian
          </h1>
        </div>
      </div>

      <div className="flex-1 max-w-2xl mx-auto w-full px-4 py-10">
        {/* Preview card */}
        <div className="border border-[oklch(0.84_0.008_240)] rounded-lg bg-white p-5 mb-8">
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center font-sans font-bold text-lg text-[oklch(0.10_0.015_250)] mb-4 border border-black/10"
            style={{ backgroundColor: selectedColor.hex }}
          >
            {name.charAt(0).toUpperCase() || '?'}
          </div>
          <div className="absolute-ish flex justify-between items-start">
            <div>
              <h3 className="font-sans font-bold text-[oklch(0.10_0.015_250)] text-lg leading-tight tracking-tight mb-0.5">
                {name || 'Your Name'}
              </h3>
              <p className="font-data text-[10px] text-[oklch(0.55_0.18_48)] tracking-[0.2em] uppercase mb-1">
                {job || 'Your Job'}
              </p>
              <p className="font-data text-[10px] text-[oklch(0.45_0.012_240)]">
                {neighborhood} · Age {age || '—'}
              </p>
            </div>
            <span className="font-data text-[9px] tracking-[0.2em] uppercase px-2 py-0.5 rounded bg-[oklch(0.94_0.005_240)] text-[oklch(0.42_0.012_240)] border border-[oklch(0.84_0.008_240)]">
              {selectedColor.label}
            </span>
          </div>
          {bio && (
            <p className="text-[oklch(0.32_0.012_248)] text-xs leading-relaxed mt-3 line-clamp-3">{bio}</p>
          )}
        </div>

        {/* Form */}
        <div className="space-y-5">
          {/* Name */}
          <div>
            <label className="font-data text-[10px] tracking-[0.2em] uppercase text-[oklch(0.42_0.012_240)] block mb-1.5">
              Full Name
            </label>
            <input
              value={name}
              onChange={e => { setName(e.target.value); setErrors(ev => ({ ...ev, name: '' })) }}
              placeholder="e.g. Jordan Rivera"
              className="w-full border border-[oklch(0.84_0.008_240)] rounded-md px-3 py-2 text-sm text-[oklch(0.10_0.015_250)] bg-white focus:outline-none focus:border-[oklch(0.55_0.18_48)] transition-colors"
            />
            {errors.name && <p className="font-data text-[10px] text-[oklch(0.52_0.20_22)] mt-1">{errors.name}</p>}
          </div>

          {/* Job */}
          <div>
            <label className="font-data text-[10px] tracking-[0.2em] uppercase text-[oklch(0.42_0.012_240)] block mb-1.5">
              Job / Role
            </label>
            <input
              value={job}
              onChange={e => { setJob(e.target.value); setErrors(ev => ({ ...ev, job: '' })) }}
              placeholder="e.g. SEPTA transit operator"
              className="w-full border border-[oklch(0.84_0.008_240)] rounded-md px-3 py-2 text-sm text-[oklch(0.10_0.015_250)] bg-white focus:outline-none focus:border-[oklch(0.55_0.18_48)] transition-colors"
            />
            {errors.job && <p className="font-data text-[10px] text-[oklch(0.52_0.20_22)] mt-1">{errors.job}</p>}
          </div>

          {/* Age + Neighborhood row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="font-data text-[10px] tracking-[0.2em] uppercase text-[oklch(0.42_0.012_240)] block mb-1.5">
                Age
              </label>
              <input
                type="number"
                value={age}
                onChange={e => { setAge(e.target.value); setErrors(ev => ({ ...ev, age: '' })) }}
                placeholder="e.g. 31"
                min={18} max={80}
                className="w-full border border-[oklch(0.84_0.008_240)] rounded-md px-3 py-2 text-sm text-[oklch(0.10_0.015_250)] bg-white focus:outline-none focus:border-[oklch(0.55_0.18_48)] transition-colors"
              />
              {errors.age && <p className="font-data text-[10px] text-[oklch(0.52_0.20_22)] mt-1">{errors.age}</p>}
            </div>
            <div>
              <label className="font-data text-[10px] tracking-[0.2em] uppercase text-[oklch(0.42_0.012_240)] block mb-1.5">
                Neighborhood
              </label>
              <select
                value={neighborhood}
                onChange={e => setNeighborhood(e.target.value)}
                className="w-full border border-[oklch(0.84_0.008_240)] rounded-md px-3 py-2 text-sm text-[oklch(0.10_0.015_250)] bg-white focus:outline-none focus:border-[oklch(0.55_0.18_48)] transition-colors"
              >
                {NEIGHBORHOODS.map(n => <option key={n}>{n}</option>)}
              </select>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="font-data text-[10px] tracking-[0.2em] uppercase text-[oklch(0.42_0.012_240)] block mb-1.5">
              Bio <span className="normal-case tracking-normal text-[oklch(0.55_0.18_48)]">— a sentence or two about your character</span>
            </label>
            <textarea
              value={bio}
              onChange={e => { setBio(e.target.value); setErrors(ev => ({ ...ev, bio: '' })) }}
              rows={3}
              placeholder="e.g. Jordan drives the Broad Street Line night shift and is saving up to open a recording studio in Kensington."
              className="w-full border border-[oklch(0.84_0.008_240)] rounded-md px-3 py-2 text-sm text-[oklch(0.10_0.015_250)] bg-white focus:outline-none focus:border-[oklch(0.55_0.18_48)] transition-colors resize-none"
            />
            {errors.bio && <p className="font-data text-[10px] text-[oklch(0.52_0.20_22)] mt-1">{errors.bio}</p>}
          </div>

          {/* Risk style / color picker */}
          <div>
            <label className="font-data text-[10px] tracking-[0.2em] uppercase text-[oklch(0.42_0.012_240)] block mb-2">
              Financial Style
            </label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map(opt => (
                <button
                  key={opt.key}
                  onClick={() => setColor(opt.key)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-data tracking-wide transition-all ${color === opt.key
                      ? 'border-[oklch(0.55_0.18_48)] shadow-sm'
                      : 'border-[oklch(0.84_0.008_240)] hover:border-[oklch(0.65_0.10_48)]'
                    }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/10 inline-block"
                    style={{ backgroundColor: opt.hex }}
                  />
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="font-data text-[10px] text-[oklch(0.55_0.18_48)] mt-2">
              This shapes how the AI narrates your decisions — not what choices are available.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={onBack}
              className="font-data text-[10px] tracking-widest uppercase px-4 py-2.5 border border-[oklch(0.84_0.008_240)] rounded-md text-[oklch(0.42_0.012_240)] hover:border-[oklch(0.55_0.18_48)] transition-colors"
            >
              ← Back
            </button>
            <button
              onClick={handleSubmit}
              className="flex-1 font-data text-[10px] tracking-widest uppercase px-4 py-2.5 bg-[oklch(0.11_0.015_250)] text-white rounded-md hover:bg-[oklch(0.18_0.015_250)] transition-colors active:scale-[0.98]"
            >
              Start the game →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}