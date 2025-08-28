import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import StudyCompanion from "@/pages/StudyCompanion";
import CareerCoach from "@/pages/CareerCoach";
import FocusPlanner from "@/pages/FocusPlanner";
import Profile from "@/pages/Profile";
import Register from "@/pages/Register";
import Login from "@/pages/Login";
import VerifyEmail from "@/pages/VerifyEmail";
import ForgotPassword from "@/pages/ForgotPassword";
import VerifyResetOtp from "@/pages/VerifyResetOtp";
import ResetPassword from "@/pages/ResetPassword";
import AccountSettings from "@/pages/AccountSettings";
import NotificationSettings from "@/pages/NotificationSettings";
import ConnectedApps from "@/pages/ConnectedApps";
import DataPrivacy from "@/pages/DataPrivacy";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  // Force a console log to debug
  console.log('Router state:', { isAuthenticated, isLoading });

  return (
    <Switch>
      {/* Public auth routes - always accessible */}
      <Route path="/register" component={Register} />
      <Route path="/login" component={Login} />
      <Route path="/verify-email" component={VerifyEmail} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/verify-reset-otp" component={VerifyResetOtp} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="/landing" component={Landing} />
      
      {/* Loading state - catch all routes during loading */}
      {isLoading && (
        <Route component={() => 
          <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">Loading your dashboard...</p>
            </div>
          </div>
        } />
      )}
      
      {/* Authenticated routes */}
      {isAuthenticated && !isLoading && (
        <>
          <Route path="/" component={Home} />
          <Route path="/home" component={Home} />
          <Route path="/study" component={StudyCompanion} />
          <Route path="/study-companion" component={StudyCompanion} />
          <Route path="/career-coach" component={CareerCoach} />
          <Route path="/planner" component={FocusPlanner} />
          <Route path="/focus-planner" component={FocusPlanner} />
          <Route path="/profile" component={Profile} />
          <Route path="/account-settings" component={AccountSettings} />
          <Route path="/notification-settings" component={NotificationSettings} />
          <Route path="/connected-apps" component={ConnectedApps} />
          <Route path="/data-privacy" component={DataPrivacy} />
        </>
      )}
      
      {/* Unauthenticated routes */}
      {!isAuthenticated && !isLoading && (
        <>
          <Route path="/" component={Landing} />
          <Route path="/home" component={Landing} />
        </>
      )}
      
      {/* Default catch-all route */}
      {!isLoading && <Route component={NotFound} />}
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <div className="h-screen flex flex-col">
            <Toaster />
            <div className="flex-1 flex flex-col">
              <Router />
            </div>
          </div>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
