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
    label: 'Stage I — Preventive',
    desc: 'Minimal temple recession; ideal for regenerative PRP / GFC preservation rather than surgery.',
    graftsMin: 0,
    graftsMax: 800,
    sessions: 'PRP / Exosome Protocol (3 visits)',
    hours: '45 mins / visit',
  },
  2: {
    label: 'Stage II — Mature Hairline',
    desc: 'Subtle frontal temple recession suitable for hairline framing and micro-density fill.',
    graftsMin: 1200,
    graftsMax: 1600,
    sessions: '1 Single Day Session',
    hours: '4 – 5 hrs',
  },
  3: {
    label: 'Stage III — Frontal Recession',
    desc: 'Defined M-shaped temple recession with early crown thinning; crisp hairline restoration.',
    graftsMin: 1800,
    graftsMax: 2400,
    sessions: '1 Single Day Session',
    hours: '5 – 6 hrs',
  },
  4: {
    label: 'Stage IV — Front & Crown',
    desc: 'Noticeable frontal thinning plus emerging vertex/crown gap requiring dual-zone artistry.',
    graftsMin: 2600,
    graftsMax: 3400,
    sessions: '1 Full Day Session',
    hours: '6 – 7 hrs',
  },
  5: {
    label: 'Stage V — Advanced Dual-Zone',
    desc: 'Bridging band narrowing between hairline and crown; balanced density architecture.',
    graftsMin: 3500,
    graftsMax: 4300,
    sessions: '1 Mega Session (or 2 Days)',
    hours: '7 – 8 hrs',
  },
  6: {
    label: 'Stage VI — Extensive Coverage',
    desc: 'Front and crown merged; full architectural hairline + mid-scalp density reconstruction.',
    graftsMin: 4400,
    graftsMax: 5200,
    sessions: '2 Consecutive Days',
    hours: '2 × 5 hrs',
  },
  7: {
    label: 'Stage VII — Full Reconstruction',
    desc: 'Maximal donor mapping (scalp + optional beard grafts) for natural framing & coverage.',
    graftsMin: 5000,
    graftsMax: 6000,
    sessions: '2 Staged Sessions',
    hours: 'Custom Surgical Plan',
  },
};

const TECHNIQUE_RATE_PER_GRAFT: Record<HairTechnique, { name: string; minRate: number; maxRate: number; recovery: string }> = {
  'sapphire-fue': {
    name: 'Sapphire Blade FUE',
    minRate: 58,
    maxRate: 72,
    recovery: '4 – 5 days desk-ready',
  },
  'dhi-micro': {
    name: 'DHI Choi Pen Implanter',
    minRate: 72,
    maxRate: 90,
    recovery: '3 – 4 days (No-Shave option)',
  },
  'hybrid-prp': {
    name: 'Sapphire FUE + Swiss Exosome PRP',
    minRate: 68,
    maxRate: 85,
    recovery: '3 – 4 days accelerated healing',
  },
};

