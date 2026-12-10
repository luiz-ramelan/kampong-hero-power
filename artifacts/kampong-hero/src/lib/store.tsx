import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ACHIEVEMENTS, SKILL_BADGES, earnedAchievementIds, rankFor, seedHeroes, seedNotifications, seedRequests, skillLabel, weekKey,
  type EstateFilter, type Estate, type Hero, type HelpRequest, type Notification, type PortfolioEntry, type SkillBadge, type SkillId, type Urgency, type XpTxn, type Rank,
} from './data';

export type Role = 'resident' | 'hero';

interface Persisted {
  version: number;
  heroes: Hero[];
  requests: HelpRequest[];
  notifications: Notification[];
  ledger: XpTxn[];
  role: Role;
  estate: EstateFilter;
  activeHeroId: string;
}

export interface Celebration {
  heroId: string;
  title: string;
  items: { label: string; xp: number }[];
  badges: SkillBadge[];
  achievements: string[];
  rankUp: Rank | null;
  totalXp: number;
}

export interface WizardPreset { open: boolean; heroId?: string; skill?: SkillId }

const KEY = 'kampong-hero-state-v1';
const VERSION = 1;

const seed = (): Persisted => ({
  version: VERSION,
  heroes: seedHeroes(),
  requests: seedRequests(),
  notifications: seedNotifications(),
  ledger: [],
  role: 'resident',
  estate: 'All',
  activeHeroId: 'raymond',
});

function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Persisted;
      if (p.version === VERSION && Array.isArray(p.heroes)) return p;
    }
  } catch {
    /* ignore */
  }
  return seed();
}

const uid = (p: string) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const now = () => new Date().toISOString();

interface Store extends Persisted {
  setRole: (r: Role) => void;
  setEstate: (e: EstateFilter) => void;
  setActiveHero: (id: string) => void;
  createRequest: (r: { skill: SkillId; description: string; urgency: Urgency; block: string; estate: Estate; heroId: string }) => HelpRequest;
  acceptRequest: (id: string, heroId: string) => void;
  declineRequest: (id: string, heroId: string) => void;
  cancelRequest: (id: string) => void;
  completeRequest: (id: string) => void;
  submitReview: (id: string, stars: number, note: string) => void;
  toggleOnline: (heroId: string) => void;
  updateSchedule: (heroId: string, until: string, schedule: string[]) => void;
  setFeatured: (heroId: string, badgeId: string) => void;
  addPortfolio: (heroId: string, entry: Omit<PortfolioEntry, 'id'>) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  reset: () => void;
  celebration: Celebration | null;
  dismissCelebration: () => void;
  profileHeroId: string | null;
  openProfile: (id: string | null) => void;
  wizard: WizardPreset;
  openWizard: (p?: Omit<WizardPreset, 'open'>) => void;
  closeWizard: () => void;
  guidelinesOpen: boolean;
  setGuidelinesOpen: (b: boolean) => void;
  focusHeroId: string | null;
  setFocusHeroId: (id: string | null) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(load);
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  const [profileHeroId, setProfile] = useState<string | null>(null);
  const [wizard, setWizard] = useState<WizardPreset>({ open: false });
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  const [focusHeroId, setFocusHeroId] = useState<string | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  const patch = useCallback((fn: (s: Persisted) => Persisted) => setState((s) => fn(s)), []);

  const notify = (n: Omit<Notification, 'id' | 'at' | 'read'>): Notification => ({ ...n, id: uid('n'), at: now(), read: false });

  const createRequest: Store['createRequest'] = useCallback((r) => {
    const req: HelpRequest = { id: uid('req'), residentName: 'You', mine: true, status: 'Open', declinedBy: [], createdAt: now(), ...r };
    const hero = stateRef.current.heroes.find((h) => h.id === r.heroId);
    patch((s) => ({
      ...s,
      requests: [req, ...s.requests],
      notifications: [
        notify({ kind: 'new-request', audience: 'hero', heroId: r.heroId, title: 'New help request for you', body: `${r.block}: "${r.description.slice(0, 70)}"` }),
        notify({ kind: 'new-request', audience: 'resident', title: 'Request sent', body: `Your ${skillLabel(r.skill)} request was sent to ${hero?.name ?? 'a Hero'}. Hang tight!` }),
        ...s.notifications,
      ],
    }));
    return req;
  }, [patch]);

  const acceptRequest = useCallback((id: string, heroId: string) => {
    patch((s) => {
      const req = s.requests.find((r) => r.id === id);
      if (!req || req.status !== 'Open') return s;
      if (req.heroId && req.heroId !== heroId) return s;
      const hero = s.heroes.find((h) => h.id === heroId)!;
      return {
        ...s,
        requests: s.requests.map((r) => (r.id === id ? { ...r, status: 'Accepted', heroId, acceptedAt: now() } : r)),
        notifications: [
          notify({ kind: 'accepted', audience: 'resident', heroId, title: `${hero.name} is on the way`, body: `${hero.name} accepted your ${skillLabel(req.skill)} request at ${req.block}.` }),
          ...s.notifications,
        ],
      };
    });
  }, [patch]);

