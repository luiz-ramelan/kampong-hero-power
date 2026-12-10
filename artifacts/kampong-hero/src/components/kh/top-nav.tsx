import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';
import { Award, Bell, BellRing, CheckCheck, CheckCircle2, ChevronDown, Handshake, MapPin, MessageSquareHeart, RotateCcw, ShieldAlert, TrendingUp, UserRound, Wrench, XCircle } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useStore } from '@/lib/store';
import { ESTATES, type EstateFilter, type NotifKind } from '@/lib/data';
import { cn } from '@/lib/utils';
import { Logo } from './visuals';
import { useToast } from '@/hooks/use-toast';

const NOTIF_ICON: Record<NotifKind, { icon: typeof Bell; cls: string }> = {
  'new-request': { icon: Wrench, cls: 'bg-[hsl(354_74%_48%/0.1)] text-sgred' },
  accepted: { icon: Handshake, cls: 'bg-[hsl(177_62%_32%/0.12)] text-teal' },
  completed: { icon: CheckCircle2, cls: 'bg-[hsl(145_38%_42%/0.14)] text-leaf' },
  review: { icon: MessageSquareHeart, cls: 'bg-[#e8a317]/15 text-[#a06d06]' },
  badge: { icon: Award, cls: 'bg-[#c08a1a]/15 text-[#7a5208]' },
  rank: { icon: TrendingUp, cls: 'bg-[hsl(222_52%_20%/0.1)] text-foreground' },
  declined: { icon: XCircle, cls: 'bg-muted text-muted-foreground' },
};

