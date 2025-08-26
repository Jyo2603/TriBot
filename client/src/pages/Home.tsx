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
    <div className="flex-1 flex flex-col relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 dark:from-gray-900 dark:via-blue-950 dark:to-cyan-950">
      {/* Enhanced Flowing Wave Background - Same as Landing */}
      <div className="absolute inset-0 z-0">
        <svg 
          className="absolute inset-0 w-full h-full" 
          viewBox="0 0 1400 900" 
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="homeFlowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgb(20, 184, 166)" stopOpacity="0.12" />
              <stop offset="30%" stopColor="rgb(6, 182, 212)" stopOpacity="0.10" />
              <stop offset="70%" stopColor="rgb(59, 130, 246)" stopOpacity="0.08" />
              <stop offset="100%" stopColor="rgb(147, 51, 234)" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id="homeFlowGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(6, 182, 212)" stopOpacity="0.10" />
              <stop offset="40%" stopColor="rgb(59, 130, 246)" stopOpacity="0.08" />
              <stop offset="60%" stopColor="rgb(139, 69, 219)" stopOpacity="0.07" />
              <stop offset="80%" stopColor="rgb(16, 185, 129)" stopOpacity="0.06" />
              <stop offset="100%" stopColor="rgb(20, 184, 166)" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="homeFlowGradient3" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="rgb(16, 185, 129)" stopOpacity="0.08" />
              <stop offset="30%" stopColor="rgb(139, 69, 219)" stopOpacity="0.07" />
              <stop offset="70%" stopColor="rgb(6, 182, 212)" stopOpacity="0.06" />
              <stop offset="100%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
            </linearGradient>
            <filter id="homeGlow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          <path
            d="M0,300 C150,180 300,420 450,300 C600,180 750,420 900,300 C1050,180 1200,420 1400,300 L1400,0 L0,0 Z"
            fill="url(#homeFlowGradient1)"
            filter="url(#homeGlow)"
            opacity="0.7"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0;50,0;0,0"
              dur="20s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,180 C200,80 400,280 600,180 C800,80 1000,280 1200,180 C1300,80 1350,180 1400,150 L1400,0 L0,0 Z"
            fill="url(#homeFlowGradient2)"
            filter="url(#homeGlow)"
            opacity="0.6"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0;-30,0;0,0"
              dur="25s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,400 C250,250 500,550 750,400 C1000,250 1150,450 1400,380 L1400,0 L0,0 Z"
            fill="url(#homeFlowGradient3)"
            filter="url(#homeGlow)"
            opacity="0.5"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0;40,0;0,0"
              dur="30s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,120 C180,20 360,220 540,120 C720,20 900,220 1080,120 C1200,20 1300,120 1400,100 L1400,0 L0,0 Z"
            fill="url(#homeFlowGradient1)"
            filter="url(#homeGlow)"
            opacity="0.4"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0;-20,0;0,0"
              dur="35s"
              repeatCount="indefinite"
            />
          </path>
        </svg>
        
        <div className="absolute top-20 left-10 w-3 h-3 bg-cyan-400/25 dark:bg-cyan-400/15 rounded-full animate-pulse">
          <div className="absolute inset-0 bg-cyan-400/40 rounded-full animate-ping" />
        </div>
        <div className="absolute top-40 right-20 w-2 h-2 bg-purple-400/30 dark:bg-purple-400/20 rounded-full animate-pulse animation-delay-1000">
          <div className="absolute inset-0 bg-purple-400/50 rounded-full animate-ping animation-delay-1000" />
        </div>
        <div className="absolute bottom-32 left-16 w-4 h-4 bg-teal-400/20 dark:bg-teal-400/15 rounded-full animate-pulse animation-delay-2000">
          <div className="absolute inset-0 bg-teal-400/35 rounded-full animate-ping animation-delay-2000" />
        </div>
      </div>
      
      <Layout
        title={`${getTimeOfDay()}, ${user?.firstName || 'there'}`}
      >
        <div className="flex-1 px-6 py-8 overflow-auto relative z-10">
          <div className="max-w-6xl mx-auto">
            {/* Enhanced Welcome Section */}
            <div className="mb-10 text-center">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="relative w-14 h-14 bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-600 rounded-3xl flex items-center justify-center shadow-xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-3xl opacity-75 animate-pulse"></div>
                  <Brain className="w-7 h-7 text-white relative z-10" />
                  <div className="absolute -top-1 -right-1">
                    <Zap className="w-4 h-4 text-yellow-400 animate-bounce" />
                  </div>
                </div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-800 via-cyan-600 via-blue-600 to-purple-600 dark:from-cyan-300 dark:via-cyan-200 dark:via-blue-200 dark:to-purple-300 bg-clip-text text-transparent">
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

          {/* AI Brains - Modern Non-Card Design */}
          <div className="mb-12">
            <div className="text-center mb-10">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-cyan-700 via-blue-600 to-purple-600 dark:from-cyan-300 dark:via-blue-200 dark:to-purple-300 bg-clip-text text-transparent mb-3">
                Choose Your AI Specialist
              </h3>
              <div className="flex items-center justify-center gap-2">
                <div className="h-1 w-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full"></div>
                <Sparkles className="w-4 h-4 text-yellow-500 animate-pulse" />
                <div className="h-1 w-12 bg-gradient-to-r from-blue-600 to-purple-500 rounded-full"></div>
              </div>
            </div>
            
            <div className="grid gap-8 md:grid-cols-1 lg:grid-cols-3 max-w-6xl mx-auto">
              {brainCards.map((brain, index) => {
                const Icon = brain.icon;
                const gradientColors = {
                  0: { 
                    bg: 'from-cyan-500/10 via-blue-500/8 to-cyan-400/6', 
                    border: 'border-cyan-200/40 dark:border-cyan-600/30',
                    iconBg: 'from-cyan-500 via-blue-600 to-cyan-600',
                    textGrad: 'from-cyan-700 to-blue-700 dark:from-cyan-300 dark:to-blue-300'
                  },
                  1: { 
                    bg: 'from-emerald-500/10 via-teal-500/8 to-emerald-400/6', 
                    border: 'border-emerald-200/40 dark:border-emerald-600/30',
                    iconBg: 'from-emerald-500 via-teal-600 to-emerald-600',
                    textGrad: 'from-emerald-700 to-teal-700 dark:from-emerald-300 dark:to-teal-300'
                  },
                  2: { 
                    bg: 'from-purple-500/10 via-violet-500/8 to-purple-400/6', 
                    border: 'border-purple-200/40 dark:border-purple-600/30',
                    iconBg: 'from-purple-500 via-violet-600 to-purple-600',
                    textGrad: 'from-purple-700 to-violet-700 dark:from-purple-300 dark:to-violet-300'
                  }
                };
                
                const colors = gradientColors[index];
                
                return (
                  <div
                    key={index}
                    className={`group cursor-pointer transition-all duration-500 hover:scale-[1.03] hover:shadow-2xl`}
                    onClick={() => setLocation(brain.path)}
                    data-testid={brain.testId}
                  >
                    {/* Modern Gradient Box */}
                    <div className={`
                      relative p-8 rounded-3xl 
                      bg-gradient-to-br ${colors.bg} 
                      border ${colors.border}
                      backdrop-blur-xl 
                      shadow-xl hover:shadow-2xl 
                      transition-all duration-500
                      overflow-hidden
                    `}>
                      {/* Floating Icon */}
                      <div className="text-center mb-6">
                        <div className={`
                          relative w-20 h-20 mx-auto
                          bg-gradient-to-br ${colors.iconBg}
                          rounded-3xl flex items-center justify-center 
                          shadow-2xl group-hover:shadow-3xl
                          transform group-hover:scale-110 transition-all duration-500
                        `}>
                          <div className={`absolute inset-0 bg-gradient-to-br ${colors.iconBg} rounded-3xl opacity-75 animate-pulse`}></div>
                          <Icon className="w-10 h-10 text-white relative z-10" />
                          <div className="absolute -top-1 -right-1">
                            <Sparkles className="w-5 h-5 text-yellow-400 animate-bounce" />
                          </div>
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="text-center space-y-4">
                        <h3 className={`
                          text-2xl font-bold mb-3 
                          bg-gradient-to-r ${colors.textGrad} 
                          bg-clip-text text-transparent
                        `} data-testid={`text-brain-title-${index}`}>
                          {brain.title}
                        </h3>
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg" data-testid={`text-brain-description-${index}`}>
                          {brain.description}
                        </p>
                        
                        {/* Enhanced Call to Action */}
                        <div className="pt-6">
                          <div className={`
                            inline-flex items-center gap-3 px-6 py-3
                            bg-gradient-to-r ${colors.iconBg} 
                            rounded-2xl text-white font-semibold
                            shadow-lg hover:shadow-xl
                            transform group-hover:scale-105 transition-all duration-300
                          `}>
                            <span>Explore Now</span>
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
                      
                      {/* Subtle Background Pattern */}
                      <div className="absolute top-0 right-0 w-32 h-32 opacity-5">
                        <div className="w-full h-full bg-gradient-to-br from-white to-transparent rounded-full transform rotate-12"></div>
                      </div>
                    </div>
                  </div>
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
