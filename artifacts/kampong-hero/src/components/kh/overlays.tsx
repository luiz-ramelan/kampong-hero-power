import { AnimatePresence, motion } from 'framer-motion';
import { Ban, KeyRound, PlugZap, ShieldCheck, Sparkles, Users, Wrench } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useStore } from '@/lib/store';
import { ACHIEVEMENTS } from '@/lib/data';
import { AchievementArt, RankEmblem, SkillBadgeArt } from './visuals';

const RULES = [
  { icon: Users, title: 'Neighbour-to-neighbour help only', body: 'Heroes are fellow residents sharing everyday skills. They are not licensed contractors, and no work is guaranteed or insured.' },
  { icon: PlugZap, title: 'No live electrical wiring', body: 'Heroes must never open DBs, rewire sockets or touch live circuits. Call a licensed electrical worker for that.' },
  { icon: Wrench, title: 'No major structural or plumbing work', body: 'Washers, traps and taps, yes. Hacking walls, concealed pipes or gas lines, no. Contact your Town Council or a licensed plumber.' },
  { icon: KeyRound, title: 'Never share passwords, OTPs or Singpass', body: 'Heroes guide; you type. No one should ever ask for or collect your passwords, one-time codes or Singpass credentials.' },
  { icon: ShieldCheck, title: 'Singpass Verified is simulated', body: 'All "Singpass Verified (Demo)" badges, Heroes, reviews and profiles in this prototype are fictional demo data.' },
];

export function GuidelinesDialog() {
  const { guidelinesOpen, setGuidelinesOpen } = useStore();
  return (
    <Dialog open={guidelinesOpen} onOpenChange={setGuidelinesOpen}>
      <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto rounded-2xl p-0">
        <div className="border-b bg-[hsl(354_74%_48%/0.05)] px-6 pb-4 pt-6">
          <DialogTitle className="font-display text-2xl font-bold">Community Guidelines & Safety</DialogTitle>
          <DialogDescription className="mt-1 text-[15px]">Kampong spirit works because everyone looks out for each other. A few house rules:</DialogDescription>
        </div>
        <ul className="space-y-1 p-4">
          {RULES.map((r) => (
            <li key={r.title} className="flex gap-3 rounded-xl p-2.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary"><r.icon className="h-5 w-5 text-sgred" /></span>
              <div>
                <div className="font-semibold">{r.title}</div>
                <p className="text-sm leading-relaxed text-muted-foreground">{r.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2 border-t px-6 py-4 text-xs text-muted-foreground">
          <Ban className="h-4 w-4" /> In an emergency, call 995. For police, call 999.
        </div>
      </DialogContent>
    </Dialog>
  );
}

const CONFETTI = ['#d7263d', '#1f8a83', '#e8a317', '#2b4c8c', '#3f9a62'];

export function CelebrationDialog() {
  const { celebration, dismissCelebration, heroes } = useStore();
  const hero = heroes.find((h) => h.id === celebration?.heroId);
  return (
    <Dialog open={!!celebration} onOpenChange={(o) => !o && dismissCelebration()}>
      <DialogContent className="max-h-[92dvh] max-w-md overflow-hidden overflow-y-auto rounded-3xl p-0">
        {celebration && (
          <div className="relative">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden">
              {Array.from({ length: 22 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="absolute top-0 block h-2.5 w-1.5 rounded-sm"
                  style={{ left: `${(i * 37) % 100}%`, background: CONFETTI[i % 5] }}
                  initial={{ y: -20, rotate: 0, opacity: 1 }}
                  animate={{ y: 170, rotate: 360 + i * 20, opacity: 0 }}
                  transition={{ duration: 1.6 + (i % 4) * 0.25, delay: (i % 6) * 0.08, ease: 'easeOut' }}
                />
              ))}
            </div>
            <div className="bg-primary px-6 pb-6 pt-8 text-center text-[#fffaf0]">
              <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-2xl bg-sgred">
                <Sparkles className="h-8 w-8" />
              </motion.div>
              <DialogTitle className="font-display text-2xl font-bold">{celebration.title}</DialogTitle>
              <DialogDescription className="mt-1 text-[#fffaf0]/75">Request completed. Here is what {hero?.name} earned.</DialogDescription>
              <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="font-num mt-4 text-5xl font-bold text-[#fbe08a]" data-testid="text-xp-earned">
                +{celebration.totalXp} XP
              </motion.div>
              <div className="mt-1 text-sm text-[#fffaf0]/70">Total now <span className="font-num font-bold text-[#fffaf0]">{hero?.xp.toLocaleString()} XP</span></div>
            </div>
            <div className="space-y-4 p-5">
              <ul className="space-y-1.5" data-testid="list-xp-breakdown">
                {celebration.items.map((it, i) => (
                  <motion.li key={it.label} initial={{ x: -12, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.45 + i * 0.12 }} className="flex items-center justify-between rounded-xl bg-secondary px-3.5 py-2.5 text-sm">
                    <span className="font-medium">{it.label}</span>
                    <span className="font-num font-bold text-teal">+{it.xp}</span>
                  </motion.li>
                ))}
              </ul>
              <AnimatePresence>
                {celebration.rankUp && (
                  <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.9, type: 'spring' }} className="flex items-center gap-4 rounded-2xl border-2 p-4" style={{ borderColor: celebration.rankUp.color, background: `${celebration.rankUp.color}10` }} data-testid="card-rank-up">
                    <div className="kh-float"><RankEmblem rank={celebration.rankUp} size={52} /></div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider" style={{ color: celebration.rankUp.color }}>Rank up!</div>
                      <div className="font-display text-xl font-bold">{celebration.rankUp.name}</div>
                      <div className="text-sm text-muted-foreground">{celebration.rankUp.desc}</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {(celebration.badges.length > 0 || celebration.achievements.length > 0) && (
                <div>
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">New unlocks</div>
                  <div className="flex flex-wrap gap-4">
                    {celebration.badges.map((b) => <SkillBadgeArt key={b.id} badge={b} earned size={60} showName />)}
                    {celebration.achievements.map((a) => (
                      <div key={a} className="flex flex-col items-center gap-1.5">
                        <AchievementArt id={a} earned size={60} />
                        <div className="max-w-[90px] text-center text-[13px] font-semibold leading-tight">{ACHIEVEMENTS.find((x) => x.id === a)?.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <button data-testid="button-close-celebration" onClick={dismissCelebration} className="w-full rounded-xl bg-sgred py-3 font-semibold text-[#fffaf0] transition hover:brightness-110 active:scale-[0.99]">
                Steady lah, back to work
              </button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
