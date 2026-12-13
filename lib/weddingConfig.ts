export type Side = 'groom' | 'bride';

export const WEDDING = {
  groom: 'Sumudu',
  bride: 'Heshani',
  groomParents: 'Mr. & Mrs. Perera',
  brideParents: 'Mr. & Mrs. Fernando',
  dateISO: '2027-01-05T15:00:00',
  dayShort: 'Tue',
  dayLong: 'Tuesday',
  day: '05',
  monthName: 'January',
  monthNum: '01',
  year: '2027',
  rsvpBy: '25 December 2026',
  church: {
    name: 'Holy Family Church',
    place: 'Rajakadaluwa',
    time: '03:00 PM Onwards',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Holy+Family+Church+Rajakadaluwa+Sri+Lanka',
  },
  reception: {
    name: 'Suriya Resort',
    place: 'Waikkala',
    time: '07:00 PM Onwards',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Suriya+Resort+Waikkala+Sri+Lanka',
  },
  rsvpContacts: {
    groom: { name: 'Sumudu', phone: '+61 451 147 855', tel: '+61451147855', whatsapp: 'https://wa.link/jlqqy2' },
    bride: { name: 'Heshani', phone: '+61 423 217 855', tel: '+61423217855', whatsapp: 'https://wa.link/h03i7b' },
  },
} as const;

/** Reads the `s` URL param: 'b' / 'bride' → bride side, anything else → groom side. */
export function parseSide(value: string | null | undefined): Side {
  const v = (value || '').toLowerCase();
  return v === 'b' || v === 'bride' ? 'bride' : 'groom';
}

/** Names and parent lines ordered for the inviting side. */
export function getSideDetails(side: Side) {
  const groomLine = `Loving son of ${WEDDING.groomParents}`;
  const brideLine = `Loving daughter of ${WEDDING.brideParents}`;
  const isBride = side === 'bride';
  return {
    first: isBride ? WEDDING.bride : WEDDING.groom,
    second: isBride ? WEDDING.groom : WEDDING.bride,
    firstParentsLine: isBride ? brideLine : groomLine,
    secondParentsLine: isBride ? groomLine : brideLine,
    rsvp: WEDDING.rsvpContacts[side],
  };
}

/* ---------- Guest prefixes & invitation message ---------- */

export const PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Mr. & Mrs.', 'Family', 'Dear'] as const;
export type Prefix = (typeof PREFIXES)[number];

/** Accepts the current prefixes and older link values (e.g. "Mr", "Mr & Mrs"). */
function normalizePrefix(raw: string | null | undefined): Prefix | '' {
  const key = (raw || '').toLowerCase().replace(/[.\s]/g, '');
  const map: Record<string, Prefix> = {
    mr: 'Mr.',
    mrs: 'Mrs.',
    miss: 'Miss',
    'mr&mrs': 'Mr. & Mrs.',
    family: 'Family',
    dear: 'Dear',
  };
  return map[key] || '';
}

/**
 * Prefix + name as it should appear on the invitation.
 * "Family" → "Sanjaya and Family"; "Dear" → just the name (the greeting adds "Dear").
 */
export function formatDisplayName(prefix: string | null | undefined, name: string | null | undefined): string {
  const n = (name || '').trim();
  if (!n) return '';
  const p = normalizePrefix(prefix);
  if (p === 'Family') return `${n} and Family`;
  if (p === 'Dear') return n;
  if (p) return `${p} ${n}`;
  // Unknown prefix from an older link (e.g. "Dr"): show it as given.
  const other = (prefix || '').trim();
  return other ? `${other} ${n}` : n;
}

export function buildGreeting(displayName: string): string {
  return `Dear ${displayName} ❤️`;
}

export function buildInvitationMessage(displayName: string, link: string, side: Side): string {
  const { first, second } = getSideDetails(side);
  return [
    buildGreeting(displayName),
    '',
    'With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.',
    '',
    'Please view our wedding invitation and all the event details through the link below 🌐:',
    '',
    link,
    '',
    'Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.',
    '',
    'With love,',
    `❤️ ${first} & ${second}`,
  ].join('\n');
}
