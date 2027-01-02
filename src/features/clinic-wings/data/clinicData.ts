import type { TreatmentItem, WingConfig, WingId } from '../types/clinic.types';
import {
  calculateHairGraftPlan,
  calculateSmilePlan,
  type HairTechnique,
} from '@/features/estimators/logic/estimators.logic';

/**
 * Aurelia is a made-up clinic. Keep it that way:
 * no ratings, patient counts, survival rates, "verified" labels or real contact details.
 */
export const CLINIC_HOURS = 'Mon–Sat, 10 AM – 8 PM';

export const WING_ORDER: readonly WingId[] = ['skin', 'hair', 'dental'];

/** Same values as in index.css, for places that show all three departments at once. */
export const WING_COLOURS: Record<WingId, { field: string; deep: string }> = {
  skin: { field: '#FFA36F', deep: '#43130A' },
  hair: { field: '#A6D3EA', deep: '#0C2C3C' },
  dental: { field: '#FFB0C0', deep: '#4C0D27' },
};

export const WINGS: Record<WingId, WingConfig> = {
  skin: {
    id: 'skin',
    shortLabel: 'Skin & Laser',
    fullName: 'Skin & Medical Aesthetics',
    eyebrow: 'Dermatology and laser',
    headlinePrefix: 'Clearer skin, planned with ',
    headlineEmphasis: 'clinical calm.',
    headlineSuffix: '',
    description:
      'A dermatologist scans your skin first, then plans the laser, facial or resurfacing sessions around your skin tone and your calendar.',
    heroImage: '/images/hero-skin.webp',
    heroAlt: 'Close portrait of a woman with natural, freckled skin in warm light',
    floatingObjectImage: '/images/obj-skin-3d.webp',
    floatingObjectLabel: 'Peptide serum',
    floatingObjectTag: 'After every facial',
    heroMetrics: [
      { label: 'Laser from', value: 'PKR 15k', subtext: 'per session' },
      { label: 'First visit', value: 'Skin scan', subtext: 'before any treatment' },
    ],
    beforeAfter: {
      id: 'ba-skin',
      wing: 'skin',
      title: 'PicoSure Pro with HydraFacial',
      subtitle: 'A course for uneven tone and marks left by acne.',
      visual: {
        kind: 'photo',
        beforeImage: '/images/ba-skin-before.webp',
        afterImage: '/images/ba-skin-after.webp',
      },
      beforeLabel: 'Sample · Before',
      afterLabel: 'Sample · After',
      protocol: '3 PicoSure toning sessions and a barrier facial',
      timeline: 'About 6 weeks, one visit every 2 to 3 weeks',
      doctorNote:
        'We test a small patch first and start on low settings, because darker skin can mark if a laser is set too high.',
    },
    categories: ['All', 'Glow', 'Laser & Pigment', 'Lifting & RF'],
    estimatorTitle: 'Find your skin treatment',
    estimatorSubtitle: 'Pick your main concern and how your skin behaves. You get a suggested treatment and a price range.',
    specialist: {
      id: 'dr-ayesha',
      wing: 'skin',
      name: 'Dr. Ayesha Rehman',
      role: 'Dermatologist, head of Skin & Laser',
      credentials: 'Dermatology · Laser and aesthetic medicine',
      experience: 'F-7 Markaz',
      specialtyNote: 'Pigmentation, acne scars and laser work on South Asian skin tones.',
      initials: 'AR',
    },
  },

  hair: {
    id: 'hair',
    shortLabel: 'Hair Transplant',
    fullName: 'Hair Transplant & Restoration',
    eyebrow: 'Sapphire FUE and DHI',
    headlinePrefix: 'Natural hairlines, planned ',
    headlineEmphasis: 'graft by graft.',
    headlineSuffix: '',
    description:
      'The surgeon draws your hairline with you, counts the grafts you need and gives you the price before you decide anything.',
    heroImage: '/images/hero-hair.webp',
    heroAlt: 'Portrait of a man with thick dark hair and a short beard, outdoors',
    floatingObjectImage: '/images/obj-hair-3d.webp',
    floatingObjectLabel: 'Sapphire micro-tip',
    floatingObjectTag: 'For fine channels',
    heroMetrics: [
      { label: 'Priced per graft', value: 'PKR 58–72', subtext: 'Sapphire FUE' },
      { label: 'Surgery', value: '1 day', subtext: 'for most patients' },
    ],
    beforeAfter: {
      id: 'ba-hair',
      wing: 'hair',
      title: 'Hairline and temples, Sapphire FUE',
      subtitle: 'What 2,600 to 3,400 grafts are used for at Norwood stage IV.',
      visual: { kind: 'hairline-drawing' },
      beforeLabel: 'Drawing · Before',
      afterLabel: 'Drawing · Month 12',
      protocol: 'Sapphire FUE with PRP sessions',
      timeline: '1 day of surgery, full growth in 9 to 12 months',
      doctorNote:
        'Single-hair grafts go along the front edge and thicker ones behind it. That is what keeps a hairline from looking planted.',
    },
    categories: ['All', 'Surgical FUE/DHI', 'PRP', 'Beard & Brow'],
    estimatorTitle: 'Graft and price calculator',
    estimatorSubtitle: 'Slide to the pattern closest to yours and choose a technique to see grafts, hours and price.',
    specialist: {
      id: 'dr-zain',
      wing: 'hair',
      name: 'Dr. Zain-ul-Abideen',
      role: 'Surgeon, head of Hair Restoration',
      credentials: 'Hair restoration surgery · FUE and DHI',
      experience: 'Blue Area',
      specialtyNote: 'Hairline design, crown work and repair of older transplants.',
      initials: 'ZA',
    },
  },

  dental: {
    id: 'dental',
    shortLabel: 'Cosmetic Dental',
    fullName: 'Cosmetic Dentistry & Smile Design',
    eyebrow: 'Smile design in 3D',
    headlinePrefix: 'Natural, bright smiles ',
    headlineEmphasis: 'designed in 3D first.',
    headlineSuffix: '',
    description:
      'See your veneers or aligners on a 3D scan of your own teeth, and wear a trial smile, before treatment begins.',
    heroImage: '/images/hero-dental.webp',
    heroAlt: 'Portrait of a woman smiling with bright, even teeth',
    floatingObjectImage: '/images/obj-dental-3d.webp',
    floatingObjectLabel: 'Dental suite',
    floatingObjectTag: 'F-7 Markaz',
    heroMetrics: [
      { label: 'Veneers from', value: 'PKR 30k', subtext: 'per tooth, set of 8' },
      { label: 'Trial smile', value: '3D', subtext: 'before treatment starts' },
    ],
    beforeAfter: {
      id: 'ba-dental',
      wing: 'dental',
      title: 'E.max porcelain veneers',
      subtitle: 'Staining covered and the shade evened out across the front teeth.',
      visual: {
        kind: 'photo',
        beforeImage: '/images/ba-dental-before.webp',
        afterImage: '/images/ba-dental-after.webp',
      },
      beforeLabel: 'Sample · Before',
      afterLabel: 'Sample · After',
      protocol: '3D trial smile, then thin E.max veneers',
      timeline: '2 to 3 visits over 7 to 10 days',
      doctorNote:
        'You wear the trial smile first. If you do not like the shape or the shade, we change it before touching a tooth.',
    },
    categories: ['All', 'Veneers & Smile', 'Clear Aligners', 'Whitening & Implants'],
    estimatorTitle: 'Plan your smile',
    estimatorSubtitle: 'Choose a treatment, a shade and how many teeth to see the visits, time and price.',
    specialist: {
      id: 'dr-sana',
      wing: 'dental',
      name: 'Dr. Sana Tariq',
      role: 'Dentist, head of Smile Design',
      credentials: 'Prosthodontics · Veneers and implants',
      experience: 'F-7 Markaz',
      specialtyNote: 'Veneers that keep the look of real enamel, and implant crowns that match.',
      initials: 'ST',
    },
  },
};

