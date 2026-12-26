import { formatPKRRange } from '@/lib/format';

/* ==========================================================================
   1. Hair Restoration — Norwood Scale (Stage 1–7) & FUE/DHI Graft Calculator
   ========================================================================== */
export type NorwoodStage = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type HairTechnique = 'sapphire-fue' | 'dhi-micro' | 'hybrid-prp';
export type DensityPreference = 'natural' | 'high-density';

export interface HairPlanInput {
  readonly stage: NorwoodStage;
  readonly technique: HairTechnique;
  readonly density: DensityPreference;
}

export interface HairPlanResult {
  readonly stageLabel: string;
  readonly stageDescription: string;
  readonly graftsMin: number;
  readonly graftsMax: number;
  readonly sessionsLabel: string;
  readonly durationHours: string;
  readonly recoveryDays: string;
  readonly visibleGrowthMonths: string;
  readonly priceMinPKR: number;
  readonly priceMaxPKR: number;
  readonly priceRangeLabel: string;
  readonly techniqueName: string;
  readonly summaryForBooking: string;
}

const NORWOOD_BASE: Record<
  NorwoodStage,
  { label: string; desc: string; graftsMin: number; graftsMax: number; sessions: string; hours: string }
> = {
  1: {
    label: 'Stage I: early',
    desc: 'Very little recession. PRP or GFC sessions make more sense here than surgery.',
    graftsMin: 0,
    graftsMax: 800,
    sessions: 'PRP / GFC, 3 visits',
    hours: '45 mins / visit',
  },
  2: {
    label: 'Stage II: temples starting',
    desc: 'The temples have started to move back. A small session can frame the hairline again.',
    graftsMin: 1200,
    graftsMax: 1600,
    sessions: '1 day',
    hours: '4 – 5 hrs',
  },
  3: {
    label: 'Stage III: front receding',
    desc: 'A clear M shape at the front. Grafts rebuild the hairline and both temples.',
    graftsMin: 1800,
    graftsMax: 2400,
    sessions: '1 day',
    hours: '5 – 6 hrs',
  },
  4: {
    label: 'Stage IV: front and crown',
    desc: 'Thinning at the front and a gap at the crown. Grafts are shared between the two areas.',
    graftsMin: 2600,
    graftsMax: 3400,
    sessions: '1 full day',
    hours: '6 – 7 hrs',
  },
  5: {
    label: 'Stage V: wider loss',
    desc: 'Only a thin band is left between the front and the crown. The front usually comes first.',
    graftsMin: 3500,
    graftsMax: 4300,
    sessions: '1 long day, or 2 days',
    hours: '7 – 8 hrs',
  },
  6: {
    label: 'Stage VI: front and crown joined',
    desc: 'The front and crown have joined. Two days of work cover the hairline and the middle.',
    graftsMin: 4400,
    graftsMax: 5200,
    sessions: '2 days in a row',
    hours: '2 × 5 hrs',
  },
  7: {
    label: 'Stage VII: most of the top',
    desc: 'Donor hair is limited at this stage, so the doctor first checks how much can safely be moved.',
    graftsMin: 5000,
    graftsMax: 6000,
    sessions: '2 sessions, months apart',
    hours: 'hours set by the surgeon',
  },
};

const TECHNIQUE_RATE_PER_GRAFT: Record<HairTechnique, { name: string; minRate: number; maxRate: number; recovery: string }> = {
  'sapphire-fue': {
    name: 'Sapphire FUE',
    minRate: 58,
    maxRate: 72,
    recovery: '4 – 5 days off work',
  },
  'dhi-micro': {
    name: 'DHI with Choi pen',
    minRate: 72,
    maxRate: 90,
    recovery: '3 – 4 days off work',
  },
  'hybrid-prp': {
    name: 'Sapphire FUE with PRP',
    minRate: 68,
    maxRate: 85,
    recovery: '4 – 5 days off work',
  },
};

