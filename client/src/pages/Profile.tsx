import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/contexts/ThemeContext";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Layout } from "@/components/Layout";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { User, Settings, Bell, Link, Shield, LogOut, Sun, Moon } from "lucide-react";

export default function Profile() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const handleLogout = async () => {
    try {
      // Clear the token from localStorage
      localStorage.removeItem('auth_token');
      
      // Call logout endpoint
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      // Show success message
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
      
      // Redirect to landing page
      window.location.href = "/";
    } catch (error) {
      // Even if API call fails, still clear token and redirect
      localStorage.removeItem('auth_token');
      window.location.href = "/";
    }
  };

  const menuItems = [
    {
      icon: User,
      title: "Account Settings",
      description: "Manage your personal information",
      action: () => {
        setLocation('/account-settings');
      },
      testId: "button-account-settings"
    },
    {
      icon: Bell,
      title: "Notifications",
      description: "Configure your notification preferences",
      action: () => {
        setLocation('/notification-settings');
      },
      testId: "button-notifications"
    },
    {
      icon: Link,
      title: "Connected Apps",
      description: "Manage third-party integrations",
      action: () => {
        setLocation('/connected-apps');
      },
      testId: "button-connected-apps"
    },
    {
      icon: Shield,
      title: "Data & Privacy",
      description: "Control your data and privacy settings",
      action: () => {
        setLocation('/data-privacy');
      },
      testId: "button-privacy"
    }
  ];

  const getInitials = (firstName?: string, lastName?: string) => {
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    if (firstName) {
      return firstName[0].toUpperCase();
    }
    return 'U';
  };

  const getDisplayName = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user?.firstName) {
      return user.firstName;
    }
    return 'User';
  };

  return (
    <div className="h-full flex flex-col relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 dark:from-gray-900 dark:via-blue-950 dark:to-cyan-950">
      {/* Subtle Flowing Wave Background */}
      <div className="absolute inset-0 z-0">
        <svg 
          className="absolute inset-0 w-full h-full" 
          viewBox="0 0 1400 900" 
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="profileFlowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgb(20, 184, 166)" stopOpacity="0.06" />
              <stop offset="30%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="70%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="100%" stopColor="rgb(147, 51, 234)" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id="profileFlowGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="40%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="60%" stopColor="rgb(139, 69, 219)" stopOpacity="0.03" />
              <stop offset="80%" stopColor="rgb(16, 185, 129)" stopOpacity="0.03" />
              <stop offset="100%" stopColor="rgb(20, 184, 166)" stopOpacity="0.02" />
            </linearGradient>
            <filter id="profileGlow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          <path
            d="M0,400 C200,320 400,280 600,300 C800,320 1000,360 1200,340 C1300,330 1400,320 1400,320 L1400,0 L0,0 Z"
            fill="url(#profileFlowGradient1)"
            filter="url(#profileGlow)"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; 50,0; 0,0"
              dur="20s"
              repeatCount="indefinite"
            />
          </path>
          
          <path
            d="M0,600 C300,540 500,520 700,550 C900,580 1100,620 1300,600 C1350,595 1400,590 1400,590 L1400,900 L0,900 Z"
            fill="url(#profileFlowGradient2)"
            filter="url(#profileGlow)"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; -30,0; 0,0"
              dur="25s"
              repeatCount="indefinite"
            />
          </path>
        </svg>
      </div>

      <Layout title="Profile" showBack={true}>
        <div className="relative z-10 flex-1 p-6 space-y-6 overflow-auto">
          {/* User Info */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
            <div className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-2xl font-bold text-white" data-testid="text-user-initials">
                    {getInitials(user?.firstName || undefined, user?.lastName || undefined)}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white" data-testid="text-user-name">
                    {getDisplayName()}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400" data-testid="text-user-email">
                    {user?.email || 'No email provided'}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Member since {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Settings Menu */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
            <div className="p-0">
              {menuItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={index}>
                    <button
                      onClick={item.action}
                      className="w-full flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                      data-testid={item.testId}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {item.title}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                    {index < menuItems.length - 1 && (
                      <div className="border-b border-gray-200 dark:border-gray-700 mx-6" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Theme Toggle */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {theme === 'dark' ? (
                    <Moon className="w-5 h-5 text-gray-400" />
                  ) : (
                    <Sun className="w-5 h-5 text-gray-500" />
                  )}
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Theme
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {theme === 'dark' ? 'Dark mode' : 'Light mode'}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={theme === 'dark'}
                  onCheckedChange={toggleTheme}
                  data-testid="switch-theme-toggle"
                />
              </div>
            </div>
          </div>

          {/* App Info */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
            <div className="p-6">
              <div className="text-center">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">TriBot AI Companion</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Version 1.0.0
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  Made with ❤️ for productivity and learning
                </p>
              </div>
            </div>
          </div>

          {/* Logout */}
          <Button 
            onClick={handleLogout}
            variant="destructive"
            className="w-full"
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </Layout>
      
      <BottomNavigation />
    </div>
  );
}
