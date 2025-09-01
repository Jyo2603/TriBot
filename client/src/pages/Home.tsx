import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Layout } from "@/components/Layout";
import { BottomNavigation } from "@/components/BottomNavigation";

import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { BookOpen, Briefcase, Calendar, ArrowRight } from "lucide-react";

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
      {/* Enhanced Flowing Wave Background */}
      <div className="absolute inset-0 z-0">
        <svg 
          className="absolute inset-0 w-full h-full" 
          viewBox="0 0 1800 1200" 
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
            d="M0,600 C200,450 400,750 600,600 C800,450 1000,750 1200,600 C1400,450 1600,750 1800,600 L1800,1200 L0,1200 Z"
            fill="url(#homeFlowGradient1)"
            filter="url(#homeGlow)"
            opacity="0.15"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0;60,0;0,0"
              dur="20s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,350 C250,200 500,500 750,350 C1000,200 1250,500 1500,350 C1650,200 1720,350 1800,320 L1800,1200 L0,1200 Z"
            fill="url(#homeFlowGradient2)"
            filter="url(#homeGlow)"
            opacity="0.12"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0;-40,0;0,0"
              dur="25s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,800 C300,600 600,1000 900,800 C1200,600 1500,1000 1800,800 L1800,1200 L0,1200 Z"
            fill="url(#homeFlowGradient3)"
            filter="url(#homeGlow)"
            opacity="0.18"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0;50,0;0,0"
              dur="30s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,150 C220,50 440,250 660,150 C880,50 1100,250 1320,150 C1520,50 1660,150 1800,120 L1800,1200 L0,1200 Z"
            fill="url(#homeFlowGradient1)"
            filter="url(#homeGlow)"
            opacity="0.10"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0;-30,0;0,0"
              dur="35s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,1000 C200,900 400,1100 600,1000 C800,900 1000,1100 1200,1000 C1400,900 1600,1100 1800,1000 L1800,1200 L0,1200 Z"
            fill="url(#homeFlowGradient2)"
            filter="url(#homeGlow)"
            opacity="0.20"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0;45,0;0,0"
              dur="22s"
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
                    <div className="flex items-start mb-4">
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