export function calculateHairGraftPlan(input: HairPlanInput): HairPlanResult {
  const base = NORWOOD_BASE[input.stage];
  const tech = TECHNIQUE_RATE_PER_GRAFT[input.technique];
  const densityMultiplier = input.density === 'high-density' ? 1.15 : 1.0;

  if (input.stage === 1) {
    // Three visits at the price on the PRP card
    const minPkr = 28000 * 3;
    const maxPkr = 55000 * 3;
    return {
      stageLabel: base.label,
      stageDescription: base.desc,
      graftsMin: 0,
      graftsMax: 800,
      sessionsLabel: base.sessions,
      durationHours: base.hours,
      recoveryDays: 'no downtime',
      visibleGrowthMonths: 'Judged after 3 to 6 months',
      priceMinPKR: minPkr,
      priceMaxPKR: maxPkr,
      priceRangeLabel: formatPKRRange(minPkr, maxPkr),
      techniqueName: 'PRP / GFC sessions',
      summaryForBooking: `Hair Assessment: ${base.label}, PRP / GFC, 3 visits (${formatPKRRange(minPkr, maxPkr)})`,
    };
  }

  const graftsMin = Math.round((base.graftsMin * densityMultiplier) / 100) * 100;
  const graftsMax = Math.round((base.graftsMax * densityMultiplier) / 100) * 100;
  const priceMinPKR = Math.round((graftsMin * tech.minRate) / 5000) * 5000;
  const priceMaxPKR = Math.round((graftsMax * tech.maxRate) / 5000) * 5000;
  const priceRangeLabel = formatPKRRange(priceMinPKR, priceMaxPKR);

  return {
    stageLabel: base.label,
    stageDescription: base.desc,
    graftsMin,
    graftsMax,
    sessionsLabel: base.sessions,
    durationHours: base.hours,
    recoveryDays: tech.recovery,
    visibleGrowthMonths: 'New hair from month 4, full growth in 9 to 12 months',
    priceMinPKR,
    priceMaxPKR,
    priceRangeLabel,
    techniqueName: tech.name,
    summaryForBooking: `Hair Transplant Estimate: ${base.label}, ${tech.name}, ~${graftsMin.toLocaleString()}–${graftsMax.toLocaleString()} grafts (${priceRangeLabel})`,
  };
}

/* ==========================================================================
   2. Skin & Aesthetic — 30-Second Clinical Protocol Matcher
   ========================================================================== */
export type SkinConcern = 'glass-glow' | 'pigmentation' | 'acne-scars' | 'anti-aging' | 'laser-hair';
export type SkinSensitivity = 'balanced' | 'sensitive' | 'oily-acne';

export interface SkinProtocolInput {
  readonly concern: SkinConcern;
  readonly sensitivity: SkinSensitivity;
}

export interface SkinProtocolResult {
  readonly protocolName: string;
  readonly clinicalSummary: string;
  readonly sessions: string;
  readonly downtime: string;
  readonly firstResultTiming: string;
  readonly priceMinPKR: number;
  readonly priceMaxPKR: number;
  readonly priceRangeLabel: string;
  readonly includedSteps: readonly string[];
  readonly summaryForBooking: string;
}

