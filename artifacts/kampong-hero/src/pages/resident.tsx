import { useMemo, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Award, BadgeCheck, CheckCircle2, Footprints, HandHeart, Handshake, List, Map as MapIcon, MapPin, Shield, ShieldAlert, Sparkles, Star, Users, Building2, Percent, X } from 'lucide-react';
import { useStore } from '@/lib/store';
import { ACHIEVEMENTS, ESTATE_CENTER, SKILLS, SKILL_BADGES, distanceM, rankFor, skillLabel, walkLabel, type HelpRequest, type Hero, type SkillBadge, type SkillId } from '@/lib/data';
import { cn } from '@/lib/utils';
import { AvailabilityPill, HeroAvatar, RankEmblem, SKILL_ICON, SkillBadgeArt, StatusPill, Stars } from '@/components/kh/visuals';
import { MapView } from '@/components/kh/map-view';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

const SHOWCASE_BADGES: { badge: SkillBadge; label: string; pos: string; delay: number }[] = [
  { badge: SKILL_BADGES.find((b) => b.id === 'plumbing-gold')!, label: 'Plumbing', pos: 'left-[2%] top-[8%]', delay: 0 },
  { badge: SKILL_BADGES.find((b) => b.id === 'wifi-gold')!, label: 'Wi-Fi', pos: 'right-[2%] top-[8%]', delay: 0.15 },
  { badge: SKILL_BADGES.find((b) => b.id === 'electronics-gold')!, label: 'Electronics', pos: 'left-[-2%] bottom-[22%]', delay: 0.3 },
  { badge: SKILL_BADGES.find((b) => b.id === 'computer-gold')!, label: 'Computer', pos: 'right-[-2%] bottom-[22%]', delay: 0.45 },
  { badge: SKILL_BADGES.find((b) => b.id === 'digital-gold')!, label: 'Digital', pos: 'left-1/2 -translate-x-1/2 top-[-6%]', delay: 0.6 },
];

