export type WingId = 'skin' | 'hair' | 'dental';

export interface TelemetryMetric {
  readonly label: string;
  readonly value: string;
  readonly subtext: string;
}

/** Photo pair, or a drawing where no honest photo pair exists. */
export type BeforeAfterVisual =
  | { readonly kind: 'photo'; readonly beforeImage: string; readonly afterImage: string }
  | { readonly kind: 'hairline-drawing' };

export interface BeforeAfterCase {
  readonly id: string;
  readonly wing: WingId;
  readonly title: string;
  readonly subtitle: string;
  readonly visual: BeforeAfterVisual;
  readonly beforeLabel: string;
  readonly afterLabel: string;
  readonly protocol: string;
  readonly timeline: string;
  readonly doctorNote: string;
}

export interface TreatmentItem {
  readonly id: string;
  readonly wing: WingId;
  readonly category: string;
  readonly name: string;
  readonly tagline: string;
  readonly duration: string;
  readonly downtime: string;
  readonly comfortLevel: 'Little discomfort' | 'Numbing cream' | 'Local anaesthesia';
  readonly priceMinPKR: number;
  readonly priceMaxPKR: number;
  readonly badge?: string;
  readonly highlights: readonly string[];
  readonly idealFor: string;
}

export interface SpecialistDoctor {
  readonly id: string;
  readonly wing: WingId;
  readonly name: string;
  readonly role: string;
  readonly credentials: string;
  readonly experience: string;
  readonly specialtyNote: string;
  readonly initials: string;
}

export interface WingConfig {
  readonly id: WingId;
  readonly shortLabel: string;
  readonly fullName: string;
  readonly eyebrow: string;
  readonly headlinePrefix: string;
  readonly headlineEmphasis: string;
  readonly headlineSuffix: string;
  readonly description: string;
  readonly heroImage: string;
  readonly heroAlt: string;
  readonly floatingObjectImage: string;
  readonly floatingObjectLabel: string;
  readonly floatingObjectTag: string;
  readonly heroMetrics: readonly [TelemetryMetric, TelemetryMetric];
  readonly beforeAfter: BeforeAfterCase;
  readonly categories: readonly string[];
  readonly estimatorTitle: string;
  readonly estimatorSubtitle: string;
  readonly specialist: SpecialistDoctor;
}

export interface BookingPrefill {
  readonly wing: WingId;
  readonly treatmentName?: string;
  readonly summaryNote?: string;
  readonly estimatedRange?: string;
}
