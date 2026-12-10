import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { StoreProvider, useStore } from '@/lib/store';
import { TopNav } from '@/components/kh/top-nav';
import { CelebrationDialog, GuidelinesDialog } from '@/components/kh/overlays';
import { HeroProfileSheet } from '@/components/kh/hero-profile';
import { RequestWizard } from '@/components/kh/request-wizard';
import ResidentView from '@/pages/resident';
import HeroDashboard from '@/pages/hero-dashboard';
import { Logo } from '@/components/kh/visuals';

const queryClient = new QueryClient();

function Footer() {
  const { setGuidelinesOpen } = useStore();
  return (
    <footer className="mt-16 border-t border-border bg-secondary/50">
      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-10 sm:px-6 md:grid-cols-[1fr_1.5fr]">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-muted-foreground">Bishan · Toa Payoh · Ang Mo Kio</p>
        </div>
        <div className="text-sm leading-relaxed text-muted-foreground">
          <p><b className="text-foreground">Safety note.</b> Kampong Hero connects neighbours for everyday, informal help. Heroes are not licensed contractors. No live electrical wiring, no major structural or plumbing work, and never share passwords, OTPs or Singpass credentials.</p>
          <p className="mt-2">This is a hackathon prototype. All Heroes, reviews, statistics and "Singpass Verified (Demo)" badges are simulated. Data is stored only in this browser.</p>
          <button data-testid="link-footer-guidelines" onClick={() => setGuidelinesOpen(true)} className="mt-3 font-semibold text-sgred underline-offset-4 hover:underline">Community Guidelines & Safety</button>
        </div>
      </div>
    </footer>
  );
}

function Home() {
  const { role } = useStore();
  return (
    <AnimatePresence mode="wait">
      <motion.div key={role} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
        {role === 'resident' ? <ResidentView /> : <HeroDashboard />}
      </motion.div>
    </AnimatePresence>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-[100dvh]">
      <TopNav />
      <main className="mx-auto max-w-[1400px] px-3 py-6 sm:px-6 sm:py-8">{children}</main>
      <Footer />
      <HeroProfileSheet />
      <RequestWizard />
      <GuidelinesDialog />
      <CelebrationDialog />
    </div>
  );
}

function Router() {
  return (
    <Shell>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/" component={Home} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </Shell>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={150}>
        <StoreProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </StoreProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
