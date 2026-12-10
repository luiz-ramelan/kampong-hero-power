export type SkillId = 'plumbing' | 'wifi' | 'electronics' | 'computer' | 'digital';
export type Estate = 'Bishan' | 'Toa Payoh' | 'Ang Mo Kio';
export type EstateFilter = 'All' | Estate;
export type Urgency = 'Now' | 'Today' | 'This Weekend';
export type RequestStatus = 'Open' | 'Accepted' | 'Completed' | 'Cancelled';
export type Tier = 'bronze' | 'silver' | 'gold';

export const ESTATES: Estate[] = ['Bishan', 'Toa Payoh', 'Ang Mo Kio'];

export const SKILLS: { id: SkillId; label: string; short: string }[] = [
  { id: 'plumbing', label: 'Plumbing', short: 'Plumbing' },
  { id: 'wifi', label: 'Wi-Fi & Network', short: 'Wi-Fi' },
  { id: 'electronics', label: 'Electronics', short: 'Electronics' },
  { id: 'computer', label: 'Computer & Laptop', short: 'Computer' },
  { id: 'digital', label: 'Digital & Admin', short: 'Digital' },
];
export const skillLabel = (s: SkillId) => SKILLS.find((x) => x.id === s)!.label;

export const ESTATE_CENTER: Record<EstateFilter, [number, number]> = {
  All: [1.3521, 103.8498],
  Bishan: [1.3515, 103.8488],
  'Toa Payoh': [1.3345, 103.8495],
  'Ang Mo Kio': [1.3685, 103.8505],
};

export interface Rank {
  idx: number;
  name: string;
  min: number;
  xp: number;
  desc: string;
  color: string;
}
export const RANKS: Rank[] = [
  { idx: 0, name: 'Kopitiam Helper', min: 0, xp: 0, desc: 'Every neighbourhood journey starts somewhere.', color: '#8a8f9c' },
  { idx: 1, name: 'Friendly Neighbour', min: 5, xp: 50, desc: 'A familiar face people can count on.', color: '#2f9e8f' },
  { idx: 2, name: 'Block Buddy', min: 10, xp: 100, desc: 'The go-to helper around the block.', color: '#1f7a8c' },
  { idx: 3, name: 'Block Guardian', min: 20, xp: 250, desc: 'A trusted problem-solver in the estate.', color: '#2b4c8c' },
  { idx: 4, name: 'Estate Champion', min: 35, xp: 450, desc: 'Known across the neighbourhood for helping others.', color: '#6b3fa0' },
  { idx: 5, name: 'Kampong Legend', min: 50, xp: 700, desc: 'A respected community hero.', color: '#d7263d' },
  { idx: 6, name: 'Kampong Icon', min: 100, xp: 1200, desc: 'An inspiration to the entire community.', color: '#c8922a' },
];
export const rankFor = (helps: number) => [...RANKS].reverse().find((r) => helps >= r.min)!;
export const nextRank = (helps: number) => RANKS.find((r) => r.min > helps) ?? null;

export const TIERS: { tier: Tier; min: number; xp: number }[] = [
  { tier: 'bronze', min: 1, xp: 10 },
  { tier: 'silver', min: 5, xp: 25 },
  { tier: 'gold', min: 15, xp: 50 },
];

export interface SkillBadge { id: string; skill: SkillId; tier: Tier; name: string; min: number; xp: number }
const BADGE_NAMES: Record<SkillId, [string, string, string]> = {
  plumbing: ['Tap Tamer', 'Pipe Whisperer', 'Plumbing Pro'],
  wifi: ['Wi-Fi Buddy', 'Signal Sifu', 'Network Ninja'],
  electronics: ['Circuit Scout', 'Spark Doctor', 'Circuit Master'],
  computer: ['Tech Buddy', 'Byte Medic', 'Digital Wizard'],
  digital: ['Phone Pal', 'Singpass Kaki', 'Digital Guru'],
};
export const SKILL_BADGES: SkillBadge[] = SKILLS.flatMap((s) =>
  TIERS.map((t, i) => ({ id: `${s.id}-${t.tier}`, skill: s.id, tier: t.tier, name: BADGE_NAMES[s.id][i], min: t.min, xp: t.xp })),
);

