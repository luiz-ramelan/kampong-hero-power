import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, CheckCircle2, Footprints, Search, Send, Star } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useStore } from '@/lib/store';
import { ESTATES, ESTATE_CENTER, SKILLS, distanceM, rankFor, skillLabel, walkLabel, type Estate, type SkillId, type Urgency } from '@/lib/data';
import { cn } from '@/lib/utils';
import { AvailabilityPill, HeroAvatar, RankEmblem, SKILL_ICON } from './visuals';

const DEFAULT_BLOCK: Record<Estate, string> = {
  Bishan: 'Blk 121 Bishan St 12',
  'Toa Payoh': 'Blk 172 Toa Payoh Lorong 1',
  'Ang Mo Kio': 'Blk 418 Ang Mo Kio Ave 10',
};
const URGENCIES: { id: Urgency; hint: string }[] = [
  { id: 'Now', hint: 'Within the hour' },
  { id: 'Today', hint: 'Before bedtime' },
  { id: 'This Weekend', hint: 'Sat or Sun' },
];

type Step = 'form' | 'matching' | 'results' | 'sent';

export function RequestWizard() {
  const { wizard, closeWizard, heroes, estate: estateFilter, createRequest, setFocusHeroId } = useStore();
  const [step, setStep] = useState<Step>('form');
  const [skill, setSkill] = useState<SkillId>('plumbing');
  const [desc, setDesc] = useState('');
  const [urgency, setUrgency] = useState<Urgency>('Now');
  const [estate, setEstate] = useState<Estate>('Bishan');
  const [block, setBlock] = useState(DEFAULT_BLOCK.Bishan);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState('');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!wizard.open) {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    const pre = wizard.heroId ? heroes.find((h) => h.id === wizard.heroId) : undefined;
    const e: Estate = estateFilter === 'All' ? pre?.estate ?? 'Bishan' : estateFilter;
    setStep('form');
    setSkill(wizard.skill ?? 'plumbing');
    setDesc('');
    setUrgency('Now');
    setEstate(e);
    setBlock(DEFAULT_BLOCK[e]);
    setSelected(wizard.heroId ?? null);
    setError('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wizard.open]);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  const preHero = heroes.find((h) => h.id === wizard.heroId);

  const matches = useMemo(() => {
    const c = ESTATE_CENTER[estate];
    const list = heroes
      .filter((h) => h.skills.includes(skill) || h.id === wizard.heroId)
      .map((h) => ({ h, d: distanceM(c, [h.lat, h.lng]) }))
      .sort((a, b) => {
        if (a.h.id === wizard.heroId) return -1;
        if (b.h.id === wizard.heroId) return 1;
        if (a.h.online !== b.h.online) return a.h.online ? -1 : 1;
        return a.d - b.d;
      });
    return list;
  }, [heroes, skill, estate, wizard.heroId]);

  const findMatch = () => {
    if (desc.trim().length < 8) { setError('Tell your neighbour a bit more (at least 8 characters).'); return; }
    if (!block.trim()) { setError('Which block are you at?'); return; }
    setError('');
    setStep('matching');
    if (timerRef.current) window.clearTimeout(timerRef.current);
    const defaultPick = matches.find((m) => m.h.id === selected)?.h.id
      ?? matches.find((m) => m.h.online)?.h.id
      ?? matches[0]?.h.id
      ?? null;
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setSelected(defaultPick);
      setStep('results');
    }, 900);
  };

  const send = () => {
    if (!selected) return;
    createRequest({ skill, description: desc.trim(), urgency, block: block.trim(), estate, heroId: selected });
    setFocusHeroId(selected);
    setStep('sent');
  };

  const selHero = heroes.find((h) => h.id === selected);

  return (
    <Dialog open={wizard.open} onOpenChange={(o) => !o && closeWizard()}>
      <DialogContent className="max-h-[92dvh] max-w-xl overflow-y-auto rounded-3xl p-0">
        <div className="border-b px-6 pb-4 pt-6">
          <div className="mb-3 flex gap-1.5">
            {(['form', 'results', 'sent'] as const).map((s, i) => {
              const idx = step === 'form' ? 0 : step === 'sent' ? 2 : 1;
              return <span key={s} className={cn('h-1.5 flex-1 rounded-full transition-colors duration-500', i <= idx ? 'bg-sgred' : 'bg-muted')} />;
            })}
          </div>
          <DialogTitle className="font-display text-2xl font-bold">
            {step === 'form' && (preHero ? `Request ${preHero.name}` : 'What can your neighbours help with?')}
            {(step === 'matching' || step === 'results') && 'Your Kampong Heroes'}
            {step === 'sent' && 'Request sent!'}
          </DialogTitle>
          <DialogDescription className="mt-1">
            {step === 'form' && 'Three quick questions. No payment, no login, just neighbours.'}
            {step === 'matching' && 'Checking who is around your block...'}
            {step === 'results' && `${matches.length} ${matches.length === 1 ? 'Hero' : 'Heroes'} near ${estate} can help with ${skillLabel(skill)}.`}
            {step === 'sent' && 'Your Hero has been notified.'}
          </DialogDescription>
        </div>

        <AnimatePresence mode="wait">
          {step === 'form' && (
            <motion.div key="form" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold">Skill needed</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {SKILLS.map((s) => {
                    const Icon = SKILL_ICON[s.id];
                    return (
                      <button key={s.id} data-testid={`button-skill-${s.id}`} onClick={() => setSkill(s.id)} className={cn('flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-left text-sm font-semibold transition', skill === s.id ? 'border-sgred bg-[hsl(354_74%_48%/0.05)] text-foreground' : 'border-border bg-card text-muted-foreground hover:border-foreground/20')}>
                        <Icon className={cn('h-4 w-4 shrink-0', skill === s.id && 'text-sgred')} />{s.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label htmlFor="desc" className="mb-2 block text-sm font-semibold">What do you need help with?</label>
                <textarea id="desc" data-testid="input-description" value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} placeholder="My kitchen tap keeps leaking. Need someone to take a look." className="w-full resize-none rounded-xl border border-input bg-card px-3.5 py-3 text-[15px] outline-none transition focus:border-teal focus:ring-4 focus:ring-[hsl(177_62%_32%/0.12)]" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold">When do you need help?</label>
                <div className="grid grid-cols-3 gap-2">
                  {URGENCIES.map((u) => (
                    <button key={u.id} data-testid={`button-urgency-${u.id}`} onClick={() => setUrgency(u.id)} className={cn('rounded-xl border-2 px-3 py-2.5 text-left transition', urgency === u.id ? 'border-primary bg-primary text-[#fffaf0]' : 'border-border bg-card hover:border-foreground/20')}>
                      <div className="text-sm font-bold">{u.id}</div>
                      <div className={cn('text-xs', urgency === u.id ? 'text-[#fffaf0]/70' : 'text-muted-foreground')}>{u.hint}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr]">
                <div>
                  <label htmlFor="estate" className="mb-2 block text-sm font-semibold">Estate</label>
                  <select id="estate" data-testid="select-estate" value={estate} onChange={(e) => { const v = e.target.value as Estate; setEstate(v); setBlock(DEFAULT_BLOCK[v]); }} className="w-full rounded-xl border border-input bg-card px-3 py-3 text-[15px] outline-none focus:border-teal">
                    {ESTATES.map((e) => <option key={e} value={e}>{e}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="block" className="mb-2 block text-sm font-semibold">Block / street</label>
                  <input id="block" data-testid="input-block" value={block} onChange={(e) => setBlock(e.target.value)} className="w-full rounded-xl border border-input bg-card px-3.5 py-3 text-[15px] outline-none focus:border-teal" />
                </div>
              </div>
              {error && <p className="text-sm font-medium text-sgred" data-testid="text-form-error">{error}</p>}
              <button data-testid="button-find-hero" onClick={findMatch} className="flex w-full items-center justify-center gap-2 rounded-xl bg-sgred py-3.5 text-[15px] font-bold text-[#fffaf0] shadow-[0_10px_24px_-10px_hsl(354_74%_48%/0.8)] transition hover:brightness-110 active:scale-[0.99]">
                <Search className="h-4 w-4" /> {preHero ? `Continue with ${preHero.name}` : 'Find My Kampong Hero'}
              </button>
            </motion.div>
          )}

          {step === 'matching' && (
            <motion.div key="matching" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid place-items-center px-6 py-16">
              <div className="relative h-28 w-28">
                {[0, 1, 2].map((i) => (
                  <motion.span key={i} className="absolute inset-0 rounded-full border-2 border-teal" initial={{ scale: 0.3, opacity: 0.8 }} animate={{ scale: 1.3, opacity: 0 }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.3 }} />
                ))}
                <div className="absolute inset-8 grid place-items-center rounded-full bg-teal text-[#fffaf0]">
                  {(() => { const Icon = SKILL_ICON[skill]; return <Icon className="h-6 w-6" />; })()}
                </div>
              </div>
              <p className="mt-6 text-sm font-medium text-muted-foreground">Knocking on doors around {block}...</p>
            </motion.div>
          )}

          {step === 'results' && (
            <motion.div key="results" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-6">
              <div className="space-y-2.5">
                {matches.length === 0 && <div className="rounded-xl bg-secondary p-6 text-center text-sm text-muted-foreground">No Heroes with this skill yet. Try another category.</div>}
                {matches.map(({ h, d }, i) => {
                  const r = rankFor(h.helps);
                  const on = selected === h.id;
                  return (
                    <motion.button key={h.id} data-testid={`button-select-hero-${h.id}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} onClick={() => setSelected(h.id)} className={cn('flex w-full items-center gap-3 rounded-2xl border-2 bg-card p-3 text-left transition', on ? 'border-sgred shadow-[0_8px_24px_-14px_hsl(354_74%_48%/0.6)]' : 'border-border hover:border-foreground/20')}>
                      <HeroAvatar hero={h} size={48} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{h.name}</span>
                          {h.id === wizard.heroId && <span className="rounded-full bg-sgred px-2 py-0.5 text-[10px] font-bold uppercase text-[#fffaf0]">Your pick</span>}
                          {i === 0 && h.id !== wizard.heroId && h.online && <span className="rounded-full bg-teal px-2 py-0.5 text-[10px] font-bold uppercase text-[#fffaf0]">Best match</span>}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-0.5 font-semibold text-foreground"><Star className="h-3 w-3 fill-[#e8a317] text-[#e8a317]" />{h.rating.toFixed(1)}</span>
                          <span className="inline-flex items-center gap-1"><Footprints className="h-3 w-3" />{walkLabel(d)}</span>
                          <span style={{ color: r.color }} className="font-semibold">{r.name}</span>
                        </div>
                        <AvailabilityPill hero={h} className="mt-1.5 px-2 py-0.5 text-[11px]" />
                      </div>
                      <div className="hidden sm:block"><RankEmblem rank={r} size={30} /></div>
                      <span className={cn('grid h-6 w-6 shrink-0 place-items-center rounded-full border-2', on ? 'border-sgred bg-sgred text-[#fffaf0]' : 'border-border')}>{on && <Check className="h-3.5 w-3.5" />}</span>
                    </motion.button>
                  );
                })}
              </div>
              <div className="mt-5 flex gap-2">
                <button data-testid="button-back" onClick={() => setStep('form')} className="inline-flex items-center gap-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold hover:bg-secondary"><ArrowLeft className="h-4 w-4" />Edit</button>
                <button data-testid="button-send-request" disabled={!selected} onClick={send} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-sgred py-3 text-[15px] font-bold text-[#fffaf0] transition hover:brightness-110 disabled:opacity-50">
                  <Send className="h-4 w-4" /> Send request{selHero ? ` to ${selHero.name}` : ''}
                </button>
              </div>
            </motion.div>
          )}

          {step === 'sent' && selHero && (
            <motion.div key="sent" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="p-6 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[hsl(145_38%_42%/0.15)]">
                <CheckCircle2 className="h-9 w-9 text-leaf" />
              </motion.div>
              <h3 className="mt-4 font-display text-xl font-bold">{selHero.name} has your request</h3>
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">Status is <b className="text-sgred">Open</b>. You'll get a notification the moment {selHero.name} accepts. Tip: switch to Hero Dashboard to see it from their side.</p>
              <button data-testid="button-done" onClick={closeWizard} className="mt-6 w-full rounded-xl bg-primary py-3 font-semibold text-[#fffaf0] hover:brightness-125">Okay, can!</button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