function AvengersHeroShowcase() {
  const blocks = [
    { x: 0, w: 46, h: 112 }, { x: 52, w: 38, h: 148 }, { x: 96, w: 54, h: 126 },
    { x: 156, w: 40, h: 168 }, { x: 202, w: 50, h: 105 }, { x: 258, w: 44, h: 138 },
  ];
  return (
    <div className="relative mx-auto h-[290px] w-full max-w-[390px] select-none">
      {/* Cinematic radial energy glow behind emblem */}
      <div
        className="pointer-events-none absolute left-1/2 top-[44%] h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 blur-2xl"
        style={{
          background:
            'radial-gradient(circle, hsl(177 70% 52% / 0.55) 0%, hsl(354 78% 50% / 0.38) 45%, transparent 72%)',
        }}
      />

      {/* HDB Skyline anchored along the base */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[155px] opacity-85">
        <svg viewBox="0 0 302 180" className="h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="skylineFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(222 52% 26%)" />
              <stop offset="100%" stopColor="hsl(222 52% 14%)" />
            </linearGradient>
          </defs>
          {blocks.map((b, bi) => (
            <g key={bi}>
              <rect x={b.x} y={180 - b.h} width={b.w} height={b.h} rx="3" fill="url(#skylineFade)" />
              <rect x={b.x} y={180 - b.h} width={b.w} height="5" fill="hsl(354 74% 48%)" />
              {Array.from({ length: Math.floor((b.h - 16) / 14) }).map((_, r) =>
                Array.from({ length: Math.floor((b.w - 8) / 10) }).map((__, c) => {
                  const lit = (r * 7 + c * 3 + bi * 5) % 5 === 0;
                  const teal = (r * 3 + c + bi) % 11 === 0;
                  return (
                    <rect
                      key={`${r}-${c}`}
                      x={b.x + 6 + c * 10}
                      y={180 - b.h + 13 + r * 14}
                      width="5"
                      height="7"
                      rx="1"
                      fill={teal ? 'hsl(177 68% 54%)' : lit ? '#fbe08a' : 'hsl(222 40% 30%)'}
                      opacity={lit || teal ? 0.95 : 0.55}
                    />
                  );
                }),
              )}
            </g>
          ))}
        </svg>
      </div>

      {/* Central Avengers-style Metallic Shield & Arc-Reactor Ring */}
      <div className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2">
        {/* Rotating HUD outer orbit ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          className="h-[196px] w-[196px] rounded-full border border-dashed border-[#fbe08a]/40"
          style={{ boxShadow: '0 0 28px hsl(177 62% 45% / 0.25), inset 0 0 24px hsl(354 74% 48% / 0.2)' }}
        />

        {/* Counter-rotating arc-reactor energy ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-[18px] rounded-full border-2 border-dotted border-[hsl(177_70%_55%/0.55)]"
        />

        {/* Metallic Concentric Hero Shield */}
        <motion.div
          initial={{ scale: 0.82, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 210, damping: 18 }}
          className="absolute inset-[34px] grid place-items-center rounded-full shadow-[0_14px_40px_rgba(0,0,0,0.55)]"
          style={{
            background:
              'conic-gradient(from 30deg, #b71c2e, #e5394d, #9b1626, #f0485b, #b71c2e)',
            padding: '8px',
          }}
        >
          <div
            className="grid h-full w-full place-items-center rounded-full p-[7px]"
            style={{
              background: 'linear-gradient(145deg, #f7f4ec, #c7cbd4 55%, #f7f4ec)',
            }}
          >
            <div
              className="grid h-full w-full place-items-center rounded-full p-[7px]"
              style={{
                background: 'linear-gradient(145deg, #d7263d, #9e1527)',
              }}
            >
              <div
                className="relative grid h-full w-full place-items-center rounded-full"
                style={{
                  background: 'radial-gradient(circle at 35% 30%, hsl(222 58% 32%), hsl(222 60% 14%))',
                  boxShadow: 'inset 0 0 12px hsl(177 75% 58% / 0.55)',
                }}
              >
                <svg viewBox="0 0 48 48" className="h-12 w-12 drop-shadow-[0_0_8px_rgba(251,224,138,0.85)]">
                  <polygon
                    points="24,4 29.6,17.2 44,18.4 33,27.8 36.4,42 24,34.4 11.6,42 15,27.8 4,18.4 18.4,17.2"
                    fill="url(#starGold)"
                    stroke="#fffaf0"
                    strokeWidth="1.2"
                  />
                  <defs>
                    <linearGradient id="starGold" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#fff3c4" />
                      <stop offset="50%" stopColor="#f0bd42" />
                      <stop offset="100%" stopColor="#b87e14" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* 5 Orbiting Avengers-Style Hexagonal Skill Badges */}
      {SHOWCASE_BADGES.map(({ badge, label, pos, delay }) => (
        <motion.div
          key={badge.id}
          initial={{ opacity: 1, y: 0 }}
          animate={{ y: [0, -5, 0] }}
          transition={{
            y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay },
          }}
          whileHover={{ scale: 1.12 }}
          className={cn(
            'absolute z-10 flex flex-col items-center rounded-2xl border border-[#fbe08a]/35 bg-[hsl(222_52%_14%/0.9)] px-2.5 py-2 shadow-[0_10px_26px_rgba(0,0,0,0.45)] backdrop-blur-md',
            pos,
          )}
        >
          <SkillBadgeArt badge={badge} earned size={42} />
          <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#fbe08a]">{label}</span>
        </motion.div>
      ))}

      {/* Bottom Metallic Hero Tag */}
      <div className="absolute bottom-2 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#fbe08a]/40 bg-[hsl(222_58%_12%/0.92)] px-4 py-1 text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#fbe08a] shadow-lg backdrop-blur">
        <span className="inline-flex items-center gap-1.5">
          <Shield className="h-3 w-3 text-[#ff6b7a]" />
          Kampong Heroes · Assemble
        </span>
      </div>
    </div>
  );
}

