import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Briefcase, Calendar, Lightbulb, Sparkles, Zap, Target, ArrowRight, Check, Brain, Settings, Palette } from "lucide-react";
import { Link } from "wouter";
import { useEffect, useState } from "react";

export default function Landing() {
  const [isVisible, setIsVisible] = useState(false);
  const [flippedCards, setFlippedCards] = useState<{[key: number]: boolean}>({});
  
  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleGetStarted = () => {
    window.location.href = "/register";
  };

  const toggleCardFlip = (index: number) => {
    setFlippedCards(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const capabilities = [
    {
      icon: Brain,
      title: "Study Companion",
      description: "Transform documents into interactive learning experiences with AI-powered analysis and personalized study tools.",
      bgColor: "bg-gradient-to-br from-blue-50 to-cyan-100 dark:from-blue-900/40 dark:to-cyan-900/40",
      iconColor: "text-blue-600 dark:text-blue-400",
      accentColor: "from-blue-500 to-cyan-600",
      features: [
        "Document analysis & smart summaries",
        "Interactive flashcard generation",
        "AI-powered quiz creation",
        "Key concepts extraction",
        "Learning progress tracking"
      ]
    },
    {
      icon: Settings,
      title: "Career Coach",
      description: "Accelerate your professional growth with intelligent resume optimization and strategic career guidance.",
      bgColor: "bg-gradient-to-br from-emerald-50 to-teal-100 dark:from-emerald-900/40 dark:to-teal-900/40",
      iconColor: "text-emerald-600 dark:text-emerald-400",
      accentColor: "from-emerald-500 to-teal-600",
      features: [
        "Resume analysis & optimization",
        "Real-time job matching",
        "Skills gap identification",
        "Interview preparation tips",
        "Career progression insights"
      ]
    },
    {
      icon: Palette,
      title: "Focus Planner",
      description: "Master productivity with natural language planning and intelligent scheduling that adapts to your workflow.",
      bgColor: "bg-gradient-to-br from-teal-50 to-blue-100 dark:from-teal-900/40 dark:to-blue-900/40",
      iconColor: "text-teal-600 dark:text-teal-400",
      accentColor: "from-teal-500 to-blue-600",
      features: [
        "Natural language task creation",
        "Smart schedule optimization",
        "Productivity insights & analytics",
        "Goal tracking & milestones",
        "Intelligent time blocking"
      ]
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 dark:from-gray-900 dark:via-blue-950 dark:to-cyan-950">
      {/* Enhanced Flowing Wave Background */}
      <div className="absolute inset-0 z-0">
        <svg 
          className="absolute inset-0 w-full h-full" 
          viewBox="0 0 1400 900" 
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Enhanced gradients for flowing effect */}
            <linearGradient id="flowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgb(20, 184, 166)" stopOpacity="0.12" />
              <stop offset="30%" stopColor="rgb(6, 182, 212)" stopOpacity="0.10" />
              <stop offset="70%" stopColor="rgb(59, 130, 246)" stopOpacity="0.08" />
              <stop offset="100%" stopColor="rgb(99, 102, 241)" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id="flowGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(6, 182, 212)" stopOpacity="0.10" />
              <stop offset="40%" stopColor="rgb(59, 130, 246)" stopOpacity="0.08" />
              <stop offset="80%" stopColor="rgb(16, 185, 129)" stopOpacity="0.06" />
              <stop offset="100%" stopColor="rgb(20, 184, 166)" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="flowGradient3" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="rgb(16, 185, 129)" stopOpacity="0.08" />
              <stop offset="50%" stopColor="rgb(6, 182, 212)" stopOpacity="0.06" />
              <stop offset="100%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
            </linearGradient>
            
            {/* Filter for subtle glow */}
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Flowing wave layers with organic curves */}
          <path
            d="M0,300 C150,180 300,420 450,300 C600,180 750,420 900,300 C1050,180 1200,420 1400,300 L1400,0 L0,0 Z"
            fill="url(#flowGradient1)"
            filter="url(#glow)"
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
            fill="url(#flowGradient2)"
            filter="url(#glow)"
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
            fill="url(#flowGradient3)"
            filter="url(#glow)"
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
            fill="url(#flowGradient1)"
            filter="url(#glow)"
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
        
        {/* Enhanced floating elements with better animation */}
        <div className="absolute top-20 left-10 w-3 h-3 bg-cyan-400/25 dark:bg-cyan-400/15 rounded-full animate-pulse">
          <div className="absolute inset-0 bg-cyan-400/40 rounded-full animate-ping" />
        </div>
        <div className="absolute top-40 right-20 w-4 h-4 bg-blue-400/25 dark:bg-blue-400/15 rounded-full animate-pulse delay-1000">
          <div className="absolute inset-0 bg-blue-400/40 rounded-full animate-ping delay-1000" />
        </div>
        <div className="absolute top-60 left-1/4 w-2 h-2 bg-teal-400/25 dark:bg-teal-400/15 rounded-full animate-pulse delay-2000">
          <div className="absolute inset-0 bg-teal-400/40 rounded-full animate-ping delay-2000" />
        </div>
        <div className="absolute bottom-1/3 right-1/3 w-5 h-5 bg-cyan-400/20 dark:bg-cyan-400/10 rounded-full animate-pulse delay-500">
          <div className="absolute inset-0 bg-cyan-400/30 rounded-full animate-ping delay-500" />
        </div>
        <div className="absolute top-1/3 left-1/2 w-3 h-3 bg-blue-400/20 dark:bg-blue-400/10 rounded-full animate-pulse delay-3000">
          <div className="absolute inset-0 bg-blue-400/35 rounded-full animate-ping delay-3000" />
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Enhanced Header with Entrance Animation */}
        <div className={`px-6 pt-20 pb-16 text-center transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="relative w-28 h-28 bg-gradient-to-br from-cyan-500 via-blue-600 to-teal-600 rounded-3xl mx-auto mb-10 flex items-center justify-center shadow-2xl hover:shadow-cyan-500/25 transition-all duration-500 hover:scale-105 group">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-3xl opacity-75 animate-pulse group-hover:opacity-90 transition-opacity"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <Lightbulb className="w-14 h-14 text-white relative z-10 group-hover:scale-110 transition-transform duration-300" />
            <div className="absolute -top-2 -right-2">
              <Sparkles className="w-7 h-7 text-yellow-400 animate-bounce group-hover:text-yellow-300 transition-colors" />
            </div>
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-cyan-500/50 to-blue-600/50 blur-xl opacity-50 group-hover:opacity-75 transition-opacity -z-10"></div>
          </div>
          
          <div className={`mb-8 transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <h1 className="text-6xl md:text-8xl font-black bg-gradient-to-r from-gray-900 via-cyan-700 to-teal-800 dark:from-white dark:via-cyan-200 dark:to-teal-200 bg-clip-text text-transparent mb-6 tracking-tight leading-tight drop-shadow-sm" data-testid="text-welcome-title">
              Meet TriBot
            </h1>
            <div className="flex items-center justify-center gap-6 mb-8">
              <div className="h-1.5 w-16 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full animate-pulse"></div>
              <div className="relative">
                <Zap className="w-8 h-8 text-yellow-500 animate-bounce drop-shadow-lg" />
                <div className="absolute inset-0 w-8 h-8 bg-yellow-400/50 rounded-full blur-md animate-pulse"></div>
              </div>
              <div className="h-1.5 w-16 bg-gradient-to-r from-blue-600 to-teal-500 rounded-full animate-pulse delay-500"></div>
            </div>
          </div>
          
          <p className={`text-gray-700 dark:text-gray-200 text-xl md:text-3xl leading-relaxed max-w-5xl mx-auto font-semibold mb-12 transition-all duration-1000 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} data-testid="text-welcome-subtitle">
            Your personal AI trio for smarter studying, faster career growth, and effortless organization.
          </p>
          
          {/* Enhanced Value Propositions */}
          <div className={`flex flex-wrap justify-center gap-6 max-w-4xl mx-auto transition-all duration-1000 delay-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            {[
              { icon: Target, text: "AI-Powered Learning", color: "cyan" },
              { icon: Zap, text: "Career Acceleration", color: "blue" },
              { icon: Sparkles, text: "Smart Organization", color: "teal" }
            ].map((item, index) => {
              const Icon = item.icon;
              const delay = index * 200;
              return (
                <div 
                  key={index} 
                  className={`group flex items-center gap-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-2xl px-6 py-4 shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:bg-white/90 dark:hover:bg-gray-800/90 border border-${item.color}-200/50 dark:border-${item.color}-700/50`}
                  style={{ animationDelay: `${delay}ms` }}
                >
                  <div className={`p-2 bg-gradient-to-br from-${item.color}-100 to-${item.color}-200 dark:from-${item.color}-900/50 dark:to-${item.color}-800/50 rounded-xl group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className={`w-5 h-5 text-${item.color}-600 dark:text-${item.color}-400`} />
                  </div>
                  <span className="text-base font-semibold text-gray-800 dark:text-gray-200 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{item.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Enhanced Core Capabilities Cards */}
        <div className={`flex-1 px-6 max-w-6xl mx-auto w-full transition-all duration-1000 delay-900 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="grid gap-10 md:grid-cols-1 lg:grid-cols-3">
            {capabilities.map((capability, index) => {
              const Icon = capability.icon;
              const animationDelay = index * 200;
              const isFlipped = flippedCards[index];
              
              return (
                <div 
                  key={index} 
                  className="relative h-[400px] perspective-1000"
                  style={{ animationDelay: `${animationDelay}ms` }}
                >
                  {/* Card Container with 3D flip */}
                  <div className={`relative w-full h-full transition-transform duration-700 transform-style-preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
                    
                    {/* Front Side */}
                    <Card className="absolute inset-0 w-full h-full bg-white/95 dark:bg-gray-800/95 backdrop-blur-md border border-gray-200/60 dark:border-gray-700/60 shadow-2xl hover:shadow-3xl transition-all duration-700 hover:scale-[1.02] group overflow-hidden backface-hidden">
                      {/* Enhanced gradient accent with glow */}
                      <div className={`h-2 w-full bg-gradient-to-r ${capability.accentColor} relative`}>
                        <div className={`absolute inset-0 bg-gradient-to-r ${capability.accentColor} blur-sm opacity-60`}></div>
                      </div>
                      
                      <CardContent className="p-10 relative h-full flex flex-col">
                        {/* Enhanced background decoration */}
                        <div className="absolute top-0 right-0 w-32 h-32 opacity-3 group-hover:opacity-8 transition-all duration-700 group-hover:scale-110 group-hover:rotate-12">
                          <Icon className="w-full h-full text-gray-400" />
                        </div>
                        
                        {/* Subtle corner accent */}
                        <div className="absolute top-4 right-4 w-16 h-16 bg-gradient-to-br from-white/10 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        
                        <div className="text-center space-y-8 relative z-10 flex-1 flex flex-col justify-center">
                          <div className={`w-20 h-20 ${capability.bgColor} rounded-3xl mx-auto flex items-center justify-center shadow-xl group-hover:shadow-2xl transition-all duration-500 relative group-hover:scale-110`}>
                            <Icon className={`w-10 h-10 ${capability.iconColor} group-hover:scale-110 transition-transform duration-500`} />
                            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${capability.accentColor.replace('from-', 'from-').replace('to-', 'to-')} opacity-0 group-hover:opacity-20 blur-xl transition-all duration-500 -z-10`}></div>
                          </div>
                          
                          <div className="space-y-4">
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-gray-700 dark:group-hover:text-gray-100 transition-colors duration-300" data-testid={`text-capability-title-${index}`}>
                              {capability.title}
                            </h3>
                            <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-base group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-300" data-testid={`text-capability-description-${index}`}>
                              {capability.description}
                            </p>
                          </div>
                          
                          {/* Enhanced call to action */}
                          <div className="pt-6 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0">
                            <button
                              onClick={() => toggleCardFlip(index)}
                              className={`inline-flex items-center space-x-3 text-base font-semibold bg-gradient-to-r ${capability.accentColor} bg-clip-text text-transparent hover:scale-105 transition-transform duration-300 cursor-pointer`}
                              data-testid={`button-explore-features-${index}`}
                            >
                              <span>Explore Features</span>
                              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform duration-300" />
                            </button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Back Side */}
                    <Card className="absolute inset-0 w-full h-full bg-white/95 dark:bg-gray-800/95 backdrop-blur-md border border-gray-200/60 dark:border-gray-700/60 shadow-2xl hover:shadow-3xl transition-all duration-700 group overflow-hidden backface-hidden rotate-y-180">
                      {/* Enhanced gradient accent with glow */}
                      <div className={`h-2 w-full bg-gradient-to-r ${capability.accentColor} relative`}>
                        <div className={`absolute inset-0 bg-gradient-to-r ${capability.accentColor} blur-sm opacity-60`}></div>
                      </div>
                      
                      <CardContent className="p-10 relative h-full flex flex-col">
                        <div className="text-center space-y-6 relative z-10 flex-1 flex flex-col justify-center">
                          <div className={`w-16 h-16 ${capability.bgColor} rounded-2xl mx-auto flex items-center justify-center shadow-lg`}>
                            <Icon className={`w-8 h-8 ${capability.iconColor}`} />
                          </div>
                          
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6" data-testid={`text-capability-features-title-${index}`}>
                            {capability.title} Features
                          </h3>
                          
                          <div className="space-y-3 flex flex-col items-center">
                            {capability.features.map((feature, featureIndex) => (
                              <div key={featureIndex} className="flex items-center justify-center text-center">
                                <div className={`w-2 h-2 bg-gradient-to-r ${capability.accentColor} rounded-full mr-3 flex-shrink-0`}></div>
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300" data-testid={`text-feature-${index}-${featureIndex}`}>
                                  {feature}
                                </span>
                              </div>
                            ))}
                          </div>
                          
                          <button
                            onClick={() => toggleCardFlip(index)}
                            className="mt-6 inline-flex items-center justify-center space-x-2 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors duration-300 cursor-pointer"
                            data-testid={`button-back-to-card-${index}`}
                          >
                            <ArrowRight className="w-4 h-4 rotate-180" />
                            <span>Back to Overview</span>
                          </button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Enhanced CTA Section */}
        <div className={`p-8 pt-16 pb-20 max-w-2xl mx-auto w-full space-y-8 transition-all duration-1000 delay-1100 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* Enhanced Trust Indicators */}
          <div className="flex flex-wrap justify-center items-center gap-8 mb-12">
            {[
              { icon: "✨", text: "AI-Powered", color: "cyan" },
              { icon: "🚀", text: "Instant Setup", color: "blue" }, 
              { icon: "🔒", text: "Secure", color: "teal" }
            ].map((feature, index) => (
              <div key={index} className={`group flex items-center gap-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-xl px-4 py-3 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 border border-${feature.color}-200/50 dark:border-${feature.color}-700/50`}>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{feature.icon}</span>
                  <Check className={`w-5 h-5 text-${feature.color}-500`} />
                </div>
                <span className="text-base font-semibold text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{feature.text}</span>
              </div>
            ))}
          </div>
          
          <Button 
            onClick={handleGetStarted}
            className="w-full bg-gradient-to-r from-cyan-600 via-blue-600 to-teal-600 hover:from-cyan-700 hover:via-blue-700 hover:to-teal-700 text-white font-bold py-8 px-10 rounded-3xl transition-all duration-500 shadow-2xl hover:shadow-cyan-500/25 hover:scale-[1.02] text-xl relative overflow-hidden group border-2 border-white/20"
            data-testid="button-get-started"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/15 to-white/0 -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1200"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-teal-400/20 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <span className="relative flex items-center justify-center gap-3">
              <Sparkles className="w-6 h-6 animate-pulse" />
              Start Your AI Journey
              <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform duration-300" />
            </span>
          </Button>
          
          <div className="text-center space-y-3">
            <div>
              <span className="text-gray-600 dark:text-gray-400 text-base">
                Already have an account?{" "}
              </span>
              <Link href="/login">
                <Button variant="link" className="p-0 h-auto text-base font-bold text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors duration-300" data-testid="link-login">
                  Sign in →
                </Button>
              </Link>
            </div>
            
            <p className="text-center text-sm text-gray-500 dark:text-gray-400 font-medium">
              Free to start • No credit card required • Takes 2 minutes
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
