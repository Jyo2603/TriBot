import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { ArrowLeft, Check, Eye, EyeOff, Sparkles, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { resetPasswordSchema } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import type { z } from 'zod';

type ResetPasswordData = z.infer<typeof resetPasswordSchema>;

export default function ResetPassword() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Get email and OTP from URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const emailParam = urlParams.get('email');
    const otpParam = urlParams.get('otp');
    
    if (emailParam && otpParam) {
      setEmail(emailParam);
      setOtp(otpParam);
      form.setValue('email', emailParam);
      form.setValue('otp', otpParam);
    } else {
      // Redirect to forgot password if no email or OTP
      setLocation('/forgot-password');
    }
  }, []);

  const form = useForm<ResetPasswordData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: '',
      otp: '',
      newPassword: '',
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (data: ResetPasswordData) => {
      return await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: (data) => {
      setIsSuccess(true);
      toast({
        title: "Password reset successful",
        description: data.message,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || 'Failed to reset password',
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ResetPasswordData) => {
    resetPasswordMutation.mutate(data);
  };

  if (isSuccess) {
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
              <linearGradient id="successFlowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgb(20, 184, 166)" stopOpacity="0.12" />
                <stop offset="30%" stopColor="rgb(6, 182, 212)" stopOpacity="0.10" />
                <stop offset="70%" stopColor="rgb(59, 130, 246)" stopOpacity="0.08" />
                <stop offset="100%" stopColor="rgb(147, 51, 234)" stopOpacity="0.06" />
              </linearGradient>
              <linearGradient id="successFlowGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgb(6, 182, 212)" stopOpacity="0.10" />
                <stop offset="40%" stopColor="rgb(59, 130, 246)" stopOpacity="0.08" />
                <stop offset="60%" stopColor="rgb(139, 69, 219)" stopOpacity="0.07" />
                <stop offset="80%" stopColor="rgb(16, 185, 129)" stopOpacity="0.06" />
                <stop offset="100%" stopColor="rgb(20, 184, 166)" stopOpacity="0.04" />
              </linearGradient>
              <linearGradient id="successFlowGradient3" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="rgb(16, 185, 129)" stopOpacity="0.08" />
                <stop offset="30%" stopColor="rgb(139, 69, 219)" stopOpacity="0.07" />
                <stop offset="70%" stopColor="rgb(6, 182, 212)" stopOpacity="0.06" />
                <stop offset="100%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              </linearGradient>
              <filter id="successGlow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge> 
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            
            <path
              d="M0,300 C150,180 300,420 450,300 C600,180 750,420 900,300 C1050,180 1200,420 1400,300 L1400,0 L0,0 Z"
              fill="url(#successFlowGradient1)"
              filter="url(#successGlow)"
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
              fill="url(#successFlowGradient2)"
              filter="url(#successGlow)"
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
              fill="url(#successFlowGradient3)"
              filter="url(#successGlow)"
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
              fill="url(#successFlowGradient1)"
              filter="url(#successGlow)"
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

        <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-md my-8">
            <div className="text-center mb-10">
              <div className="relative w-20 h-20 bg-gradient-to-br from-emerald-500 via-blue-600 to-cyan-600 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-3xl opacity-75 animate-pulse"></div>
                <Check className="w-10 h-10 text-white relative z-10" />
                <div className="absolute -top-1 -right-1">
                  <Sparkles className="w-5 h-5 text-yellow-400 animate-bounce" />
                </div>
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-800 via-cyan-600 via-blue-600 to-purple-600 dark:from-cyan-300 dark:via-cyan-200 dark:via-blue-200 dark:to-purple-300 bg-clip-text text-transparent mb-3">Password Reset Complete</h1>
              <p className="text-gray-600 dark:text-gray-300 text-lg font-medium">Your password has been successfully reset. You can now log in with your new password.</p>
              <div className="flex items-center justify-center gap-2 mt-4">
                <div className="h-1 w-8 bg-gradient-to-r from-emerald-500 to-blue-600 rounded-full"></div>
                <Zap className="w-4 h-4 text-yellow-500 animate-pulse" />
                <div className="h-1 w-8 bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full"></div>
              </div>
            </div>
            <Card className="shadow-2xl border-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl overflow-hidden">
              <CardHeader className="text-center pb-6 pt-8">
                <div className="w-full h-1 bg-gradient-to-r from-emerald-500 to-blue-600 absolute top-0 left-0"></div>
              </CardHeader>
              <CardContent className="px-8 pb-8">
                <Link href="/login">
                  <Button className="w-full h-12 bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 hover:from-cyan-700 hover:via-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]" data-testid="button-go-to-login">
                    Go to Login
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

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
        <div className="w-full max-w-md">
          {/* Header Section */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center space-x-2 mb-6">
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 dark:from-blue-400 dark:via-purple-400 dark:to-indigo-400 bg-clip-text text-transparent">
                TriBot
              </h1>
            </div>
            <p className="text-lg text-gray-600 dark:text-gray-300 font-medium">
              Reset Your Password
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Enter your new password for {email}
            </p>
          </div>

          {/* Main Card */}
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-0 shadow-2xl">
            <CardContent className="p-8 space-y-6">
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    New Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your new password"
                      data-testid="input-new-password"
                      {...form.register('newPassword')}
                      disabled={resetPasswordMutation.isPending}
                      className="w-full h-12 px-4 pr-12 bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                      data-testid="button-toggle-password"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4 text-gray-500" />
                      ) : (
                        <Eye className="w-4 h-4 text-gray-500" />
                      )}
                    </Button>
                  </div>
                  {form.formState.errors.newPassword && (
                    <p className="text-sm text-red-600 dark:text-red-400">
                      {form.formState.errors.newPassword.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Must be at least 8 characters long
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]"
                  disabled={resetPasswordMutation.isPending}
                  data-testid="button-reset-password"
                >
                  {resetPasswordMutation.isPending ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Resetting...</span>
                    </div>
                  ) : (
                    'Reset Password'
                  )}
                </Button>

                <div className="text-center pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    Remember your password?
                  </p>
                  <Link href="/login">
                    <Button variant="outline" className="w-full h-12 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-all duration-200" data-testid="link-back-to-login">
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Back to Login
                    </Button>
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Footer */}
          <div className="text-center mt-8">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Your password will be securely encrypted
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}