  const declineRequest = useCallback((id: string, heroId: string) => {
    patch((s) => {
      const req = s.requests.find((r) => r.id === id);
      if (!req || req.status !== 'Open') return s;
      const hero = s.heroes.find((h) => h.id === heroId)!;
      const targeted = req.heroId === heroId;
      return {
        ...s,
        requests: s.requests.map((r) => (r.id === id ? { ...r, heroId: targeted ? null : r.heroId, declinedBy: [...r.declinedBy, heroId] } : r)),
        notifications: req.mine && targeted
          ? [notify({ kind: 'declined', audience: 'resident', heroId, title: `${hero.name} can't make it`, body: 'Your request is now open to other nearby Heroes with the same skill.' }), ...s.notifications]
          : s.notifications,
      };
    });
  }, [patch]);

  const cancelRequest = useCallback((id: string) => {
    patch((s) => ({ ...s, requests: s.requests.map((r) => (r.id === id && (r.status === 'Open' || r.status === 'Accepted') ? { ...r, status: 'Cancelled' } : r)) }));
  }, [patch]);

  const completeRequest = useCallback((id: string) => {
    const s = stateRef.current;
    const req = s.requests.find((r) => r.id === id);
    if (!req || req.status !== 'Accepted' || !req.heroId) return;
    const prev = s.heroes.find((h) => h.id === req.heroId)!;
    const ledger = [...s.ledger];
    const items: Celebration['items'] = [];
    const award = (tid: string, amount: number, reason: string) => {
      if (ledger.some((t) => t.id === tid)) return;
      ledger.unshift({ id: tid, heroId: prev.id, amount, reason, at: now() });
      items.push({ label: reason, xp: amount });
    };
    const d = new Date();
    const prevCount = prev.skillCounts[req.skill];
    const skillCounts = { ...prev.skillCounts, [req.skill]: prevCount + 1 };
    const helps = prev.helps + 1;
    const c = { ...prev.c, estates: [...prev.c.estates], residentNames: [...prev.c.residentNames] };
    if (d.getHours() < 9) c.early += 1;
    if (d.getHours() >= 19) c.night += 1;
    if (d.getDay() === 0 || d.getDay() === 6) c.weekend += 1;
    if (req.urgency === 'Now') c.urgent += 1;
    if (!c.estates.includes(req.estate)) c.estates.push(req.estate);
    const resKey = `${req.residentName}@${req.block}`;
    if (!c.residentNames.includes(resKey)) { c.residentNames.push(resKey); c.residents += 1; }
    const wk = weekKey(d);
    if (c.lastWeek !== wk) { c.weekStreak = c.lastWeek === wk - 1 ? c.weekStreak + 1 : 1; c.lastWeek = wk; }

    award(`complete-${req.id}`, 10, 'Completed help request');
    if (prevCount === 0) award(`newcat-${prev.id}-${req.skill}`, 10, `First ${skillLabel(req.skill)} task bonus`);
    const badges = SKILL_BADGES.filter((b) => b.skill === req.skill && prevCount < b.min && prevCount + 1 >= b.min);
    badges.forEach((b) => award(`badge-${prev.id}-${b.id}`, b.xp, `${b.name} badge unlocked`));
    const newAch = earnedAchievementIds({ helps, skillCounts, c }).filter((a) => !prev.achievements.includes(a));
    newAch.forEach((a) => award(`ach-${prev.id}-${a}`, 20, `${ACHIEVEMENTS.find((x) => x.id === a)!.name} achievement`));
    const total = items.reduce((a, b) => a + b.xp, 0);
    const oldRank = rankFor(prev.helps);
    const newRank = rankFor(helps);
    const rankUp = newRank.idx > oldRank.idx ? newRank : null;
    const hero: Hero = {
      ...prev,
      helps,
      skills: prev.skills.includes(req.skill) ? prev.skills : [...prev.skills, req.skill],
      skillCounts,
      c,
      xp: prev.xp + total,
      achievements: [...prev.achievements, ...newAch],
      rankHistory: rankUp ? [...prev.rankHistory, { rank: rankUp.name, at: now() }] : prev.rankHistory,
    };
    const notifs: Notification[] = [
      notify({ kind: 'completed', audience: 'resident', heroId: hero.id, title: 'Request completed', body: `${hero.name} marked your ${skillLabel(req.skill)} request as done. Leave a thank-you note?` }),
    ];
    badges.forEach((b) => notifs.push(notify({ kind: 'badge', audience: 'hero', heroId: hero.id, title: `Badge unlocked: ${b.name}`, body: `${hero.name} earned the ${b.tier} ${skillLabel(b.skill)} badge.` })));
    newAch.forEach((a) => notifs.push(notify({ kind: 'badge', audience: 'hero', heroId: hero.id, title: `Achievement: ${ACHIEVEMENTS.find((x) => x.id === a)!.name}`, body: `${hero.name} unlocked a special achievement (+20 XP).` })));
    if (rankUp) notifs.push(notify({ kind: 'rank', audience: 'hero', heroId: hero.id, title: `Rank up: ${rankUp.name}`, body: `${hero.name} is now a ${rankUp.name}. ${rankUp.desc}` }));
    setState((st) => ({
      ...st,
      heroes: st.heroes.map((h) => (h.id === hero.id ? hero : h)),
      requests: st.requests.map((r) => (r.id === id ? { ...r, status: 'Completed', completedAt: now() } : r)),
      ledger,
      notifications: [...notifs.reverse(), ...st.notifications],
    }));
    setCelebration({ heroId: hero.id, title: `Shiok! ${hero.name} helped a neighbour`, items, badges, achievements: newAch, rankUp, totalXp: total });
  }, []);

