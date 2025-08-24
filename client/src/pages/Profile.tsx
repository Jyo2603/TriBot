import { useEffect } from "react";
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
        toast({
          title: "Coming Soon",
          description: "Account settings will be available soon."
        });
      },
      testId: "button-account-settings"
    },
    {
      icon: Bell,
      title: "Notifications",
      description: "Configure your notification preferences",
      action: () => {
        toast({
          title: "Coming Soon",
          description: "Notification settings will be available soon."
        });
      },
      testId: "button-notifications"
    },
    {
      icon: Link,
      title: "Connected Apps",
      description: "Manage third-party integrations",
      action: () => {
        toast({
          title: "Coming Soon",
          description: "Connected apps management will be available soon."
        });
      },
      testId: "button-connected-apps"
    },
    {
      icon: Shield,
      title: "Data & Privacy",
      description: "Control your data and privacy settings",
      action: () => {
        toast({
          title: "Coming Soon",
          description: "Privacy settings will be available soon."
        });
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
    <div className="flex-1 flex flex-col">
      <Layout title="Profile" showBack={true}>
        <div className="flex-1 p-6 space-y-6 overflow-auto">
          {/* User Info */}
          <Card>
            <CardContent className="p-6">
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
            </CardContent>
          </Card>

          {/* Settings Menu */}
          <Card>
            <CardContent className="p-0">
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
            </CardContent>
          </Card>

          {/* Theme Toggle */}
          <Card>
            <CardContent className="p-6">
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
            </CardContent>
          </Card>

          {/* App Info */}
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">TriBot AI Companion</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Version 1.0.0
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  Made with ❤️ for productivity and learning
                </p>
              </div>
            </CardContent>
          </Card>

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