export interface Counters {
  early: number;
  night: number;
  weekend: number;
  urgent: number;
  fiveStar: number;
  estates: Estate[];
  residents: number;
  residentNames: string[];
  weekStreak: number;
  lastWeek: number;
}

export interface AchievementDef {
  id: string;
  name: string;
  req: string;
  icon: string;
  target: number;
  progress: (h: { helps: number; skillCounts: Record<SkillId, number>; c: Counters }) => number;
}
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'early-bird', name: 'Early Bird', req: 'Complete 5 requests before 9 AM', icon: 'sunrise', target: 5, progress: (h) => h.c.early },
  { id: 'night-owl', name: 'Night Owl', req: 'Complete 5 requests after 7 PM', icon: 'moon', target: 5, progress: (h) => h.c.night },
  { id: 'weekend-warrior', name: 'Weekend Warrior', req: 'Complete 10 weekend requests', icon: 'calendar', target: 10, progress: (h) => h.c.weekend },
  { id: 'first-responder', name: 'First Responder', req: 'Accept and complete 5 urgent ("Now") requests', icon: 'siren', target: 5, progress: (h) => h.c.urgent },
  { id: 'peoples-champion', name: "People's Champion", req: 'Receive 10 five-star reviews', icon: 'star', target: 10, progress: (h) => h.c.fiveStar },
  { id: 'ambassador', name: 'Neighbourhood Ambassador', req: 'Help residents in Bishan, Toa Payoh and Ang Mo Kio', icon: 'map', target: 3, progress: (h) => h.c.estates.length },
  { id: 'helping-hand', name: 'Helping Hand', req: 'Complete requests across all five skill categories', icon: 'hand', target: 5, progress: (h) => Object.values(h.skillCounts).filter((n) => n > 0).length },
  { id: 'super-connector', name: 'Super Connector', req: 'Help at least 3 different residents', icon: 'users', target: 3, progress: (h) => h.c.residents },
  { id: 'consistent-hero', name: 'Consistent Hero', req: 'Complete at least one task per week for 4 consecutive weeks', icon: 'repeat', target: 4, progress: (h) => h.c.weekStreak },
  { id: 'kampong-spirit', name: 'Kampong Spirit', req: 'Complete 25 successful requests', icon: 'heart', target: 25, progress: (h) => h.helps },
];

export interface Review { id: string; author: string; stars: number; note: string; date: string; skill: SkillId }
export interface PortfolioEntry {
  id: string;
  title: string;
  skill: SkillId;
  problem: string;
  solution: string;
  before: string;
  after: string;
  thanks: string;
  thanksFrom: string;
}

export interface Hero {
  id: string;
  name: string;
  initials: string;
  avatar?: string;
  color: string;
  block: string;
  estate: Estate;
  lat: number;
  lng: number;
  primarySkill: SkillId;
  skills: SkillId[];
  online: boolean;
  until: string;
  schedule: string[];
  bio: string;
  rating: number;
  reviewCount: number;
  helps: number;
  xp: number;
  skillCounts: Record<SkillId, number>;
  c: Counters;
  achievements: string[];
  featuredBadge: string;
  reviews: Review[];
  portfolio: PortfolioEntry[];
  rankHistory: { rank: string; at: string }[];
}

export interface HelpRequest {
  id: string;
  residentName: string;
  mine: boolean;
  block: string;
  estate: Estate;
  skill: SkillId;
  description: string;
  urgency: Urgency;
  status: RequestStatus;
  heroId: string | null;
  declinedBy: string[];
  createdAt: string;
  acceptedAt?: string;
  completedAt?: string;
  review?: { stars: number; note: string };
}

