import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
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
      
      toast({
        title: "Email Verified!",
        description: response.message,
      });
      
      // Navigate to home page instead of login
      navigate('/');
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
    <div className="min-h-screen relative overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Abstract Wave Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-[-50%] left-[-20%] w-[200%] h-[200%] bg-gradient-to-br from-emerald-400/30 via-blue-300/20 to-cyan-400/25 dark:from-emerald-600/20 dark:via-blue-500/15 dark:to-cyan-600/20 rounded-[50%] animate-pulse transform rotate-12"></div>
          <div className="absolute bottom-[-60%] right-[-30%] w-[250%] h-[180%] bg-gradient-to-tl from-blue-400/25 via-emerald-300/15 to-teal-400/20 dark:from-blue-600/15 dark:via-emerald-500/10 dark:to-teal-600/15 rounded-[60%] animate-pulse transform -rotate-6 animation-delay-1000"></div>
          <div className="absolute top-[20%] right-[-40%] w-[180%] h-[150%] bg-gradient-to-bl from-cyan-300/20 via-blue-400/10 to-emerald-300/15 dark:from-cyan-500/15 dark:via-blue-600/8 dark:to-emerald-500/12 rounded-[45%] animate-pulse transform rotate-3 animation-delay-2000"></div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <Card className="w-full max-w-md shadow-2xl border-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl overflow-hidden">
          <CardHeader className="text-center pt-10 pb-8">
            <div className="w-full h-1 bg-gradient-to-r from-emerald-500 to-blue-600 absolute top-0 left-0"></div>
            
            <div className="flex items-center justify-center mb-6">
              <div className="relative w-20 h-20 bg-gradient-to-br from-emerald-500 via-blue-600 to-cyan-600 rounded-3xl flex items-center justify-center shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-3xl opacity-75 animate-pulse"></div>
                <Shield className="w-10 h-10 text-white relative z-10" />
                <div className="absolute -top-1 -right-1">
                  <Sparkles className="w-5 h-5 text-yellow-400 animate-bounce" />
                </div>
              </div>
            </div>
            
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-emerald-800 to-blue-800 dark:from-white dark:via-emerald-200 dark:to-blue-200 bg-clip-text text-transparent mb-3">Check Your Email</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300 text-lg font-medium">
              We've sent a 6-digit verification code to
              <div className="font-bold text-emerald-600 dark:text-emerald-400 mt-1">{email}</div>
            </CardDescription>
            
            <div className="flex items-center justify-center gap-2 mt-4">
              <div className="h-1 w-8 bg-gradient-to-r from-emerald-500 to-blue-600 rounded-full"></div>
              <Zap className="w-4 h-4 text-yellow-500 animate-pulse" />
              <div className="h-1 w-8 bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full"></div>
            </div>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                          className="text-center text-3xl font-bold tracking-widest h-16 border-2 border-gray-200 dark:border-gray-600 focus:border-emerald-500 dark:focus:border-emerald-400 rounded-2xl bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm transition-all duration-300 hover:bg-white/70 dark:hover:bg-gray-700/70 focus:bg-white dark:focus:bg-gray-700"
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
    </div>
  );
}