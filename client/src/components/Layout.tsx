import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Sun, Moon, User } from "lucide-react";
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
  const [, setLocation] = useLocation();

  const handleBack = () => {
    setLocation('/');
  };

  const handleProfile = () => {
    setLocation('/profile');
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-50 via-white to-blue-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg px-6 py-5 border-b border-gray-200/50 dark:border-gray-700/50 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {showBack && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleBack}
                className="hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl"
                data-testid="button-back"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </Button>
            )}
            {title && (
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="text-title">
                {title}
              </h1>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {actions}
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={toggleTheme}
              className="w-10 h-10 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700"
              data-testid="button-theme-toggle"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-amber-500" />
              ) : (
                <Moon className="w-5 h-5 text-blue-600" />
              )}
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleProfile}
              className="w-10 h-10 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700"
              data-testid="button-profile"
            >
              <User className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
