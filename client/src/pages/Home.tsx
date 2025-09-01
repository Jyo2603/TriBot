import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Layout } from "@/components/Layout";
import { BottomNavigation } from "@/components/BottomNavigation";

import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { BookOpen, Briefcase, Calendar, Upload, FileText, Plus, ArrowRight, Clock, BarChart3, Brain, TrendingUp, Users, Zap } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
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

  const brainCards = [
    {
      title: "Study Companion",
      description: "Transform documents into interactive learning with AI-powered summaries and quizzes",
      icon: BookOpen,
      path: "/study",
      testId: "card-study",
      color: { primary: 'blue-600', bg: 'blue-50', hover: 'blue-100', border: 'blue-200' }
    },
    {
      title: "Career Coach", 
      description: "Accelerate your career with intelligent resume optimization and job matching",
      icon: Briefcase,
      path: "/career-coach",
      testId: "card-career",
      color: { primary: 'emerald-600', bg: 'emerald-50', hover: 'emerald-100', border: 'emerald-200' }
    },
    {
      title: "Focus Planner",
      description: "Master productivity with natural language planning and smart scheduling",
      icon: Calendar,
      path: "/planner",
      testId: "card-planner",
      color: { primary: 'purple-600', bg: 'purple-50', hover: 'purple-100', border: 'purple-200' }
    }
  ];

  const quickActions = [
    {
      title: "Upload PDF",
      icon: Upload,
      iconColor: "text-blue-600 dark:text-blue-400",
      action: () => setLocation("/study"),
      testId: "action-upload"
    },
    {
      title: "Paste JD",
      icon: FileText,
      iconColor: "text-green-600 dark:text-green-400",
      action: () => setLocation("/career-coach"),
      testId: "action-paste-jd"
    },
    {
      title: "Add Task",
      icon: Plus,
      iconColor: "text-purple-600 dark:text-purple-400",
      action: () => setLocation("/planner"),
      testId: "action-add-task"
    }
  ];

  const getTimeOfDay = () => {
    // Get current time in Indian Standard Time (IST)
    const now = new Date();
    const istTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Kolkata"}));
    const hour = istTime.getHours();
    
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Clean Dashboard Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        {/* Subtle Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]" 
             style={{
               backgroundImage: `radial-gradient(circle at 1px 1px, rgba(0,0,0,0.3) 1px, transparent 0)`,
               backgroundSize: '20px 20px'
             }}>
        </div>
      </div>
      
      <Layout
        title={`${getTimeOfDay()}, ${user?.firstName || 'there'}`}
      >
        <div className="flex-1 px-4 py-6 overflow-auto relative z-10">
          <div className="max-w-7xl mx-auto">
            
            {/* Dashboard Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    Dashboard
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400">
                    Choose an AI specialist to get started
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">AI Ready</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions Bar */}
            <div className="mb-8">
              <div className="flex flex-wrap gap-3">
                {quickActions.map((action, index) => {
                  const Icon = action.icon;
                  return (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={action.action}
                      className="flex items-center gap-2 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                      data-testid={action.testId}
                    >
                      <Icon className={`w-4 h-4 ${action.iconColor}`} />
                      {action.title}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* AI Specialists Grid - Dashboard Style */}
            <div className="grid gap-6 lg:grid-cols-3 mb-8">
              {brainCards.map((brain, index) => {
                const Icon = brain.icon;
                const color = brain.color;
                
                return (
                  <div
                    key={index}
                    className="group cursor-pointer transition-all duration-200 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 p-6"
                    onClick={() => setLocation(brain.path)}
                    data-testid={brain.testId}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className={
                        color.primary === 'blue-600' ? 'p-3 rounded-lg bg-blue-50 dark:bg-gray-700 group-hover:bg-blue-100 dark:group-hover:bg-gray-600 transition-colors' :
                        color.primary === 'emerald-600' ? 'p-3 rounded-lg bg-emerald-50 dark:bg-gray-700 group-hover:bg-emerald-100 dark:group-hover:bg-gray-600 transition-colors' :
                        'p-3 rounded-lg bg-purple-50 dark:bg-gray-700 group-hover:bg-purple-100 dark:group-hover:bg-gray-600 transition-colors'
                      }>
                        <Icon className={
                          color.primary === 'blue-600' ? 'w-6 h-6 text-blue-600 dark:text-blue-600' :
                          color.primary === 'emerald-600' ? 'w-6 h-6 text-emerald-600 dark:text-emerald-600' :
                          'w-6 h-6 text-purple-600 dark:text-purple-600'
                        } />
                      </div>
                      <div className="flex items-center gap-1">
                        <div className={
                          color.primary === 'blue-600' ? 'w-2 h-2 bg-blue-600 rounded-full' :
                          color.primary === 'emerald-600' ? 'w-2 h-2 bg-emerald-600 rounded-full' :
                          'w-2 h-2 bg-purple-600 rounded-full'
                        }></div>
                      </div>
                    </div>
                    
                    {/* Content */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        {brain.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                        {brain.description}
                      </p>
                      
                      {/* Action */}
                      <div className="flex items-center justify-between">
                        <Button 
                          size="sm" 
                          className={
                            color.primary === 'blue-600' ? 'bg-blue-600 hover:bg-blue-700 text-white text-xs px-4' :
                            color.primary === 'emerald-600' ? 'bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-4' :
                            'bg-purple-600 hover:bg-purple-700 text-white text-xs px-4'
                          }
                        >
                          Launch
                        </Button>
                        <ArrowRight className={
                          color.primary === 'blue-600' ? 'w-4 h-4 text-blue-600 group-hover:translate-x-1 transition-transform' :
                          color.primary === 'emerald-600' ? 'w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform' :
                          'w-4 h-4 text-purple-600 group-hover:translate-x-1 transition-transform'
                        } />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>



          </div>
        </div>
      </Layout>
      
      <BottomNavigation />
    </div>
  );
}