const SKIN_PROTOCOLS: Record<SkinConcern, Omit<SkinProtocolResult, 'priceRangeLabel' | 'summaryForBooking'>> = {
  'glass-glow': {
    protocolName: 'HydraFacial',
    clinicalSummary: 'Deep cleansing, a gentle peel and a hydrating serum. Skin looks fresher the same day.',
    sessions: '1 session, monthly if you like it',
    downtime: 'No downtime',
    firstResultTiming: 'Same day',
    priceMinPKR: 18000,
    priceMaxPKR: 28000,
    includedSteps: ['Skin scan', 'Deep cleansing', 'Peptide mask', 'LED light'],
  },
  pigmentation: {
    protocolName: 'PicoSure Pro laser',
    clinicalSummary: 'Very short laser pulses for melasma, sun spots and acne marks. A patch test comes first.',
    sessions: '3 – 4 sessions, 3 weeks apart',
    downtime: '2 – 4 hrs mild flush',
    firstResultTiming: 'Builds over 2 to 3 sessions',
    priceMinPKR: 25000,
    priceMaxPKR: 42000,
    includedSteps: ['Skin scan', 'Patch test', 'Laser session', 'Cooling mask and SPF 50'],
  },
  'acne-scars': {
    protocolName: 'Morpheus8 RF microneedling',
    clinicalSummary: 'Fine needles with radiofrequency heat, for pitted acne scars and large pores.',
    sessions: '3 sessions, 4 weeks apart',
    downtime: '24 – 36 hrs pinkness',
    firstResultTiming: 'Builds over 4 – 8 weeks',
    priceMinPKR: 38000,
    priceMaxPKR: 58000,
    includedSteps: ['Skin scan', 'Numbing cream', 'RF microneedling', 'Aftercare kit'],
  },
  'anti-aging': {
    protocolName: 'HIFU lift with Profhilo',
    clinicalSummary: 'Ultrasound tightens the deeper skin along the jaw, and Profhilo injections add hydration.',
    sessions: '1 lift and 2 Profhilo visits',
    downtime: 'Mild swelling, 1 – 2 days',
    firstResultTiming: 'Best at around 8 weeks',
    priceMinPKR: 65000,
    priceMaxPKR: 115000,
    includedSteps: ['Face assessment', 'HIFU lift', 'Profhilo, 2 visits', 'Review at 6 weeks'],
  },
  'laser-hair': {
    protocolName: 'GentleMax Pro laser hair removal',
    clinicalSummary: 'Two laser wavelengths with a cooling spray, set for your skin tone. Price depends on the area.',
    sessions: 'Usually 6 sessions, 4 – 6 weeks apart',
    downtime: 'No downtime',
    firstResultTiming: 'Hair gets finer session by session',
    priceMinPKR: 15000,
    priceMaxPKR: 45000,
    includedSteps: ['Skin tone check', 'Patch test', 'Laser with cooling', 'Calming gel'],
  },
};

export function calculateSkinProtocol(input: SkinProtocolInput): SkinProtocolResult {
  const base = SKIN_PROTOCOLS[input.concern];
  const sensitivityNote =
    input.sensitivity === 'sensitive'
      ? 'For sensitive skin we use lower settings and add a calming mask.'
      : input.sensitivity === 'oily-acne'
        ? 'For oily skin we add a salicylic step and blue LED light.'
        : 'Standard settings suit your skin type.';

  const priceRangeLabel = formatPKRRange(base.priceMinPKR, base.priceMaxPKR);

  return {
    ...base,
    clinicalSummary: `${base.clinicalSummary} ${sensitivityNote}`,
    priceRangeLabel,
    summaryForBooking: `Skin treatment: ${base.protocolName}, ${input.sensitivity} skin (${priceRangeLabel})`,
  };
}

/* ==========================================================================
   3. Cosmetic Dental — Interactive Smile Makeover Designer
   ========================================================================== */
export type DentalGoal = 'veneers' | 'aligners' | 'whitening' | 'implants';
export type SmileShade = 'natural-pearl' | 'swiss-bright' | 'editorial-white';
export type ArchSelection = 'upper' | 'both';

export interface SmilePlanInput {
  readonly goal: DentalGoal;
  readonly shade: SmileShade;
  readonly arch: ArchSelection;
}

export interface SmilePlanResult {
  readonly treatmentTitle: string;
  readonly clinicalApproach: string;
  readonly visitsRequired: string;
  readonly totalTimeline: string;
  readonly warranty: string;
  readonly shadeLabel: string;
  readonly priceMinPKR: number;
  readonly priceMaxPKR: number;
  readonly priceRangeLabel: string;
  readonly summaryForBooking: string;
}

