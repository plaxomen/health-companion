import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SonnerToaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import AppLayout from "@/components/layout/AppLayout";
import Dashboard from "@/pages/dashboard";
import Appointments from "@/pages/appointments";
import Labs from "@/pages/labs";
import Prescriptions from "@/pages/prescriptions";
import Adherence from "@/pages/adherence";
import CareTeam from "@/pages/care-team";
import Emergency from "@/pages/emergency";
import Metrics from "@/pages/metrics";
import Pharmacies from "@/pages/pharmacies";

const queryClient = new QueryClient();

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/appointments" component={Appointments} />
        <Route path="/labs" component={Labs} />
        <Route path="/prescriptions" component={Prescriptions} />
        <Route path="/adherence" component={Adherence} />
        <Route path="/pharmacies" component={Pharmacies} />
        <Route path="/care-team" component={CareTeam} />
        <Route path="/emergency" component={Emergency} />
        <Route path="/metrics" component={Metrics} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <SonnerToaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
