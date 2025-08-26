import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Sun, Moon, User, Home, BookOpen, Briefcase, Calendar, UserCircle } from "lucide-react";
import { useLocation } from "wouter";

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
  actions?: React.ReactNode;
}

export function Layout({ children, title, showBack = false, actions }: LayoutProps) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [location, setLocation] = useLocation();

  const handleBack = () => {
    // Profile-related pages should go back to profile
    const profilePages = ['/account-settings', '/notification-settings', '/connected-apps', '/data-privacy'];
    if (profilePages.includes(location)) {
      setLocation('/profile');
    } else {
      setLocation('/');
    }
  };

  const handleProfile = () => {
    setLocation('/profile');
  };

  const navigationItems = [
    { icon: Home, label: 'Home', path: '/', testId: 'nav-home' },
    { icon: BookOpen, label: 'Study', path: '/study', testId: 'nav-study' },
    { icon: Briefcase, label: 'Career', path: '/career-coach', testId: 'nav-career' },
    { icon: Calendar, label: 'Plan', path: '/planner', testId: 'nav-plan' },
    { icon: UserCircle, label: 'Profile', path: '/profile', testId: 'nav-profile' }
  ];

  const isActiveRoute = (path: string) => {
    if (path === '/' && (location === '/' || location === '/home')) return true;
    if (path === '/planner' && (location === '/planner' || location === '/focus-planner')) return true;
    return location === path;
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-50 via-white to-blue-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Enhanced Aesthetic Header */}
      <div className="relative bg-gradient-to-r from-white/95 via-blue-50/90 to-purple-50/90 dark:from-gray-800/95 dark:via-gray-800/90 dark:to-gray-700/90 backdrop-blur-xl border-b border-gradient-to-r from-blue-200/30 via-purple-200/20 to-blue-200/30 dark:from-blue-800/30 dark:via-purple-800/20 dark:to-blue-800/30 shadow-lg">
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/3 to-blue-500/5 dark:from-blue-400/10 dark:via-purple-400/5 dark:to-blue-400/10"></div>
        
        <div className="relative px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {showBack && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleBack}
                  className="hover:bg-white/60 dark:hover:bg-gray-700/60 rounded-2xl backdrop-blur-sm transition-all duration-300 hover:scale-105 shadow-sm"
                  data-testid="button-back"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                </Button>
              )}
              {title && (
                <div className="flex items-center gap-3">
                  <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full shadow-sm"></div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent" data-testid="text-title">
                    {title}
                  </h1>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-3">
              {actions}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={toggleTheme}
                className="w-11 h-11 rounded-2xl hover:bg-white/60 dark:hover:bg-gray-700/60 backdrop-blur-sm transition-all duration-300 hover:scale-105 shadow-sm"
                data-testid="button-theme-toggle"
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5 text-amber-500 drop-shadow-sm" />
                ) : (
                  <Moon className="w-5 h-5 text-blue-600 drop-shadow-sm" />
                )}
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleProfile}
                className="w-11 h-11 rounded-2xl hover:bg-white/60 dark:hover:bg-gray-700/60 backdrop-blur-sm transition-all duration-300 hover:scale-105 shadow-sm"
                data-testid="button-profile"
              >
                <User className="w-5 h-5 text-gray-600 dark:text-gray-400 drop-shadow-sm" />
              </Button>
            </div>
          </div>
        </div>
        
        {/* Bottom highlight line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400/30 to-transparent"></div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden pb-20">
        {children}
      </div>

      {/* Global Footer Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl border-t border-gray-200/30 dark:border-gray-700/30 shadow-lg z-50">
        <div className="flex items-center justify-around px-4 py-3">
          {navigationItems.map((item) => {
            const isActive = isActiveRoute(item.path);
            const IconComponent = item.icon;
            
            return (
              <button
                key={item.path}
                onClick={() => setLocation(item.path)}
                className={`flex flex-col items-center space-y-1 p-2 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30' 
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/30'
                }`}
                data-testid={item.testId}
              >
                <IconComponent className={`w-6 h-6 ${isActive ? 'drop-shadow-sm' : ''}`} />
                <span className={`text-xs font-medium ${isActive ? 'font-semibold' : ''}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