const SHADE_LABELS: Record<SmileShade, string> = {
  'natural-pearl': 'BL4, close to natural enamel',
  'swiss-bright': 'BL3, bright',
  'editorial-white': 'BL2, very bright',
};

export function calculateSmilePlan(input: SmilePlanInput): SmilePlanResult {
  const archMultiplier = input.arch === 'both' ? 1.85 : 1.0;
  const shadeLabel = SHADE_LABELS[input.shade];

  switch (input.goal) {
    case 'veneers': {
      const min = Math.round((240000 * archMultiplier) / 5000) * 5000;
      const max = Math.round((340000 * archMultiplier) / 5000) * 5000;
      const range = formatPKRRange(min, max);
      return {
        treatmentTitle: `E.max porcelain veneers (${input.arch === 'both' ? 'upper and lower' : '8 upper teeth'})`,
        clinicalApproach: 'You see the new smile on a 3D scan and wear a trial version before any tooth is prepared.',
        visitsRequired: '2 – 3 visits',
        totalTimeline: '7 – 10 days',
        warranty: 'Warranty terms given in writing',
        shadeLabel,
        priceMinPKR: min,
        priceMaxPKR: max,
        priceRangeLabel: range,
        summaryForBooking: `Smile plan: E.max veneers, ${input.arch === 'both' ? 'upper and lower' : 'upper'}, ${input.shade} (${range})`,
      };
    }
    case 'aligners': {
      const min = Math.round((185000 * (input.arch === 'both' ? 1.35 : 1)) / 5000) * 5000;
      const max = Math.round((310000 * (input.arch === 'both' ? 1.35 : 1)) / 5000) * 5000;
      const range = formatPKRRange(min, max);
      return {
        treatmentTitle: 'Clear aligners',
        clinicalApproach: 'A 3D scan replaces the putty mould, and you see how the teeth will move week by week.',
        visitsRequired: 'a check every 6 weeks',
        totalTimeline: '5 – 11 months',
        warranty: 'Retainers included',
        shadeLabel,
        priceMinPKR: min,
        priceMaxPKR: max,
        priceRangeLabel: range,
        summaryForBooking: `Smile plan: clear aligners, ${input.arch === 'both' ? 'upper and lower' : 'upper'} (${range})`,
      };
    }
    case 'whitening': {
      const min = 28000;
      const max = 45000;
      const range = formatPKRRange(min, max);
      return {
        treatmentTitle: 'Philips Zoom whitening',
        clinicalApproach: 'A gel for sensitive teeth first, then whitening gel under an LED lamp.',
        visitsRequired: '1 visit',
        totalTimeline: '60 minutes',
        warranty: 'Take-home touch-up pen included',
        shadeLabel,
        priceMinPKR: min,
        priceMaxPKR: max,
        priceRangeLabel: range,
        summaryForBooking: `Smile plan: Philips Zoom whitening (${range})`,
      };
    }
    case 'implants': {
      const min = Math.round((115000 * (input.arch === 'both' ? 1.9 : 1)) / 5000) * 5000;
      const max = Math.round((185000 * (input.arch === 'both' ? 1.9 : 1)) / 5000) * 5000;
      const range = formatPKRRange(min, max);
      return {
        treatmentTitle: `Straumann implant (${input.arch === 'both' ? '2 teeth' : '1 tooth'})`,
        clinicalApproach: 'A 3D bone scan guides the titanium root, and a ceramic crown goes on once it has healed.',
        visitsRequired: '2 stages',
        totalTimeline: 'Final crown after 8 – 12 weeks',
        warranty: 'Warranty terms given in writing',
        shadeLabel,
        priceMinPKR: min,
        priceMaxPKR: max,
        priceRangeLabel: range,
        summaryForBooking: `Smile plan: Straumann implant, ${input.arch === 'both' ? '2 teeth' : '1 tooth'} (${range})`,
      };
    }
  }
}