  const submitReview = useCallback((id: string, stars: number, note: string) => {
    patch((s) => {
      const req = s.requests.find((r) => r.id === id);
      if (!req || req.status !== 'Completed' || req.review || !req.heroId) return s;
      const prev = s.heroes.find((h) => h.id === req.heroId)!;
      const ledger = [...s.ledger];
      let xp = 0;
      const c = { ...prev.c };
      const notifs: Notification[] = [];
      let achievements = prev.achievements;
      if (stars === 5 && !ledger.some((t) => t.id === `review5-${id}`)) {
        ledger.unshift({ id: `review5-${id}`, heroId: prev.id, amount: 5, reason: 'Five-star review received', at: now() });
        xp += 5;
        c.fiveStar += 1;
        if (c.fiveStar >= 10 && !prev.achievements.includes('peoples-champion')) {
          ledger.unshift({ id: `ach-${prev.id}-peoples-champion`, heroId: prev.id, amount: 20, reason: "People's Champion achievement", at: now() });
          xp += 20;
          achievements = [...achievements, 'peoples-champion'];
          notifs.push(notify({ kind: 'badge', audience: 'hero', heroId: prev.id, title: "Achievement: People's Champion", body: '10 five-star reviews. The kampong loves you.' }));
        }
      }
      const reviewCount = prev.reviewCount + 1;
      const rating = Math.round(((prev.rating * prev.reviewCount + stars) / reviewCount) * 100) / 100;
      const hero: Hero = {
        ...prev, c, xp: prev.xp + xp, achievements, reviewCount, rating,
        reviews: [{ id: uid('rv'), author: `Neighbour, ${req.block}`, stars, note: note || 'Thank you for the help!', date: now(), skill: req.skill }, ...prev.reviews],
      };
      notifs.push(notify({ kind: 'review', audience: 'hero', heroId: prev.id, title: `New ${stars}-star review`, body: `"${(note || 'Thank you for the help!').slice(0, 80)}"${xp ? ` (+${xp} XP)` : ''}` }));
      return {
        ...s,
        heroes: s.heroes.map((h) => (h.id === hero.id ? hero : h)),
        requests: s.requests.map((r) => (r.id === id ? { ...r, review: { stars, note } } : r)),
        ledger,
        notifications: [...notifs, ...s.notifications],
      };
    });
  }, [patch]);

  const heroPatch = useCallback((heroId: string, fn: (h: Hero) => Hero) => patch((s) => ({ ...s, heroes: s.heroes.map((h) => (h.id === heroId ? fn(h) : h)) })), [patch]);

  const value = useMemo<Store>(() => ({
    ...state,
    setRole: (role) => patch((s) => ({ ...s, role })),
    setEstate: (estate) => patch((s) => ({ ...s, estate })),
    setActiveHero: (activeHeroId) => patch((s) => ({ ...s, activeHeroId })),
    createRequest, acceptRequest, declineRequest, cancelRequest, completeRequest, submitReview,
    toggleOnline: (id) => heroPatch(id, (h) => ({ ...h, online: !h.online })),
    updateSchedule: (id, until, schedule) => heroPatch(id, (h) => ({ ...h, until, schedule })),
    setFeatured: (id, featuredBadge) => heroPatch(id, (h) => ({ ...h, featuredBadge })),
    addPortfolio: (id, entry) => heroPatch(id, (h) => ({ ...h, portfolio: [{ ...entry, id: uid('pf') }, ...h.portfolio] })),
    markRead: (id) => patch((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
    markAllRead: () => patch((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
    reset: () => {
      localStorage.removeItem(KEY);
      setState(seed());
      setCelebration(null);
      setProfile(null);
      setWizard({ open: false });
    },
    celebration,
    dismissCelebration: () => setCelebration(null),
    profileHeroId,
    openProfile: setProfile,
    wizard,
    openWizard: (p) => setWizard({ open: true, ...p }),
    closeWizard: () => setWizard((w) => ({ ...w, open: false })),
    guidelinesOpen,
    setGuidelinesOpen,
    focusHeroId,
    setFocusHeroId,
  }), [state, patch, heroPatch, createRequest, acceptRequest, declineRequest, cancelRequest, completeRequest, submitReview, celebration, profileHeroId, wizard, guidelinesOpen, focusHeroId]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside provider');
  return s;
}