export type NotifKind = 'new-request' | 'accepted' | 'completed' | 'review' | 'badge' | 'rank' | 'declined';
export interface Notification {
  id: string;
  kind: NotifKind;
  audience: 'resident' | 'hero';
  heroId?: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
}
export interface XpTxn { id: string; heroId: string; amount: number; reason: string; at: string }

export const badgeEarned = (h: Hero, b: SkillBadge) => h.skillCounts[b.skill] >= b.min;
export const earnedAchievementIds = (h: Pick<Hero, 'helps' | 'skillCounts' | 'c'>) =>
  ACHIEVEMENTS.filter((a) => a.progress(h) >= a.target).map((a) => a.id);

export const weekKey = (d = new Date()) => Math.floor((d.getTime() / 864e5 + 3) / 7);

/* ---------------- seed ---------------- */
const zero = (): Record<SkillId, number> => ({ plumbing: 0, wifi: 0, electronics: 0, computer: 0, digital: 0 });
const days = (n: number) => new Date(Date.now() - n * 864e5).toISOString();

interface SeedInput extends Omit<Hero, 'xp' | 'helps' | 'skillCounts' | 'achievements' | 'c' | 'rankHistory' | 'featuredBadge'> {
  counts: Partial<Record<SkillId, number>>;
  c: Omit<Counters, 'lastWeek' | 'residentNames'>;
  featured?: string;
}

function buildHero(s: SeedInput): Hero {
  const skillCounts = { ...zero(), ...s.counts };
  const helps = Object.values(skillCounts).reduce((a, b) => a + b, 0);
  const c: Counters = { ...s.c, residentNames: [], lastWeek: weekKey() - 1 };
  const base = { helps, skillCounts, c };
  const achievements = earnedAchievementIds(base);
  const cats = Object.values(skillCounts).filter((n) => n > 0).length;
  const badgeXp = SKILL_BADGES.filter((b) => skillCounts[b.skill] >= b.min).reduce((a, b) => a + b.xp, 0);
  const xp = helps * 10 + cats * 10 + badgeXp + achievements.length * 20 + c.fiveStar * 5;
  const rankHistory = RANKS.filter((r) => r.min <= helps).map((r, i, arr) => ({ rank: r.name, at: days((arr.length - i) * 70) }));
  const topBadge = SKILL_BADGES.filter((b) => b.skill === s.primarySkill && skillCounts[b.skill] >= b.min).pop();
  const { counts: _c, featured, ...rest } = s;
  void _c;
  const avatar = s.avatar ?? `${import.meta.env.BASE_URL}images/heroes/${s.id}.jpg`;
  return { ...rest, avatar, helps, xp, skillCounts, c, achievements, rankHistory, featuredBadge: featured ?? topBadge?.id ?? '' };
}

