import { CLINIC_HOURS, TREATMENTS, WINGS } from '@/features/clinic-wings/data/clinicData';
import type { TreatmentItem, WingId } from '@/features/clinic-wings/types/clinic.types';
import { formatPKRRange } from '@/lib/format';

/**
 * The fixed replies of the assistant. The AI (assistantApi.ts) answers most questions;
 * a toothache and a plain price question are always answered from here, and so is
 * everything else when the AI cannot be reached. Prices come from the treatment cards.
 */
export type Lang = 'en' | 'ur';

export interface ConciergeAction {
  readonly label: string;
  readonly intent: 'book' | 'estimator';
  readonly wing: WingId;
}

export interface ConciergeMessage {
  readonly id: string;
  readonly sender: 'assistant' | 'user';
  readonly text: string;
  readonly topic?: TopicId;
  readonly action?: ConciergeAction;
}

type TopicId =
  | 'laser-hair' | 'hydrafacial' | 'pigment' | 'acne-scars' | 'lifting'
  | 'fue' | 'dhi' | 'transplant' | 'prp' | 'beard'
  | 'veneers' | 'aligners' | 'whitening' | 'implants';

type Question =
  | 'compare' | 'time' | 'price' | 'pain' | 'safety' | 'book' | 'location' | 'hours' | 'payment' | 'doctor' | 'about';

interface Topic {
  readonly wing: WingId;
  readonly treatmentId: string;
  readonly match: RegExp;
  /** Sessions and recovery, as one plain sentence. */
  readonly time: Record<Lang, string>;
}

