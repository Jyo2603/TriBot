import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { User } from "@shared/schema";

export function useAuth() {
  const queryClient = useQueryClient();
  
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    queryFn: async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        return null;
      }
      
      return apiRequest('/api/auth/user', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
    },
    retry: false,
    staleTime: 1 * 60 * 1000, // 1 minute (reduced for faster updates)
    refetchOnWindowFocus: true, // Refetch when window regains focus
    enabled: !!localStorage.getItem('auth_token'), // Only run query if token exists
  });

  const logout = () => {
    localStorage.removeItem('auth_token');
    queryClient.clear();
    window.location.href = '/login';
  };

  // More robust authentication check
  const hasToken = !!localStorage.getItem('auth_token');
  const isAuthenticated = hasToken && !!user && !error;

  return {
    user,
    isLoading: hasToken ? isLoading : false, // Don't show loading if no token
    isAuthenticated,
    logout,
  };
}
