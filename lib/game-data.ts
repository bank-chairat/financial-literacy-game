// ─── TYPES ────────────────────────────────────────────────────────────────────

export type RiskLevel = 'safe' | 'moderate' | 'aggressive'

export interface Character {
  id: string
  name: string
  job: string
  employer: string
  neighborhood: string
  age: number
  bio: string
  personality: string[]
  riskProfile: string
  // weights[0]=safe, [1]=moderate, [2]=aggressive — must sum to 1
  riskWeights: [number, number, number]
  startingBalance: number
  avatarColor: string // tailwind color key for avatar ring
}

export interface Choice {
  id: string
  label: string
  description: string
  risk: RiskLevel
  // multiplier applied to current balance. 1.0 = no change, 0.8 = lose 20%
  multiplier: number
  // narrative hook for the AI to reference
  outcome: string
  lesson: string
}

export interface Scenario {
  id: string
  round: number
  title: string
  location: string
  locationDetail: string
  // second-person prompt seed the AI expands into a full narrative
  situation: string
  choices: [Choice, Choice, Choice]
  // financial concept being taught
  concept: string
}

export interface PlayerDecision {
  round: number
  scenarioId: string
  choiceId: string
  balanceBefore: number
  balanceAfter: number
  choiceLabel: string
  lesson: string
}

export interface NpcDecision {
  characterId: string
  choiceId: string
  choiceLabel: string
  balanceBefore: number
  balanceAfter: number
}

export interface RoundResult {
  round: number
  playerDecision: PlayerDecision
  npcDecisions: NpcDecision[]
  leaderboard: { characterId: string; balance: number }[]
}

// ─── CHARACTERS ───────────────────────────────────────────────────────────────

export const CHARACTERS: Character[] = [
  {
    id: 'maya',
    name: 'Maya Chen',
    job: 'Temple grad student',
    employer: 'Temple University',
    neighborhood: 'North Philadelphia',
    age: 26,
    bio: 'Maya is finishing her public health PhD at Temple. She lives near Diamond Street on a stipend, coupon-clips religiously, and stress-bakes sourdough when her student loans weigh on her.',
    personality: ['cautious', 'analytical', 'long-term thinker', 'budget-conscious'],
    riskProfile: 'Maya over-researches every decision and usually picks the safe path, but can be swayed by a compelling data point.',
    riskWeights: [0.6, 0.3, 0.1],
    startingBalance: 250,
    avatarColor: 'sky',
  },
  {
    id: 'darnell',
    name: 'Darnell Washington',
    job: 'PECO electrician',
    employer: 'PECO Energy',
    neighborhood: 'West Philadelphia',
    age: 34,
    bio: "Darnell's been climbing poles for PECO for eleven years. He coaches youth football at Clark Park on weekends, owns his rowhouse on Baltimore Ave, and is determined to retire before 60.",
    personality: ['steady', 'community-minded', 'moderate risk-taker', 'family-first'],
    riskProfile: 'Darnell likes index funds and slow growth. He will occasionally take a moderate bet if it feels like common sense.',
    riskWeights: [0.25, 0.55, 0.2],
    startingBalance: 250,
    avatarColor: 'yellow',
  },
  {
    id: 'priya',
    name: 'Priya Kapoor',
    job: 'Comcast software engineer',
    employer: 'Comcast Technology Center',
    neighborhood: 'Fishtown',
    age: 29,
    bio: "Priya relocated from Austin for the Comcast gig, rents a renovated rowhome on Frankford Ave, and spends her weekends at Suraya and arguing on tech Twitter about whatever's trending.",
    personality: ['FOMO-driven', 'trend-chaser', 'high earner', 'impulsive'],
    riskProfile: 'Priya has a high income and a fear of missing out. She leans hard on aggressive bets and talks about her wins constantly.',
    riskWeights: [0.05, 0.2, 0.75],
    startingBalance: 250,
    avatarColor: 'purple',
  },
  {
    id: 'marco',
    name: 'Marco Rivera',
    job: 'Reading Terminal chef',
    employer: 'DiNics / Reading Terminal Market',
    neighborhood: 'Old City',
    age: 41,
    bio: "Marco has worked the carving station at DiNic's since he was 22. He has two kids in Catholic school, drives a fifteen-year-old Camry, and dreams of opening his own place on East Passyunk.",
    personality: ['practical', 'debt-averse', 'family man', 'dreams big quietly'],
    riskProfile: 'Marco avoids anything that could upend his family stability but is tempted by big opportunities that promise to change everything.',
    riskWeights: [0.5, 0.35, 0.15],
    startingBalance: 250,
    avatarColor: 'orange',
  },
  {
    id: 'keisha',
    name: 'Keisha Brown',
    job: 'Jefferson Hospital nurse',
    employer: 'Thomas Jefferson University Hospital',
    neighborhood: 'South Philadelphia',
    age: 38,
    bio: "Keisha is a night-shift RN in Jefferson's cardiac ICU. She lives a few blocks from Broad and Pattison, has a tiny side garden on her block, and puts a little into her 403(b) every paycheck without fail.",
    personality: ['pragmatic', 'disciplined saver', 'skeptical of hype', 'calm under pressure'],
    riskProfile: 'Keisha is the most financially disciplined character. She always considers the worst-case scenario and acts accordingly.',
    riskWeights: [0.45, 0.45, 0.1],
    startingBalance: 250,
    avatarColor: 'green',
  },
]

