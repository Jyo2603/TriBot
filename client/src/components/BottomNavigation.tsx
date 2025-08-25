import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Home, BookOpen, Briefcase, Calendar, User } from "lucide-react";

const navItems = [
  { path: "/", icon: Home, label: "Home", testId: "nav-home" },
  { path: "/study", icon: BookOpen, label: "Study", testId: "nav-study" },
  { path: "/career-coach", icon: Briefcase, label: "Career", testId: "nav-career" },
  { path: "/planner", icon: Calendar, label: "Plan", testId: "nav-planner" },
  { path: "/profile", icon: User, label: "Profile", testId: "nav-profile" },
];

export function BottomNavigation() {
  const [location, setLocation] = useLocation();

  return (
    <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-6 py-3">
      <div className="flex justify-around">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={cn(
                "flex flex-col items-center py-2 px-3 transition-colors",
                isActive 
                  ? "text-primary" 
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              )}
              data-testid={item.testId}
            >
              <Icon className="w-6 h-6 mb-1" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
