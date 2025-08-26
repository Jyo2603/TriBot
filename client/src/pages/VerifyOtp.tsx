import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { verifyOtpSchema, resendOtpSchema, type VerifyOtpData, type ResendOtpData } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft, Mail, RefreshCw, Sparkles, Zap, Shield } from "lucide-react";

interface VerifyOtpProps {
  email: string;
  onBack: () => void;
  onVerified: () => void;
}

export default function VerifyOtp({ email, onBack, onVerified }: VerifyOtpProps) {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<VerifyOtpData>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      email,
      otp: "",
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async (data: VerifyOtpData) => {
      return apiRequest('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    },
    onSuccess: (response) => {
      // Store the JWT token for automatic login
      localStorage.setItem('auth_token', response.accessToken);
      
      // Invalidate auth query to trigger immediate refetch with new token
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      
      toast({
        title: "Email Verified!",
        description: response.message,
      });
      
      // Small delay to ensure auth state updates before navigation
      setTimeout(() => {
        navigate('/');
      }, 100);
    },
    onError: (error: any) => {
      toast({
        title: "Verification Failed",
        description: error.message || "Please check your code and try again",
        variant: "destructive",
      });
    },
  });

  const resendMutation = useMutation({
    mutationFn: async (data: ResendOtpData) => {
      return apiRequest('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    },
    onSuccess: (response) => {
      toast({
        title: "Code Sent!",
        description: response.message,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Resend",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: VerifyOtpData) => {
    verifyMutation.mutate(data);
  };

  const handleResendOtp = () => {
    resendMutation.mutate({ email });
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 dark:from-gray-900 dark:via-blue-950 dark:to-cyan-950">
      {/* Enhanced Flowing Wave Background - Same as Landing */}
      <div className="absolute inset-0 z-0">
        <svg 
          className="absolute inset-0 w-full h-full" 
          viewBox="0 0 1400 900" 
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="flowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgb(20, 184, 166)" stopOpacity="0.12" />
              <stop offset="30%" stopColor="rgb(6, 182, 212)" stopOpacity="0.10" />
              <stop offset="70%" stopColor="rgb(59, 130, 246)" stopOpacity="0.08" />
              <stop offset="100%" stopColor="rgb(147, 51, 234)" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id="flowGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(6, 182, 212)" stopOpacity="0.10" />
              <stop offset="40%" stopColor="rgb(59, 130, 246)" stopOpacity="0.08" />
              <stop offset="60%" stopColor="rgb(139, 69, 219)" stopOpacity="0.07" />
              <stop offset="80%" stopColor="rgb(16, 185, 129)" stopOpacity="0.06" />
              <stop offset="100%" stopColor="rgb(20, 184, 166)" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="flowGradient3" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="rgb(16, 185, 129)" stopOpacity="0.08" />
              <stop offset="30%" stopColor="rgb(139, 69, 219)" stopOpacity="0.07" />
              <stop offset="70%" stopColor="rgb(6, 182, 212)" stopOpacity="0.06" />
              <stop offset="100%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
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

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-8">
        <Card className="w-full max-w-md shadow-2xl border-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl overflow-hidden">
          <CardHeader className="text-center pt-6 pb-6">
            <div className="w-full h-1 bg-gradient-to-r from-emerald-500 to-blue-600 absolute top-0 left-0"></div>
            
            <div className="flex items-center justify-center mb-4">
              <div className="relative w-16 h-16 bg-gradient-to-br from-emerald-500 via-blue-600 to-cyan-600 rounded-2xl flex items-center justify-center shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-2xl opacity-75 animate-pulse"></div>
                <Shield className="w-8 h-8 text-white relative z-10" />
                <div className="absolute -top-1 -right-1">
                  <Sparkles className="w-4 h-4 text-yellow-400 animate-bounce" />
                </div>
              </div>
            </div>
            
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-cyan-800 via-cyan-600 via-blue-600 to-purple-600 dark:from-cyan-300 dark:via-cyan-200 dark:via-blue-200 dark:to-purple-300 bg-clip-text text-transparent mb-2">Check Your Email</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300 text-lg font-medium">
              We've sent a 6-digit verification code to
              <div className="font-bold text-emerald-600 dark:text-emerald-400 mt-1">{email}</div>
            </CardDescription>
            
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="h-1 w-8 bg-gradient-to-r from-emerald-500 to-blue-600 rounded-full"></div>
              <Zap className="w-4 h-4 text-yellow-500 animate-pulse" />
              <div className="h-1 w-8 bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full"></div>
            </div>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="otp"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 block text-center">Enter Verification Code</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="000000"
                          maxLength={6}
                          className="text-center text-3xl font-bold tracking-widest h-16 border-2 border-gray-200 dark:border-gray-600 focus:border-emerald-500 dark:focus:border-emerald-400 rounded-2xl bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm transition-all duration-300 hover:bg-white/70 dark:hover:bg-gray-700/70 focus:bg-white dark:focus:bg-gray-700 bg-gradient-to-r from-blue-600 via-cyan-500 to-purple-600 bg-clip-text text-transparent placeholder:text-gray-400 dark:placeholder:text-gray-500"
                          data-testid="input-otp"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full h-14 bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white font-bold rounded-2xl transition-all duration-500 shadow-2xl hover:shadow-emerald-500/25 hover:scale-105 transform"
                  disabled={verifyMutation.isPending}
                  data-testid="button-verify-otp"
                >
                  {verifyMutation.isPending ? (
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Verifying...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5" />
                      Verify Email
                    </div>
                  )}
                </Button>
            </form>
          </Form>

              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-2 justify-center mb-4">
                  <div className="h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent flex-1"></div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">DIDN'T RECEIVE CODE?</span>
                  <div className="h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent flex-1"></div>
                </div>
                
                <Button 
                  onClick={handleResendOtp}
                  disabled={resendMutation.isPending}
                  variant="outline"
                  className="w-full h-12 border-2 border-emerald-200 dark:border-emerald-700 hover:border-emerald-400 dark:hover:border-emerald-500 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 font-semibold rounded-xl transition-all duration-300"
                  data-testid="button-resend-otp"
                >
                  <RefreshCw className={`mr-2 h-4 w-4 ${resendMutation.isPending ? 'animate-spin' : ''}`} />
                  {resendMutation.isPending ? "Sending..." : "Resend Code"}
                </Button>
                
                <Button 
                  onClick={onBack}
                  variant="ghost"
                  className="w-full h-12 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 font-semibold rounded-xl transition-all duration-300"
                  data-testid="button-back"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Registration
                </Button>
              </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}