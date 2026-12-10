import { format } from 'date-fns';
import { ArrowRight, CalendarClock, Clock, Footprints, HeartHandshake, MapPin, Quote, Sparkles, Star, Users } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { useStore } from '@/lib/store';
import { ACHIEVEMENTS, ESTATE_CENTER, SKILL_BADGES, distanceM, rankFor, skillLabel, walkLabel } from '@/lib/data';
import { AchievementArt, AvailabilityPill, HeroAvatar, RankEmblem, RankProgress, SKILL_ICON, SingpassDemo, SkillBadgeArt, Stars } from './visuals';

export function HeroProfileSheet() {
  const { profileHeroId, openProfile, heroes, estate, openWizard, setFocusHeroId } = useStore();
  const hero = heroes.find((h) => h.id === profileHeroId);
  return (
    <Sheet open={!!hero} onOpenChange={(o) => !o && openProfile(null)}>
      <SheetContent side="right" className="w-full overflow-y-auto border-l-0 bg-background p-0 sm:max-w-[520px]">
        {hero && (() => {
          const rank = rankFor(hero.helps);
          const earnedBadges = SKILL_BADGES.filter((b) => hero.skillCounts[b.skill] >= b.min);
          const featuredSkill = SKILL_BADGES.find((b) => b.id === hero.featuredBadge);
          const featuredAch = ACHIEVEMENTS.find((a) => a.id === hero.featuredBadge);
          const dist = distanceM(ESTATE_CENTER[estate], [hero.lat, hero.lng]);
          return (
            <div data-testid={`profile-${hero.id}`}>
              <div className="relative overflow-hidden px-6 pb-5 pt-8" style={{ background: `linear-gradient(160deg, ${hero.color}18, transparent 70%)` }}>
                <div className="tile-bg absolute inset-0 opacity-60" />
                <div className="relative flex items-start gap-4">
                  <HeroAvatar hero={hero} size={76} ring />
                  <div className="min-w-0 flex-1 pr-6">
                    <SheetTitle className="font-display text-[28px] font-bold leading-tight">{hero.name}</SheetTitle>
                    <SheetDescription className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{hero.block}, {hero.estate}</SheetDescription>
                    <div className="mt-2 flex flex-wrap gap-1.5"><SingpassDemo /></div>
                  </div>
                </div>
                <p className="relative mt-4 text-[15px] leading-relaxed text-foreground/80">{hero.bio}</p>
                <div className="relative mt-3 flex flex-wrap items-center gap-2">
                  <AvailabilityPill hero={hero} />
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground"><Footprints className="h-3.5 w-3.5" />{walkLabel(dist)}</span>
                </div>
              </div>

              <div className="space-y-6 px-6 pb-28">
                <section className="card-kh grid grid-cols-3 divide-x divide-border p-0">
                  <div className="p-3.5 text-center">
                    <div className="flex items-center justify-center gap-1 font-num text-xl font-bold"><Star className="h-4 w-4 fill-[#e8a317] text-[#e8a317]" />{hero.rating.toFixed(1)}</div>
                    <div className="text-xs text-muted-foreground">{hero.reviewCount} reviews</div>
                  </div>
                  <div className="p-3.5 text-center">
                    <div className="font-num text-xl font-bold" data-testid="text-profile-helps">{hero.helps}</div>
                    <div className="text-xs text-muted-foreground">neighbours helped</div>
                  </div>
                  <div className="p-3.5 text-center">
                    <div className="font-num text-xl font-bold">{hero.xp.toLocaleString()}</div>
                    <div className="text-xs text-muted-foreground">Hero XP</div>
                  </div>
                </section>

                <section className="card-kh flex items-center gap-4 p-4">
                  <RankEmblem rank={rank} size={48} />
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-lg font-bold" style={{ color: rank.color }}>{rank.name}</div>
                    <div className="mb-2 text-xs text-muted-foreground">{rank.desc}</div>
                    <RankProgress hero={hero} compact />
                  </div>
                </section>

                <section>
                  <h3 className="mb-3 font-display text-lg font-bold">Skills & badges</h3>
                  {(featuredSkill || featuredAch) && (
                    <div className="mb-3 flex items-center gap-4 rounded-2xl border border-[#c08a1a]/30 bg-[#fbe08a]/15 p-4">
                      {featuredSkill ? <SkillBadgeArt badge={featuredSkill} earned size={60} /> : <AchievementArt id={featuredAch!.id} earned size={60} />}
                      <div>
                        <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#7a5208]"><Sparkles className="h-3 w-3" />Featured badge</div>
                        <div className="font-display text-lg font-bold">{featuredSkill?.name ?? featuredAch?.name}</div>
                        <div className="text-xs text-muted-foreground">{featuredSkill ? `${featuredSkill.tier} · ${skillLabel(featuredSkill.skill)}` : featuredAch?.req}</div>
                      </div>
                    </div>
                  )}
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {hero.skills.map((s) => {
                      const Icon = SKILL_ICON[s];
                      return <span key={s} className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[13px] font-medium"><Icon className="h-3.5 w-3.5" />{skillLabel(s)} · {hero.skillCounts[s]}</span>;
                    })}
                  </div>
                  <div className="flex flex-wrap gap-4">
                    {earnedBadges.map((b) => <SkillBadgeArt key={b.id} badge={b} earned size={52} showName />)}
                  </div>
                  {hero.achievements.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {hero.achievements.map((a) => (
                        <span key={a} className="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 text-[13px] font-medium">
                          <AchievementArt id={a} earned size={26} />{ACHIEVEMENTS.find((x) => x.id === a)?.name}
                        </span>
                      ))}
                    </div>
                  )}
                </section>

                <section>
                  <h3 className="mb-3 font-display text-lg font-bold">When to find {hero.name.split(' ').pop()}</h3>
                  <ul className="space-y-2">
                    {hero.online && <li className="flex items-center gap-2.5 rounded-xl bg-[hsl(177_62%_32%/0.08)] px-3.5 py-2.5 text-sm font-semibold text-teal"><Clock className="h-4 w-4" />Available Now · Until {hero.until}</li>}
                    {hero.schedule.map((s) => <li key={s} className="flex items-center gap-2.5 rounded-xl bg-secondary px-3.5 py-2.5 text-sm"><CalendarClock className="h-4 w-4 text-muted-foreground" />{s}</li>)}
                  </ul>
                </section>

                <section>
                  <h3 className="mb-3 font-display text-lg font-bold">Recent fixes</h3>
                  <div className="space-y-3">
                    {hero.portfolio.slice(0, 3).map((p) => {
                      const Icon = SKILL_ICON[p.skill];
                      return (
                        <article key={p.id} className="card-kh p-4" data-testid={`portfolio-${p.id}`}>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <div className="font-semibold">{p.title}</div>
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium"><Icon className="h-3 w-3" />{skillLabel(p.skill)}</span>
                          </div>
                          <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">Problem:</span> {p.problem}</p>
                          <p className="mt-1 text-sm text-muted-foreground"><span className="font-semibold text-foreground">Fix:</span> {p.solution}</p>
                          <div className="mt-3 flex items-center gap-2 text-xs font-semibold">
                            <span className="rounded-md bg-[hsl(354_74%_48%/0.1)] px-2 py-1 text-sgred">Before · {p.before}</span>
                            <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                            <span className="rounded-md bg-[hsl(145_38%_42%/0.14)] px-2 py-1 text-leaf">After · {p.after}</span>
                          </div>
                          <blockquote className="mt-3 flex gap-2 border-t border-dashed pt-3 text-sm italic text-foreground/80">
                            <Quote className="h-4 w-4 shrink-0 text-teal" />
                            <span>{p.thanks} <span className="not-italic text-muted-foreground">— {p.thanksFrom}</span></span>
                          </blockquote>
                        </article>
                      );
                    })}
                  </div>
                </section>

                <section>
                  <h3 className="mb-3 font-display text-lg font-bold">What neighbours say</h3>
                  <div className="space-y-2.5">
                    {hero.reviews.slice(0, 6).map((r) => (
                      <div key={r.id} className="rounded-xl bg-secondary/70 p-3.5">
                        <div className="flex items-center justify-between">
                          <Stars value={r.stars} size={13} />
                          <span className="text-[11px] text-muted-foreground">{format(new Date(r.date), 'd MMM yyyy')}</span>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed">{r.note}</p>
                        <div className="mt-1 text-xs font-medium text-muted-foreground">{r.author}</div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <div className="fixed bottom-0 right-0 z-10 w-full border-t bg-background/95 p-4 backdrop-blur sm:max-w-[520px]">
                <div className="flex gap-2">
                  <button data-testid="button-view-other-heroes" onClick={() => { setFocusHeroId(null); openProfile(null); document.getElementById('discover')?.scrollIntoView({ behavior: 'smooth' }); }} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 py-3 text-sm font-semibold transition hover:bg-secondary">
                    <Users className="h-4 w-4" /> Other nearby Heroes
                  </button>
                  <button data-testid="button-request-this-hero" onClick={() => { openProfile(null); openWizard({ heroId: hero.id, skill: hero.primarySkill }); }} className="inline-flex flex-[1.3] items-center justify-center gap-1.5 rounded-xl bg-sgred px-3 py-3 text-sm font-semibold text-[#fffaf0] shadow-[0_8px_20px_-8px_hsl(354_74%_48%/0.7)] transition hover:brightness-110 active:scale-[0.98]">
                    <HeartHandshake className="h-4 w-4" /> Request This Hero
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </SheetContent>
    </Sheet>
  );
}
