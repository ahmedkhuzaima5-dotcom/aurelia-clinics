import type { WingId } from '@/features/clinic-wings/types/clinic.types';

export interface ConciergeMessage {
  readonly id: string;
  readonly sender: 'assistant' | 'user';
  readonly text: string;
  readonly actionCta?: {
    readonly label: string;
    readonly intent: 'book' | 'estimator' | 'switch-wing';
    readonly targetWing?: WingId;
  };
}

export const WING_QUICK_PROMPTS: Record<WingId, readonly string[]> = {
  skin: [
    'HydraFacial vs PicoSure price?',
    'Is laser safe for Pakistani skin?',
    'Book a VISIA 3D skin scan',
  ],
  hair: [
    'How much does 3,000 grafts cost?',
    'Sapphire FUE vs DHI difference?',
    'Is hair transplant painful?',
  ],
  dental: [
    'Cost of E.max Porcelain Veneers?',
    'How long do Clear Aligners take?',
    'Zero-sensitivity laser whitening?',
  ],
};

export function createGreetingMessage(wing: WingId): ConciergeMessage {
  const wingCopy: Record<WingId, string> = {
    skin: 'Welcome to Aurelia Skin & Aesthetics. Ask me about HydraFacial MD, PicoSure pigmentation laser, Morpheus8, or instant consultation slots.',
    hair: 'Welcome to Aurelia Hair Restoration. Ask me about Sapphire FUE vs DHI grafts, painless anesthesia, recovery timelines, or PKR packages.',
    dental: 'Welcome to Aurelia Cosmetic Dental. Ask me about Swiss E.max veneers, invisible aligners, laser whitening, or a 3D Digital Smile Design.',
  };

  return {
    id: `greet-${wing}`,
    sender: 'assistant',
    text: wingCopy[wing],
  };
}

export function generateConciergeReply(input: string, activeWing: WingId): ConciergeMessage {
  const q = input.toLowerCase();
  const id = `reply-${Date.now()}`;

  if (q.includes('graft') || q.includes('fue') || q.includes('dhi') || q.includes('hair')) {
    if (q.includes('pain') || q.includes('hurt')) {
      return {
        id,
        sender: 'assistant',
        text: 'We use needle-free Swiss comfort local anesthesia before starting. Patients comfortably watch Netflix or listen to podcasts throughout the 5–6 hour session with minimal next-day soreness.',
        actionCta: { label: 'Estimate My Grafts', intent: 'estimator' },
      };
    }
    if (q.includes('dhi') && q.includes('fue')) {
      return {
        id,
        sender: 'assistant',
        text: 'Sapphire FUE uses ultra-fine sapphire micro-channels for large coverage (2,500–5,000 grafts). DHI uses Choi implanter pens for dense hairline packing and no-shave options. Both achieve 95%+ survival rates.',
        actionCta: { label: 'Open Graft Calculator', intent: 'estimator' },
      };
    }
    return {
      id,
      sender: 'assistant',
      text: 'A typical 2,500–3,200 graft Sapphire FUE session ranges from PKR 165k to PKR 235k — inclusive of surgical team, Swiss PRP booster, medications, and 12-month follow-ups.',
      actionCta: { label: 'Calculate Exact Grafts', intent: 'estimator' },
    };
  }

  if (q.includes('veneer') || q.includes('aligner') || q.includes('whiten') || q.includes('dental') || q.includes('smile')) {
    if (q.includes('aligner')) {
      return {
        id,
        sender: 'assistant',
        text: 'Our 3D Digital Clear Aligners take 5 to 11 months depending on crowding, starting at PKR 185k. You see your simulated final smile during the very first iTero 3D scan.',
        actionCta: { label: 'Design My Smile', intent: 'estimator' },
      };
    }
    if (q.includes('whiten')) {
      return {
        id,
        sender: 'assistant',
        text: 'Philips Zoom! LED Laser Whitening takes 60 minutes (PKR 28k–45k) and includes a nano-hydroxyapatite enamel shield so you experience zero post-session zings.',
        actionCta: { label: 'Book Whitening Visit', intent: 'book' },
      };
    }
    return {
      id,
      sender: 'assistant',
      text: 'Swiss E.max ultra-thin porcelain veneers start at PKR 32k per tooth (or PKR 240k for an Upper-8 Signature Smile). Includes a wearable 3D trial smile before final bonding.',
      actionCta: { label: 'Launch Smile Designer', intent: 'estimator' },
    };
  }

  if (q.includes('hydra') || q.includes('pico') || q.includes('laser') || q.includes('skin') || q.includes('melasma') || q.includes('scan')) {
    if (q.includes('pakistani') || q.includes('safe') || q.includes('tone')) {
      return {
        id,
        sender: 'assistant',
        text: '100% safe for Fitzpatrick III–V South Asian skin tones. We exclusively use FDA-cleared Candela GentleMax Pro (Nd:YAG 1064nm) & PicoSure Pro — zero thermal burn or rebound hyperpigmentation.',
        actionCta: { label: 'Match My Skin Protocol', intent: 'estimator' },
      };
    }
    return {
      id,
      sender: 'assistant',
      text: 'HydraFacial MD Glass-Glow is PKR 18k–28k (zero downtime, instant radiance), while PicoSure Pro pigmentation laser starts at PKR 25k per session. Every visit includes a VISIA 3D skin analysis.',
      actionCta: { label: 'Book Skin Consultation', intent: 'book' },
    };
  }

  if (q.includes('book') || q.includes('appointment') || q.includes('slot') || q.includes('price') || q.includes('location')) {
    return {
      id,
      sender: 'assistant',
      text: 'We have private suites in Islamabad (F-7 Markaz & Blue Area) plus online video assessments for overseas patients. Same-week slots are open right now!',
      actionCta: { label: 'Reserve Private Slot', intent: 'book' },
    };
  }

  return {
    id,
    sender: 'assistant',
    text: `Great question! Our ${activeWing === 'skin' ? 'Board-Certified Dermatologist' : activeWing === 'hair' ? 'ISHRS Hair Surgeon' : 'Cosmetic Prosthodontist'} can give you a tailored plan during a 15-min private or video assessment. Would you like to check an instant estimate or reserve a slot?`,
    actionCta: { label: 'Reserve 15-Min Assessment', intent: 'book' },
  };
}
