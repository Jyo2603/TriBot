import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Layout } from "@/components/Layout";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { BookOpen, Briefcase, Calendar, Upload, FileText, Plus, ArrowRight, Sparkles, Trophy, Clock, BarChart3, Zap, Brain } from "lucide-react";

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
      path: "/career-coach",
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
            <div className="mb-10 text-center">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="relative w-14 h-14 bg-gradient-to-br from-blue-500 via-purple-600 to-indigo-600 rounded-3xl flex items-center justify-center shadow-xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-3xl opacity-75 animate-pulse"></div>
                  <Brain className="w-7 h-7 text-white relative z-10" />
                  <div className="absolute -top-1 -right-1">
                    <Zap className="w-4 h-4 text-yellow-400 animate-bounce" />
                  </div>
                </div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Welcome to TriBot
                </h2>
              </div>
              <p className="text-gray-700 dark:text-gray-300 text-xl font-medium max-w-3xl mx-auto leading-relaxed" data-testid="text-greeting-subtitle">
                Select your AI specialist to enhance productivity, accelerate learning, and achieve your professional goals efficiently.
              </p>
            </div>

            {/* Compact Helper Cards */}
            <div className="grid gap-4 md:grid-cols-2 mb-12 max-w-4xl mx-auto">
              {/* Getting Started Card - Compact */}
              <div className="bg-gradient-to-br from-blue-50/80 via-white to-purple-50/80 dark:from-blue-900/15 dark:via-gray-800/50 dark:to-purple-900/15 border border-blue-200/60 dark:border-blue-700/40 rounded-xl p-5 shadow-md hover:shadow-lg transition-all duration-300">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Ready to get started?</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <BookOpen className="w-4 h-4 text-blue-500" />
                        <span>Upload documents</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <Briefcase className="w-4 h-4 text-emerald-500" />
                        <span>Build your resume</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <Calendar className="w-4 h-4 text-violet-500" />
                        <span>Plan your schedule</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Pro Tips Card - Compact */}
              <div className="bg-gradient-to-br from-emerald-50/80 via-white to-green-50/80 dark:from-emerald-900/15 dark:via-gray-800/50 dark:to-green-900/15 border border-emerald-200/60 dark:border-emerald-700/40 rounded-xl p-5 shadow-md hover:shadow-lg transition-all duration-300">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-md flex-shrink-0">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Pro Tips</h4>
                    <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>Start with document analysis</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>Optimize resume for jobs</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2 flex-shrink-0"></div>
                        <span>Use natural language planning</span>
                      </div>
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


          </div>
        </div>
      </Layout>
      
      <BottomNavigation />
    </div>
  );
}