// ─── SCENARIOS ────────────────────────────────────────────────────────────────

export const SCENARIOS: Scenario[] = [
  {
    id: 'septa-crash',
    round: 1,
    title: 'Market Flash Crash',
    location: 'SEPTA Broad Street Line',
    locationDetail: 'On the express train between City Hall and Pattison',
    situation:
      'Your phone lights up during your morning commute. The S&P 500 just dropped 18% in two days. Everyone in your feed is either panicking and selling or screaming "buy the dip." Your brokerage app is open in your hand.',
    concept: 'Market volatility & emotional investing',
    choices: [
      {
        id: 'sell-all',
        label: 'Sell everything and move to cash',
        description: 'Protect what you have. Markets could fall another 30%.',
        risk: 'safe',
        multiplier: 0.88,
        outcome: 'You locked in your losses and missed the 40% recovery over the next 14 months.',
        lesson: 'Selling during a crash turns a paper loss into a real one. Time in the market beats timing the market.',
      },
      {
        id: 'hold',
        label: 'Hold your positions and ignore it',
        description: 'Stay the course. Markets have always recovered historically.',
        risk: 'moderate',
        multiplier: 1.0,
        outcome: 'You sat tight. Your balance dipped on paper but recovered fully — and then some.',
        lesson: 'Doing nothing during a crash is one of the hardest and most profitable moves you can make.',
      },
      {
        id: 'buy-dip',
        label: 'Move $50 extra into index funds',
        description: 'Stocks are on sale. Deploy extra cash into a broad index.',
        risk: 'aggressive',
        multiplier: 1.22,
        outcome: 'You bought the dip. When the market recovered, those shares were worth significantly more.',
        lesson: 'Buying during fear requires conviction, but broad index funds during a crash are historically one of the best risk-adjusted bets.',
      },
    ],
  },
  {
    id: 'jefferson-er',
    round: 2,
    title: 'Medical Emergency',
    location: 'Thomas Jefferson University Hospital',
    locationDetail: 'The ER waiting room on Walnut Street',
    situation:
      'You spent the night in Jefferson\'s ER with a kidney stone. The pain is gone but the bill isn\'t: $3,200 after insurance. You have options on how to handle it.',
    concept: 'Emergency funds & medical debt',
    choices: [
      {
        id: 'payment-plan',
        label: 'Call billing and negotiate a payment plan',
        description: 'Jefferson offers 0% payment plans. Spread it over 24 months.',
        risk: 'safe',
        multiplier: 0.95,
        outcome: 'You negotiated a $0-interest payment plan. It stretched your monthly budget but left your savings intact.',
        lesson: 'Hospitals almost always offer payment plans. Calling billing is one of the most underused financial tools Americans have.',
      },
      {
        id: 'savings',
        label: 'Pay it outright from savings',
        description: 'Clear the debt immediately and move on.',
        risk: 'moderate',
        multiplier: 0.82,
        outcome: 'You wiped the debt fast and felt relief, but your emergency fund took a major hit.',
        lesson: 'Emergency funds exist exactly for moments like this — but depleting them entirely creates a new vulnerability.',
      },
      {
        id: 'credit-card',
        label: 'Put it on a credit card and deal with it later',
        description: "You'll figure out the minimum payments.",
        risk: 'aggressive',
        multiplier: 0.72,
        outcome: 'The 24% APR turned a $3,200 bill into a much larger problem over 18 months.',
        lesson: 'Medical debt on a high-interest credit card is one of the fastest ways to spiral. Always negotiate with the provider first.',
      },
    ],
  },
  {
    id: 'vanguard-401k',
    round: 3,
    title: 'Retirement Account Decision',
    location: 'Vanguard Headquarters',
    locationDetail: 'Malvern, PA — 20 miles out the Paoli/Thorndale line',
    situation:
      'Your employer just rolled out a 401(k) match: they\'ll match 50% of contributions up to 6% of your salary. You\'re deciding how much of your paycheck to put in.',
    concept: '401(k) matching & compound interest',
    choices: [
      {
        id: 'nothing',
        label: "Don't contribute — I need the cash now",
        description: 'Every dollar counts in your current budget.',
        risk: 'safe',
        multiplier: 0.9,
        outcome: 'You left free money on the table. That uncaptured match compounded into a significant gap over the decade.',
        lesson: "An employer 401(k) match is a 50–100% instant return on your money. Not taking it is one of the most costly financial mistakes you can make.",
      },
      {
        id: 'match-only',
        label: "Contribute exactly 6% to capture the full match",
        description: 'Max out the free money without going further.',
        risk: 'moderate',
        multiplier: 1.28,
        outcome: 'You captured every dollar of the employer match. Over 10 years, this becomes one of your best financial decisions.',
        lesson: 'Always contribute at least enough to capture the full employer match before doing anything else with your money.',
      },
      {
        id: 'max-out',
        label: 'Max out the annual IRS limit ($23,000)',
        description: 'Go all-in on tax-advantaged savings.',
        risk: 'aggressive',
        multiplier: 1.45,
        outcome: 'Aggressive pre-tax contributions slashed your taxable income and let compound interest do serious work.',
        lesson: 'Maxing a 401(k) is a dual win: lower tax bill now, tax-deferred growth for decades.',
      },
    ],
  },
  {
    id: 'comcast-crypto',
    round: 4,
    title: 'Crypto Mania',
    location: 'Comcast Technology Center',
    locationDetail: 'The 57th floor Sky Lobby, Arch Street',
    situation:
      'A coworker won\'t shut up about a new Layer-2 token that\'s up 400% in six weeks. Half your office is in. Your social feed is a sea of laser-eyes. You have money sitting in a savings account.',
    concept: 'Speculative assets & FOMO',
    choices: [
      {
        id: 'pass',
        label: 'Pass. Keep the money in a high-yield savings account.',
        description: "It's earning 4.8% APY and that's real money.",
        risk: 'safe',
        multiplier: 1.06,
        outcome: 'The token crashed 88% in four months. Your HYSA quietly compounded while everyone else nursed losses.',
        lesson: "FOMO is the crypto market's most reliable mechanism. When everyone is screaming about a token, the smart money is usually already leaving.",
      },
      {
        id: 'small-bet',
        label: "Put in a small amount you'd be okay losing",
        description: 'Limit exposure. Treat it like entertainment money.',
        risk: 'moderate',
        multiplier: 0.94,
        outcome: 'Your small bet dropped with the token. The loss stung but was manageable.',
        lesson: "The only sensible way to speculate is to size bets you can afford to lose entirely. Most people don't.",
      },
      {
        id: 'all-in',
        label: 'Move a significant chunk of savings into the token',
        description: "Everyone's getting rich. You don't want to be left out.",
        risk: 'aggressive',
        multiplier: 0.32,
        outcome: 'The token was a pump-and-dump. Your investment lost 68% of its value in 16 weeks.',
        lesson: 'Past returns do not predict future performance. Tokens up 400% are statistically more likely to crash than to double again.',
      },
    ],
  },
  {
    id: 'kensington-side',
    round: 5,
    title: 'Side Hustle Opportunity',
    location: 'Kensington Avenue',
    locationDetail: 'A commercial corridor in revival, near Somerset Street',
    situation:
      'A friend is launching a small goods resale business along the reviving stretch of Kensington Ave. They want you as a 20% partner for $800 upfront. Alternatively, you could start freelancing your own skills.',
    concept: 'Entrepreneurship & side income',
    choices: [
      {
        id: 'decline',
        label: 'Skip it. Too risky, too much time.',
        description: "You're already stretched thin.",
        risk: 'safe',
        multiplier: 1.0,
        outcome: 'You kept your balance and your weekends. The resale business broke even, not spectacular, not a disaster.',
        lesson: 'Not every opportunity is worth taking. Protecting your time and stability is a legitimate financial decision.',
      },
      {
        id: 'freelance',
        label: 'Start freelancing your own skills on the side',
        description: 'Low upfront cost, keeps you in control.',
        risk: 'moderate',
        multiplier: 1.18,
        outcome: 'Your freelance income started small but grew to a reliable monthly supplement over the year.',
        lesson: "Monetizing skills you already have is one of the highest-ROI moves in personal finance. There's almost no startup cost.",
      },
      {
        id: 'partner',
        label: "Invest $800 as a 20% partner in the venture",
        description: 'Bet on your friend and the neighborhood.',
        risk: 'aggressive',
        multiplier: 1.35,
        outcome: "The resale business caught the neighborhood's rising tide. Your $800 turned into a modest but real return.",
        lesson: 'Small business equity in an up-and-coming neighborhood carries real upside — but vet the operator, not just the idea.',
      },
    ],
  },
  {
    id: 'linc-windfall',
    round: 6,
    title: 'Unexpected Windfall',
    location: 'Lincoln Financial Field',
    locationDetail: 'Pattison Avenue — after a playoff win',
    situation:
      'Your grandmother left you $4,000 in her will. The city is in a good mood, the Birds just won, and everyone has advice for what you should do with the money.',
    concept: 'Windfalls & smart allocation',
    choices: [
      {
        id: 'splurge',
        label: "Spend it. Celebrate and treat yourself.",
        description: "Life is short. Grandma would have wanted you to enjoy it.",
        risk: 'safe',
        multiplier: 0.75,
        outcome: 'You had a great few months. The money is gone and nothing compounded.',
        lesson: "Windfalls spent entirely leave nothing behind. Even allocating 20% to savings would have made a measurable difference.",
      },
      {
        id: 'split',
        label: 'Split it: $1,000 fun, $3,000 into investments',
        description: 'Honor the memory and set yourself up.',
        risk: 'moderate',
        multiplier: 1.32,
        outcome: 'You enjoyed part of the gift and let the rest compound. A clean, wise balance.',
        lesson: "The 'pay yourself first, then enjoy' rule works on windfalls too. Split beats all-or-nothing.",
      },
      {
        id: 'invest-all',
        label: 'Invest the entire $4,000 in a broad index fund',
        description: 'Maximize the compounding head start.',
        risk: 'aggressive',
        multiplier: 1.55,
        outcome: 'Every dollar went to work. Ten years later, this is one of the biggest balance movers in the game.',
        lesson: "Lump-sum investing beats holding cash in the vast majority of historical market windows. The best time to invest a windfall is almost always now.",
      },
    ],
  },
  {
    id: 'reading-terminal-rent',
    round: 7,
    title: 'Rent vs. Buy Decision',
    location: 'Reading Terminal Market',
    locationDetail: 'Lunch rush, 12th and Arch streets',
    situation:
      "Interest rates rose sharply. A rowhome in South Philly is listed at $310,000 — tight but within reach with a 5% down payment. Your rent just jumped $250/month. It's a classic Philly dilemma.",
    concept: 'Rent vs. buy & opportunity cost',
    choices: [
      {
        id: 'keep-renting',
        label: "Keep renting. The timing isn't right.",
        description: 'High rates make buying more expensive right now.',
        risk: 'safe',
        multiplier: 0.96,
        outcome: "Renting preserved flexibility and avoided the transaction costs of buying at peak rates. But your rent kept climbing.",
        lesson: "Renting isn't 'throwing money away' — it buys flexibility and avoids the true cost of ownership. But inflation erodes renters over time.",
      },
      {
        id: 'buy-pmi',
        label: 'Buy now with 5% down and accept PMI',
        description: "Get in the market before prices climb more.",
        risk: 'moderate',
        multiplier: 1.14,
        outcome: 'Your monthly payments were higher short-term, but Philadelphia appreciation worked in your favor over 10 years.',
        lesson: 'PMI disappears once you hit 20% equity. Getting into the market earlier can outweigh the short-term cost in appreciating cities.',
      },
      {
        id: 'delay-save',
        label: 'Save aggressively for 18 months to put 20% down',
        description: 'Bigger down payment, lower monthly payment, no PMI.',
        risk: 'aggressive',
        multiplier: 1.22,
        outcome: 'The 18-month wait was worth it. A 20% down payment dropped your monthly cost significantly and built equity faster.',
        lesson: 'A larger down payment reduces your total interest paid over the life of the loan. The math almost always favors patience — if you can afford to wait.',
      },
    ],
  },
  {
    id: 'broad-street-job',
    round: 8,
    title: 'The Job Offer',
    location: 'City Hall',
    locationDetail: 'North courtyard, talking it over on your lunch break',
    situation:
      "A company across town offers you a role at 22% more salary, but no pension, stock vests in 4 years, and their 401(k) match is half of your current employer's. You're standing in the shadow of William Penn, thinking.",
    concept: 'Total compensation & opportunity cost',
    choices: [
      {
        id: 'stay',
        label: 'Decline. Your current benefits are worth more than the raise.',
        description: 'Loyalty and stability have value too.',
        risk: 'safe',
        multiplier: 1.06,
        outcome: 'Your pension and strong 401(k) match compounded into a better 10-year outcome than the raise would have given you.',
        lesson: 'Total compensation beats salary. Pension, 401(k) match, healthcare, and vesting schedules are real money — just delayed.',
      },
      {
        id: 'negotiate',
        label: 'Counter-offer your current employer using the offer as leverage',
        description: 'Use the outside offer to get a raise where you are.',
        risk: 'moderate',
        multiplier: 1.21,
        outcome: 'Your employer matched 14% and improved your title. You kept the benefits and got the raise.',
        lesson: 'Outside offers are one of the most effective salary negotiation tools. Most employers will negotiate rather than lose institutional knowledge.',
      },
      {
        id: 'take-offer',
        label: 'Take the new job for the 22% salary increase',
        description: "More cash now, figure out the rest later.",
        risk: 'aggressive',
        multiplier: 1.16,
        outcome: 'The raise was real but the lower 401(k) match and no pension quietly eroded the difference. You broke about even in total wealth.',
        lesson: 'A higher salary does not always mean higher total compensation. Run the full math before you sign.',
      },
    ],
  },
  {
    id: 'penn-medicine-insurance',
    round: 9,
    title: 'Health Insurance Open Enrollment',
    location: 'Penn Medicine Pavilion',
    locationDetail: '34th and Civic Center Blvd',
    situation:
      "It's open enrollment. You can keep your current PPO ($280/month), switch to an HDHP that saves you $140/month but has a $4,000 deductible, or upgrade to a premium plan at $420/month.",
    concept: 'Health insurance & HSA strategy',
    choices: [
      {
        id: 'premium',
        label: 'Upgrade to the premium PPO at $420/month',
        description: 'Maximum coverage. No surprises.',
        risk: 'safe',
        multiplier: 0.9,
        outcome: 'You were well-covered. But you overpaid significantly relative to your actual healthcare use.',
        lesson: 'Over-insuring costs real money every month. If you are young and healthy, that premium goes nowhere.',
      },
      {
        id: 'current',
        label: 'Keep your current PPO at $280/month',
        description: "It's working fine. Don't mess with it.",
        risk: 'moderate',
        multiplier: 1.0,
        outcome: 'Stable choice. No regrets, no windfalls.',
        lesson: "Sometimes the right answer is 'if it ain't broke.' Status quo has value when the alternatives carry meaningful risk.",
      },
      {
        id: 'hdhp-hsa',
        label: 'Switch to the HDHP and fund an HSA with the savings',
        description: 'Triple tax advantage: pre-tax in, grows tax-free, out tax-free for medical.',
        risk: 'aggressive',
        multiplier: 1.17,
        outcome: 'Your HSA became a quiet powerhouse: $1,680/year saved on premiums, invested in index funds, tax-free.',
        lesson: 'An HSA is the only triple-tax-advantaged account in the US tax code. For healthy people under 45, the HDHP + HSA combo is often mathematically superior.',
      },
    ],
  },
  {
    id: 'inflation-spiral',
    round: 10,
    title: 'Inflation Spiral',
    location: 'Broad Street, Center City',
    locationDetail: 'Walking north from Pattison — the full Philly mile',
    situation:
      "Inflation hit 8%. Your grocery bills are up $180/month, gas is brutal, and your savings account is quietly losing real value. You need a strategy.",
    concept: 'Inflation hedging & real returns',
    choices: [
      {
        id: 'do-nothing',
        label: 'Do nothing. Prices will come back down.',
        description: 'Inflation is temporary. Ride it out.',
        risk: 'safe',
        multiplier: 0.85,
        outcome: 'Inflation persisted longer than expected. Your cash savings lost significant real purchasing power.',
        lesson: "Cash in a low-yield account loses value every year inflation exceeds your interest rate. 'Safe' can be a slow bleed.",
      },
      {
        id: 'ibonds-tips',
        label: 'Buy I-Bonds or TIPS to hedge against inflation directly',
        description: "Treasury instruments that adjust with inflation.",
        risk: 'moderate',
        multiplier: 1.12,
        outcome: 'I-Bonds paid 9.62% during peak inflation. Your purchasing power was protected.',
        lesson: 'I-Bonds are one of the only risk-free, inflation-adjusted assets available to US citizens. They are underused and underknown.',
      },
      {
        id: 'equities',
        label: 'Shift cash into diversified equities — stocks beat inflation long-term',
        description: 'Companies raise prices too. Own the companies.',
        risk: 'aggressive',
        multiplier: 1.28,
        outcome: 'The stock market recovered from the inflation shock and outpaced it substantially over the decade.',
        lesson: 'Over 10+ year horizons, broad equity indexes have historically beaten inflation by 4–6% per year. Time is your most powerful tool.',
      },
    ],
  },
]

