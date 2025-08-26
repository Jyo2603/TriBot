import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { ArrowLeft, Shield } from 'lucide-react';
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <CardTitle className="text-2xl">Enter Verification Code</CardTitle>
          <CardDescription>
            We sent a 6-digit code to {email}. Enter it below to verify your identity.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="otp">Verification Code</Label>
              <Input
                id="otp"
                type="text"
                placeholder="Enter 6-digit code"
                maxLength={6}
                className="text-center text-lg tracking-wider"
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
              className="w-full" 
              disabled={verifyOtpMutation.isPending}
              data-testid="button-verify-code"
            >
              {verifyOtpMutation.isPending ? 'Verifying...' : 'Verify Code'}
            </Button>

            <div className="text-center space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Didn't receive the code?
              </p>
              <Link href="/forgot-password">
                <Button variant="ghost" className="text-sm" data-testid="link-resend-code">
                  Resend Code
                </Button>
              </Link>
            </div>

            <div className="text-center">
              <Link href="/login">
                <Button variant="ghost" className="text-sm" data-testid="link-back-to-login">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Login
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}