import { generateText, Output } from 'ai'
import { z } from 'zod'

export async function POST(req: Request) {
  const { npcs, scenario } = await req.json()

  // Build a prompt asking Claude to pick choices for all NPCs in one call
  const npcDescriptions = npcs
    .map(
      (npc: { name: string; job: string; riskProfile: string; riskWeights: number[]; balance: number }) =>
        `- ${npc.name} (${npc.job}): ${npc.riskProfile} Balance: $${npc.balance}. Risk weights — safe: ${Math.round(npc.riskWeights[0] * 100)}%, moderate: ${Math.round(npc.riskWeights[1] * 100)}%, aggressive: ${Math.round(npc.riskWeights[2] * 100)}%.`
    )
    .join('\n')

  const choiceDescriptions = scenario.choices
    .map((c: { id: string; label: string; risk: string }) => `- ${c.id} (${c.risk}): ${c.label}`)
    .join('\n')

  const { experimental_output } = await generateText({
    model: 'anthropic/claude-opus-4-5',
    experimental_output: Output.object({
      schema: z.object({
        decisions: z.array(
          z.object({
            characterId: z.string(),
            choiceId: z.string(),
            reasoning: z.string().nullable(),
          })
        ),
      }),
    }),
    system: `You are the AI engine for "Broad Street Decisions," a Philadelphia financial literacy game. You must pick choices for NPC characters based on their risk profile and personality. Be true to each character — Priya (Comcast engineer) has FOMO and takes aggressive bets; Maya (Temple student) is cautious; Keisha (nurse) is disciplined; Darnell (electrician) is steady; Marco (chef) is practical.`,
    messages: [
      {
        role: 'user',
        content: `Scenario: ${scenario.title} at ${scenario.location}
Situation: ${scenario.situation}

Available choices:
${choiceDescriptions}

NPC characters to decide for:
${npcDescriptions}

For each NPC, pick one choice ID that matches their personality and risk profile. Add a very brief (one phrase) reasoning.`,
      },
    ],
    temperature: 0.9,
  })

  return Response.json(experimental_output)
}
