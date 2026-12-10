import { useState } from 'react';
import {
  CalendarDays, Hand, Heart, Laptop, Lock, MapPinned, Moon, Repeat, ShieldCheck, Siren, Smartphone, Star, Sunrise, Users, Wifi, Wrench, Zap, type LucideIcon,
} from 'lucide-react';
import { ACHIEVEMENTS, RANKS, availabilityLabel, nextRank, rankFor, type Hero, type Rank, type RequestStatus, type SkillBadge, type SkillId } from '@/lib/data';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export const SKILL_ICON: Record<SkillId, LucideIcon> = {
  plumbing: Wrench, wifi: Wifi, electronics: Zap, computer: Laptop, digital: Smartphone,
};
export const ACH_ICON: Record<string, LucideIcon> = {
  sunrise: Sunrise, moon: Moon, calendar: CalendarDays, siren: Siren, star: Star, map: MapPinned, hand: Hand, users: Users, repeat: Repeat, heart: Heart,
};

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative h-10 w-10 shrink-0">
        <svg viewBox="0 0 40 40" className="h-10 w-10">
          <rect x="1" y="1" width="38" height="38" rx="11" fill="hsl(354 74% 48%)" />
          <path d="M9 19 L20 10 L31 19" fill="none" stroke="#fffaf0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="12" y="19" width="16" height="12" rx="1.5" fill="#fffaf0" />
          <path d="M20 28.5c-2.6-1.7-4-3.1-4-4.6 0-1.1.9-2 2-2 .8 0 1.5.4 2 1.1.5-.7 1.2-1.1 2-1.1 1.1 0 2 .9 2 2 0 1.5-1.4 2.9-4 4.6z" fill="hsl(354 74% 48%)" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="font-display text-[19px] font-extrabold text-foreground">Kampong Hero</div>
          <div className="hidden text-[11px] font-medium text-muted-foreground lg:block">Your Neighbourhood. Your Skills. Your Heroes.</div>
        </div>
      )}
    </div>
  );
}

export function HeroAvatar({ hero, size = 48, ring }: { hero: Hero; size?: number; ring?: boolean }) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = hero.avatar || `${import.meta.env.BASE_URL}images/heroes/${hero.id}.jpg`;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        className="grid h-full w-full place-items-center overflow-hidden rounded-full font-display font-bold text-[#fffaf0]"
        style={{
          background: `radial-gradient(circle at 30% 25%, ${hero.color}cc, ${hero.color})`,
          fontSize: size * 0.36,
          boxShadow: ring ? `0 0 0 3px hsl(var(--card)), 0 0 0 5px ${hero.color}55` : '0 2px 8px rgba(15, 23, 42, 0.14)',
        }}
      >
        {!imgFailed ? (
          <img
            src={src}
            alt={hero.name}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-top"
            loading="lazy"
          />
        ) : (
          hero.initials
        )}
      </div>
      {hero.online && (
        <span className="absolute bottom-0 right-0 block rounded-full border-2 border-[hsl(var(--card))] bg-teal" style={{ width: Math.max(10, size * 0.25), height: Math.max(10, size * 0.25) }} />
      )}
    </div>
  );
}

