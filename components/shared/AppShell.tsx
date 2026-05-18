"use client";

import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { MobileNav } from "./MobileNav";
import { GlobalSearch } from "./GlobalSearch";
import { QuickAddFab } from "./QuickAddFab";
import { OnboardingWizard } from "./OnboardingWizard";
import { AppLoading } from "./AppLoading";
import { ReminderScheduler } from "./ReminderScheduler";
import { MobileNavMenu } from "./MobileNavMenu";
import { AppBackground } from "./AppBackground";
import { useAppReady } from "@/hooks/useAppReady";

export function AppShell({ children }: { children: React.ReactNode }) {
  const ready = useAppReady();

  if (!ready) {
    return <AppLoading />;
  }

  return (
    <div className="relative flex min-h-screen min-h-[100dvh] overflow-x-hidden">
      <AppBackground />
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] md:pb-0 z-10">
        <Header />
        <main className="flex-1 px-3 py-4 sm:px-4 sm:py-5 md:px-6 md:py-6 max-w-[100vw]">
          {children}
        </main>
      </div>
      <MobileNav />
      <MobileNavMenu />
      <GlobalSearch />
      <QuickAddFab />
      <OnboardingWizard />
      <ReminderScheduler />
    </div>
  );
}