function Welcome() {
  const { openWizard, heroes, estate } = useStore();
  const avail = heroes.filter((h) => h.online && (estate === 'All' || h.estate === estate)).length;
  return (
    <section className="relative overflow-hidden rounded-[28px] bg-primary text-[#fffaf0]">
      <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(#fffaf0 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, hsl(354 78% 52%), transparent 70%)' }}
      />
      <div className="relative grid gap-8 p-6 sm:p-10 md:grid-cols-[1.25fr_1fr] md:items-center">
        <div>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#fffaf0]/10 px-3 py-1 text-xs font-semibold">
            <span className="relative flex h-2 w-2"><span className="kh-pulse absolute inset-0 rounded-full bg-[hsl(177_62%_50%)]" /><span className="relative h-2 w-2 rounded-full bg-[hsl(177_62%_50%)]" /></span>
            <span data-testid="text-available-count">{avail} Heroes available {estate === 'All' ? 'across 3 estates' : `in ${estate}`} right now</span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="font-display text-4xl font-extrabold leading-[1.02] sm:text-6xl">
            {greeting()},<br /><span className="text-[#ff6b7a]">neighbour!</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="mt-4 max-w-md text-[17px] leading-relaxed text-[#fffaf0]/80">
            Need a hand? Everyday superheroes with verified neighbourhood skills are just around your HDB block.
          </motion.p>
          {/* Compact mobile skill badges strip */}
          <div className="mt-5 flex flex-wrap items-center gap-2 md:hidden">
            {SHOWCASE_BADGES.map(({ badge, label }) => (
              <span key={badge.id} className="inline-flex items-center gap-1.5 rounded-full border border-[#fbe08a]/30 bg-[#fffaf0]/10 py-1 pl-1.5 pr-2.5 text-[11px] font-bold text-[#fbe08a]">
                <SkillBadgeArt badge={badge} earned size={22} />
                {label}
              </span>
            ))}
          </div>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-7 flex flex-wrap gap-3">
            <button data-testid="button-find-neighbour" onClick={() => openWizard()} className="group inline-flex items-center gap-2 rounded-2xl bg-sgred px-6 py-4 text-base font-bold shadow-[0_14px_30px_-12px_hsl(354_74%_48%/0.9)] transition hover:brightness-110 active:scale-[0.98]">
              <HandHeart className="h-5 w-5" /> Find a Neighbour to Help
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </button>
            <a href="#discover" className="inline-flex items-center gap-2 rounded-2xl border border-[#fffaf0]/20 px-5 py-4 text-sm font-semibold text-[#fffaf0]/85 transition hover:bg-[#fffaf0]/10">Browse Heroes</a>
          </motion.div>
        </div>
        <div className="hidden md:block">
          <AvengersHeroShowcase />
        </div>
      </div>
    </section>
  );
}

function ReviewPrompt({ req }: { req: HelpRequest }) {
  const { submitReview, heroes } = useStore();
  const { toast } = useToast();
  const [stars, setStars] = useState(5);
  const [hover, setHover] = useState(0);
  const [note, setNote] = useState('');
  const hero = heroes.find((h) => h.id === req.heroId);
  if (req.review) {
    return (
      <div className="mt-3 rounded-xl bg-[hsl(145_38%_42%/0.08)] p-3 text-sm" data-testid={`text-review-done-${req.id}`}>
        <div className="flex items-center gap-2 font-semibold text-leaf"><CheckCircle2 className="h-4 w-4" />Thank-you sent</div>
        <div className="mt-1 flex items-center gap-2"><Stars value={req.review.stars} size={13} /><span className="text-muted-foreground">{req.review.note || 'Thank you for the help!'}</span></div>
      </div>
    );
  }
  return (
    <div className="mt-3 rounded-xl border border-dashed border-[#e8a317]/50 bg-[#fbe08a]/10 p-4">
      <div className="text-sm font-semibold">How was {hero?.name}'s help?</div>
      <div className="mt-2 flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} data-testid={`button-star-${req.id}-${i}`} aria-label={`${i} stars`} onMouseEnter={() => setHover(i)} onClick={() => setStars(i)} className="transition hover:scale-110">
            <Star className={cn('h-7 w-7', i <= (hover || stars) ? 'fill-[#e8a317] text-[#e8a317]' : 'fill-border text-border')} />
          </button>
        ))}
      </div>
      <textarea data-testid={`input-thanks-${req.id}`} value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder={`Thank you ${hero?.name ?? ''}! Really saved my day.`} className="mt-3 w-full resize-none rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:border-teal" />
      <button data-testid={`button-submit-review-${req.id}`} onClick={() => { submitReview(req.id, stars, note.trim()); toast({ title: 'Thank-you note sent', description: stars === 5 ? `${hero?.name} earned +5 XP for a five-star review.` : `${hero?.name} will see your review.` }); }} className="mt-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-[#fffaf0] hover:brightness-125">
        Send thank-you
      </button>
    </div>
  );
}