// Order matters: "laser hair removal" has to win over anything that only says "hair".
const TOPICS: Record<TopicId, Topic> = {
  'laser-hair': {
    wing: 'skin',
    treatmentId: 'sk-candela',
    match: /hair removal|remove (my |the )?(facial |body )?hair|unwanted hair|facial hair|body hair|(chehr|mun|muh|jism|taang|bazu|underarm)\w*( \w+)? (k|ke|kay|se|sy) (\w+ )?baal|baal (khatam|hata|saaf|remove)|laser.*\bbaal\b/,
    time: {
      en: 'It usually takes 6 sessions, 4 to 6 weeks apart, and you can go back to work the same day.',
      ur: 'Aam taur par 6 sessions lagte hain, har 4 se 6 hafte baad. Usi din kaam par ja sakte hain.',
    },
  },
  beard: {
    wing: 'hair',
    treatmentId: 'hr-beard',
    match: /beard|eye ?brow|\bbrows?\b|darhi|dadhi|daarhi|mooch|abru|bhanw/,
    time: {
      en: 'It takes 3 to 4 hours in one day, and most people rest for about 3 days.',
      ur: 'Ek din mein 3 se 4 ghante lagte hain, aur taqreeban 3 din aaram karna hota hai.',
    },
  },
  prp: {
    wing: 'hair',
    treatmentId: 'hr-prp',
    match: /\bprp\b|\bgfc\b|exosome|hair ?(fall|loss|thinning)|thinning|baal (gir|jhar|jhad|patl|kam)\w*|(gir|jhar)t\w* baal/,
    time: {
      en: 'It usually takes 3 visits of 45 minutes, a month apart, with no days off.',
      ur: 'Aam taur par 3 visits hoti hain, har mahine ek, 45 minute ki. Chutti ki zaroorat nahi.',
    },
  },
  fue: {
    wing: 'hair',
    treatmentId: 'hr-sapphire-fue',
    match: /\bfue\b|sapphire/,
    time: {
      en: 'Surgery is one day for most people, with 4 to 5 days off work. New hair starts around month 4 and is full in 9 to 12 months.',
      ur: 'Zyada tar logon ki surgery ek din mein ho jati hai, phir 4 se 5 din ki chutti. Naye baal chauthe mahine se aate hain aur 9 se 12 mahine mein poore hote hain.',
    },
  },
  dhi: {
    wing: 'hair',
    treatmentId: 'hr-dhi',
    match: /\bdhi\b|choi/,
    time: {
      en: 'Surgery is one day for most people, with 3 to 4 days off work. New hair starts around month 4 and is full in 9 to 12 months.',
      ur: 'Zyada tar logon ki surgery ek din mein ho jati hai, phir 3 se 4 din ki chutti. Naye baal chauthe mahine se aate hain aur 9 se 12 mahine mein poore hote hain.',
    },
  },
  transplant: {
    wing: 'hair',
    treatmentId: 'hr-sapphire-fue',
    match: /transplant|\bgrafts?\b|\bbald\w*|\bganj\w*|hair ?line|baal (lag|ug)\w*|naye baal|norwood/,
    time: {
      en: 'Surgery is one day for most people, with 4 to 5 days off work. New hair starts around month 4 and is full in 9 to 12 months.',
      ur: 'Zyada tar logon ki surgery ek din mein ho jati hai, phir 4 se 5 din ki chutti. Naye baal chauthe mahine se aate hain aur 9 se 12 mahine mein poore hote hain.',
    },
  },
  whitening: {
    wing: 'dental',
    treatmentId: 'dn-zoom',
    match: /whiten\w*|\bzoom\b|bleach|(yellow|stained) teeth|(peel|pil)\w* (daant|dant)|(daant|dant)\w* (\w+ )?(safed|saaf|peel|pil|chamk)\w*/,
    time: {
      en: 'It is one visit of about 60 minutes. Teeth can feel sensitive for a day or two.',
      ur: 'Sirf ek visit, taqreeban 60 minute. Ek do din daant thande garam par lag sakte hain.',
    },
  },
  aligners: {
    wing: 'dental',
    treatmentId: 'dn-aligners',
    match: /aligner|invisalign|braces?\b|crooked|crowded|(terh|tedh|tehr)\w* (daant|dant)|(daant|dant)\w* (\w+ )?(terh|tedh|seedh|sidh)\w*/,
    time: {
      en: 'It usually takes 5 to 11 months, with a check every 6 weeks.',
      ur: 'Aam taur par 5 se 11 mahine lagte hain, aur har 6 hafte baad check-up hota hai.',
    },
  },
  implants: {
    wing: 'dental',
    treatmentId: 'dn-implants',
    match: /implant|missing (tooth|teeth)|(tooth|teeth) missing|(naya|naqli|nakli|toota|gira)\w* (daant|dant)|(daant|dant)\w* (toot|tut|gir|nikal)\w*/,
    time: {
      en: 'Placing it takes about 45 minutes. The final crown goes on after 8 to 12 weeks, once the bone has healed.',
      ur: 'Implant lagne mein taqreeban 45 minute lagte hain. Final crown 8 se 12 hafte baad lagta hai, jab haddi theek ho jaye.',
    },
  },
  veneers: {
    wing: 'dental',
    treatmentId: 'dn-veneers',
    match: /veneer|e ?max|smile (design|makeover)|gaps? (in|between)|(daant|dant)\w* (\w+ )?gaps?/,
    time: {
      en: 'It takes 2 to 3 visits over 7 to 10 days, and you wear a trial smile first.',
      ur: '7 se 10 din mein 2 se 3 visits lagti hain, aur pehle trial smile pehen kar dekhte hain.',
    },
  },
  hydrafacial: {
    wing: 'skin',
    treatmentId: 'sk-hydrafacial',
    match: /hydra ?facial|\bhydra\b|\bfacial\b|\bglow\b|dull skin|dry skin|(rukhi|khushk) (skin|jild)/,
    time: {
      en: 'It is one visit of 50 minutes with no downtime.',
      ur: 'Ek visit, 50 minute. Us ke baad seedha kaam ya function par ja sakte hain.',
    },
  },
  pigment: {
    wing: 'skin',
    treatmentId: 'sk-picosure',
    match: /pico|pigment|melasma|sun ?spot|dark spot|uneven|jhai\w*|chhai\w*|chaiyan|dhab+\w*|\bdaagh?\b|\bdagh?\b|acne marks?/,
    time: {
      en: 'It usually takes 3 to 4 sessions, 3 weeks apart, with a mild flush for a few hours after each one.',
      ur: 'Aam taur par 3 se 4 sessions lagte hain, har 3 hafte baad. Har session ke baad kuch ghante halki laali rehti hai.',
    },
  },
  'acne-scars': {
    wing: 'skin',
    treatmentId: 'sk-morpheus8',
    match: /morpheus|scars?\b|\bpores?\b|pitted|gadd?h\w*/,
    time: {
      en: 'It usually takes 3 sessions, 4 weeks apart, with a day or so of pinkness after each one.',
      ur: 'Aam taur par 3 sessions lagte hain, har 4 hafte baad. Har session ke baad taqreeban ek din laali rehti hai.',
    },
  },
  lifting: {
    wing: 'skin',
    treatmentId: 'sk-morpheus8',
    match: /wrinkle|loose skin|sagging|jaw ?line|\blift(ing)?\b|hifu|jhur\w*|dheeli/,
    time: {
      en: 'It usually takes 3 sessions, 4 weeks apart, and builds over 4 to 8 weeks.',
      ur: 'Aam taur par 3 sessions lagte hain, har 4 hafte baad. Asar 4 se 8 hafte mein barhta hai.',
    },
  },
};