const STATUS_STYLE: Record<RequestStatus, string> = {
  Open: 'bg-[hsl(354_74%_48%/0.1)] text-sgred border-[hsl(354_74%_48%/0.25)]',
  Accepted: 'bg-[hsl(177_62%_32%/0.1)] text-teal border-[hsl(177_62%_32%/0.3)]',
  Completed: 'bg-[hsl(145_38%_42%/0.12)] text-leaf border-[hsl(145_38%_42%/0.3)]',
  Cancelled: 'bg-muted text-muted-foreground border-border',
};
export function StatusPill({ status }: { status: RequestStatus }) {
  return (
    <span data-testid={`status-${status.toLowerCase()}`} className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold', STATUS_STYLE[status])}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function AvailabilityPill({ hero, className }: { hero: Hero; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', hero.online ? 'bg-[hsl(177_62%_32%/0.1)] text-teal' : 'bg-muted text-muted-foreground', className)}>
      <span className="relative flex h-2 w-2">
        {hero.online && <span className="kh-pulse absolute inset-0 rounded-full bg-teal" />}
        <span className={cn('relative h-2 w-2 rounded-full', hero.online ? 'bg-teal' : 'bg-muted-foreground/60')} />
      </span>
      {availabilityLabel(hero)}
    </span>
  );
}

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} style={{ width: size, height: size }} className={i <= Math.round(value) ? 'fill-[#e8a317] text-[#e8a317]' : 'text-border fill-border'} />
      ))}
    </span>
  );
}

const TIER_COLORS = {
  bronze: ['var(--bronze-a)', 'var(--bronze-b)', '#6b3a17'],
  silver: ['var(--silver-a)', 'var(--silver-b)', '#4b5563'],
  gold: ['var(--gold-a)', 'var(--gold-b)', '#7a5208'],
} as const;
const HEX = 'polygon(50% 0, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)';

export function SkillBadgeArt({ badge, earned, size = 64, showName }: { badge: SkillBadge; earned: boolean; size?: number; showName?: boolean }) {
  const Icon = SKILL_ICON[badge.skill];
  const [a, b, ink] = TIER_COLORS[badge.tier];
  const pips = badge.tier === 'bronze' ? 1 : badge.tier === 'silver' ? 2 : 3;
  return (
    <div className="flex flex-col items-center gap-1.5" data-testid={`badge-${badge.id}`}>
      <div className={cn('relative', !earned && 'opacity-45 grayscale')} style={{ width: size, height: size * 1.08 }}>
        <div className="absolute inset-0" style={{ clipPath: HEX, background: `linear-gradient(150deg, ${a}, ${b})` }} />
        <div className="absolute overflow-hidden" style={{ inset: size * 0.09, clipPath: HEX, background: `linear-gradient(330deg, ${a}, ${b})` }}>
          {earned && <div className="kh-shine absolute -top-1/2 left-0 h-[200%] w-1/3 bg-white/35" />}
        </div>
        <div className="absolute grid place-items-center rounded-full" style={{ inset: size * 0.24, background: '#fffaf0', boxShadow: `inset 0 0 0 2px ${b}` }}>
          <Icon style={{ width: size * 0.28, height: size * 0.28, color: ink }} strokeWidth={2.4} />
        </div>
        <div className="absolute left-1/2 flex -translate-x-1/2 gap-0.5" style={{ bottom: size * 0.02 }}>
          {Array.from({ length: pips }).map((_, i) => (
            <Star key={i} className="fill-[#fffaf0] text-[#fffaf0]" style={{ width: size * 0.13, height: size * 0.13 }} />
          ))}
        </div>
        {!earned && (
          <div className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-card shadow">
            <Lock className="h-3 w-3 text-muted-foreground" />
          </div>
        )}
      </div>
      {showName && (
        <div className="text-center">
          <div className={cn('text-[13px] font-semibold leading-tight', !earned && 'text-muted-foreground')}>{badge.name}</div>
          <div className="text-[11px] capitalize text-muted-foreground">{badge.tier}</div>
        </div>
      )}
    </div>
  );
}

