import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Shield, Download, Trash2, Eye, Settings, UserCheck, Lock } from 'lucide-react';

export default function DataPrivacy() {
  const { toast } = useToast();
  
  const [settings, setSettings] = useState({
    dataCollection: {
      analytics: true,
      performance: true,
      crashReporting: false,
      usageStatistics: true
    },
    dataSharing: {
      thirdPartyIntegrations: false,
      advertisingPartners: false,
      researchPurposes: false
    },
    privacy: {
      profileVisibility: 'private',
      showActivityStatus: false,
      allowDataExport: true
    }
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const exportDataMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/user/export-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to export data');
      return response.blob();
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'my-data-export.json';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Data exported successfully",
        description: "Your data has been downloaded to your device.",
      });
    },
    onError: () => {
      toast({
        title: "Export failed",
        description: "There was an error exporting your data. Please try again.",
        variant: "destructive",
      });
    }
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/privacy/delete-account', {
        method: 'DELETE',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Failed to delete account');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Account deleted",
        description: "Your account and all data have been permanently deleted.",
      });
      window.location.href = '/';
    },
    onError: () => {
      toast({
        title: "Deletion failed",
        description: "There was an error deleting your account. Please try again.",
        variant: "destructive",
      });
    }
  });

  const updateSetting = (category: string, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  const handleExportData = () => {
    exportDataMutation.mutate();
  };

  const handleDeleteAccount = () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      return;
    }
    deleteAccountMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-30">
        <svg className="w-full h-full" viewBox="0 0 1400 900" fill="none">
          <defs>
            <linearGradient id="privacyFlowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#EC4899" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="privacyFlowGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.1" />
            </linearGradient>
            <filter id="privacyGlow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          <path
            d="M0,300 C200,250 400,200 600,250 C800,300 1000,350 1200,300 C1300,280 1400,260 1400,260 L1400,0 L0,0 Z"
            fill="url(#privacyFlowGradient1)"
            filter="url(#privacyGlow)"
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
            fill="url(#privacyFlowGradient2)"
            filter="url(#privacyGlow)"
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

      <Layout title="Data & Privacy" showBack={true}>
        <div className="relative z-10 max-w-2xl mx-auto p-6 space-y-6">
          {/* Data Collection Settings */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
            <div className="p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <Settings className="w-5 h-5" />
                Data Collection
              </h3>
              <div className="space-y-4">
                {Object.entries(settings.dataCollection).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <div>
                      <Label htmlFor={`data-${key}`} className="text-sm font-medium">
                        {key === 'analytics' && 'Analytics Data'}
                        {key === 'performance' && 'Performance Monitoring'}
                        {key === 'crashReporting' && 'Crash Reporting'}
                        {key === 'usageStatistics' && 'Usage Statistics'}
                      </Label>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {key === 'analytics' && 'Help us understand how you use the app'}
                        {key === 'performance' && 'Monitor app performance and loading times'}
                        {key === 'crashReporting' && 'Automatically report crashes to help fix bugs'}
                        {key === 'usageStatistics' && 'Collect anonymous usage patterns'}
                      </p>
                    </div>
                    <Switch
                      id={`data-${key}`}
                      checked={value}
                      onCheckedChange={(checked) => updateSetting('dataCollection', key, checked)}
                      data-testid={`switch-data-${key}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Data Sharing Settings */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
            <div className="p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <UserCheck className="w-5 h-5" />
                Data Sharing
              </h3>
              <div className="space-y-4">
                {Object.entries(settings.dataSharing).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <div>
                      <Label htmlFor={`sharing-${key}`} className="text-sm font-medium">
                        {key === 'thirdPartyIntegrations' && 'Third-Party Integrations'}
                        {key === 'advertisingPartners' && 'Advertising Partners'}
                        {key === 'researchPurposes' && 'Research Purposes'}
                      </Label>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {key === 'thirdPartyIntegrations' && 'Share data with integrated services like job boards'}
                        {key === 'advertisingPartners' && 'Share anonymized data for targeted advertising'}
                        {key === 'researchPurposes' && 'Contribute to research studies (always anonymized)'}
                      </p>
                    </div>
                    <Switch
                      id={`sharing-${key}`}
                      checked={value}
                      onCheckedChange={(checked) => updateSetting('dataSharing', key, checked)}
                      data-testid={`switch-sharing-${key}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Privacy Settings */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
            <div className="p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <Eye className="w-5 h-5" />
                Privacy Settings
              </h3>
              <div className="space-y-4">
                {Object.entries(settings.privacy).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <div>
                      <Label htmlFor={`privacy-${key}`} className="text-sm font-medium">
                        {key === 'profileVisibility' && 'Profile Visibility'}
                        {key === 'showActivityStatus' && 'Show Activity Status'}
                        {key === 'allowDataExport' && 'Allow Data Export'}
                      </Label>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {key === 'profileVisibility' && 'Control who can see your profile information'}
                        {key === 'showActivityStatus' && 'Show when you\'re actively using the app'}
                        {key === 'allowDataExport' && 'Enable downloading your personal data'}
                      </p>
                    </div>
                    <Switch
                      id={`privacy-${key}`}
                      checked={typeof value === 'boolean' ? value : value === 'public'}
                      onCheckedChange={(checked) => {
                        if (key === 'profileVisibility') {
                          updateSetting('privacy', key, checked ? 'public' : 'private');
                        } else {
                          updateSetting('privacy', key, checked);
                        }
                      }}
                      data-testid={`switch-privacy-${key}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Data Export */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
            <div className="p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <Download className="w-5 h-5" />
                Export Your Data
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium">Download Data Archive</Label>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Download a copy of all your personal data in JSON format
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  onClick={handleExportData}
                  disabled={exportDataMutation.isPending}
                  data-testid="button-export-data"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {exportDataMutation.isPending ? 'Exporting...' : 'Export Data'}
                </Button>
              </div>
            </div>
          </div>

          {/* Account Deletion */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
            <div className="p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <Trash2 className="w-5 h-5" />
                Delete Account
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium text-red-600 dark:text-red-400">
                      Permanent Account Deletion
                    </Label>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Permanently delete your account and all associated data
                    </p>
                  </div>
                  <Button 
                    variant="destructive" 
                    onClick={handleDeleteAccount}
                    disabled={deleteAccountMutation.isPending}
                    data-testid="button-delete-account"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    {showDeleteConfirm 
                      ? (deleteAccountMutation.isPending ? 'Deleting...' : 'Confirm Delete')
                      : 'Delete Account'
                    }
                  </Button>
                </div>

                {showDeleteConfirm && (
                  <Button 
                    variant="outline" 
                    onClick={() => setShowDeleteConfirm(false)}
                    className="w-full"
                    data-testid="button-cancel-delete"
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </div>
  );
}