/** Card prices come from the calculator, so the two can never disagree. */
function hairPrices(technique: HairTechnique) {
  return {
    priceMinPKR: calculateHairGraftPlan({ stage: 2, technique, density: 'natural' }).priceMinPKR,
    priceMaxPKR: calculateHairGraftPlan({ stage: 7, technique, density: 'natural' }).priceMaxPKR,
  };
}

const VENEERS = calculateSmilePlan({ goal: 'veneers', shade: 'natural-pearl', arch: 'upper' });
const ALIGNERS_ONE = calculateSmilePlan({ goal: 'aligners', shade: 'natural-pearl', arch: 'upper' });
const ALIGNERS_BOTH = calculateSmilePlan({ goal: 'aligners', shade: 'natural-pearl', arch: 'both' });
const WHITENING = calculateSmilePlan({ goal: 'whitening', shade: 'natural-pearl', arch: 'upper' });
const IMPLANT = calculateSmilePlan({ goal: 'implants', shade: 'natural-pearl', arch: 'upper' });

export const TREATMENTS: readonly TreatmentItem[] = [
  // SKIN
  {
    id: 'sk-hydrafacial',
    wing: 'skin',
    category: 'Glow',
    name: 'HydraFacial',
    tagline: 'Deep cleansing, a gentle peel and a hydrating serum in one visit.',
    duration: '50 mins',
    downtime: 'No downtime',
    comfortLevel: 'Little discomfort',
    priceMinPKR: 18000,
    priceMaxPKR: 28000,
    badge: 'Good first visit',
    highlights: ['Skin scan included', 'Can be done a few days before an event', 'New tip opened for every patient'],
    idealFor: 'Dull skin, clogged pores and dryness',
  },
  {
    id: 'sk-picosure',
    wing: 'skin',
    category: 'Laser & Pigment',
    name: 'PicoSure Pro for Pigmentation',
    tagline: 'Very short laser pulses that break up pigment with less heat than older lasers.',
    duration: '35 mins',
    downtime: '2–4 hrs mild flush',
    comfortLevel: 'Little discomfort',
    priceMinPKR: 25000,
    priceMaxPKR: 42000,
    highlights: ['Patch test before the first session', 'Usually 3 to 4 sessions, 3 weeks apart', 'Daily sunscreen is part of the plan'],
    idealFor: 'Melasma, sun spots, acne marks and uneven tone',
  },
  {
    id: 'sk-morpheus8',
    wing: 'skin',
    category: 'Lifting & RF',
    name: 'Morpheus8 RF Microneedling',
    tagline: 'Fine needles and radiofrequency heat that help the skin rebuild collagen.',
    duration: '60 mins',
    downtime: '24–36 hrs pinkness',
    comfortLevel: 'Numbing cream',
    priceMinPKR: 38000,
    priceMaxPKR: 58000,
    highlights: ['Usually 3 sessions, 4 weeks apart', 'Results build over 4 to 8 weeks', 'Single-use sterile tips'],
    idealFor: 'Acne scars, large pores and early loose skin',
  },
  {
    id: 'sk-candela',
    wing: 'skin',
    category: 'Laser & Pigment',
    name: 'Laser Hair Removal, GentleMax Pro',
    tagline: 'Two laser wavelengths with a cooling spray, set for your skin tone.',
    duration: '20–60 mins',
    downtime: 'No downtime',
    comfortLevel: 'Little discomfort',
    priceMinPKR: 15000,
    priceMaxPKR: 45000,
    highlights: ['Price depends on the area', 'Usually 6 sessions, 4 to 6 weeks apart', 'Nd:YAG setting for darker skin'],
    idealFor: 'Face, underarms, legs or full body',
  },

  // HAIR
  {
    id: 'hr-sapphire-fue',
    wing: 'hair',
    category: 'Surgical FUE/DHI',
    name: 'Sapphire FUE Transplant',
    tagline: 'Hair is moved one graft at a time into fine channels made with a sapphire blade.',
    duration: '4–8 hrs (1 day)',
    downtime: '4–5 days off work',
    comfortLevel: 'Local anaesthesia',
    ...hairPrices('sapphire-fue'),
    badge: 'Most common choice',
    highlights: ['PKR 58 to 72 per graft', 'Your graft count is agreed before surgery', 'Follow-up visits for 12 months'],
    idealFor: 'Norwood stage II to VII, hairline and crown',
  },
  {
    id: 'hr-dhi',
    wing: 'hair',
    category: 'Surgical FUE/DHI',
    name: 'DHI with Choi Pen',
    tagline: 'Each graft is placed with a pen, which gives close control of angle and depth.',
    duration: '5–8 hrs (1 day)',
    downtime: '3–4 days off work',
    comfortLevel: 'Local anaesthesia',
    ...hairPrices('dhi-micro'),
    badge: 'No-shave option',
    highlights: ['PKR 72 to 90 per graft', 'Existing hair can often stay long', 'Suited to dense work on the hairline'],
    idealFor: 'Hairline and temples, and women with thinning at the front',
  },
  {
    id: 'hr-prp',
    wing: 'hair',
    category: 'PRP',
    name: 'PRP / GFC Hair Sessions',
    tagline: 'Growth factors from your own blood, injected into the thinning areas.',
    duration: '45 mins',
    downtime: 'No downtime',
    comfortLevel: 'Numbing cream',
    priceMinPKR: 28000,
    priceMaxPKR: 55000,
    highlights: ['No surgery', 'Usually 3 visits, a month apart', 'Results differ from person to person'],
    idealFor: 'Early thinning, hair fall and support after a transplant',
  },
  {
    id: 'hr-beard',
    wing: 'hair',
    category: 'Beard & Brow',
    name: 'Beard & Eyebrow Transplant',
    tagline: 'Single hairs placed to follow the direction your beard or brows already grow.',
    duration: '3–4 hrs',
    downtime: '3 days',
    comfortLevel: 'Local anaesthesia',
    priceMinPKR: 95000,
    priceMaxPKR: 165000,
    highlights: ['You can shave once it has healed', 'Shape drawn and agreed first', 'Hair taken from the back of the head'],
    idealFor: 'Patchy beard, scars and thin eyebrows',
  },

  // DENTAL
  {
    id: 'dn-veneers',
    wing: 'dental',
    category: 'Veneers & Smile',
    name: 'E.max Porcelain Veneers',
    tagline: 'Thin ceramic covers for the front teeth, shaded to look like enamel.',
    duration: `${VENEERS.visitsRequired}, ${VENEERS.totalTimeline}`,
    downtime: 'No downtime',
    comfortLevel: 'Little discomfort',
    priceMinPKR: VENEERS.priceMinPKR,
    priceMaxPKR: VENEERS.priceMaxPKR,
    badge: 'Set of 8',
    highlights: ['Wear a trial smile before you decide', 'Shade chosen with you in daylight', 'Price shown is for 8 upper teeth'],
    idealFor: 'Gaps, chipped edges and stains that whitening cannot lift',
  },
  {
    id: 'dn-aligners',
    wing: 'dental',
    category: 'Clear Aligners',
    name: 'Clear Aligners',
    tagline: 'Removable clear trays, planned from a 3D scan of your teeth.',
    duration: ALIGNERS_ONE.totalTimeline,
    downtime: 'No downtime',
    comfortLevel: 'Little discomfort',
    priceMinPKR: ALIGNERS_ONE.priceMinPKR,
    priceMaxPKR: ALIGNERS_BOTH.priceMaxPKR,
    badge: 'No metal',
    highlights: ['See the planned result on day one', 'Take them out to eat and brush', 'Retainers included'],
    idealFor: 'Crooked or crowded teeth in teens and adults',
  },
  {
    id: 'dn-zoom',
    wing: 'dental',
    category: 'Whitening & Implants',
    name: 'Philips Zoom Whitening',
    tagline: 'Whitening gel and an LED lamp, with a gel for sensitive teeth.',
    duration: '60 mins',
    downtime: 'No downtime',
    comfortLevel: 'Little discomfort',
    priceMinPKR: WHITENING.priceMinPKR,
    priceMaxPKR: WHITENING.priceMaxPKR,
    highlights: ['One visit', 'Teeth can feel sensitive for a day or two', 'Take-home touch-up pen included'],
    idealFor: 'Tea, coffee and smoking stains',
  },
  {
    id: 'dn-implants',
    wing: 'dental',
    category: 'Whitening & Implants',
    name: 'Straumann Dental Implants',
    tagline: 'A titanium root and a ceramic crown, placed with a 3D scan as the guide.',
    duration: '45 mins to place',
    downtime: '1–2 days, soft food',
    comfortLevel: 'Local anaesthesia',
    priceMinPKR: IMPLANT.priceMinPKR,
    priceMaxPKR: IMPLANT.priceMaxPKR,
    highlights: ['Price is per tooth, crown included', 'Final crown after 8 to 12 weeks', 'Bone checked on a 3D scan first'],
    idealFor: 'One or more missing teeth',
  },
];

export const CLINIC_TRUST_PILLARS = [
  {
    title: 'Sterile rooms and tools',
    detail: 'Instruments go through a Class B autoclave, and tips and needles are opened new for you.',
  },
  {
    title: 'A scan before a plan',
    detail: 'Skin, scalp or teeth are scanned first, so the doctor recommends only what you need.',
  },
  {
    title: 'Prices in writing',
    detail: 'You get the full price, the number of visits and the recovery time before you agree.',
  },
] as const;
