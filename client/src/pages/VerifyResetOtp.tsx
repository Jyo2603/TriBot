import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { ArrowLeft, Shield, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { resetPasswordOtpSchema } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import type { z } from 'zod';

type VerifyResetOtpData = z.infer<typeof resetPasswordOtpSchema>;

export default function VerifyResetOtp() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [email, setEmail] = useState('');

  // Get email from URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const emailParam = urlParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
      form.setValue('email', emailParam);
    } else {
      // Redirect to forgot password if no email
      setLocation('/forgot-password');
    }
  }, []);

  const form = useForm<VerifyResetOtpData>({
    resolver: zodResolver(resetPasswordOtpSchema),
    defaultValues: {
      email: '',
      otp: '',
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async (data: VerifyResetOtpData) => {
      return await apiRequest('/api/auth/verify-reset-otp', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Code verified",
        description: data.message,
      });
      // Navigate to reset password page with email and OTP
      setLocation(`/reset-password?email=${encodeURIComponent(email)}&otp=${form.getValues('otp')}`);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || 'Invalid or expired code',
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: VerifyResetOtpData) => {
    verifyOtpMutation.mutate(data);
  };

  return (
    <div className="min-h-screen relative bg-gray-50 dark:bg-gray-900">
      {/* Abstract Wave Background - matching login page */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-[-50%] left-[-20%] w-[200%] h-[200%] bg-gradient-to-br from-blue-400/30 via-purple-300/20 to-indigo-400/25 dark:from-blue-600/20 dark:via-purple-500/15 dark:to-indigo-600/20 rounded-[50%] animate-pulse transform rotate-12"></div>
          <div className="absolute bottom-[-60%] right-[-30%] w-[250%] h-[180%] bg-gradient-to-tl from-purple-400/25 via-blue-300/15 to-cyan-400/20 dark:from-purple-600/15 dark:via-blue-500/10 dark:to-cyan-600/15 rounded-[60%] animate-pulse transform -rotate-6 animation-delay-1000"></div>
          <div className="absolute top-[20%] right-[-40%] w-[180%] h-[150%] bg-gradient-to-bl from-indigo-300/20 via-purple-400/10 to-blue-300/15 dark:from-indigo-500/15 dark:via-purple-600/8 dark:to-blue-500/12 rounded-[45%] animate-pulse transform rotate-3 animation-delay-2000"></div>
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
              Enter Verification Code
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              We sent a 6-digit code to {email}
            </p>
          </div>

          {/* Main Card */}
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-0 shadow-2xl">
            <CardContent className="p-8 space-y-6">
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="otp" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Verification Code
                  </Label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="Enter 6-digit code"
                    maxLength={6}
                    className="w-full h-12 px-4 bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-center text-lg tracking-wider"
                    data-testid="input-otp"
                    {...form.register('otp')}
                    disabled={verifyOtpMutation.isPending}
                    onChange={(e) => {
                      // Only allow digits
                      const value = e.target.value.replace(/\D/g, '');
                      form.setValue('otp', value);
                    }}
                  />
                  {form.formState.errors.otp && (
                    <p className="text-sm text-red-600 dark:text-red-400">
                      {form.formState.errors.otp.message}
                    </p>
                  )}
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]"
                  disabled={verifyOtpMutation.isPending}
                  data-testid="button-verify-code"
                >
                  {verifyOtpMutation.isPending ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Verifying...</span>
                    </div>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 mr-2" />
                      Verify Code
                    </>
                  )}
                </Button>

                <div className="text-center space-y-2 pt-2">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Didn't receive the code?
                  </p>
                  <Link href="/forgot-password">
                    <Button variant="outline" className="text-sm h-10 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl" data-testid="link-resend-code">
                      Resend Code
                    </Button>
                  </Link>
                </div>

                <div className="text-center pt-4 border-t border-gray-200 dark:border-gray-700">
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
              Your code will expire in 10 minutes
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}