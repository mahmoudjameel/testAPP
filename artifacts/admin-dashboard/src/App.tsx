import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { hasToken } from "@/lib/fetch-interceptor";
import { useEffect } from "react";

// Pages
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Users from "@/pages/users";
import Reports from "@/pages/reports";
import Rooms from "@/pages/rooms";
import Livestreams from "@/pages/livestreams";
import Gifts from "@/pages/gifts";
import CoinPackages from "@/pages/coin-packages";
import VipPlans from "@/pages/vip-plans";
import Agencies from "@/pages/agencies";
import Revenue from "@/pages/revenue";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    }
  }
});

// Simple auth guard wrapper
function AuthGuard({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  
  useEffect(() => {
    if (!hasToken() && location !== "/login") {
      setLocation("/login");
    }
  }, [location, setLocation]);

  if (!hasToken() && location !== "/login") return null;
  
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/">
        <AuthGuard><Dashboard /></AuthGuard>
      </Route>
      <Route path="/users">
        <AuthGuard><Users /></AuthGuard>
      </Route>
      <Route path="/reports">
        <AuthGuard><Reports /></AuthGuard>
      </Route>
      <Route path="/moderation">
        <AuthGuard><Reports /></AuthGuard>
      </Route>
      <Route path="/rooms">
        <AuthGuard><Rooms /></AuthGuard>
      </Route>
      <Route path="/livestreams">
        <AuthGuard><Livestreams /></AuthGuard>
      </Route>
      <Route path="/gifts">
        <AuthGuard><Gifts /></AuthGuard>
      </Route>
      <Route path="/coin-packages">
        <AuthGuard><CoinPackages /></AuthGuard>
      </Route>
      <Route path="/vip-plans">
        <AuthGuard><VipPlans /></AuthGuard>
      </Route>
      <Route path="/agencies">
        <AuthGuard><Agencies /></AuthGuard>
      </Route>
      <Route path="/revenue">
        <AuthGuard><Revenue /></AuthGuard>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