export function AchievementArt({ id, earned, size = 56 }: { id: string; earned: boolean; size?: number }) {
  const def = ACHIEVEMENTS.find((a) => a.id === id)!;
  const Icon = ACH_ICON[def.icon];
  return (
    <div className={cn('relative', !earned && 'opacity-45 grayscale')} style={{ width: size, height: size }} data-testid={`achievement-${id}`}>
      <div className="absolute inset-[6%] rotate-45 rounded-[22%]" style={{ background: earned ? 'hsl(354 74% 48%)' : '#9aa0aa' }} />
      <div className="absolute inset-[6%] rounded-[22%]" style={{ background: earned ? 'hsl(222 52% 22%)' : '#b3b8c0' }} />
      <div className="absolute inset-[22%] grid place-items-center rounded-full" style={{ background: earned ? 'linear-gradient(150deg, var(--gold-a), var(--gold-b))' : '#d4d7dc' }}>
        <Icon style={{ width: size * 0.3, height: size * 0.3 }} className={earned ? 'text-[#4a3205]' : 'text-[#6b7280]'} strokeWidth={2.4} />
      </div>
      {!earned && (
        <div className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-card shadow">
          <Lock className="h-2.5 w-2.5 text-muted-foreground" />
        </div>
      )}
    </div>
  );
}

export function RankEmblem({ rank, size = 44, locked }: { rank: Rank; size?: number; locked?: boolean }) {
  const chevrons = Math.min(rank.idx, 3);
  const stars = Math.max(0, rank.idx - 3);
  return (
    <div className={cn('relative shrink-0', locked && 'opacity-40 grayscale')} style={{ width: size, height: size * 1.12 }}>
      <svg viewBox="0 0 40 45" className="absolute inset-0 h-full w-full">
        <path d="M20 1 L38 7 V22 C38 33 30 40 20 44 C10 40 2 33 2 22 V7 Z" fill={rank.color} />
        <path d="M20 5 L34 10 V22 C34 31 28 36.5 20 40 C12 36.5 6 31 6 22 V10 Z" fill="none" stroke="#fffaf0" strokeOpacity=".5" strokeWidth="1.2" />
        {Array.from({ length: chevrons }).map((_, i) => (
          <path key={i} d={`M12 ${27 + i * 5 - chevrons * 2} L20 ${31 + i * 5 - chevrons * 2} L28 ${27 + i * 5 - chevrons * 2}`} fill="none" stroke="#fffaf0" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {chevrons === 0 && <circle cx="20" cy="26" r="3.5" fill="#fffaf0" />}
      </svg>
      <div className="absolute left-0 right-0 top-[18%] flex justify-center gap-[1px]">
        {stars > 0
          ? Array.from({ length: stars }).map((_, i) => <Star key={i} className="fill-[#fbe08a] text-[#fbe08a]" style={{ width: size * 0.2, height: size * 0.2 }} />)
          : <ShieldCheck className="text-[#fffaf0]" style={{ width: size * 0.26, height: size * 0.26 }} />}
      </div>
    </div>
  );
}

export function RankProgress({ hero, compact }: { hero: Hero; compact?: boolean }) {
  const r = rankFor(hero.helps);
  const n = nextRank(hero.helps);
  const pct = n ? ((hero.helps - r.min) / (n.min - r.min)) * 100 : 100;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-xs">
        <span className="font-semibold" style={{ color: r.color }}>{r.name}</span>
        <span className="text-muted-foreground">{n ? `${n.min - hero.helps} more ${n.min - hero.helps === 1 ? 'help' : 'helps'} to ${n.name}` : 'Highest rank reached'}</span>
      </div>
      <div className={cn('overflow-hidden rounded-full bg-muted', compact ? 'h-1.5' : 'h-2.5')}>
        <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${r.color}, ${n?.color ?? r.color})` }} />
      </div>
    </div>
  );
}

export function SingpassDemo() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} data-testid="badge-singpass-demo" className="inline-flex cursor-help items-center gap-1 rounded-full border border-[hsl(354_74%_48%/0.3)] bg-[hsl(354_74%_48%/0.06)] px-2 py-0.5 text-[11px] font-semibold text-sgred">
          <ShieldCheck className="h-3 w-3" /> Singpass Verified (Demo)
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-[240px] text-xs">Simulated demo indicator only. No real Singpass check was performed and no Singpass data is collected.</TooltipContent>
    </Tooltip>
  );
}

export { RANKS };