const TOPIC_ORDER = Object.keys(TOPICS) as TopicId[];

const URDU =
  /[\u0600-\u06ff]|\b(kya|kia|hai|hain|hy|he|ha|kitn[aei]|ka|ki|ke|kay|ko|mein|mai|main|mujh?e|mujhy|mera|meri|mere|chahiye|chahye|dard|baal|daant|dant|daanton|kab|kahan|kaha|kaise|kese|kal|aaj|aap|ap|nahi|nhi|hot[aei]|karna|krna|karwana|krwana|karte|se|sy|aur|theek|salam|shukriya|qeemat|paise|qist\w*|khula|milna|milega|sakt[aei]|chehre|jild|bhai|ilaj|lag[aei]n?|lagt[aei])\b/g;

/** One English-looking word such as "main" or "he" is not enough to answer in Urdu. */
function detectLang(q: string): Lang {
  const hits = q.match(URDU) ?? [];
  const words = q.split(/\s+/).length;
  if (/[\u0600-\u06ff]/.test(q)) return 'ur';
  const strong = hits.filter((w) => !/^(he|ha|main|ki|ko|ka|ap|se|sy|kia)$/.test(w));
  return strong.length > 0 || hits.length >= Math.max(2, words / 2) ? 'ur' : 'en';
}

const QUESTIONS: readonly (readonly [Question, RegExp])[] = [
  ['compare', /\bvs\b|versus|difference|better|farq|farak|behtar|kaun ?s[aei]/],
  ['payment', /install?ments?|\bemi\b|qist\w*|kist\w*|easy ?paisa|jazz ?cash|\bcards?\b|pay(ment)?\b/],
  ['time', /how long|how many (session|visit|day|month|week)|recover|down ?time|days? off|duration|kitn[aei] (din|time|waqt|arsa|ghant\w*|haft\w*|mahin\w*|session\w*|visit\w*)|kab tak|chutti/],
  ['price', /price|cost|how much|charges?|\bfees?\b|\brates?\b|\bpkr\b|\brs\b|expensive|cheap|budget|kitn[aei]|qeemat|keemat|qimat|paise|mehng\w*|sast\w*/],
  ['pain', /pain\w*|hurt\w*|\bdard\b|takle+f|takli+f|needle|\bsui\b/],
  ['safety', /\bsafe\w*|side ?effects?|risks?|dark skin|nuqsa+n|khatr\w*|mehfo+z/],
  ['hours', /opening|\bopen\b|close|timings?|\bhours?\b|sunday|itwa+r|khul\w*|\bband\b/],
  ['book', /\bbook\w*|appointment|\bslots?\b|available|availability|reserve|schedule|consult\w*|time mil|milna|kal|aaj|tomorrow|today|this week/],
  ['location', /where|address|location|branch\w*|parking|\bmap\b|kahan|\bkaha\b|pata\b|f-?7|blue area/],
  ['doctor', /doctors?|\bdr\b|surgeons?|dentists?|dermatologist|who (does|will)|kaun kar/],
];