// ─── HELPERS ──────────────────────────────────────────────────────────────────

export const PLAYER_CHARACTER_ID = 'player'

export function getCharacterById(id: string): Character | undefined {
  return CHARACTERS.find((c) => c.id === id)
}

export function getScenarioByRound(round: number): Scenario | undefined {
  return SCENARIOS.find((s) => s.round === round)
}

export function applyChoice(balance: number, multiplier: number): number {
  return Math.round(balance * multiplier)
}

export function getWealthTier(balance: number): 0 | 1 | 2 | 3 | 4 {
  if (balance < 200) return 0        // bare / decayed
  if (balance < 250) return 1        // row houses only  (starting balance = top of tier 1)
  if (balance < 300) return 2        // mid-rise emerging
  if (balance < 360) return 3        // Center City growing
  return 4                           // full skyline / thriving
}

export function formatBalance(balance: number): string {
  return `$${balance.toLocaleString('en-US')}`
}

export const TICKER_ITEMS = [
  'SEPTA delays on Market-Frankford Line — 8 min headways',
  'PECO rate increase: 4.2% effective Q3',
  'Eagles preseason camp opens — Lincoln Financial packed',
  'Philly Fed: regional inflation at 6.8% YoY',
  'Penn Medicine opens new cardiac wing — 200 jobs',
  'Comcast NBCUniversal Q2 earnings beat estimates by 3%',
  'Reading Terminal vendor rents up 12% — operators squeezed',
  'Vanguard AUM hits $9.3 trillion — index funds dominant',
  'Kensington Ave Corridor Plan passes City Council 14-3',
  'Temple endowment grows 8.1% — grad stipends under review',
  'South Philly housing inventory down 22% — sellers market',
  'DiNic\'s roast pork named best sandwich in America again',
]