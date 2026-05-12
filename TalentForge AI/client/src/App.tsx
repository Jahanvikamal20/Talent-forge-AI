import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { SupportChatbot } from "@/components/SupportChatbot";

// Pages
import Dashboard from "@/pages/Dashboard";
import Landing from "@/pages/Landing";
import ResumeDetail from "@/pages/ResumeDetail";
import ResumesList from "@/pages/ResumesList";
import InterviewsList from "@/pages/InterviewsList";
import InterviewSession from "@/pages/InterviewSession";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen grid place-items-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground">Loading TalentForge AI...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={Landing} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/resumes" component={ResumesList} />
      <Route path="/resumes/:id" component={ResumeDetail} />
      <Route path="/interviews" component={InterviewsList} />
      <Route path="/interviews/:id" component={InterviewSession} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <Router />
      <SupportChatbot />
    </QueryClientProvider>
  );
}

export default App;