export function seedHeroes(): Hero[] {
  return [
    buildHero({
      id: 'raymond', name: 'Uncle Raymond', initials: 'UR', color: '#d7263d', block: 'Blk 118 Bishan St 12', estate: 'Bishan',
      lat: 1.3498, lng: 103.8505, primarySkill: 'plumbing', skills: ['plumbing', 'electronics'], online: true, until: '9:30 PM',
      schedule: ['Weekdays · 6 PM – 9:30 PM', 'Weekends · 9 AM – 1 PM'],
      bio: 'Retired PUB technician. 30 years of fixing pipes, now fixing them for kopi and kaya toast.',
      rating: 4.9, reviewCount: 31, counts: { plumbing: 26, electronics: 8 },
      c: { early: 6, night: 4, weekend: 12, urgent: 9, fiveStar: 22, estates: ['Bishan', 'Toa Payoh'], residents: 29, weekStreak: 6 },
      reviews: [
        { id: 'rv-r1', author: 'Mdm Lim, Blk 116', stars: 5, note: 'Uncle came within 15 minutes and fixed the dripping tap. Refused my ang pow, only took a kopi.', date: days(4), skill: 'plumbing' },
        { id: 'rv-r2', author: 'Kelvin T., Blk 120', stars: 5, note: 'Explained clearly what was wrong with the cistern so I can fix it myself next time.', date: days(11), skill: 'plumbing' },
        { id: 'rv-r3', author: 'Siti N., Blk 114', stars: 4, note: 'Sorted out the tripping extension socket. Very patient with my mother.', date: days(19), skill: 'electronics' },
      ],
      portfolio: [
        { id: 'pf-r1', title: 'Leaking kitchen mixer tap', skill: 'plumbing', problem: 'Mixer tap dripping non-stop, water bill up 30%.', solution: 'Replaced worn cartridge washer and re-sealed base with PTFE tape.', before: 'Dripping 24/7', after: 'Bone dry', thanks: 'Finally can sleep without the tik-tik sound. Thank you Uncle!', thanksFrom: 'Mdm Lim' },
        { id: 'pf-r2', title: 'Choked bathroom floor trap', skill: 'plumbing', problem: 'Shower water pooling for an hour after every bath.', solution: 'Cleared hair blockage, fitted a mesh strainer cover.', before: 'Ankle-deep pooling', after: 'Drains in seconds', thanks: 'So fast and so clean. Shiok!', thanksFrom: 'Kelvin T.' },
        { id: 'pf-r3', title: 'Doorbell not ringing', skill: 'electronics', problem: 'Battery doorbell stopped working after rain.', solution: 'Dried and cleaned contacts, replaced corroded batteries.', before: 'Silent', after: 'Ding-dong again', thanks: 'Now I can hear the Grab rider.', thanksFrom: 'Auntie Rosie' },
      ],
    }),
    buildHero({
      id: 'aisha', name: 'Aisha', initials: 'AI', color: '#1f8a83', block: 'Blk 234 Bishan St 22', estate: 'Bishan',
      lat: 1.3585, lng: 103.8462, primarySkill: 'digital', skills: ['digital', 'computer'], online: true, until: '9:00 PM',
      schedule: ['Weekdays · 7 PM – 9 PM', 'Saturdays · 2 PM – 6 PM'],
      bio: 'Polytechnic IT lecturer. Patient with seniors, fast with forms.',
      rating: 5.0, reviewCount: 17, counts: { digital: 15, computer: 3 },
      c: { early: 1, night: 9, weekend: 6, urgent: 3, fiveStar: 17, estates: ['Bishan', 'Ang Mo Kio'], residents: 16, weekStreak: 5 },
      reviews: [
        { id: 'rv-a1', author: 'Mr Goh, Blk 230', stars: 5, note: 'Helped me set up HealthHub and book my vaccination. Never asked for my password.', date: days(3), skill: 'digital' },
        { id: 'rv-a2', author: 'Auntie Mary, Blk 238', stars: 5, note: 'Very patient. Wrote down all the steps in big letters for me.', date: days(9), skill: 'digital' },
      ],
      portfolio: [
        { id: 'pf-a1', title: 'Setting up LifeSG app', skill: 'digital', problem: 'Senior could not find CDC voucher info on new phone.', solution: 'Installed LifeSG, walked through login while resident typed own credentials.', before: 'Confused, frustrated', after: 'Claimed vouchers herself', thanks: 'Now I can teach my kakis also!', thanksFrom: 'Auntie Mary' },
        { id: 'pf-a2', title: 'Laptop full of pop-ups', skill: 'computer', problem: 'Browser hijacked by adware extensions.', solution: 'Removed extensions, reset browser, set up Windows Defender scan.', before: '20 pop-ups a minute', after: 'Clean browser', thanks: 'My grandson thought I broke it. Thank you!', thanksFrom: 'Mr Goh' },
      ],
    }),
    buildHero({
      id: 'daniel', name: 'Daniel', initials: 'DN', color: '#2b4c8c', block: 'Blk 177 Toa Payoh Central', estate: 'Toa Payoh',
      lat: 1.3338, lng: 103.8482, primarySkill: 'wifi', skills: ['wifi', 'computer'], online: true, until: '10:00 PM',
      schedule: ['Weekdays · 7 PM – 10 PM', 'Sundays · 10 AM – 2 PM'],
      bio: 'Network engineer by day. Mesh router evangelist by night.',
      rating: 4.8, reviewCount: 22, counts: { wifi: 17, computer: 7 },
      c: { early: 2, night: 14, weekend: 8, urgent: 5, fiveStar: 18, estates: ['Toa Payoh', 'Bishan'], residents: 22, weekStreak: 3 },
      reviews: [
        { id: 'rv-d1', author: 'Jasmine K., Blk 179', stars: 5, note: 'Moved my router two metres and suddenly Wi-Fi in every room. Magic.', date: days(5), skill: 'wifi' },
        { id: 'rv-d2', author: 'Mr Rahman, Blk 172', stars: 4, note: 'Good advice on which mesh set to buy, no hard selling.', date: days(16), skill: 'wifi' },
      ],
      portfolio: [
        { id: 'pf-d1', title: 'Dead zone in study room', skill: 'wifi', problem: 'Zoom calls dropping in the furthest bedroom.', solution: 'Repositioned router, switched to 5GHz channel 149, added a mesh node.', before: '1 bar, 3 Mbps', after: 'Full bars, 280 Mbps', thanks: 'No more frozen face during meetings!', thanksFrom: 'Jasmine K.' },
        { id: 'pf-d2', title: 'Printer not found', skill: 'computer', problem: 'Wireless printer kept disappearing from laptop.', solution: 'Assigned static IP and reinstalled driver.', before: 'Offline', after: 'Prints every time', thanks: 'Kids can print homework again.', thanksFrom: 'Mdm Chua' },
      ],
    }),
    buildHero({
      id: 'kumar', name: 'Uncle Kumar', initials: 'UK', color: '#c8922a', block: 'Blk 85 Toa Payoh Lorong 4', estate: 'Toa Payoh',
      lat: 1.3358, lng: 103.8518, primarySkill: 'electronics', skills: ['electronics', 'plumbing', 'wifi'], online: false, until: '9:00 PM',
      schedule: ['Weekdays · 7 PM – 9 PM'],
      bio: 'Ran a radio repair shop in Toa Payoh for 25 years. If it has a circuit, he has seen it.',
      rating: 4.9, reviewCount: 44, counts: { electronics: 30, plumbing: 12, wifi: 10 },
      c: { early: 3, night: 31, weekend: 7, urgent: 14, fiveStar: 39, estates: ['Toa Payoh', 'Bishan', 'Ang Mo Kio'], residents: 47, weekStreak: 11 },
      reviews: [
        { id: 'rv-k1', author: 'Ah Seng, Blk 87', stars: 5, note: 'Fixed my old Panasonic rice cooker. Uncle say the fuse only, cost 50 cents.', date: days(6), skill: 'electronics' },
        { id: 'rv-k2', author: 'Priya, Blk 82', stars: 5, note: 'Knew exactly why the fan kept stopping. True legend.', date: days(13), skill: 'electronics' },
      ],
      portfolio: [
        { id: 'pf-k1', title: 'Rice cooker will not heat', skill: 'electronics', problem: '15-year-old rice cooker suddenly dead.', solution: 'Replaced thermal fuse, checked heating plate continuity.', before: 'Cold rice', after: 'Perfect rice', thanks: 'My mother cried, it was her wedding gift.', thanksFrom: 'Ah Seng' },
        { id: 'pf-k2', title: 'Ceiling fan wobbling', skill: 'electronics', problem: 'Fan shaking violently at speed 3.', solution: 'Balanced blades with clip weights, tightened canopy (no wiring touched).', before: 'Scary wobble', after: 'Smooth and quiet', thanks: 'Can sleep without fear now.', thanksFrom: 'Priya' },
      ],
    }),
    buildHero({
      id: 'marcus', name: 'Marcus', initials: 'MC', color: '#5b6b8c', block: 'Blk 412 Ang Mo Kio Ave 10', estate: 'Ang Mo Kio',
      lat: 1.3645, lng: 103.8555, primarySkill: 'computer', skills: ['computer', 'wifi'], online: true, until: '8:30 PM',
      schedule: ['Weekdays · 6 PM – 8:30 PM', 'Saturdays · 10 AM – 12 PM'],
      bio: 'NUS computing undergrad. Builds PCs for fun, rescues slow laptops for neighbours.',
      rating: 4.7, reviewCount: 14, counts: { computer: 15, wifi: 1 },
      c: { early: 0, night: 7, weekend: 5, urgent: 2, fiveStar: 11, estates: ['Ang Mo Kio'], residents: 15, weekStreak: 2 },
      reviews: [
        { id: 'rv-m1', author: 'Mrs Tan, Blk 410', stars: 5, note: 'My laptop boots in 20 seconds now instead of 5 minutes.', date: days(2), skill: 'computer' },
        { id: 'rv-m2', author: 'Daryl, Blk 415', stars: 4, note: 'Recovered my thesis files. Lifesaver.', date: days(20), skill: 'computer' },
      ],
      portfolio: [
        { id: 'pf-m1', title: 'Laptop crawling after update', skill: 'computer', problem: 'Startup takes 5 minutes, fan constantly loud.', solution: 'Disabled 14 startup apps, cleaned fan vent, swapped HDD for SSD (resident bought part).', before: '5 min boot', after: '20 sec boot', thanks: 'Feels like a new laptop!', thanksFrom: 'Mrs Tan' },
        { id: 'pf-m2', title: 'Lost thesis files', skill: 'computer', problem: 'USB drive showing as empty.', solution: 'Recovered files with PhotoRec onto new drive.', before: '0 files visible', after: '412 files recovered', thanks: 'I owe you a whole plate of chicken rice.', thanksFrom: 'Daryl' },
      ],
    }),
    buildHero({
      id: 'meiling', name: 'Mei Ling', initials: 'ML', color: '#a8325e', block: 'Blk 528 Ang Mo Kio Ave 10', estate: 'Ang Mo Kio',
      lat: 1.3712, lng: 103.8512, primarySkill: 'plumbing', skills: ['plumbing', 'digital'], online: false, until: '4:00 PM',
      schedule: ['Weekends · 10 AM – 4 PM'],
      bio: 'Property manager who grew up helping her dad, a plumber. Also very good with Singpass app setup.',
      rating: 4.8, reviewCount: 25, counts: { plumbing: 20, digital: 7 },
      c: { early: 8, night: 2, weekend: 24, urgent: 4, fiveStar: 20, estates: ['Ang Mo Kio', 'Bishan'], residents: 25, weekStreak: 4 },
      reviews: [
        { id: 'rv-ml1', author: 'Uncle Ho, Blk 526', stars: 5, note: 'Fixed the toilet flush and taught me how to use the Singpass app. Two in one!', date: days(7), skill: 'plumbing' },
        { id: 'rv-ml2', author: 'Farah, Blk 530', stars: 4, note: 'Came on Saturday morning, very professional.', date: days(14), skill: 'plumbing' },
      ],
      portfolio: [
        { id: 'pf-ml1', title: 'Toilet running constantly', skill: 'plumbing', problem: 'Cistern never stops refilling.', solution: 'Replaced flapper seal and adjusted float height.', before: 'Running 24/7', after: 'Silent cistern', thanks: 'My water bill dropped by $14!', thanksFrom: 'Uncle Ho' },
        { id: 'pf-ml2', title: 'Singpass face verification', skill: 'digital', problem: 'Senior locked out after phone change.', solution: 'Guided through official re-registration at the CC, resident entered all details.', before: 'Locked out', after: 'Logged in', thanks: 'So patient with me.', thanksFrom: 'Mdm Wong' },
      ],
    }),
    buildHero({
      id: 'hafiz', name: 'Hafiz', initials: 'HZ', color: '#2f9e8f', block: 'Blk 150 Bishan St 11', estate: 'Bishan',
      lat: 1.3456, lng: 103.8548, primarySkill: 'wifi', skills: ['wifi'], online: true, until: '9:30 PM',
      schedule: ['Daily · 7 PM – 9:30 PM'],
      bio: 'Just finished NS. Signed up to help neighbours with Wi-Fi and learn along the way.',
      rating: 5.0, reviewCount: 4, counts: { wifi: 4 },
      c: { early: 0, night: 3, weekend: 1, urgent: 1, fiveStar: 4, estates: ['Bishan'], residents: 4, weekStreak: 2 },
      reviews: [
        { id: 'rv-h1', author: 'Mdm Koh, Blk 152', stars: 5, note: 'Young man very polite, fixed my TV box Wi-Fi in 10 minutes.', date: days(3), skill: 'wifi' },
      ],
      portfolio: [
        { id: 'pf-h1', title: 'TV box keeps buffering', skill: 'wifi', problem: 'Streaming box disconnects every evening.', solution: 'Reconnected to 5GHz band, rebooted router, updated firmware.', before: 'Buffering', after: 'Smooth HD', thanks: 'Can watch my Korean drama in peace.', thanksFrom: 'Mdm Koh' },
      ],
    }),
  ];
}