const ACTIVE_ACNE = /\bacne\b|pimples?|breakouts?|\bdaan[ey]\b|muhas\w*/;
const TOOTH = /\b(tooth|teeth|molars?|gums?|daant\w*|dant|daarh|darh|masoor\w*)\b/;
const ACHE = /ache|pain|hurt|swell|swollen|bleed\w*|dard|sooj\w*|suj\w*|khoon/;

const treatment = (id: string): TreatmentItem => {
  const found = TREATMENTS.find((t) => t.id === id);
  if (!found) throw new Error(`Unknown treatment ${id}`);
  return found;
};

const priceOf = (t: TreatmentItem) => formatPKRRange(t.priceMinPKR, t.priceMaxPKR);

const BOOK: Record<Lang, string> = { en: 'Pick a time', ur: 'Time chunein' };
const ESTIMATE: Record<Lang, string> = { en: 'Open the calculator', ur: 'Calculator kholein' };

const PRICE_NOTE: Partial<Record<TopicId, Record<Lang, string>>> = {
  fue: { en: 'It is priced per graft, so the calculator gives you a closer figure.', ur: 'Price graft ke hisaab se hai, is liye calculator se zyada sahi andaza milega.' },
  dhi: { en: 'It is priced per graft, so the calculator gives you a closer figure.', ur: 'Price graft ke hisaab se hai, is liye calculator se zyada sahi andaza milega.' },
  transplant: { en: 'It is priced per graft, so the calculator gives you a closer figure.', ur: 'Price graft ke hisaab se hai, is liye calculator se zyada sahi andaza milega.' },
  'laser-hair': { en: 'That is per session, and it depends on the area.', ur: 'Yeh ek session ki price hai, aur area ke hisaab se badalti hai.' },
  prp: { en: 'That is per visit.', ur: 'Yeh ek visit ki price hai.' },
  pigment: { en: 'That is per session.', ur: 'Yeh ek session ki price hai.' },
  'acne-scars': { en: 'That is per session.', ur: 'Yeh ek session ki price hai.' },
  lifting: { en: 'That is per session.', ur: 'Yeh ek session ki price hai.' },
  veneers: { en: 'That is for 8 upper teeth.', ur: 'Yeh upar ke 8 daanton ki price hai.' },
  implants: { en: 'That is per tooth, crown included.', ur: 'Yeh ek daant ki price hai, crown ke saath.' },
};

const PAIN: Record<TreatmentItem['comfortLevel'], Record<Lang, string>> = {
  'Little discomfort': {
    en: 'Most people feel little discomfort. Tell us if you are sensitive and we go slower.',
    ur: 'Aam taur par zyada takleef nahi hoti. Agar aap sensitive hain to bata dein, hum aahista karte hain.',
  },
  'Numbing cream': {
    en: 'We put numbing cream on first. You may still feel pressure or some prickling.',
    ur: 'Pehle sunn karne wali cream lagti hai. Phir bhi thora dabao ya chubhan mehsoos ho sakti hai.',
  },
  'Local anaesthesia': {
    en: 'The area is numbed with an injection first. The injection stings, and it can be sore for a few days after.',
    ur: 'Pehle injection se jagah sunn ki jati hai. Injection chubhta hai, aur baad mein kuch din halka dard reh sakta hai.',
  },
};

export const WING_QUICK_PROMPTS: Record<WingId, readonly string[]> = {
  skin: ['Shaadi 3 hafte mein hai, kya karwaun?', 'Laser hair removal price?', 'Is laser safe for darker skin?'],
  hair: ['Transplant kitne ka hai?', 'Baad mein gym kab ja sakta hoon?', 'FUE or DHI, which is better?'],
  dental: ['Mere daant mein dard hai', 'Veneers price?', 'How long do aligners take?'],
};

