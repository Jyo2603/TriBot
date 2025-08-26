import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link2, Mail, Calendar, FileText, Shield, Plus, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Layout } from '@/components/Layout';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface ConnectedApp {
  id: string;
  name: string;
  description: string;
  icon: any;
  connected: boolean;
  permissions: string[];
  lastSynced?: string;
  status: 'active' | 'error' | 'pending';
}

const availableApps: ConnectedApp[] = [
  {
    id: 'gmail',
    name: 'Gmail',
    description: 'Sync your emails and manage inbox tasks directly from TriBot',
    icon: Mail,
    connected: false,
    permissions: ['Read emails', 'Send emails', 'Manage labels'],
    status: 'pending',
  },
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    description: 'Automatically schedule focus sessions and sync your tasks',
    icon: Calendar,
    connected: false,
    permissions: ['Read calendar events', 'Create events', 'Manage calendar'],
    status: 'pending',
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Access and analyze documents stored in your Google Drive',
    icon: FileText,
    connected: false,
    permissions: ['Read files', 'Upload files', 'Manage folders'],
    status: 'pending',
  },
];

export default function ConnectedApps() {
  const { toast } = useToast();
  const [apps, setApps] = useState<ConnectedApp[]>(availableApps);

  const { data: connectedApps, isLoading } = useQuery({
    queryKey: ['/api/integrations/connected-apps'],
    queryFn: () => apiRequest('/api/integrations/connected-apps'),
    meta: {
      onError: () => {
        // If no connected apps data, use defaults
        setApps(availableApps);
      }
    }
  });

  const connectAppMutation = useMutation({
    mutationFn: async (appId: string) => {
      return await apiRequest(`/api/integrations/connect/${appId}`, {
        method: 'POST',
      });
    },
    onSuccess: (data, appId) => {
      setApps(prev => prev.map(app => 
        app.id === appId 
          ? { ...app, connected: true, status: 'active', lastSynced: new Date().toISOString() }
          : app
      ));
      toast({
        title: "App connected",
        description: `Successfully connected to ${apps.find(a => a.id === appId)?.name}`,
      });
    },
    onError: (error: any, appId) => {
      setApps(prev => prev.map(app => 
        app.id === appId 
          ? { ...app, status: 'error' }
          : app
      ));
      toast({
        title: "Connection failed",
        description: error.message || 'Failed to connect to the app',
        variant: "destructive",
      });
    },
  });

  const disconnectAppMutation = useMutation({
    mutationFn: async (appId: string) => {
      return await apiRequest(`/api/integrations/disconnect/${appId}`, {
        method: 'DELETE',
      });
    },
    onSuccess: (data, appId) => {
      setApps(prev => prev.map(app => 
        app.id === appId 
          ? { ...app, connected: false, status: 'pending', lastSynced: undefined }
          : app
      ));
      toast({
        title: "App disconnected",
        description: `Successfully disconnected from ${apps.find(a => a.id === appId)?.name}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Disconnection failed",
        description: error.message || 'Failed to disconnect from the app',
        variant: "destructive",
      });
    },
  });

  const handleConnect = (appId: string) => {
    // Simulate OAuth flow
    if (appId === 'gmail') {
      toast({
        title: "Gmail Integration",
        description: "Gmail integration coming soon! This will allow you to manage emails directly from TriBot.",
      });
    } else if (appId === 'google-calendar') {
      toast({
        title: "Calendar Integration",
        description: "Calendar integration coming soon! Tasks will automatically sync to your calendar.",
      });
    } else if (appId === 'google-drive') {
      toast({
        title: "Drive Integration",
        description: "Drive integration coming soon! You'll be able to analyze documents from your Drive.",
      });
    } else {
      connectAppMutation.mutate(appId);
    }
  };

  const handleDisconnect = (appId: string) => {
    disconnectAppMutation.mutate(appId);
  };

  const getStatusBadge = (status: ConnectedApp['status'], connected: boolean) => {
    if (!connected) return null;
    
    switch (status) {
      case 'active':
        return <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Active</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      case 'pending':
        return <Badge variant="outline">Pending</Badge>;
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <Layout title="Connected Apps" showBack={true}>
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading connected apps...</p>
          </div>
        </div>
      </Layout>
    );
  }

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
            <linearGradient id="connectedFlowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgb(20, 184, 166)" stopOpacity="0.06" />
              <stop offset="30%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="70%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="100%" stopColor="rgb(147, 51, 234)" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id="connectedFlowGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="40%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="60%" stopColor="rgb(139, 69, 219)" stopOpacity="0.03" />
              <stop offset="80%" stopColor="rgb(16, 185, 129)" stopOpacity="0.03" />
              <stop offset="100%" stopColor="rgb(20, 184, 166)" stopOpacity="0.02" />
            </linearGradient>
            <filter id="connectedGlow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          <path
            d="M0,400 C200,320 400,280 600,300 C800,320 1000,360 1200,340 C1300,330 1400,320 1400,320 L1400,0 L0,0 Z"
            fill="url(#connectedFlowGradient1)"
            filter="url(#connectedGlow)"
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
            fill="url(#connectedFlowGradient2)"
            filter="url(#connectedGlow)"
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

      <Layout title="Connected Apps" showBack={true}>
        <div className="relative z-10 max-w-2xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
          <div className="p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Link2 className="w-5 h-5" />
              App Integrations
            </h3>
            <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Connect your favorite apps to enhance TriBot's capabilities and streamline your workflow. 
              Your data is always kept secure and private.
            </p>
            </div>
          </div>
        </div>

        {/* Available Apps */}
        <div className="space-y-4">
          {apps.map((app) => {
            const Icon = app.icon;
            return (
              <div key={app.id} className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold">{app.name}</h3>
                          {getStatusBadge(app.status, app.connected)}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          {app.description}
                        </p>
                        
                        {app.connected && app.lastSynced && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                            Last synced: {new Date(app.lastSynced).toLocaleString()}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-1">
                          {app.permissions.map((permission, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              <Shield className="w-3 h-3 mr-1" />
                              {permission}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="ml-4">
                      {app.connected ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDisconnect(app.id)}
                          disabled={disconnectAppMutation.isPending}
                          data-testid={`button-disconnect-${app.id}`}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Disconnect
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleConnect(app.id)}
                          disabled={connectAppMutation.isPending}
                          data-testid={`button-connect-${app.id}`}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Connect
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Privacy Notice */}
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
          <div className="p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5" />
              Privacy & Security
            </h3>
            <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Your data stays private</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  We only access the minimum data needed for each integration to work
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Secure connections</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  All data is transmitted using industry-standard encryption
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium">You're in control</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Disconnect any app at any time to revoke access
                </p>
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