import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Shield, Download, Trash2, Eye, Lock, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Layout } from '@/components/Layout';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface PrivacySettings {
  dataCollection: boolean;
  analyticsSharing: boolean;
  marketingEmails: boolean;
  thirdPartySharing: boolean;
  dataRetention: '30days' | '1year' | '5years' | 'forever';
}

const defaultPrivacySettings: PrivacySettings = {
  dataCollection: true,
  analyticsSharing: false,
  marketingEmails: false,
  thirdPartySharing: false,
  dataRetention: '1year',
};

export default function DataPrivacy() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<PrivacySettings>(defaultPrivacySettings);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const updateSettingsMutation = useMutation({
    mutationFn: async (newSettings: PrivacySettings) => {
      return await apiRequest('/api/privacy/settings', {
        method: 'PUT',
        body: JSON.stringify(newSettings),
      });
    },
    onSuccess: () => {
      toast({
        title: "Privacy settings updated",
        description: "Your privacy preferences have been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update privacy settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const exportDataMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('/api/privacy/export-data', {
        method: 'POST',
      });
    },
    onSuccess: () => {
      toast({
        title: "Data export requested",
        description: "Your data export will be emailed to you within 24 hours.",
      });
    },
    onError: () => {
      toast({
        title: "Export failed",
        description: "Failed to initiate data export. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('/api/privacy/delete-account', {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      toast({
        title: "Account deletion initiated",
        description: "Your account will be deleted within 30 days. You can cancel this anytime before then.",
      });
      // Redirect to landing page after account deletion
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    },
    onError: () => {
      toast({
        title: "Deletion failed",
        description: "Failed to delete account. Please contact support.",
        variant: "destructive",
      });
    },
  });

  const updateSetting = (key: keyof PrivacySettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    updateSettingsMutation.mutate(newSettings);
  };

  const handleExportData = () => {
    exportDataMutation.mutate();
  };

  const handleDeleteAccount = () => {
    if (showDeleteConfirm) {
      deleteAccountMutation.mutate();
    } else {
      setShowDeleteConfirm(true);
    }
  };

  return (
    <Layout title="Data & Privacy" showBack={true}>
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        {/* Privacy Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Privacy Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Your privacy is important to us. Control how your data is collected, used, and shared.
            </p>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Lock className="w-4 h-4 text-green-600" />
                <span className="text-sm">Your data is encrypted at rest and in transit</span>
              </div>
              <div className="flex items-center gap-3">
                <Eye className="w-4 h-4 text-green-600" />
                <span className="text-sm">We never sell your personal information</span>
              </div>
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-green-600" />
                <span className="text-sm">GDPR and CCPA compliant data handling</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Collection Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Data Collection</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="data-collection" className="text-sm font-medium">
                  Essential Data Collection
                </Label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Required for core app functionality (cannot be disabled)
                </p>
              </div>
              <Switch
                id="data-collection"
                checked={settings.dataCollection}
                onCheckedChange={(checked) => updateSetting('dataCollection', checked)}
                disabled={true}
                data-testid="switch-data-collection"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="analytics-sharing" className="text-sm font-medium">
                  Analytics & Improvement
                </Label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Help us improve TriBot by sharing anonymous usage data
                </p>
              </div>
              <Switch
                id="analytics-sharing"
                checked={settings.analyticsSharing}
                onCheckedChange={(checked) => updateSetting('analyticsSharing', checked)}
                data-testid="switch-analytics-sharing"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="marketing-emails" className="text-sm font-medium">
                  Marketing Communications
                </Label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Receive emails about new features and updates
                </p>
              </div>
              <Switch
                id="marketing-emails"
                checked={settings.marketingEmails}
                onCheckedChange={(checked) => updateSetting('marketingEmails', checked)}
                data-testid="switch-marketing-emails"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="third-party-sharing" className="text-sm font-medium">
                  Third-Party Integrations
                </Label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Allow connected apps to access your TriBot data
                </p>
              </div>
              <Switch
                id="third-party-sharing"
                checked={settings.thirdPartySharing}
                onCheckedChange={(checked) => updateSetting('thirdPartySharing', checked)}
                data-testid="switch-third-party-sharing"
              />
            </div>
          </CardContent>
        </Card>

        {/* Data Storage */}
        <Card>
          <CardHeader>
            <CardTitle>Data Storage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Storage Usage</Label>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Study Materials</span>
                  <span>2.3 MB</span>
                </div>
                <Progress value={23} className="h-2" />
                <div className="flex justify-between text-sm">
                  <span>Resume Files</span>
                  <span>1.7 MB</span>
                </div>
                <Progress value={17} className="h-2" />
                <div className="flex justify-between text-sm">
                  <span>Task Data</span>
                  <span>0.8 MB</span>
                </div>
                <Progress value={8} className="h-2" />
                <div className="flex justify-between text-sm font-medium pt-2 border-t">
                  <span>Total Used</span>
                  <span>4.8 MB of 1 GB</span>
                </div>
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium">Data Retention Period</Label>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                How long should we keep your data after account deletion?
              </p>
              <select
                value={settings.dataRetention}
                onChange={(e) => updateSetting('dataRetention', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                data-testid="select-data-retention"
              >
                <option value="30days">30 days</option>
                <option value="1year">1 year</option>
                <option value="5years">5 years</option>
                <option value="forever">Keep forever</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Data Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Your Data Rights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">Export Your Data</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Download a copy of all your data in JSON format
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

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">Request Data Correction</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Contact support to correct inaccurate data
                </p>
              </div>
              <Button variant="outline" data-testid="button-request-correction">
                Contact Support
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card>
          <CardHeader>
            <CardTitle className="text-red-600 dark:text-red-400">Danger Zone</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {showDeleteConfirm && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Are you sure you want to delete your account? This action cannot be undone.
                  All your data including study materials, resumes, and tasks will be permanently deleted.
                </AlertDescription>
              </Alert>
            )}

            <div className="flex items-center justify-between p-4 border border-red-200 dark:border-red-800 rounded-lg">
              <div>
                <h4 className="font-medium text-red-600 dark:text-red-400">Delete Account</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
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
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}