let counter = 0;
const nextId = () => `msg-${(counter += 1)}`;

export function createUserMessage(text: string): ConciergeMessage {
  return { id: nextId(), sender: 'user', text };
}

/** An answer from the AI, with the same buttons as the fixed replies, in the language it answered in. */
export function createAssistantMessage(
  text: string,
  intent: ConciergeAction['intent'] | undefined,
  wing: WingId,
): ConciergeMessage {
  const lang = detectLang(text.toLowerCase());
  const label = intent === 'book' ? BOOK[lang] : ESTIMATE[lang];
  return { id: nextId(), sender: 'assistant', text, action: intent && { label, intent, wing } };
}

export function createGreetingMessage(wing: WingId): ConciergeMessage {
  const names: Record<WingId, string> = {
    skin: 'skin and laser treatments',
    hair: 'hair transplants and PRP',
    dental: 'cosmetic dental work',
  };
  return {
    id: nextId(),
    sender: 'assistant',
    text: `Assalam-o-Alaikum! I am the AI assistant. Ask me about ${names[wing]}: price, time, recovery or an appointment. English ya Roman Urdu, dono theek hain.`,
  };
}

const normalise = (input: string) =>
  input.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ').trim();

/** Tooth pain is a patient in trouble, not a question about how much a treatment hurts. */
const isToothache = (q: string) =>
  TOOTH.test(q) && ACHE.test(q) && !/implant|veneer|aligner|whiten|brace|invisalign/.test(q);

/** Questions the AI never gets: a toothache, and a short price question about one treatment. */
export function hasFixedReply(input: string): boolean {
  const q = normalise(input);
  if (isToothache(q)) return true;
  const topics = TOPIC_ORDER.filter((id) => TOPICS[id].match.test(q));
  const question = QUESTIONS.find(([, re]) => re.test(q))?.[0];
  return topics.length === 1 && question === 'price' && q.split(' ').length <= 6;
}

