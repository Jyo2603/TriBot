import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { ArrowLeft, Save, User, Mail, Camera, Shield, Smartphone, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { z } from 'zod';

const accountSettingsSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Please enter a valid email address"),
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
});

type AccountSettingsData = z.infer<typeof accountSettingsSchema>;

export default function AccountSettings() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [showPhoneInput, setShowPhoneInput] = useState(false);
  const [showVerificationInput, setShowVerificationInput] = useState(false);
  const [developmentCode, setDevelopmentCode] = useState('');

  const form = useForm<AccountSettingsData>({
    resolver: zodResolver(accountSettingsSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      bio: '',
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: AccountSettingsData) => {
      return await apiRequest('/api/auth/update-profile', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
    onSuccess: (response) => {
      toast({
        title: "Profile updated",
        description: "Your profile has been successfully updated.",
      });
      
      // Force a complete cache refresh
      queryClient.removeQueries({ queryKey: ['/api/auth/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      
      // Force a refetch with fresh data
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ['/api/auth/user'] });
      }, 100);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || 'Failed to update profile',
        variant: "destructive",
      });
    },
  });

  const sendVerificationCodeMutation = useMutation({
    mutationFn: async (phone: string) => {
      return await apiRequest('/api/auth/send-verification-code', {
        method: 'POST',
        body: JSON.stringify({ phoneNumber: phone }),
      });
    },
    onSuccess: (response) => {
      setShowVerificationInput(true);
      // In development, show the code directly in the UI
      if (response.code) {
        setDevelopmentCode(response.code);
      }
      toast({
        title: "Verification code sent",
        description: response.code 
          ? "Code generated for testing (see below)" 
          : "Please check your phone for the verification code.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || 'Failed to send verification code',
        variant: "destructive",
      });
    },
  });

  const verifyPhoneMutation = useMutation({
    mutationFn: async (data: { phoneNumber: string; code: string }) => {
      return await apiRequest('/api/auth/verify-phone', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      setTwoFactorEnabled(true);
      setShowPhoneInput(false);
      setShowVerificationInput(false);
      setPhoneNumber('');
      setVerificationCode('');
      toast({
        title: "Two-Factor Authentication enabled",
        description: "Your phone number has been verified and 2FA is now active.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Verification failed",
        description: error.message || 'Invalid verification code',
        variant: "destructive",
      });
    },
  });

  const disable2FAMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('/api/auth/disable-2fa', {
        method: 'POST',
      });
    },
    onSuccess: () => {
      setTwoFactorEnabled(false);
      setPhoneNumber('');
      toast({
        title: "Two-Factor Authentication disabled",
        description: "2FA has been disabled for your account.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || 'Failed to disable 2FA',
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AccountSettingsData) => {
    updateProfileMutation.mutate(data);
  };

  const handleChangePassword = () => {
    setIsChangingPassword(true);
    // Navigate to forgot password flow for password change
    setLocation('/forgot-password');
  };

  const handleSetup2FA = () => {
    setShowPhoneInput(true);
  };

  const handleSendCode = () => {
    if (phoneNumber.trim()) {
      sendVerificationCodeMutation.mutate(phoneNumber);
    }
  };

  const handleVerifyCode = () => {
    if (verificationCode.trim()) {
      verifyPhoneMutation.mutate({
        phoneNumber,
        code: verificationCode
      });
    }
  };

  const handleDisable2FA = () => {
    disable2FAMutation.mutate();
  };

  const handleCancel2FA = () => {
    setShowPhoneInput(false);
    setShowVerificationInput(false);
    setPhoneNumber('');
    setVerificationCode('');
    setDevelopmentCode('');
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    if (firstName) {
      return firstName[0].toUpperCase();
    }
    return 'U';
  };

  return (
    <div className="h-full flex flex-col relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 dark:from-gray-900 dark:via-blue-950 dark:to-cyan-950">
      {/* Subtle Flowing Wave Background */}
      <div className="absolute inset-0 z-0">
        <svg 
          className="absolute inset-0 w-full h-full" 
          viewBox="0 0 1400 900" 
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="accountFlowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgb(20, 184, 166)" stopOpacity="0.06" />
              <stop offset="30%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="70%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="100%" stopColor="rgb(147, 51, 234)" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id="accountFlowGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="40%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="60%" stopColor="rgb(139, 69, 219)" stopOpacity="0.03" />
              <stop offset="80%" stopColor="rgb(16, 185, 129)" stopOpacity="0.03" />
              <stop offset="100%" stopColor="rgb(20, 184, 166)" stopOpacity="0.02" />
            </linearGradient>
            <filter id="accountGlow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          <path
            d="M0,400 C200,320 400,280 600,300 C800,320 1000,360 1200,340 C1300,330 1400,320 1400,320 L1400,0 L0,0 Z"
            fill="url(#accountFlowGradient1)"
            filter="url(#accountGlow)"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; 50,0; 0,0"
              dur="20s"
              repeatCount="indefinite"
            />
          </path>
          
          <path
            d="M0,600 C300,540 500,520 700,550 C900,580 1100,620 1300,600 C1350,595 1400,590 1400,590 L1400,900 L0,900 Z"
            fill="url(#accountFlowGradient2)"
            filter="url(#accountGlow)"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0; -30,0; 0,0"
              dur="25s"
              repeatCount="indefinite"
            />
          </path>
        </svg>
      </div>

      <Layout title="Account Settings" showBack={true}>
        <div className="relative z-10 max-w-2xl mx-auto p-6 space-y-6">
        {/* Profile Picture Section */}
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
          <div className="p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <User className="w-5 h-5" />
              Profile Picture
            </h3>
            <div className="space-y-4">
            <div className="flex items-center gap-6">
              <Avatar className="w-20 h-20">
                <AvatarImage src={user?.profileImageUrl || undefined} alt="Profile" />
                <AvatarFallback className="text-xl">
                  {getInitials(user?.firstName || undefined, user?.lastName || undefined)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Upload a profile picture to personalize your account.
                </p>
                <Button variant="outline" size="sm" data-testid="button-upload-avatar">
                  <Camera className="w-4 h-4 mr-2" />
                  Change Picture
                </Button>
              </div>
            </div>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
          <div className="p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Mail className="w-5 h-5" />
              Personal Information
            </h3>
            <div className="space-y-4">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>First Name</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="Enter your first name"
                            data-testid="input-first-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last Name</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="Enter your last name"
                            data-testid="input-last-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          type="email"
                          placeholder="Enter your email address"
                          data-testid="input-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bio (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          placeholder="Tell us a bit about yourself..."
                          className="min-h-[100px]"
                          data-testid="textarea-bio"
                        />
                      </FormControl>
                      <FormMessage />
                      <p className="text-xs text-gray-500">
                        {form.watch('bio')?.length || 0}/500 characters
                      </p>
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-3">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setLocation('/profile')}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={updateProfileMutation.isPending}
                    data-testid="button-save-profile"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </Form>
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
          <div className="p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Security</h3>
            <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">Password</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Change your password to keep your account secure
                </p>
              </div>
              <Button 
                variant="outline" 
                onClick={handleChangePassword}
                disabled={isChangingPassword}
                data-testid="button-change-password"
              >
                {isChangingPassword ? 'Redirecting...' : 'Change Password'}
              </Button>
            </div>

            <div className="p-4 border rounded-lg space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-blue-600" />
                  <div>
                    <h4 className="font-medium">Two-Factor Authentication</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {twoFactorEnabled 
                        ? 'Your account is protected with SMS verification'
                        : 'Add an extra layer of security to your account'
                      }
                    </p>
                  </div>
                </div>
                {!showPhoneInput && !twoFactorEnabled && (
                  <Button 
                    variant="outline" 
                    onClick={handleSetup2FA}
                    data-testid="button-setup-2fa"
                  >
                    <Smartphone className="w-4 h-4 mr-2" />
                    Setup SMS
                  </Button>
                )}
                {twoFactorEnabled && (
                  <Button 
                    variant="destructive" 
                    size="sm"
                    onClick={handleDisable2FA}
                    disabled={disable2FAMutation.isPending}
                    data-testid="button-disable-2fa"
                  >
                    {disable2FAMutation.isPending ? 'Disabling...' : 'Disable'}
                  </Button>
                )}
              </div>

              {/* Phone Number Input */}
              {showPhoneInput && !showVerificationInput && (
                <div className="space-y-3 pt-4 border-t">
                  <Label htmlFor="phone-number">Phone Number</Label>
                  <div className="flex gap-2">
                    <Input
                      id="phone-number"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="flex-1"
                      data-testid="input-phone-number"
                    />
                    <Button 
                      onClick={handleSendCode}
                      disabled={!phoneNumber.trim() || sendVerificationCodeMutation.isPending}
                      data-testid="button-send-code"
                    >
                      {sendVerificationCodeMutation.isPending ? 'Sending...' : 'Send Code'}
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={handleCancel2FA} data-testid="button-cancel-2fa">
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Verification Code Input */}
              {showVerificationInput && (
                <div className="space-y-3 pt-4 border-t">
                  <Label htmlFor="verification-code">Verification Code</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Enter the 6-digit code sent to {phoneNumber}
                  </p>
                  
                  {/* Development Code Display */}
                  {developmentCode && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                          Development Mode - Your verification code:
                        </span>
                      </div>
                      <div className="mt-2 font-mono text-lg font-bold text-blue-900 dark:text-blue-100 tracking-wider">
                        {developmentCode}
                      </div>
                      <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                        Copy this code into the input field below
                      </p>
                    </div>
                  )}
                  
                  <div className="flex gap-2">
                    <Input
                      id="verification-code"
                      type="text"
                      placeholder="123456"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="flex-1"
                      maxLength={6}
                      data-testid="input-verification-code"
                    />
                    <Button 
                      onClick={handleVerifyCode}
                      disabled={verificationCode.length !== 6 || verifyPhoneMutation.isPending}
                      data-testid="button-verify-code"
                    >
                      {verifyPhoneMutation.isPending ? 'Verifying...' : 'Verify'}
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => sendVerificationCodeMutation.mutate(phoneNumber)}
                      disabled={sendVerificationCodeMutation.isPending}
                      data-testid="button-resend-code"
                    >
                      {sendVerificationCodeMutation.isPending ? 'Sending...' : 'Resend Code'}
                    </Button>
                    <Button variant="outline" onClick={handleCancel2FA} data-testid="button-cancel-verification">
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* 2FA Status */}
              {twoFactorEnabled && (
                <div className="pt-4 border-t">
                  <div className="flex items-center gap-2 text-green-600">
                    <Key className="w-4 h-4" />
                    <span className="text-sm font-medium">Two-Factor Authentication is active</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    You'll receive SMS codes when signing in from new devices
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Account Information */}
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
          <div className="p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Account Information</h3>
            <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Account Status</span>
              <span className="text-sm font-medium text-green-600">Active</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Member Since</span>
              <span className="text-sm">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Email Verified</span>
              <span className={`text-sm font-medium ${user?.emailVerified ? 'text-green-600' : 'text-yellow-600'}`}>
                {user?.emailVerified ? 'Verified' : 'Pending'}
              </span>
            </div>
            </div>
          </div>
        </div>
        </div>
        </div>
      </Layout>
    </div>
  );
}