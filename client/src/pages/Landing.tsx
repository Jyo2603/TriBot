import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Briefcase, Calendar, Lightbulb } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  const handleGetStarted = () => {
    window.location.href = "/register";
  };

  const features = [
    {
      icon: BookOpen,
      title: "Study Companion",
      description: "Upload PDFs and notes to get summaries, flashcards, and personalized quizzes.",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
      iconColor: "text-blue-600 dark:text-blue-400",
    },
    {
      icon: Briefcase,
      title: "Career Coach",
      description: "Optimize your resume, match job descriptions, and prepare for interviews.",
      bgColor: "bg-green-100 dark:bg-green-900/30",
      iconColor: "text-green-600 dark:text-green-400",
    },
    {
      icon: Calendar,
      title: "Focus Planner",
      description: "Plan your day with natural language and sync with your calendar.",
      bgColor: "bg-purple-100 dark:bg-purple-900/30",
      iconColor: "text-purple-600 dark:text-purple-400",
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Abstract Wave Background */}
      <div className="absolute inset-0 z-0">
        <svg 
          className="absolute inset-0 w-full h-full" 
          viewBox="0 0 1200 800" 
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="waveGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgb(59, 130, 246)" stopOpacity="0.1" />
              <stop offset="50%" stopColor="rgb(16, 185, 129)" stopOpacity="0.08" />
              <stop offset="100%" stopColor="rgb(139, 92, 246)" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id="waveGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(16, 185, 129)" stopOpacity="0.08" />
              <stop offset="50%" stopColor="rgb(139, 92, 246)" stopOpacity="0.06" />
              <stop offset="100%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
            </linearGradient>
          </defs>
          
          {/* Wave layers for depth */}
          <path
            d="M0,200 C300,100 500,300 800,200 C1000,100 1100,250 1200,200 L1200,0 L0,0 Z"
            fill="url(#waveGradient1)"
          />
          <path
            d="M0,300 C200,200 400,400 600,300 C800,200 1000,350 1200,300 L1200,0 L0,0 Z"
            fill="url(#waveGradient2)"
          />
          <path
            d="M0,150 C350,50 550,250 900,150 C1050,50 1150,200 1200,150 L1200,0 L0,0 Z"
            fill="url(#waveGradient1)"
            opacity="0.5"
          />
        </svg>
        
        {/* Floating elements for additional depth */}
        <div className="absolute top-20 left-10 w-4 h-4 bg-blue-400/20 dark:bg-blue-400/10 rounded-full animate-pulse" />
        <div className="absolute top-40 right-20 w-6 h-6 bg-green-400/20 dark:bg-green-400/10 rounded-full animate-pulse delay-1000" />
        <div className="absolute top-60 left-1/4 w-3 h-3 bg-purple-400/20 dark:bg-purple-400/10 rounded-full animate-pulse delay-2000" />
        <div className="absolute bottom-1/3 right-1/3 w-5 h-5 bg-blue-400/15 dark:bg-blue-400/8 rounded-full animate-pulse delay-500" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Header */}
        <div className="px-6 pt-16 pb-12 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-lg">
            <Lightbulb className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4 tracking-tight" data-testid="text-welcome-title">
            Welcome to TriBot
          </h1>
          <p className="text-gray-600 dark:text-gray-300 text-xl md:text-2xl leading-relaxed max-w-3xl mx-auto font-light" data-testid="text-welcome-subtitle">
            Your AI companion with three specialized brains to help you study, advance your career, and plan your day.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="flex-1 px-6 max-w-4xl mx-auto w-full">
          <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                  <CardContent className="p-8">
                    <div className="text-center space-y-4">
                      <div className={`w-16 h-16 ${feature.bgColor} rounded-2xl mx-auto flex items-center justify-center shadow-lg`}>
                        <Icon className={`w-8 h-8 ${feature.iconColor}`} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3" data-testid={`text-feature-title-${index}`}>
                          {feature.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed" data-testid={`text-feature-description-${index}`}>
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* CTA Button */}
        <div className="p-6 pt-12 pb-16 max-w-md mx-auto w-full space-y-4">
          <Button 
            onClick={handleGetStarted}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-6 px-8 rounded-2xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 text-lg"
            data-testid="button-get-started"
          >
            Get Started with TriBot
          </Button>
          
          <div className="text-center">
            <span className="text-gray-600 dark:text-gray-400 text-sm">
              Already have an account?{" "}
            </span>
            <Link href="/login">
              <Button variant="link" className="p-0 h-auto text-sm" data-testid="link-login">
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