export function seedRequests(): HelpRequest[] {
  const mins = (n: number) => new Date(Date.now() - n * 6e4).toISOString();
  return [
    { id: 'req-seed-1', residentName: 'Mdm Lim', mine: false, block: 'Blk 121 Bishan St 12', estate: 'Bishan', skill: 'plumbing', description: 'Kitchen tap leaking steadily under the sink valve.', urgency: 'Now', status: 'Open', heroId: null, declinedBy: [], createdAt: mins(12) },
    { id: 'req-seed-2', residentName: 'Jasmine K.', mine: false, block: 'Blk 172 Toa Payoh Lorong 1', estate: 'Toa Payoh', skill: 'wifi', description: 'Wi-Fi signal very weak in the back bedroom during Zoom calls.', urgency: 'Today', status: 'Open', heroId: null, declinedBy: [], createdAt: mins(48) },
    { id: 'req-seed-3', residentName: 'Mr Tan', mine: false, block: 'Blk 418 Ang Mo Kio Ave 10', estate: 'Ang Mo Kio', skill: 'computer', description: 'Laptop running extremely slowly and fan is loud since last update.', urgency: 'This Weekend', status: 'Open', heroId: null, declinedBy: [], createdAt: mins(95) },
  ];
}

export function seedNotifications(): Notification[] {
  const mins = (n: number) => new Date(Date.now() - n * 6e4).toISOString();
  return [
    { id: 'n-seed-1', kind: 'new-request', audience: 'hero', heroId: 'raymond', title: 'New help request nearby', body: 'Mdm Lim at Blk 121 needs a plumber now — kitchen tap leaking.', at: mins(12), read: false },
    { id: 'n-seed-2', kind: 'review', audience: 'hero', heroId: 'raymond', title: 'New 5-star review', body: 'Mdm Lim: "Uncle came within 15 minutes and fixed the dripping tap."', at: mins(240), read: true },
  ];
}

/* geo */
export function distanceM(a: [number, number], b: [number, number]) {
  const R = 6371e3;
  const toR = (d: number) => (d * Math.PI) / 180;
  const dLat = toR(b[0] - a[0]);
  const dLng = toR(b[1] - a[1]);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a[0])) * Math.cos(toR(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
export function walkLabel(m: number) {
  const min = Math.max(1, Math.round(m / 80));
  const d = m >= 1000 ? `${(m / 1000).toFixed(1)}km` : `${Math.round(m / 10) * 10}m`;
  return `${min} min walk · ${d}`;
}
export const availabilityLabel = (h: Hero) => (h.online ? `Available Now · Until ${h.until}` : `Offline · ${h.schedule[0] ?? 'By arrangement'}`);
