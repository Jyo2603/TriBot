import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { User } from "@shared/schema";

export function useAuth() {
  const queryClient = useQueryClient();
  
  const hasToken = !!localStorage.getItem('auth_token');
  
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    queryFn: async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        throw new Error('No token found');
      }
      
      return apiRequest('/api/auth/user', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
    },
    retry: false,
    staleTime: 1 * 60 * 1000, // 1 minute
    refetchOnWindowFocus: true,
    enabled: hasToken, // Only run if token exists
    gcTime: 0, // Immediate garbage collection when disabled
  });

  const logout = () => {
    // Clear token first to prevent any API calls
    localStorage.removeItem('auth_token');
    
    // Clear all cache immediately
    queryClient.clear();
    
    // Cancel any pending queries to prevent unauthorized errors
    queryClient.cancelQueries();
    
    // Navigate immediately without delay
    window.location.href = '/landing';
  };

  // Simplified and more reliable authentication logic
  const isAuthenticated = hasToken && !!user && !error;
  const authLoading = hasToken && isLoading && !user && !error;

  return {
    user,
    isLoading: authLoading,
    isAuthenticated,
    logout,
  };
}
