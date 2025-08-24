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
import { ArrowLeft, Mail, RefreshCw } from "lucide-react";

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
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full">
              <Mail className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Check Your Email</CardTitle>
          <CardDescription>
            We've sent a 6-digit code to {email}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Verification Code</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Enter 6-digit code"
                        maxLength={6}
                        className="text-center text-2xl font-bold tracking-widest"
                        data-testid="input-otp"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full"
                disabled={verifyMutation.isPending}
                data-testid="button-verify-otp"
              >
                {verifyMutation.isPending ? "Verifying..." : "Verify Email"}
              </Button>
            </form>
          </Form>

          <div className="mt-6 space-y-4">
            <div className="text-center text-sm text-gray-600 dark:text-gray-400">
              <p>Didn't receive the code?</p>
            </div>
            
            <Button 
              onClick={handleResendOtp}
              disabled={resendMutation.isPending}
              variant="outline"
              className="w-full"
              data-testid="button-resend-otp"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${resendMutation.isPending ? 'animate-spin' : ''}`} />
              {resendMutation.isPending ? "Sending..." : "Resend Code"}
            </Button>
            
            <Button 
              onClick={onBack}
              variant="ghost"
              className="w-full"
              data-testid="button-back"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Registration
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}