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
    <div className="flex-1 flex flex-col relative overflow-hidden">
      {/* Abstract Wave Background */}
      <div className="absolute inset-0 z-0">
        <svg 
          className="absolute inset-0 w-full h-full opacity-60" 
          viewBox="0 0 1200 800" 
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="homeWaveGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgb(59, 130, 246)" stopOpacity="0.15" />
              <stop offset="50%" stopColor="rgb(16, 185, 129)" stopOpacity="0.12" />
              <stop offset="100%" stopColor="rgb(139, 92, 246)" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id="homeWaveGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(16, 185, 129)" stopOpacity="0.12" />
              <stop offset="50%" stopColor="rgb(139, 92, 246)" stopOpacity="0.08" />
              <stop offset="100%" stopColor="rgb(59, 130, 246)" stopOpacity="0.05" />
            </linearGradient>
          </defs>
          
          {/* Animated Wave layers */}
          <path
            d="M0,300 C300,200 500,400 800,300 C1000,200 1100,350 1200,300 L1200,0 L0,0 Z"
            fill="url(#homeWaveGradient1)"
          >
            <animateTransform
              attributeName="transform"
              attributeType="XML"
              type="translate"
              values="0,0; 50,0; 0,0"
              dur="20s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,400 C200,300 400,500 600,400 C800,300 1000,450 1200,400 L1200,0 L0,0 Z"
            fill="url(#homeWaveGradient2)"
          >
            <animateTransform
              attributeName="transform"
              attributeType="XML"
              type="translate"
              values="0,0; -30,0; 0,0"
              dur="15s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,250 C350,150 550,350 900,250 C1050,150 1150,300 1200,250 L1200,0 L0,0 Z"
            fill="url(#homeWaveGradient1)"
            opacity="0.3"
          >
            <animateTransform
              attributeName="transform"
              attributeType="XML"
              type="translate"
              values="0,0; 25,0; 0,0"
              dur="25s"
              repeatCount="indefinite"
            />
          </path>
        </svg>
        
        {/* Floating elements */}
        <div className="absolute top-20 left-10 w-3 h-3 bg-blue-400/10 dark:bg-blue-400/5 rounded-full animate-pulse" />
        <div className="absolute top-40 right-20 w-4 h-4 bg-green-400/10 dark:bg-green-400/5 rounded-full animate-pulse delay-1000" />
        <div className="absolute top-60 left-1/4 w-2 h-2 bg-purple-400/10 dark:bg-purple-400/5 rounded-full animate-pulse delay-2000" />
        <div className="absolute bottom-1/3 right-1/3 w-3 h-3 bg-blue-400/8 dark:bg-blue-400/4 rounded-full animate-pulse delay-500" />
      </div>
      
      <Layout
        title={`${getTimeOfDay()}, ${user?.firstName || 'there'}`}
      >
        <div className="flex-1 px-6 py-8 overflow-auto relative z-10">
          <div className="max-w-6xl mx-auto">
            {/* Enhanced Welcome Section */}
            <div className="mb-8 text-center">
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
            </div>

            {/* Professional Journey Section - Moved to Top */}
            <div className="mb-12">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="text-recent-activity-title">
                  Your Journey Starts Here
                </h3>
                <Sparkles className="w-6 h-6 text-yellow-500 animate-pulse" />
              </div>
              
              <div className="grid gap-6 md:grid-cols-2">
                {/* Getting Started Card */}
                <div className="bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-blue-900/20 dark:via-gray-800 dark:to-purple-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                      <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Ready to get started?</h4>
                    <p className="text-gray-600 dark:text-gray-400 mb-6" data-testid="text-no-recent-activity">
                      Your AI companions are ready to help you learn, grow, and stay organized.
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-white/50 dark:bg-gray-700/30 rounded-xl">
                      <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      <span className="text-gray-700 dark:text-gray-300 font-medium">Upload your first document</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-white/50 dark:bg-gray-700/30 rounded-xl">
                      <Briefcase className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-gray-700 dark:text-gray-300 font-medium">Build your dream resume</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-white/50 dark:bg-gray-700/30 rounded-xl">
                      <Calendar className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                      <span className="text-gray-700 dark:text-gray-300 font-medium">Plan your perfect day</span>
                    </div>
                  </div>
                </div>
                
                {/* Pro Tips Card */}
                <div className="bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-emerald-900/20 dark:via-gray-800 dark:to-green-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
                      <Trophy className="w-8 h-8 text-white" />
                    </div>
                    <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Pro Tips</h4>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-start gap-4 p-3 bg-white/50 dark:bg-gray-700/30 rounded-xl">
                      <div className="w-3 h-3 bg-emerald-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-gray-700 dark:text-gray-300 leading-relaxed">Start with Study Companion to analyze documents and create flashcards</span>
                    </div>
                    <div className="flex items-start gap-4 p-3 bg-white/50 dark:bg-gray-700/30 rounded-xl">
                      <div className="w-3 h-3 bg-emerald-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-gray-700 dark:text-gray-300 leading-relaxed">Use Career Coach to optimize your resume for better job matches</span>
                    </div>
                    <div className="flex items-start gap-4 p-3 bg-white/50 dark:bg-gray-700/30 rounded-xl">
                      <div className="w-3 h-3 bg-emerald-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-gray-700 dark:text-gray-300 leading-relaxed">Let Focus Planner organize your tasks with natural language</span>
                    </div>
                  </div>
                </div>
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

          </div>
        </div>
      </Layout>
      
      <BottomNavigation />
    </div>
  );
}
