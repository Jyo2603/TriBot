import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

export default function VerifyEmail() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [verificationStatus, setVerificationStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  // Get token from URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');

  const verifyMutation = useMutation({
    mutationFn: async (verificationToken: string) => {
      return apiRequest('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: verificationToken }),
      });
    },
    onSuccess: (response) => {
      setVerificationStatus('success');
      toast({
        title: "Email Verified!",
        description: "Your account has been successfully verified.",
      });
    },
    onError: (error: any) => {
      setVerificationStatus('error');
      setErrorMessage(error.message || 'Verification failed');
      toast({
        title: "Verification Failed",
        description: error.message || "Please try again or request a new verification email",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (token) {
      verifyMutation.mutate(token);
    } else {
      setVerificationStatus('error');
      setErrorMessage('No verification token provided');
    }
  }, [token]);

  const handleGoToLogin = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Email Verification</CardTitle>
          <CardDescription>
            {verificationStatus === 'loading' && "Verifying your email address..."}
            {verificationStatus === 'success' && "Your email has been verified!"}
            {verificationStatus === 'error' && "Verification failed"}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          {verificationStatus === 'loading' && (
            <div className="flex flex-col items-center space-y-4">
              <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
              <p className="text-gray-600 dark:text-gray-400">
                Please wait while we verify your email...
              </p>
            </div>
          )}

          {verificationStatus === 'success' && (
            <div className="flex flex-col items-center space-y-4">
              <CheckCircle className="h-12 w-12 text-green-500" />
              <div className="space-y-2">
                <p className="text-gray-600 dark:text-gray-400">
                  Your email address has been successfully verified!
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500">
                  You can now sign in to your account.
                </p>
              </div>
              <Button 
                onClick={handleGoToLogin}
                className="w-full"
                data-testid="button-go-to-login"
              >
                Go to Login
              </Button>
            </div>
          )}

          {verificationStatus === 'error' && (
            <div className="flex flex-col items-center space-y-4">
              <XCircle className="h-12 w-12 text-red-500" />
              <div className="space-y-2">
                <p className="text-gray-600 dark:text-gray-400">
                  {errorMessage}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500">
                  The verification link may be expired or invalid.
                </p>
              </div>
              <div className="flex flex-col space-y-2 w-full">
                <Link href="/register">
                  <Button variant="outline" className="w-full" data-testid="link-register">
                    Create New Account
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="link" data-testid="link-login">
                    Back to Login
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}