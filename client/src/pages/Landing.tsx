import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Briefcase, Calendar, Lightbulb, Sparkles, Zap, Target, ArrowRight, Check, Brain, Settings, Palette } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  const handleGetStarted = () => {
    window.location.href = "/register";
  };

  const capabilities = [
    {
      icon: Brain,
      title: "Intelligent Processing",
      description: "Advanced AI models understand context, extract insights, and provide meaningful analysis from your documents and data.",
      bgColor: "bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/40 dark:to-indigo-900/40",
      iconColor: "text-blue-600 dark:text-blue-400",
      accentColor: "from-blue-500 to-indigo-600"
    },
    {
      icon: Settings,
      title: "Automated Workflows",
      description: "Streamline repetitive tasks with intelligent automation that learns your patterns and optimizes your workflow.",
      bgColor: "bg-gradient-to-br from-emerald-50 to-green-100 dark:from-emerald-900/40 dark:to-green-900/40",
      iconColor: "text-emerald-600 dark:text-emerald-400",
      accentColor: "from-emerald-500 to-green-600"
    },
    {
      icon: Palette,
      title: "Personalized Experience",
      description: "Adapts to your unique working style, preferences, and goals to deliver customized solutions and recommendations.",
      bgColor: "bg-gradient-to-br from-violet-50 to-purple-100 dark:from-violet-900/40 dark:to-purple-900/40",
      iconColor: "text-violet-600 dark:text-violet-400",
      accentColor: "from-violet-500 to-purple-600"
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
          <div className="relative w-24 h-24 bg-gradient-to-br from-blue-500 via-purple-600 to-indigo-600 rounded-3xl mx-auto mb-8 flex items-center justify-center shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-3xl opacity-75 animate-pulse"></div>
            <Lightbulb className="w-12 h-12 text-white relative z-10" />
            <div className="absolute -top-1 -right-1">
              <Sparkles className="w-6 h-6 text-yellow-400 animate-bounce" />
            </div>
          </div>
          
          <div className="mb-6">
            <h1 className="text-5xl md:text-7xl font-extrabold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-4 tracking-tight" data-testid="text-welcome-title">
              Meet TriBot
            </h1>
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="h-1 w-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"></div>
              <Zap className="w-6 h-6 text-yellow-500 animate-pulse" />
              <div className="h-1 w-12 bg-gradient-to-r from-purple-600 to-blue-500 rounded-full"></div>
            </div>
          </div>
          
          <p className="text-gray-600 dark:text-gray-300 text-xl md:text-2xl leading-relaxed max-w-4xl mx-auto font-medium mb-8" data-testid="text-welcome-subtitle">
            Three specialized AI brains working together to accelerate your learning, advance your career, and organize your life.
          </p>
          
          {/* Value Propositions */}
          <div className="flex flex-wrap justify-center gap-4 max-w-3xl mx-auto">
            {[
              { icon: Target, text: "AI-Powered Learning" },
              { icon: Zap, text: "Career Acceleration" },
              { icon: Sparkles, text: "Smart Organization" }
            ].map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={index} className="flex items-center gap-2 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
                  <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{item.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Core Capabilities Cards */}
        <div className="flex-1 px-6 max-w-5xl mx-auto w-full">
          <div className="grid gap-8 md:grid-cols-1 lg:grid-cols-3">
            {capabilities.map((capability, index) => {
              const Icon = capability.icon;
              return (
                <Card key={index} className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 group overflow-hidden relative">
                  {/* Gradient accent line */}
                  <div className={`h-1 w-full bg-gradient-to-r ${capability.accentColor}`} />
                  
                  <CardContent className="p-8 relative">
                    {/* Background decoration */}
                    <div className="absolute top-0 right-0 w-24 h-24 opacity-5 group-hover:opacity-10 transition-opacity duration-500">
                      <Icon className="w-full h-full text-gray-400" />
                    </div>
                    
                    <div className="text-center space-y-6 relative z-10">
                      <div className={`w-18 h-18 ${capability.bgColor} rounded-3xl mx-auto flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 relative`}>
                        <Icon className={`w-9 h-9 ${capability.iconColor} group-hover:scale-110 transition-transform duration-300`} />
                        <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </div>
                      
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 group-hover:text-gray-700 dark:group-hover:text-gray-100 transition-colors" data-testid={`text-capability-title-${index}`}>
                          {capability.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors" data-testid={`text-capability-description-${index}`}>
                          {capability.description}
                        </p>
                      </div>
                      
                      {/* Subtle call to action */}
                      <div className="pt-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                        <div className={`inline-flex items-center space-x-2 text-sm font-medium bg-gradient-to-r ${capability.accentColor} bg-clip-text text-transparent`}>
                          <span>Learn More</span>
                          <ArrowRight className="w-4 h-4 text-gray-400" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Enhanced CTA Section */}
        <div className="p-6 pt-12 pb-16 max-w-lg mx-auto w-full space-y-6">
          {/* Trust Indicators */}
          <div className="flex justify-center items-center gap-6 mb-8">
            {[
              "✨ AI-Powered",
              "🚀 Instant Setup", 
              "🔒 Secure"
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-1">
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{feature}</span>
              </div>
            ))}
          </div>
          
          <Button 
            onClick={handleGetStarted}
            className="w-full bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 text-white font-bold py-7 px-8 rounded-2xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 text-lg relative overflow-hidden group"
            data-testid="button-get-started"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
            <span className="relative flex items-center justify-center gap-2">
              Start Your AI Journey
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
          </Button>
          
          <div className="text-center">
            <span className="text-gray-600 dark:text-gray-400 text-sm">
              Already have an account?{" "}
            </span>
            <Link href="/login">
              <Button variant="link" className="p-0 h-auto text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300" data-testid="link-login">
                Sign in →
              </Button>
            </Link>
          </div>
          
          <p className="text-center text-xs text-gray-500 dark:text-gray-500 mt-4">
            Free to start • No credit card required • Takes 2 minutes
          </p>
        </div>
      </div>
    </div>
  );
}