export function generateConciergeReply(
  input: string,
  activeWing: WingId,
  lastTopic?: TopicId,
): ConciergeMessage {
  const q = normalise(input);
  const lang = detectLang(q);
  const say = (en: string, ur: string) => (lang === 'ur' ? ur : en);
  const reply = (text: string, action?: ConciergeAction, topic?: TopicId): ConciergeMessage => ({
    id: nextId(),
    sender: 'assistant',
    text,
    action,
    topic,
  });
  const book = (wing: WingId): ConciergeAction => ({ label: BOOK[lang], intent: 'book', wing });
  const estimate = (wing: WingId): ConciergeAction => ({ label: ESTIMATE[lang], intent: 'estimator', wing });

  if (/[\u0600-\u06ff]/.test(q)) {
    return reply(
      'Main abhi Urdu script nahi parh sakta. Roman Urdu ya English mein likh dein, jaise "baal gir rahe hain".',
    );
  }

  const named = TOPIC_ORDER.find((id) => TOPICS[id].match.test(q));
  const question = QUESTIONS.find(([, re]) => re.test(q))?.[0];

  if (isToothache(q)) {
    return reply(
      say(
        'Sorry to hear that. A dentist should look at it soon, so please pick the earliest time. If your face is swollen, or you have a fever or trouble swallowing, go to a hospital emergency department now.',
        'Afsos hua. Dentist ko jaldi dikhana chahiye, sab se pehla time le lein. Agar chehra sooj gaya hai, bukhar hai ya nigalne mein mushkil hai, to foran hospital ki emergency jayein.',
      ),
      book('dental'),
    );
  }

  // Active acne needs a doctor before any laser or needling.
  if (!named && ACTIVE_ACNE.test(q)) {
    return reply(
      say(
        'For active pimples the dermatologist sees you first, because they often need medicine before any laser or facial. Scars and marks are treated once the skin has settled.',
        'Agar daane abhi nikal rahe hain to pehle dermatologist dekhte hain, kyunke aksar laser ya facial se pehle dawa chahiye hoti hai. Nishan aur gaddhon ka ilaj skin theek hone ke baad hota hai.',
      ),
      book('skin'),
    );
  }

  if (question === 'compare') {
    if (/fue|dhi|transplant/.test(q) || (named === undefined && activeWing === 'hair')) {
      const fue = treatment('hr-sapphire-fue');
      const dhi = treatment('hr-dhi');
      return reply(
        say(
          `FUE suits larger areas and costs less: ${priceOf(fue)}. DHI gives closer control at the hairline and can often be done without shaving: ${priceOf(dhi)}. The surgeon tells you which fits after checking your scalp.`,
          `FUE baray area ke liye behtar hai aur sasta hai: ${priceOf(fue)}. DHI hairline par zyada control deta hai aur aksar baal mundwaye baghair ho jata hai: ${priceOf(dhi)}. Kaunsa theek hai, yeh surgeon scalp dekh kar batate hain.`,
        ),
        estimate('hair'),
        'transplant',
      );
    }
    if (/hydra/.test(q) && /pico/.test(q)) {
      const hydra = treatment('sk-hydrafacial');
      const pico = treatment('sk-picosure');
      return reply(
        say(
          `HydraFacial is for dull or dry skin: ${priceOf(hydra)}. PicoSure is a laser for pigmentation and marks: ${priceOf(pico)} per session.`,
          `HydraFacial bejaan ya khushk skin ke liye hai: ${priceOf(hydra)}. PicoSure laser jhaiyon aur nishanon ke liye hai: ${priceOf(pico)} har session.`,
        ),
        estimate('skin'),
        'pigment',
      );
    }
  }

  // These belong to the clinic, not to a treatment, unless a treatment was named in the same message.
  if (question === 'payment') {
    return reply(
      say(
        'Payment plans are agreed at the first visit, once the doctor has confirmed your treatment and the full price is in writing.',
        'Qiston ki baat pehli visit par hoti hai, jab doctor treatment final kar dein aur poori price likh kar mil jaye.',
      ),
      book(named ? TOPICS[named].wing : activeWing),
      named ?? lastTopic,
    );
  }
  if (!named && question === 'hours') {
    return reply(
      say(`We are open ${CLINIC_HOURS}, and closed on Sunday.`, 'Hum peer se hafta khule hain, subah 10 se raat 8 baje tak. Itwar ko band hai.'),
      book(activeWing),
      lastTopic,
    );
  }
  if (!named && question === 'location') {
    return reply(
      say(
        'We have two branches in Islamabad: F-7 Markaz and Blue Area. You can also book a video consultation.',
        'Islamabad mein do branches hain: F-7 Markaz aur Blue Area. Video par consultation bhi book kar sakte hain.',
      ),
      book(activeWing),
      lastTopic,
    );
  }
  if (!named && question === 'book') {
    return reply(
      say(
        'Sure. Visits start at 11:00, 1:30, 4:00 and 6:30, Monday to Saturday. Pick the day and time that suits you.',
        'Ji bilkul. Peer se hafta 11:00, 1:30, 4:00 aur 6:30 baje ke time hote hain. Apna din aur time chun lein.',
      ),
      book(activeWing),
      lastTopic,
    );
  }
  if (question === 'doctor') {
    const wing = named ? TOPICS[named].wing : activeWing;
    const doc = WINGS[wing].specialist;
    return reply(
      say(`${doc.name} looks after this: ${doc.role}.`, `Yeh ${doc.name} dekhte hain: ${doc.role}.`),
      book(wing),
      named ?? lastTopic,
    );
  }

  // A follow-up like "is it painful?" is about whatever was being discussed.
  const topicId = named ?? (question && question !== 'compare' ? lastTopic : undefined);
  if (topicId) {
    const topic = TOPICS[topicId];
    const t = treatment(topic.treatmentId);
    const price = say(`${t.name} is ${priceOf(t)}.`, `${t.name} ki price ${priceOf(t)} hai.`);
    const note = PRICE_NOTE[topicId]?.[lang];
    const priced = note ? `${price} ${note}` : price;
    const next = topic.wing === 'hair' && topicId !== 'beard' && topicId !== 'prp' ? estimate(topic.wing) : book(topic.wing);

    if (question === 'price') return reply(priced, next, topicId);
    if (question === 'time') return reply(topic.time[lang], next, topicId);
    if (question === 'pain') return reply(PAIN[t.comfortLevel][lang], book(topic.wing), topicId);
    if (question === 'safety') {
      return reply(
        say(
          topic.wing === 'skin'
            ? 'It is commonly done on darker skin, with the right settings and a patch test first. No treatment is free of risk, so the doctor goes through yours before you decide.'
            : 'No treatment is free of risk. The doctor checks your health and medicines first and goes through the risks before you decide.',
          topic.wing === 'skin'
            ? 'Yeh gehri rangat par bhi aam taur par hota hai, lekin sahi settings aur pehle patch test ke saath. Har treatment mein kuch risk hota hai, doctor pehle aapko samjhate hain.'
            : 'Har treatment mein kuch risk hota hai. Doctor pehle aapki sehat aur dawaiyan dekhte hain, phir risk samjhate hain, faisla aap ka hota hai.',
        ),
        book(topic.wing),
        topicId,
      );
    }
    if (question === 'book') {
      return reply(
        say(
          `Sure, you can book for ${t.name}. Pick the day and time that suits you.`,
          `Ji bilkul, ${t.name} ke liye book kar sakte hain. Apna din aur time chun lein.`,
        ),
        book(topic.wing),
        topicId,
      );
    }
    return reply(`${say(`For that we usually suggest ${t.name}.`, `Is ke liye aam taur par ${t.name} hota hai.`)} ${topic.time[lang]} ${say(`Price: ${priceOf(t)}.`, `Price: ${priceOf(t)}.`)}`, next, topicId);
  }

  if (question === 'pain') {
    return reply(
      say(
        'That depends on the treatment. Facials and whitening cause little discomfort, and surgery is done under local anaesthesia. Which one are you asking about?',
        'Yeh treatment par hai. Facial aur whitening mein zyada takleef nahi hoti, aur surgery jagah sunn kar ke hoti hai. Aap kis ke baare mein pooch rahe hain?',
      ),
    );
  }
  if (question === 'safety' && /laser|skin|jild/.test(q)) {
    return reply(
      say(
        'Laser is commonly used on darker skin, with the right settings and a patch test first. No treatment is free of risk, so the doctor goes through yours before you decide.',
        'Laser gehri rangat par bhi aam taur par hota hai, lekin sahi settings aur pehle patch test ke saath. Har treatment mein kuch risk hota hai, doctor pehle aapko samjhate hain.',
      ),
      book('skin'),
    );
  }
  if (question === 'price' || question === 'time') {
    const list = TREATMENTS.filter((t) => t.wing === activeWing)
      .map((t) => `${t.name}: ${priceOf(t)}`)
      .join('\n');
    return reply(`${say('Which treatment? Here are our prices:', 'Kaunsa treatment? Hamari prices yeh hain:')}\n${list}`, estimate(activeWing));
  }
  if (/^(hi|hello|hey|salam|slam|aoa|assalam\w*|asalam\w*)\b/.test(q)) {
    return reply(
      say(
        'Hello! What would you like to know: a price, how long something takes, or an appointment?',
        'Walaikum Assalam! Bataiye, price poochni hai, time ya appointment?',
      ),
    );
  }
  if (/thank|shukri?ya|\bok(ay)?\b|theek hai/.test(q)) {
    return reply(say('You are welcome. Anything else?', 'Khushi hui. Aur kuch poochna hai?'), undefined, lastTopic);
  }

  return reply(
    say(
      'I do not have an answer for that here. I can help with prices, time, recovery and appointments, or the doctor can answer it at your first visit.',
      'Is ka jawab mere paas nahi hai. Main price, time, recovery aur appointment bata sakta hoon, baqi doctor pehli visit par bata denge.',
    ),
    book(activeWing),
    lastTopic,
  );
}