export function calculateHairGraftPlan(input: HairPlanInput): HairPlanResult {
  const base = NORWOOD_BASE[input.stage];
  const tech = TECHNIQUE_RATE_PER_GRAFT[input.technique];
  const densityMultiplier = input.density === 'high-density' ? 1.15 : 1.0;

  if (input.stage === 1) {
    const minPkr = 45000;
    const maxPkr = 95000;
    return {
      stageLabel: base.label,
      stageDescription: base.desc,
      graftsMin: 0,
      graftsMax: 800,
      sessionsLabel: base.sessions,
      durationHours: base.hours,
      recoveryDays: 'Zero downtime',
      visibleGrowthMonths: '6 – 10 weeks thickening',
      priceMinPKR: minPkr,
      priceMaxPKR: maxPkr,
      priceRangeLabel: formatPKRRange(minPkr, maxPkr),
      techniqueName: 'Regenerative PRP + Exosomes',
      summaryForBooking: `Hair Assessment: ${base.label} — Regenerative PRP/Exosome density plan (${formatPKRRange(minPkr, maxPkr)})`,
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
    visibleGrowthMonths: 'Month 4 sprout · Month 9–12 full density',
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
    protocolName: 'HydraFacial MD + Cryo-Peptide Glass Glow',
    clinicalSummary: 'Vortex hydro-dermabrasion paired with medical hyaluronic & copper-peptide infusion for instant translucent luminosity.',
    sessions: '1 Signature Session (Monthly maintenance)',
    downtime: 'Zero downtime — Event ready immediately',
    firstResultTiming: 'Instant visible radiance',
    priceMinPKR: 18000,
    priceMaxPKR: 28000,
    includedSteps: ['VISIA 3D Skin Scan', 'Vortex Extraction', 'Peptide Glass-Skin Mask', 'LED Dermal Phototherapy'],
  },
  pigmentation: {
    protocolName: 'PicoSure Pro Laser + Tranexamic Meso-Bright',
    clinicalSummary: 'Picosecond pressure-wave laser breaks stubborn melasma & sun spots safely on South Asian skin tones without thermal burn.',
    sessions: '3 – 4 Sessions (3 weeks apart)',
    downtime: '2 – 4 hrs mild warmth only',
    firstResultTiming: 'Visible clarity after Session 1',
    priceMinPKR: 25000,
    priceMaxPKR: 42000,
    includedSteps: ['Melanin Depth Mapping', 'PicoSure Toning Pass', 'Medical Cooling Veil', 'SPF 50+ Clinical Barrier'],
  },
  'acne-scars': {
    protocolName: 'Morpheus8 RF Microneedling + Exosome Infusion',
    clinicalSummary: 'Fractional gold-plated RF needles remodel deep pitted acne scars and tighten enlarged pores from the dermis up.',
    sessions: '3 Sessions (4 weeks apart)',
    downtime: '24 – 36 hrs mild pinkness',
    firstResultTiming: 'Progressive smoothing over 4 – 8 weeks',
    priceMinPKR: 38000,
    priceMaxPKR: 58000,
    includedSteps: ['Topical Swiss Numbing', 'Gold-Tip Fractional RF', 'Pure Regenerative Exosomes', 'Post-Care Recovery Kit'],
  },
  'anti-aging': {
    protocolName: 'HIFU Ultraformer Lift + Profhilo Bio-Remodeling',
    clinicalSummary: 'Non-surgical SMAS ultrasound lifting combined with pure hyaluronic bio-remodeling for sculpted jawline and natural elasticity.',
    sessions: '1 Lift + 2 Bio-Remodeling Visits',
    downtime: 'Zero visible downtime',
    firstResultTiming: 'Immediate firming · Peak lift at 8 weeks',
    priceMinPKR: 65000,
    priceMaxPKR: 115000,
    includedSteps: ['Facial Vector Mapping', 'Ultraformer MPT Sculpt', 'Profhilo BAP Micro-Infusion', '6-Week Physician Review'],
  },
  'laser-hair': {
    protocolName: 'Candela GentleMax Pro Dual-Wavelength Laser',
    clinicalSummary: 'FDA-cleared Alexandrite + Nd:YAG laser with Dynamic Cryogen Cooling engineered specifically for safe, pain-free Pakistani skin tones.',
    sessions: '6 Sessions (4 – 6 weeks apart)',
    downtime: 'Zero downtime',
    firstResultTiming: '60% reduction by Session 3',
    priceMinPKR: 15000,
    priceMaxPKR: 45000,
    includedSteps: ['Fitzpatrick Skin Typing', 'Cryo-Cooled Laser Pass', 'Aloe-Ceramide Calm Gel', 'Complimentary Touch-Up Guarantee'],
  },
};

export function calculateSkinProtocol(input: SkinProtocolInput): SkinProtocolResult {
  const base = SKIN_PROTOCOLS[input.concern];
  const sensitivityNote =
    input.sensitivity === 'sensitive'
      ? 'Gentle low-fluence settings & barrier-first calming veil applied.'
      : input.sensitivity === 'oily-acne'
        ? 'Sebum-regulating salicylic & blue-LED antibacterial step included.'
        : 'Standard full-efficacy clinical calibration applied.';

  const priceRangeLabel = formatPKRRange(base.priceMinPKR, base.priceMaxPKR);

  return {
    ...base,
    clinicalSummary: `${base.clinicalSummary} ${sensitivityNote}`,
    priceRangeLabel,
    summaryForBooking: `Skin Protocol: ${base.protocolName} (${input.sensitivity} skin) — ${priceRangeLabel}`,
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
  'natural-pearl': 'BL4 / A1 — Natural Enamel Translucency',
  'swiss-bright': 'BL3 — Refined Camera-Ready Bright',
  'editorial-white': 'BL2 — High-Luminance Cosmetic Bright',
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
        treatmentTitle: `Ultra-Thin Swiss E.max Porcelain Veneers (${input.arch === 'both' ? 'Upper + Lower' : 'Upper 8'})`,
        clinicalApproach: '3D Digital Smile Design mock-up lets you test-drive your new smile before a single millimeter of enamel is touched.',
        visitsRequired: '2 – 3 Visits',
        totalTimeline: '7 – 10 Days total',
        warranty: '10-Year Ceramic Structural Warranty',
        shadeLabel,
        priceMinPKR: min,
        priceMaxPKR: max,
        priceRangeLabel: range,
        summaryForBooking: `Dental Smile Plan: E.max Porcelain Veneers (${input.arch}, ${input.shade}) — ${range}`,
      };
    }
    case 'aligners': {
      const min = Math.round((185000 * (input.arch === 'both' ? 1.35 : 1)) / 5000) * 5000;
      const max = Math.round((310000 * (input.arch === 'both' ? 1.35 : 1)) / 5000) * 5000;
      const range = formatPKRRange(min, max);
      return {
        treatmentTitle: '3D Digital Invisible Clear Aligners',
        clinicalApproach: 'iTero intraoral 3D scan (zero messy putty) with week-by-week digital tooth-movement simulation.',
        visitsRequired: 'Check-in every 6 weeks',
        totalTimeline: '5 – 11 Months',
        warranty: 'Free Retainer Set + Whitening Polish',
        shadeLabel,
        priceMinPKR: min,
        priceMaxPKR: max,
        priceRangeLabel: range,
        summaryForBooking: `Dental Smile Plan: Invisible Clear Aligners (${input.arch}) — ${range}`,
      };
    }
    case 'whitening': {
      const min = 28000;
      const max = 45000;
      const range = formatPKRRange(min, max);
      return {
        treatmentTitle: 'Philips Zoom! LED Laser Whitening + Enamel Shield',
        clinicalApproach: 'Desensitizing nano-hydroxyapatite primer followed by 45-minute cold-LED clinical lift up to 6 shades brighter.',
        visitsRequired: '1 Single Visit',
        totalTimeline: '60 Minutes',
        warranty: 'Zero-Sensitivity Guarantee + Home Touch-Up',
        shadeLabel,
        priceMinPKR: min,
        priceMaxPKR: max,
        priceRangeLabel: range,
        summaryForBooking: `Dental Smile Plan: Philips Zoom Laser Whitening (${input.shade}) — ${range}`,
      };
    }
    case 'implants': {
      const min = Math.round((115000 * (input.arch === 'both' ? 1.9 : 1)) / 5000) * 5000;
      const max = Math.round((185000 * (input.arch === 'both' ? 1.9 : 1)) / 5000) * 5000;
      const range = formatPKRRange(min, max);
      return {
        treatmentTitle: 'Swiss Straumann Guided Zirconia Dental Implants',
        clinicalApproach: 'CBCT 3D bone-guided keyhole placement with biocompatible titanium fixture and custom-milled porcelain crown.',
        visitsRequired: '2 Clinical Phases',
        totalTimeline: 'Immediate temp · Final crown at 8–12 wks',
        warranty: 'Lifetime Swiss Fixture Warranty',
        shadeLabel,
        priceMinPKR: min,
        priceMaxPKR: max,
        priceRangeLabel: range,
        summaryForBooking: `Dental Smile Plan: Swiss Straumann Implants (${input.arch}) — ${range}`,
      };
    }
  }
}