function MyRequests() {
  const { requests, heroes, cancelRequest, openProfile } = useStore();
  const mine = requests.filter((r) => r.mine);
  if (!mine.length) return null;
  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold sm:text-3xl">My requests</h2>
          <p className="text-sm text-muted-foreground">Live status from your Heroes.</p>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <AnimatePresence initial={false}>
          {mine.slice(0, 6).map((r) => {
            const hero = heroes.find((h) => h.id === r.heroId);
            const Icon = SKILL_ICON[r.skill];
            return (
              <motion.article layout key={r.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card-kh p-5" data-testid={`card-my-request-${r.id}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-semibold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-secondary"><Icon className="h-4 w-4" /></span>{skillLabel(r.skill)}<span className="font-normal text-muted-foreground">· {r.urgency}</span></div>
                  <StatusPill status={r.status} />
                </div>
                <p className="mt-3 text-[15px] leading-relaxed">{r.description}</p>
                <div className="mt-1 text-xs text-muted-foreground">{r.block} · {formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}</div>
                {r.status === 'Accepted' && hero && (
                  <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="mt-3 flex items-center gap-2 rounded-xl bg-[hsl(177_62%_32%/0.1)] px-3 py-2.5 text-sm font-semibold text-teal" data-testid={`banner-accepted-${r.id}`}>
                    <Handshake className="h-4 w-4" /> Confirmed! {hero.name} is coming over to {r.block.split(' ').slice(0, 2).join(' ')}.
                  </motion.div>
                )}
                {hero && (
                  <button onClick={() => openProfile(hero.id)} className="mt-3 flex w-full items-center gap-3 rounded-xl border border-border p-2.5 text-left transition hover:bg-secondary/60" data-testid={`button-assigned-hero-${r.id}`}>
                    <HeroAvatar hero={hero} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold">{r.status === 'Open' ? `Waiting for ${hero.name}` : hero.name}</div>
                      <div className="text-xs text-muted-foreground">{rankFor(hero.helps).name} · {hero.rating.toFixed(1)} stars · {hero.helps} helped</div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </button>
                )}
                {!hero && r.status === 'Open' && <div className="mt-3 rounded-xl bg-secondary px-3 py-2.5 text-sm text-muted-foreground">Open to all nearby {skillLabel(r.skill)} Heroes.</div>}
                {r.status === 'Completed' && <ReviewPrompt req={r} />}
                {(r.status === 'Open' || r.status === 'Accepted') && (
                  <button data-testid={`button-cancel-request-${r.id}`} onClick={() => cancelRequest(r.id)} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-sgred"><X className="h-3.5 w-3.5" />Cancel request</button>
                )}
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}

type Sort = 'nearest' | 'rated' | 'experienced';

function getTopBadgesForHero(h: Hero): SkillBadge[] {
  const bySkill = SKILLS.map((s) =>
    SKILL_BADGES.filter((b) => b.skill === s.id && h.skillCounts[s.id] >= b.min).pop(),
  ).filter((b): b is SkillBadge => Boolean(b));
  return bySkill
    .sort((a, b) => {
      if (a.id === h.featuredBadge) return -1;
      if (b.id === h.featuredBadge) return 1;
      return b.min - a.min;
    })
    .slice(0, 3);
}

function Discovery() {
  const { heroes, estate, openProfile, focusHeroId, setFocusHeroId } = useStore();
  const [skill, setSkill] = useState<SkillId | 'all'>('all');
  const [availOnly, setAvailOnly] = useState(false);
  const [sort, setSort] = useState<Sort>('nearest');
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');

  const list = useMemo(() => {
    const c = ESTATE_CENTER[estate];
    return heroes
      .filter((h) => (estate === 'All' || h.estate === estate) && (skill === 'all' || h.skills.includes(skill)) && (!availOnly || h.online))
      .map((h) => ({ h, d: distanceM(c, [h.lat, h.lng]) }))
      .sort((a, b) => (sort === 'nearest' ? a.d - b.d : sort === 'rated' ? b.h.rating - a.h.rating || b.h.reviewCount - a.h.reviewCount : b.h.helps - a.h.helps));
  }, [heroes, estate, skill, availOnly, sort]);

  return (
    <section id="discover" className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Heroes around {estate === 'All' ? 'you' : estate}</h2>
          <p className="text-sm text-muted-foreground">Tap a card to see who they are. Tap a pin to meet them.</p>
        </div>
        <div className="flex rounded-full bg-secondary p-1 lg:hidden">
          {(['list', 'map'] as const).map((v) => (
            <button key={v} data-testid={`button-view-${v}`} onClick={() => setMobileView(v)} className={cn('inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold', mobileView === v ? 'bg-card shadow-sm' : 'text-muted-foreground')}>
              {v === 'list' ? <List className="h-4 w-4" /> : <MapIcon className="h-4 w-4" />}{v === 'list' ? 'List' : 'Map'}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {[{ id: 'all' as const, label: 'All Skills' }, ...SKILLS].map((s) => {
            const Icon = s.id === 'all' ? null : SKILL_ICON[s.id];
            return (
              <button key={s.id} data-testid={`filter-skill-${s.id}`} onClick={() => setSkill(s.id)} className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition', skill === s.id ? 'border-primary bg-primary text-[#fffaf0]' : 'border-border bg-card hover:border-foreground/25')}>
                {Icon && <Icon className="h-3.5 w-3.5" />}{s.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3 xl:ml-auto">
          <label className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-[13px] font-semibold">
            <Switch data-testid="toggle-available-only" checked={availOnly} onCheckedChange={setAvailOnly} className="data-[state=checked]:bg-teal" />
            Available Now Only
          </label>
          <select data-testid="select-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-full border border-border bg-card px-3 py-2 text-[13px] font-semibold outline-none">
            <option value="nearest">Nearest</option>
            <option value="rated">Highest Rated</option>
            <option value="experienced">Most Experienced</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className={cn('space-y-3', mobileView === 'map' && 'hidden lg:block')}>
          {list.length === 0 && (
            <div className="card-kh grid place-items-center px-6 py-14 text-center">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-secondary"><Users className="h-6 w-6 text-muted-foreground" /></div>
              <div className="mt-3 font-display text-lg font-bold">No Heroes match, yet</div>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">Try switching off "Available Now Only" or pick another estate. Someone's always around.</p>
              <button onClick={() => { setAvailOnly(false); setSkill('all'); }} className="mt-4 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-[#fffaf0]">Clear filters</button>
            </div>
          )}
          {list.map(({ h, d }, i) => {
            const r = rankFor(h.helps);
            const topBadges = getTopBadgesForHero(h);
            const featuredSkill = SKILL_BADGES.find((b) => b.id === h.featuredBadge);
            const featuredAch = ACHIEVEMENTS.find((a) => a.id === h.featuredBadge);
            return (
              <motion.button
                layout
                key={h.id}
                data-testid={`card-hero-${h.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onMouseEnter={() => setFocusHeroId(h.id)}
                onFocus={() => setFocusHeroId(h.id)}
                onClick={() => { setFocusHeroId(h.id); openProfile(h.id); }}
                className={cn('card-kh flex w-full flex-col gap-3 p-4 text-left transition hover:-translate-y-0.5', focusHeroId === h.id && 'ring-2 ring-[hsl(354_74%_48%/0.5)]')}
              >
                <div className="flex items-start gap-3.5">
                  <HeroAvatar hero={h} size={64} ring />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-lg font-bold leading-tight">{h.name}</span>
                          <span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: `${r.color}16`, color: r.color }}>{r.name}</span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{h.block}</div>
                      </div>
                      <RankEmblem rank={r} size={30} />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
                      <span className="inline-flex items-center gap-1 font-semibold"><Star className="h-3.5 w-3.5 fill-[#e8a317] text-[#e8a317]" />{h.rating.toFixed(1)}</span>
                      <span className="text-muted-foreground">{h.helps} helped</span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground"><Footprints className="h-3 w-3" />{walkLabel(d)}</span>
                    </div>
                    <div className="mt-2">
                      <AvailabilityPill hero={h} className="px-2 py-0.5 text-[11px]" />
                    </div>
                  </div>
                </div>

                {/* Highlighted Skills */}
                <div className="flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-2.5">
                  {h.skills.map((s) => {
                    const SIcon = SKILL_ICON[s];
                    const isPrimary = s === h.primarySkill;
                    return (
                      <span
                        key={s}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                          isPrimary
                            ? 'bg-primary text-[#fffaf0]'
                            : 'bg-secondary text-foreground',
                        )}
                      >
                        <SIcon className="h-3 w-3" />
                        {skillLabel(s)}
                        <span className={cn('font-num', isPrimary ? 'text-[#fbe08a]' : 'text-muted-foreground')}>· {h.skillCounts[s]}</span>
                      </span>
                    );
                  })}
                </div>

                {/* Highlighted Badges & Achievements */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/55 px-3 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {topBadges.map((b) => (
                      <span
                        key={b.id}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border bg-card py-0.5 pl-1 pr-2.5 text-[11px] font-semibold shadow-2xs',
                          h.featuredBadge === b.id ? 'border-[#c08a1a]/60 bg-[#fbe08a]/15 text-[#6b4404]' : 'border-border text-foreground',
                        )}
                      >
                        <SkillBadgeArt badge={b} earned size={24} />
                        {b.name}
                        {h.featuredBadge === b.id && <Sparkles className="h-3 w-3 text-[#c08a1a]" />}
                      </span>
                    ))}
                    {featuredAch && !featuredSkill && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#c08a1a]/60 bg-[#fbe08a]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#6b4404]">
                        <Sparkles className="h-3 w-3 text-[#c08a1a]" />
                        {featuredAch.name}
                      </span>
                    )}
                  </div>
                  {h.achievements.length > 0 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                      <Award className="h-3.5 w-3.5 text-sgred" />
                      {h.achievements.length} {h.achievements.length === 1 ? 'achievement' : 'achievements'}
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
        <div className={cn('lg:sticky lg:top-24 lg:block lg:self-start', mobileView === 'list' && 'hidden')}>
          <MapView visibleHeroes={list.map((x) => x.h)} className="h-[calc(100dvh-180px)] min-h-[420px] rounded-2xl border border-border shadow-sm lg:h-[600px]" />
        </div>
      </div>
    </section>
  );
}

function Impact() {
  const { requests } = useStore();
  const live = requests.filter((r) => r.status === 'Completed').length;
  const stats = [
    { icon: HandHeart, value: `${157 + live}+`, label: 'Neighbours helped', tone: 'text-sgred bg-[hsl(354_74%_48%/0.08)]' },
    { icon: BadgeCheck, value: '43', label: 'Active Heroes', tone: 'text-teal bg-[hsl(177_62%_32%/0.08)]' },
    { icon: Building2, value: '3', label: 'Neighbourhoods', tone: 'text-foreground bg-secondary' },
    { icon: Percent, value: `${Math.round(((145 + live) / (157 + live)) * 100)}%`, label: 'Requests fulfilled', tone: 'text-leaf bg-[hsl(145_38%_42%/0.1)]' },
  ];
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">Kampong spirit, by the numbers</h2>
        <span className="rounded-full border border-dashed border-border px-3 py-1 text-xs font-semibold text-muted-foreground">Illustrative Demo Statistics</span>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className={cn('card-kh p-5', i === 0 && 'md:col-span-1')}>
            <span className={cn('grid h-10 w-10 place-items-center rounded-xl', s.tone)}><s.icon className="h-5 w-5" /></span>
            <div className="mt-4 font-num text-3xl font-bold sm:text-4xl" data-testid={`stat-${i}`}>{s.value}</div>
            <div className="text-sm text-muted-foreground">{s.label}</div>
          </motion.div>
        ))}
      </div>
      {live > 0 && <p className="mt-2 text-xs text-muted-foreground">Includes {live} help{live > 1 ? 's' : ''} completed in this demo session.</p>}
    </section>
  );
}

function SafetyStrip() {
  const { setGuidelinesOpen } = useStore();
  return (
    <section className="flex flex-col items-start gap-4 rounded-2xl border border-[hsl(354_74%_48%/0.2)] bg-[hsl(354_74%_48%/0.04)] p-5 sm:flex-row sm:items-center">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sgred text-[#fffaf0]"><ShieldAlert className="h-5 w-5" /></span>
      <div className="flex-1">
        <div className="font-semibold">Neighbours, not contractors</div>
        <p className="text-sm text-muted-foreground">No live wiring, no major plumbing, and never share passwords, OTPs or Singpass. Heroes guide, you type.</p>
      </div>
      <button data-testid="button-safety-guidelines" onClick={() => setGuidelinesOpen(true)} className="rounded-xl bg-card px-4 py-2.5 text-sm font-semibold shadow-sm ring-1 ring-border hover:bg-secondary">Read the guidelines</button>
    </section>
  );
}

export default function ResidentView() {
  return (
    <div className="space-y-12">
      <Welcome />
      <MyRequests />
      <Discovery />
      <Impact />
      <SafetyStrip />
    </div>
  );
}
