import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Layout } from "@/components/Layout";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { BookOpen, Briefcase, Calendar, Upload, FileText, Plus, ArrowRight, Sparkles, Trophy, Clock, BarChart3 } from "lucide-react";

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
      bgColor: "bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30",
      iconColor: "text-blue-600 dark:text-blue-400",
      path: "/study",
      testId: "card-study",
      gradient: "from-blue-500 to-indigo-600"
    },
    {
      title: "Career Coach", 
      description: "Accelerate your career with intelligent resume optimization and job matching",
      icon: Briefcase,
      bgColor: "bg-gradient-to-br from-emerald-50 to-green-100 dark:from-emerald-900/30 dark:to-green-900/30",
      iconColor: "text-emerald-600 dark:text-emerald-400",
      path: "/career",
      testId: "card-career",
      gradient: "from-emerald-500 to-green-600"
    },
    {
      title: "Focus Planner",
      description: "Master productivity with natural language planning and smart scheduling",
      icon: Calendar,
      bgColor: "bg-gradient-to-br from-violet-50 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30",
      iconColor: "text-violet-600 dark:text-violet-400",
      path: "/planner",
      testId: "card-planner",
      gradient: "from-violet-500 to-purple-600"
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
      action: () => setLocation("/career"),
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
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="flex-1 flex flex-col">
      <Layout
        title={`${getTimeOfDay()}, ${user?.firstName || 'there'}`}
      >
        <div className="flex-1 px-6 py-8 overflow-auto">
          <div className="max-w-6xl mx-auto">
            {/* Enhanced Welcome Section */}
            <div className="mb-12 text-center">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Welcome to TriBot
                </h2>
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-lg mb-8 font-medium max-w-2xl mx-auto" data-testid="text-greeting-subtitle">
                What would you like to accomplish today? Choose your AI companion and let's get productive.
              </p>
              
              {/* Productivity Stats */}
              <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-8">
                {[
                  { icon: Trophy, label: "Tasks Done", value: "12", color: "text-yellow-600" },
                  { icon: Clock, label: "Focus Time", value: "2.5h", color: "text-blue-600" },
                  { icon: BarChart3, label: "This Week", value: "+25%", color: "text-green-600" }
                ].map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                      <Icon className={`w-5 h-5 ${stat.color} mx-auto mb-2`} />
                      <div className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</div>
                      <div className="text-lg font-bold text-gray-900 dark:text-white">{stat.value}</div>
                    </div>
                  );
                })}
              </div>
            </div>

          {/* Brain Cards */}
          <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3 mb-12">
            {brainCards.map((brain, index) => {
              const Icon = brain.icon;
              return (
                <Card 
                  key={index}
                  className="cursor-pointer hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border-0 bg-white dark:bg-gray-800 shadow-lg overflow-hidden group"
                  onClick={() => setLocation(brain.path)}
                  data-testid={brain.testId}
                >
                  <div className={`h-1 bg-gradient-to-r ${brain.gradient}`} />
                  <CardContent className="p-8">
                    <div className="text-center space-y-4">
                      <div className={`w-16 h-16 ${brain.bgColor} rounded-2xl mx-auto flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow`}>
                        <Icon className={`w-8 h-8 ${brain.iconColor}`} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3" data-testid={`text-brain-title-${index}`}>
                          {brain.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 leading-relaxed" data-testid={`text-brain-description-${index}`}>
                          {brain.description}
                        </p>
                      </div>
                      <div className="pt-4">
                        <div className={`inline-flex items-center space-x-2 text-sm font-medium bg-gradient-to-r ${brain.gradient} bg-clip-text text-transparent`}>
                          <span>Get Started</span>
                          <ArrowRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="mb-12">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6" data-testid="text-quick-actions-title">
              Quick Actions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={index}
                    variant="outline"
                    className="h-auto p-6 flex flex-col items-center space-y-3 bg-white dark:bg-gray-800 hover:shadow-lg hover:scale-105 transition-all duration-200 border-gray-200 dark:border-gray-700"
                    onClick={action.action}
                    data-testid={action.testId}
                  >
                    <div className="w-12 h-12 bg-gray-50 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                      <Icon className={`w-6 h-6 ${action.iconColor}`} />
                    </div>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {action.title}
                    </span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Enhanced Recent Activity */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="text-recent-activity-title">
                Your Journey Starts Here
              </h3>
              <Sparkles className="w-6 h-6 text-yellow-500 animate-pulse" />
            </div>
            
            <div className="grid gap-6 md:grid-cols-2">
              {/* Getting Started Card */}
              <Card className="bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-blue-900/20 dark:via-gray-800 dark:to-purple-900/20 border-blue-200 dark:border-blue-800">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                    <Sparkles className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Ready to get started?</h4>
                  <p className="text-gray-600 dark:text-gray-400 mb-4" data-testid="text-no-recent-activity">
                    Your AI companions are ready to help you learn, grow, and stay organized.
                  </p>
                  <div className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center justify-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      <span>Upload your first document</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      <span>Build your dream resume</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Plan your perfect day</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Tips Card */}
              <Card className="bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-emerald-900/20 dark:via-gray-800 dark:to-green-900/20 border-emerald-200 dark:border-emerald-800">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                    <Trophy className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 text-center">Pro Tips</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-gray-600 dark:text-gray-400">Start with Study Companion to analyze documents and create flashcards</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-gray-600 dark:text-gray-400">Use Career Coach to optimize your resume for better job matches</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-gray-600 dark:text-gray-400">Let Focus Planner organize your tasks with natural language</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          </div>
        </div>
      </Layout>
      
      <BottomNavigation />
    </div>
  );
}