function RoleSwitcher() {
  const { role, setRole } = useStore();
  const opts = [
    { id: 'resident' as const, label: 'Resident View', short: 'Resident' },
    { id: 'hero' as const, label: 'Hero Dashboard', short: 'Hero' },
  ];
  return (
    <div className="relative flex rounded-full bg-secondary p-1" role="tablist" aria-label="Switch role">
      {opts.map((o) => (
        <button
          key={o.id}
          role="tab"
          aria-selected={role === o.id}
          data-testid={`button-role-${o.id}`}
          onClick={() => setRole(o.id)}
          className={cn('relative z-10 rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors sm:px-4', role === o.id ? 'text-[#fffaf0]' : 'text-muted-foreground hover:text-foreground')}
        >
          {role === o.id && <motion.span layoutId="role-pill" className="absolute inset-0 -z-10 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          <span className="hidden sm:inline">{o.label}</span>
          <span className="sm:hidden">{o.short}</span>
        </button>
      ))}
    </div>
  );
}

function NotificationBell() {
  const { notifications, markRead, markAllRead, heroes, setRole, setActiveHero } = useStore();
  const unread = notifications.filter((n) => !n.read).length;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button data-testid="button-notifications" aria-label={`Notifications, ${unread} unread`} className="relative grid h-10 w-10 place-items-center rounded-full border border-border bg-card transition hover:bg-secondary">
          {unread ? <BellRing className="h-[18px] w-[18px]" /> : <Bell className="h-[18px] w-[18px]" />}
          {unread > 0 && (
            <motion.span key={unread} initial={{ scale: 0.4 }} animate={{ scale: 1 }} data-testid="text-unread-count" className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-sgred px-1 text-[11px] font-bold text-[#fffaf0] ring-2 ring-background">
              {unread > 9 ? '9+' : unread}
            </motion.span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(380px,calc(100vw-24px))] rounded-2xl p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <div className="font-display text-base font-bold">Kampong updates</div>
            <div className="text-xs text-muted-foreground">{unread ? `${unread} unread` : 'All caught up'}</div>
          </div>
          <button data-testid="button-mark-all-read" onClick={markAllRead} disabled={!unread} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-teal hover:bg-accent disabled:opacity-40">
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </button>
        </div>
        <div className="max-h-[420px] overflow-y-auto">
          {notifications.length === 0 && (
            <div className="px-6 py-10 text-center text-sm text-muted-foreground">No news yet. Quiet day in the kampong.</div>
          )}
          {notifications.slice(0, 30).map((n) => {
            const { icon: Icon, cls } = NOTIF_ICON[n.kind];
            const hero = heroes.find((h) => h.id === n.heroId);
            return (
              <button
                key={n.id}
                data-testid={`notification-${n.id}`}
                onClick={() => {
                  markRead(n.id);
                  if (n.audience === 'hero' && n.heroId) { setActiveHero(n.heroId); setRole('hero'); } else setRole('resident');
                }}
                className={cn('flex w-full gap-3 border-b border-border/60 px-4 py-3 text-left transition hover:bg-secondary/60', !n.read && 'bg-[hsl(177_62%_32%/0.04)]')}
              >
                <span className={cn('mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl', cls)}><Icon className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold leading-snug">{n.title}</span>
                    {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sgred" />}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{n.body}</span>
                  <span className="mt-1 block text-[11px] font-medium text-muted-foreground/80">
                    {n.audience === 'hero' ? `For ${hero?.name ?? 'Hero'}` : 'For you'} · {formatDistanceToNow(new Date(n.at), { addSuffix: true })}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function TopNav() {
  const { estate, setEstate, setGuidelinesOpen, reset, role, heroes, activeHeroId } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const { toast } = useToast();
  const hero = heroes.find((h) => h.id === activeHeroId);
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="h-1 w-full bg-sgred" />
      <div className="mx-auto flex max-w-[1400px] items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-6">
        <div className="sm:hidden"><Logo compact /></div>
        <div className="hidden sm:block"><Logo /></div>
        <div className="flex-1" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button data-testid="button-location" className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-[13px] font-semibold transition hover:bg-secondary md:inline-flex">
              <MapPin className="h-4 w-4 text-sgred" />
              {estate === 'All' ? 'All Estates' : estate}
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl">
            <DropdownMenuLabel className="text-xs text-muted-foreground">Your neighbourhood</DropdownMenuLabel>
            {(['All', ...ESTATES] as EstateFilter[]).map((e) => (
              <DropdownMenuItem key={e} data-testid={`option-estate-${e}`} onClick={() => setEstate(e)} className={cn('cursor-pointer', estate === e && 'font-semibold text-sgred')}>
                {e === 'All' ? 'All Estates' : e}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <RoleSwitcher />
        <NotificationBell />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button data-testid="button-profile-menu" aria-label="Profile menu" className="grid h-10 w-10 place-items-center overflow-hidden rounded-full font-display text-sm font-bold text-[#fffaf0] ring-2 ring-background transition hover:scale-105" style={{ background: role === 'hero' && hero ? hero.color : 'hsl(222 52% 20%)' }}>
              {role === 'hero' && hero ? (
                <img src={hero.avatar || `${import.meta.env.BASE_URL}images/heroes/${hero.id}.jpg`} alt={hero.name} className="h-full w-full object-cover object-top" />
              ) : (
                <UserRound className="h-4 w-4" />
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60 rounded-xl">
            <DropdownMenuLabel>
              <div className="text-sm">{role === 'hero' && hero ? hero.name : 'Neighbour (You)'}</div>
              <div className="text-xs font-normal text-muted-foreground">Demo account · no real login</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5 md:hidden">
              <div className="mb-1 text-xs text-muted-foreground">Estate</div>
              <div className="flex flex-wrap gap-1">
                {(['All', ...ESTATES] as EstateFilter[]).map((e) => (
                  <button key={e} onClick={() => setEstate(e)} className={cn('rounded-full border px-2 py-0.5 text-xs', estate === e ? 'border-sgred text-sgred' : 'border-border')}>{e === 'All' ? 'All' : e}</button>
                ))}
              </div>
            </div>
            <DropdownMenuItem data-testid="button-open-guidelines" onClick={() => setGuidelinesOpen(true)} className="cursor-pointer gap-2">
              <ShieldAlert className="h-4 w-4" /> Community Guidelines & Safety
            </DropdownMenuItem>
            <DropdownMenuItem data-testid="button-reset-demo" onClick={() => setConfirmReset(true)} className="cursor-pointer gap-2 text-sgred focus:text-sgred">
              <RotateCcw className="h-4 w-4" /> Reset Demo
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Reset the demo?</AlertDialogTitle>
            <AlertDialogDescription>All requests, reviews, XP and badge changes made in this browser will be cleared. The original 7 Heroes and 3 open requests come back exactly as seeded.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-reset">Keep my changes</AlertDialogCancel>
            <AlertDialogAction data-testid="button-confirm-reset" className="bg-sgred hover:bg-sgred/90" onClick={() => { reset(); toast({ title: 'Demo reset', description: 'Fresh kampong, fresh start.' }); }}>
              Reset Demo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
}
