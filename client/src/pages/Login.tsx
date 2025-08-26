import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginData } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Lightbulb, Sparkles, Zap } from "lucide-react";

export default function Login() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginData) => {
      return apiRequest('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    },
    onSuccess: (response) => {
      // Store the JWT token
      localStorage.setItem('auth_token', response.accessToken);
      
      // Force refresh the page to ensure clean auth state
      toast({
        title: "Welcome Back!",
        description: "You've been successfully logged in.",
      });
      
      // Force page reload to ensure auth state is properly updated
      setTimeout(() => {
        window.location.href = '/home';
      }, 500);
    },
    onError: (error: any) => {
      toast({
        title: "Login Failed",
        description: error.message || "Please check your credentials and try again",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LoginData) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="min-h-screen relative bg-gray-50 dark:bg-gray-900">
      {/* Abstract Wave Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-[-50%] left-[-20%] w-[200%] h-[200%] bg-gradient-to-br from-blue-400/30 via-purple-300/20 to-indigo-400/25 dark:from-blue-600/20 dark:via-purple-500/15 dark:to-indigo-600/20 rounded-[50%] animate-pulse transform rotate-12"></div>
          <div className="absolute bottom-[-60%] right-[-30%] w-[250%] h-[180%] bg-gradient-to-tl from-purple-400/25 via-blue-300/15 to-cyan-400/20 dark:from-purple-600/15 dark:via-blue-500/10 dark:to-cyan-600/15 rounded-[60%] animate-pulse transform -rotate-6 animation-delay-1000"></div>
          <div className="absolute top-[20%] right-[-40%] w-[180%] h-[150%] bg-gradient-to-bl from-indigo-300/20 via-purple-400/10 to-blue-300/15 dark:from-indigo-500/15 dark:via-purple-600/8 dark:to-blue-500/12 rounded-[45%] animate-pulse transform rotate-3 animation-delay-2000"></div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md my-8">
          <div className="text-center mb-10">
            <div className="relative w-20 h-20 bg-gradient-to-br from-blue-500 via-purple-600 to-indigo-600 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 rounded-3xl opacity-75 animate-pulse"></div>
              <Lightbulb className="w-10 h-10 text-white relative z-10" />
              <div className="absolute -top-1 -right-1">
                <Sparkles className="w-5 h-5 text-yellow-400 animate-bounce" />
              </div>
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent mb-3">Welcome Back</h1>
            <p className="text-gray-600 dark:text-gray-300 text-lg font-medium">Sign in to continue your AI journey</p>
            <div className="flex items-center justify-center gap-2 mt-4">
              <div className="h-1 w-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"></div>
              <Zap className="w-4 h-4 text-yellow-500 animate-pulse" />
              <div className="h-1 w-8 bg-gradient-to-r from-purple-600 to-blue-500 rounded-full"></div>
            </div>
          </div>
          <Card className="shadow-2xl border-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl overflow-hidden">
            <CardHeader className="text-center pb-6 pt-8">
              <div className="w-full h-1 bg-gradient-to-r from-blue-500 to-purple-600 absolute top-0 left-0"></div>
              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-blue-700 dark:from-white dark:to-blue-200 bg-clip-text text-transparent">Sign In</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400 mt-2">Enter your credentials to access TriBot</CardDescription>
            </CardHeader>
            <CardContent className="px-8 pb-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Email Address</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="email"
                          placeholder="Enter your email address"
                          className="h-14 px-5 border-2 border-gray-200 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 rounded-xl bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm transition-all duration-300 hover:bg-white/70 dark:hover:bg-gray-700/70 focus:bg-white dark:focus:bg-gray-700"
                          data-testid="input-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Password</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="password"
                          placeholder="Enter your password"
                          className="h-14 px-5 border-2 border-gray-200 dark:border-gray-600 focus:border-blue-500 dark:focus:border-blue-400 rounded-xl bg-white/50 dark:bg-gray-700/50 backdrop-blur-sm transition-all duration-300 hover:bg-white/70 dark:hover:bg-gray-700/70 focus:bg-white dark:focus:bg-gray-700"
                          data-testid="input-password"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end">
                  <Link href="/forgot-password">
                    <Button variant="ghost" className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 p-0 h-auto" data-testid="link-forgot-password">
                      Forgot Password?
                    </Button>
                  </Link>
                </div>

                <Button
                  type="submit"
                  className="w-full h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-2xl transition-all duration-500 shadow-2xl hover:shadow-blue-500/25 hover:scale-105 transform"
                  disabled={loginMutation.isPending}
                  data-testid="button-login"
                >
                  {loginMutation.isPending ? (
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Signing In...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      Sign In to TriBot
                    </div>
                  )}
                </Button>
              </form>
            </Form>

              <div className="mt-8 text-center">
                <div className="flex items-center gap-2 justify-center mb-4">
                  <div className="h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent flex-1"></div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">NEW TO TRIBOT?</span>
                  <div className="h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent flex-1"></div>
                </div>
                <Link href="/register">
                  <Button variant="outline" className="w-full h-12 border-2 border-blue-200 dark:border-blue-700 hover:border-blue-400 dark:hover:border-blue-500 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 font-semibold rounded-xl transition-all duration-300" data-testid="link-register">
                    Create Your Account
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}