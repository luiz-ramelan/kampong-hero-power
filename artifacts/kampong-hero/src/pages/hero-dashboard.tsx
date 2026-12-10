import { useEffect, useState } from 'react';
import { format, formatDistanceToNow } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, Clock, Eye, Footprints, Inbox, MapPin, Plus, Power, Save, Sparkles, Star, Trash2, Trophy, Users, Wrench, Zap } from 'lucide-react';
import { useStore } from '@/lib/store';
import { ACHIEVEMENTS, ESTATE_CENTER, RANKS, SKILLS, SKILL_BADGES, distanceM, rankFor, skillLabel, walkLabel, type Hero, type HelpRequest, type SkillId } from '@/lib/data';
import { cn } from '@/lib/utils';
import { AchievementArt, AvailabilityPill, HeroAvatar, RankEmblem, RankProgress, SKILL_ICON, SkillBadgeArt, StatusPill, Stars } from '@/components/kh/visuals';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';

function HeroSelector() {
  const { heroes, activeHeroId, setActiveHero, requests } = useStore();
  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {heroes.map((h) => {
        const pending = requests.filter((r) => r.status === 'Open' && (r.heroId === h.id || (!r.heroId && h.skills.includes(r.skill) && !r.declinedBy.includes(h.id)))).length;
        const on = h.id === activeHeroId;
        return (
          <button key={h.id} data-testid={`button-hero-${h.id}`} onClick={() => setActiveHero(h.id)} className={cn('relative flex shrink-0 items-center gap-2 rounded-full border py-1 pl-1 pr-3.5 text-sm font-semibold transition', on ? 'border-primary bg-primary text-[#fffaf0]' : 'border-border bg-card hover:border-foreground/25')}>
            <HeroAvatar hero={h} size={30} />
            {h.name}
            {pending > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-sgred px-1 text-[11px] font-bold text-[#fffaf0]">{pending}</span>}
          </button>
        );
      })}
    </div>
  );
}

function Stat({ label, value, icon: Icon, accent }: { label: string; value: string | number; icon: typeof Star; accent: string }) {
  return (
    <div className="rounded-2xl bg-[#fffaf0]/[0.07] p-4">
      <Icon className={cn('h-4 w-4', accent)} />
      <motion.div key={String(value)} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mt-2 font-num text-2xl font-bold">{value}</motion.div>
      <div className="text-xs text-[#fffaf0]/60">{label}</div>
    </div>
  );
}

function Welcome({ hero, active }: { hero: Hero; active: number }) {
  const rank = rankFor(hero.helps);
  return (
    <section className="relative overflow-hidden rounded-[28px] bg-primary p-6 text-[#fffaf0] sm:p-8">
      <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full opacity-25" style={{ background: hero.color }} />
      <div className="relative flex flex-wrap items-center gap-5">
        <HeroAvatar hero={hero} size={72} />
        <div className="flex-1">
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl" data-testid="text-hero-greeting">Hello, {hero.name}!</h1>
          <p className="mt-1 text-[#fffaf0]/70">You're making your neighbourhood better, one fix at a time.</p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-[#fffaf0]/10 p-3 pr-5">
          <RankEmblem rank={rank} size={40} />
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#fffaf0]/60">Current rank</div>
            <div className="font-display text-lg font-bold" data-testid="text-hero-rank">{rank.name}</div>
          </div>
        </div>
      </div>
      <div className="relative mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        <Stat label="Neighbours helped" value={hero.helps} icon={Users} accent="text-[#ff8a96]" />
        <Stat label="Average rating" value={hero.rating.toFixed(2)} icon={Star} accent="text-[#fbe08a]" />
        <Stat label="Hero XP" value={hero.xp.toLocaleString()} icon={Zap} accent="text-[hsl(177_62%_55%)]" />
        <Stat label="Current rank" value={`${rank.idx + 1}/7`} icon={Trophy} accent="text-[#fbe08a]" />
        <Stat label="Active requests" value={active} icon={Inbox} accent="text-[#ff8a96]" />
      </div>
      <div className="relative mt-5 rounded-2xl bg-[#fffaf0] p-4 text-foreground"><RankProgress hero={hero} /></div>
    </section>
  );
}

function AvailabilityCard({ hero }: { hero: Hero }) {
  const { toggleOnline, updateSchedule } = useStore();
  const { toast } = useToast();
  const [until, setUntil] = useState(hero.until);
  const [lines, setLines] = useState<string[]>(hero.schedule);
  useEffect(() => { setUntil(hero.until); setLines(hero.schedule); }, [hero.id, hero.until, hero.schedule]);
  return (
    <section className="card-kh p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold">Availability</h3>
          <AvailabilityPill hero={hero} className="mt-1.5" />
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <Power className={cn('h-4 w-4', hero.online ? 'text-teal' : 'text-muted-foreground')} />
          {hero.online ? 'Online' : 'Offline'}
          <Switch data-testid="toggle-online" checked={hero.online} onCheckedChange={() => { toggleOnline(hero.id); toast({ title: hero.online ? 'You are now offline' : 'You are online', description: hero.online ? 'Rest well. Your map pin is greyed out.' : 'Your pin is pulsing on the neighbourhood map.' }); }} className="data-[state=checked]:bg-teal" />
        </label>
      </div>
      <div className="mt-4 space-y-2">
        <label className="block text-xs font-semibold text-muted-foreground">Available until (today)</label>
        <input data-testid="input-until" value={until} onChange={(e) => setUntil(e.target.value)} className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:border-teal" />
        <label className="block pt-2 text-xs font-semibold text-muted-foreground">Regular schedule</label>
        {lines.map((l, i) => (
          <div key={i} className="flex gap-2">
            <input data-testid={`input-schedule-${i}`} value={l} onChange={(e) => setLines(lines.map((x, j) => (j === i ? e.target.value : x)))} className="flex-1 rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:border-teal" />
            <button aria-label="Remove slot" onClick={() => setLines(lines.filter((_, j) => j !== i))} className="grid w-9 place-items-center rounded-lg border border-border text-muted-foreground hover:text-sgred"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <div className="flex gap-2 pt-1">
          <button data-testid="button-add-slot" onClick={() => setLines([...lines, 'Weekends · 10 AM – 4 PM'])} className="inline-flex items-center gap-1 rounded-lg border border-dashed border-border px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"><Plus className="h-3.5 w-3.5" />Add slot</button>
          <button data-testid="button-save-schedule" onClick={() => { updateSchedule(hero.id, until.trim() || hero.until, lines.map((l) => l.trim()).filter(Boolean)); toast({ title: 'Schedule saved', description: 'Residents can see your new hours right away.' }); }} className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-[#fffaf0]"><Save className="h-3.5 w-3.5" />Save</button>
        </div>
      </div>
    </section>
  );
}

function RequestCard({ r, hero }: { r: HelpRequest; hero: Hero }) {
  const { acceptRequest, declineRequest, completeRequest, cancelRequest } = useStore();
  const { toast } = useToast();
  const Icon = SKILL_ICON[r.skill];
  const dist = distanceM([hero.lat, hero.lng], ESTATE_CENTER[r.estate]);
  return (
    <motion.article layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} className="card-kh p-4" data-testid={`card-request-${r.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-secondary"><Icon className="h-4 w-4" /></span>{skillLabel(r.skill)}</div>
        <div className="flex items-center gap-2">
          <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-bold', r.urgency === 'Now' ? 'bg-sgred text-[#fffaf0]' : 'bg-secondary text-foreground')}>{r.urgency === 'Now' ? 'Urgent · Now' : r.urgency}</span>
          <StatusPill status={r.status} />
        </div>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed">{r.description}</p>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{r.block}</span>
        <span className="inline-flex items-center gap-1"><Footprints className="h-3 w-3" />{walkLabel(dist)}</span>
        <span>{r.mine ? 'Demo resident (you)' : r.residentName}</span>
        <span>{formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}</span>
        {r.heroId === hero.id && r.status === 'Open' && <span className="font-semibold text-sgred">Sent directly to you</span>}
      </div>
      {r.status === 'Open' && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button data-testid={`button-accept-${r.id}`} onClick={() => { acceptRequest(r.id, hero.id); toast({ title: 'Request accepted', description: `${r.mine ? 'The resident' : r.residentName} has been notified. Mark completed once done to earn XP.` }); }} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sgred px-4 py-2.5 text-sm font-bold text-[#fffaf0] transition hover:brightness-110 active:scale-[0.98]">
            <Check className="h-4 w-4" />Accept Request <span className="font-num text-[#fffaf0]/80">(+10 XP on completion)</span>
          </button>
          <button data-testid={`button-decline-${r.id}`} onClick={() => { declineRequest(r.id, hero.id); toast({ title: 'Request declined', description: 'Other nearby Heroes can still pick this up.' }); }} className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:bg-secondary">Decline</button>
        </div>
      )}
      {r.status === 'Accepted' && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button data-testid={`button-complete-${r.id}`} onClick={() => completeRequest(r.id)} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[hsl(145_38%_38%)] px-4 py-2.5 text-sm font-bold text-[#fffaf0] transition hover:brightness-110 active:scale-[0.98]">
            <CheckCircle2 className="h-4 w-4" />Mark as Completed
          </button>
          <button data-testid={`button-cancel-${r.id}`} onClick={() => cancelRequest(r.id)} className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:bg-secondary">Cancel</button>
        </div>
      )}
      {r.status === 'Completed' && (
        <div className="mt-3 flex items-center justify-between rounded-xl bg-[hsl(145_38%_42%/0.08)] px-3 py-2 text-sm">
          <span className="text-leaf">Completed {r.completedAt ? formatDistanceToNow(new Date(r.completedAt), { addSuffix: true }) : ''}</span>
          {r.review ? <Stars value={r.review.stars} size={13} /> : <span className="text-xs text-muted-foreground">Awaiting review</span>}
        </div>
      )}
    </motion.article>
  );
}

function Column({ title, hint, items, hero, empty }: { title: string; hint: string; items: HelpRequest[]; hero: Hero; empty: string }) {
  return (
    <div>
      <div className="mb-3 flex items-baseline gap-2">
        <h3 className="font-display text-lg font-bold">{title}</h3>
        <span className="font-num text-sm text-muted-foreground">{items.length}</span>
      </div>
      <p className="-mt-2 mb-3 text-xs text-muted-foreground">{hint}</p>
      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {items.map((r) => <RequestCard key={r.id} r={r} hero={hero} />)}
        </AnimatePresence>
        {items.length === 0 && <div className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">{empty}</div>}
      </div>
    </div>
  );
}

function RequestsTab({ hero }: { hero: Hero }) {
  const { requests } = useStore();
  const incoming = requests.filter((r) => r.status === 'Open' && (r.heroId === hero.id || (!r.heroId && hero.skills.includes(r.skill) && !r.declinedBy.includes(hero.id))));
  const active = requests.filter((r) => r.status === 'Accepted' && r.heroId === hero.id);
  const done = requests.filter((r) => r.status === 'Completed' && r.heroId === hero.id);
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Column title="Incoming" hint="Neighbours looking for your skills" items={incoming} hero={hero} empty="No new requests. Kopi break while waiting?" />
      <Column title="In progress" hint="Accepted. Mark done when fixed." items={active} hero={hero} empty="Nothing in progress. Accept a request to get started." />
      <Column title="Completed history" hint="Completed in this demo session" items={done} hero={hero} empty="Your completed helps will show up here." />
    </div>
  );
}

function AchievementsTab({ hero }: { hero: Hero }) {
  const { setFeatured, ledger } = useStore();
  const { toast } = useToast();
  const rank = rankFor(hero.helps);
  const earnedSkill = SKILL_BADGES.filter((b) => hero.skillCounts[b.skill] >= b.min);
  const myLedger = ledger.filter((t) => t.heroId === hero.id);
  return (
    <div className="space-y-8">
      <section className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
        <div className="card-kh p-6">
          <div className="flex items-center gap-4">
            <div className="kh-float"><RankEmblem rank={rank} size={72} /></div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Hero progress</div>
              <div className="font-display text-2xl font-bold" style={{ color: rank.color }}>{rank.name}</div>
              <p className="text-sm text-muted-foreground">{rank.desc}</p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-secondary p-3"><div className="font-num text-2xl font-bold">{hero.xp.toLocaleString()}</div><div className="text-xs text-muted-foreground">Total XP</div></div>
            <div className="rounded-xl bg-secondary p-3"><div className="font-num text-2xl font-bold">{hero.helps}</div><div className="text-xs text-muted-foreground">Completed helps</div></div>
          </div>
          <div className="mt-5"><RankProgress hero={hero} /></div>
        </div>
        <div className="card-kh p-6">
          <h3 className="mb-4 font-display text-lg font-bold">The seven ranks</h3>
          <ol className="space-y-1.5">
            {RANKS.map((r) => {
              const reached = hero.helps >= r.min;
              const current = r.idx === rank.idx;
              return (
                <li key={r.name} className={cn('flex items-center gap-3 rounded-xl px-2.5 py-2', current && 'bg-secondary')}>
                  <RankEmblem rank={r} size={28} locked={!reached} />
                  <div className="min-w-0 flex-1">
                    <div className={cn('text-sm font-semibold', !reached && 'text-muted-foreground')}>{r.name}{current && <span className="ml-2 rounded-full bg-sgred px-2 py-0.5 text-[10px] font-bold uppercase text-[#fffaf0]">You</span>}</div>
                    <div className="truncate text-xs text-muted-foreground">{r.desc}</div>
                  </div>
                  <div className="text-right text-xs text-muted-foreground"><div className="font-num font-semibold text-foreground">{r.min}{r.idx === 6 ? '+' : ''} helps</div><div className="font-num">{r.xp.toLocaleString()} XP</div></div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="card-kh p-6">
        <div className="mb-1 flex items-center gap-2"><Sparkles className="h-4 w-4 text-[#c08a1a]" /><h3 className="font-display text-lg font-bold">Featured badge</h3></div>
        <p className="mb-4 text-sm text-muted-foreground">Pick the badge neighbours see first on your profile.</p>
        <div className="flex flex-wrap gap-3">
          {earnedSkill.map((b) => (
            <button key={b.id} data-testid={`button-feature-${b.id}`} onClick={() => { setFeatured(hero.id, b.id); toast({ title: `${b.name} is now featured` }); }} className={cn('rounded-2xl border-2 p-3 transition', hero.featuredBadge === b.id ? 'border-[#c08a1a] bg-[#fbe08a]/15' : 'border-transparent hover:border-border')}>
              <SkillBadgeArt badge={b} earned size={50} showName />
            </button>
          ))}
          {hero.achievements.map((a) => (
            <button key={a} data-testid={`button-feature-${a}`} onClick={() => { setFeatured(hero.id, a); toast({ title: `${ACHIEVEMENTS.find((x) => x.id === a)?.name} is now featured` }); }} className={cn('flex flex-col items-center gap-1.5 rounded-2xl border-2 p-3 transition', hero.featuredBadge === a ? 'border-[#c08a1a] bg-[#fbe08a]/15' : 'border-transparent hover:border-border')}>
              <AchievementArt id={a} earned size={50} />
              <span className="max-w-[90px] text-center text-[13px] font-semibold leading-tight">{ACHIEVEMENTS.find((x) => x.id === a)?.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-1 font-display text-xl font-bold">Skill collection</h3>
        <p className="mb-4 text-sm text-muted-foreground">{earnedSkill.length} of 15 earned. Bronze at 1 task, Silver at 5, Gold at 15.</p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {SKILLS.map((s) => {
            const n = hero.skillCounts[s.id];
            const Icon = SKILL_ICON[s.id];
            const next = SKILL_BADGES.find((b) => b.skill === s.id && n < b.min);
            return (
              <div key={s.id} className="card-kh p-4">
                <div className="flex items-center gap-2 text-sm font-semibold"><Icon className="h-4 w-4" />{s.label}<span className="ml-auto font-num text-muted-foreground">{n}</span></div>
                <div className="my-4 flex justify-between">
                  {SKILL_BADGES.filter((b) => b.skill === s.id).map((b) => <SkillBadgeArt key={b.id} badge={b} earned={n >= b.min} size={44} />)}
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-teal transition-[width] duration-700" style={{ width: `${Math.min(100, (n / 15) * 100)}%` }} /></div>
                <div className="mt-1.5 text-xs text-muted-foreground">{next ? `${next.min - n} more to ${next.name}` : 'Full set collected'}</div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="mb-1 font-display text-xl font-bold">Special achievements</h3>
        <p className="mb-4 text-sm text-muted-foreground">{hero.achievements.length} of 10 unlocked · +20 XP each</p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {ACHIEVEMENTS.map((a) => {
            const earned = hero.achievements.includes(a.id);
            const p = Math.min(a.progress(hero), a.target);
            return (
              <div key={a.id} className={cn('card-kh flex flex-col items-center p-4 text-center', !earned && 'bg-secondary/40')}>
                <AchievementArt id={a.id} earned={earned} size={56} />
                <div className={cn('mt-3 text-sm font-semibold', !earned && 'text-muted-foreground')}>{a.name}</div>
                <div className="mt-0.5 text-xs leading-snug text-muted-foreground">{a.req}</div>
                <div className="mt-auto w-full pt-3">
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className={cn('h-full rounded-full', earned ? 'bg-[#c08a1a]' : 'bg-teal')} style={{ width: `${(p / a.target) * 100}%` }} /></div>
                  <div className="mt-1 font-num text-[11px] text-muted-foreground">{earned ? 'Unlocked' : `${p} / ${a.target}`}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="card-kh p-5">
          <h3 className="mb-3 font-display text-lg font-bold">XP ledger</h3>
          {myLedger.length === 0 ? (
            <p className="rounded-xl bg-secondary px-4 py-6 text-center text-sm text-muted-foreground">No XP earned in this demo session yet. Complete a request to see your breakdown.</p>
          ) : (
            <ul className="divide-y divide-border">
              {myLedger.slice(0, 15).map((t) => (
                <li key={t.id} className="flex items-center justify-between py-2.5 text-sm" data-testid={`ledger-${t.id}`}>
                  <div><div className="font-medium">{t.reason}</div><div className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(t.at), { addSuffix: true })}</div></div>
                  <span className="font-num font-bold text-teal">+{t.amount}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card-kh p-5">
          <h3 className="mb-3 font-display text-lg font-bold">Rank-up history</h3>
          <ol className="relative space-y-3 border-l-2 border-border pl-4">
            {[...hero.rankHistory].reverse().map((h, i) => (
              <li key={h.rank + i} className="relative">
                <span className="absolute -left-[23px] top-1 h-3 w-3 rounded-full border-2 border-card" style={{ background: RANKS.find((r) => r.name === h.rank)?.color }} />
                <div className="text-sm font-semibold">{h.rank}</div>
                <div className="text-xs text-muted-foreground">{format(new Date(h.at), 'd MMM yyyy')}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}

function PortfolioTab({ hero }: { hero: Hero }) {
  const { addPortfolio, openProfile } = useStore();
  const { toast } = useToast();
  const blank = { title: '', skill: hero.primarySkill as SkillId, problem: '', solution: '', before: '', after: '', thanks: '', thanksFrom: '' };
  const [f, setF] = useState(blank);
  useEffect(() => { setF({ ...blank, skill: hero.primarySkill }); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hero.id]);
  const valid = f.title.trim() && f.problem.trim() && f.solution.trim();
  const earned = SKILL_BADGES.filter((b) => hero.skillCounts[b.skill] >= b.min);
  const field = (k: keyof typeof f, label: string, ph: string, area?: boolean) => (
    <div className={area ? 'sm:col-span-2' : ''}>
      <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">{label}</label>
      {area ? (
        <textarea data-testid={`input-pf-${k}`} rows={2} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} placeholder={ph} className="w-full resize-none rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:border-teal" />
      ) : (
        <input data-testid={`input-pf-${k}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} placeholder={ph} className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:border-teal" />
      )}
    </div>
  );
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <section className="card-kh p-6">
        <h3 className="font-display text-lg font-bold">Add a fix to your portfolio</h3>
        <p className="mb-4 text-sm text-muted-foreground">Shows up on your public profile immediately.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {field('title', 'Title', 'Shower head low pressure')}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">Skill category</label>
            <select data-testid="select-pf-skill" value={f.skill} onChange={(e) => setF({ ...f, skill: e.target.value as SkillId })} className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none">
              {SKILLS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          {field('problem', 'Problem', 'What was wrong?', true)}
          {field('solution', 'Solution', 'What did you do?', true)}
          {field('before', 'Before tag', 'Weak trickle')}
          {field('after', 'After tag', 'Strong spray')}
          {field('thanks', 'Neighbour thank-you (simulated)', 'Thank you so much!', true)}
          {field('thanksFrom', 'From', 'Mdm Ong, Blk 119')}
        </div>
        <button data-testid="button-add-portfolio" disabled={!valid} onClick={() => {
          addPortfolio(hero.id, { ...f, before: f.before || 'Broken', after: f.after || 'Fixed', thanks: f.thanks || 'Thank you!', thanksFrom: f.thanksFrom || 'A neighbour' });
          setF({ ...blank, skill: hero.primarySkill });
          toast({ title: 'Added to your portfolio', description: 'Neighbours can see it on your profile now.' });
        }} className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-sgred px-4 py-2.5 text-sm font-bold text-[#fffaf0] disabled:opacity-40"><Plus className="h-4 w-4" />Add to portfolio</button>
      </section>
      <section className="space-y-5">
        <div className="card-kh p-5">
          <h3 className="mb-3 font-display text-lg font-bold">Earned skill badges</h3>
          <div className="flex flex-wrap gap-4">{earned.map((b) => <SkillBadgeArt key={b.id} badge={b} earned size={50} showName />)}</div>
        </div>
        <div className="card-kh p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">Portfolio ({hero.portfolio.length})</h3>
            <button data-testid="button-preview-profile" onClick={() => openProfile(hero.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-teal"><Eye className="h-3.5 w-3.5" />Preview public profile</button>
          </div>
          <ul className="space-y-2">
            {hero.portfolio.map((p) => {
              const Icon = SKILL_ICON[p.skill];
              return <li key={p.id} className="flex items-center gap-2.5 rounded-xl bg-secondary/70 px-3 py-2.5 text-sm"><Icon className="h-4 w-4 text-muted-foreground" /><span className="flex-1 font-medium">{p.title}</span><span className="text-xs text-leaf">{p.after}</span></li>;
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}

type Tab = 'requests' | 'achievements' | 'portfolio';

export default function HeroDashboard() {
  const { heroes, activeHeroId, requests } = useStore();
  const [tab, setTab] = useState<Tab>('requests');
  const hero = heroes.find((h) => h.id === activeHeroId) ?? heroes[0];
  const active = requests.filter((r) => r.status === 'Accepted' && r.heroId === hero.id).length;
  const incoming = requests.filter((r) => r.status === 'Open' && (r.heroId === hero.id || (!r.heroId && hero.skills.includes(r.skill) && !r.declinedBy.includes(hero.id)))).length;
  const tabs: { id: Tab; label: string; icon: typeof Wrench; count?: number }[] = [
    { id: 'requests', label: 'Requests', icon: Inbox, count: incoming + active },
    { id: 'achievements', label: 'My Achievements', icon: Trophy },
    { id: 'portfolio', label: 'My Skills & Portfolio', icon: Wrench },
  ];
  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground"><Clock className="h-3.5 w-3.5" />Viewing dashboard as</div>
        <HeroSelector />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <Welcome hero={hero} active={active} />
        <AvailabilityCard hero={hero} />
      </div>
      <div className="sticky top-[66px] z-20 -mx-3 bg-background/90 px-3 py-2 backdrop-blur sm:mx-0 sm:px-0">
        <div className="flex gap-1 overflow-x-auto rounded-2xl bg-secondary p-1">
          {tabs.map((t) => (
            <button key={t.id} data-testid={`tab-${t.id}`} onClick={() => setTab(t.id)} className={cn('relative inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition', tab === t.id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}>
              {tab === t.id && <motion.span layoutId="hero-tab" className="absolute inset-0 -z-0 rounded-xl bg-card shadow-sm" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <t.icon className="relative h-4 w-4" />
              <span className="relative">{t.label}</span>
              {!!t.count && <span className="relative grid h-5 min-w-5 place-items-center rounded-full bg-sgred px-1 text-[11px] font-bold text-[#fffaf0]">{t.count}</span>}
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab + hero.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
          {tab === 'requests' && <RequestsTab hero={hero} />}
          {tab === 'achievements' && <AchievementsTab hero={hero} />}
          {tab === 'portfolio' && <PortfolioTab hero={hero} />}
        </motion.div>
      </AnimatePresence>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Zap className="h-3 w-3" />XP is credited when a request is marked Completed, never just for accepting.</p>
    </div>
  );
}
