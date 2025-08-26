import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Bell, Mail, MessageSquare, Calendar, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Layout } from '@/components/Layout';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface NotificationSettings {
  email: {
    studyReminders: boolean;
    careerUpdates: boolean;
    focusSessionReminders: boolean;
    weeklyReports: boolean;
    newFeatures: boolean;
  };
  push: {
    taskDeadlines: boolean;
    focusBreaks: boolean;
    dailySummary: boolean;
  };
  frequency: 'immediate' | 'daily' | 'weekly';
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
}

const defaultSettings: NotificationSettings = {
  email: {
    studyReminders: true,
    careerUpdates: true,
    focusSessionReminders: true,
    weeklyReports: true,
    newFeatures: false,
  },
  push: {
    taskDeadlines: true,
    focusBreaks: true,
    dailySummary: false,
  },
  frequency: 'immediate',
  quietHours: {
    enabled: false,
    start: '22:00',
    end: '08:00',
  },
};

export default function NotificationSettings() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<NotificationSettings>(defaultSettings);

  const { data: savedSettings, isLoading } = useQuery({
    queryKey: ['/api/notifications/settings'],
    queryFn: () => apiRequest('/api/notifications/settings'),
    meta: {
      onError: () => {
        // If no saved settings, use defaults
        setSettings(defaultSettings);
      }
    }
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (newSettings: NotificationSettings) => {
      return await apiRequest('/api/notifications/settings', {
        method: 'PUT',
        body: JSON.stringify(newSettings),
      });
    },
    onSuccess: () => {
      toast({
        title: "Settings saved",
        description: "Your notification preferences have been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save notification settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (savedSettings) {
      setSettings(savedSettings);
    }
  }, [savedSettings]);

  const updateSetting = (category: keyof NotificationSettings, key: string, value: any) => {
    const currentCategory = settings[category];
    if (typeof currentCategory === 'object' && currentCategory !== null) {
      const newSettings = {
        ...settings,
        [category]: {
          ...currentCategory,
          [key]: value,
        },
      };
      setSettings(newSettings);
      updateSettingsMutation.mutate(newSettings);
    }
  };

  const updateFrequency = (frequency: NotificationSettings['frequency']) => {
    const newSettings = { ...settings, frequency };
    setSettings(newSettings);
    updateSettingsMutation.mutate(newSettings);
  };

  const toggleQuietHours = (enabled: boolean) => {
    const newSettings = {
      ...settings,
      quietHours: { ...settings.quietHours, enabled },
    };
    setSettings(newSettings);
    updateSettingsMutation.mutate(newSettings);
  };

  const updateQuietHoursTime = (type: 'start' | 'end', time: string) => {
    const newSettings = {
      ...settings,
      quietHours: { ...settings.quietHours, [type]: time },
    };
    setSettings(newSettings);
    updateSettingsMutation.mutate(newSettings);
  };

  if (isLoading) {
    return (
      <Layout title="Notification Settings" showBack={true}>
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading settings...</p>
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
            <linearGradient id="notifFlowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgb(20, 184, 166)" stopOpacity="0.06" />
              <stop offset="30%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="70%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="100%" stopColor="rgb(147, 51, 234)" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id="notifFlowGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="40%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="60%" stopColor="rgb(139, 69, 219)" stopOpacity="0.03" />
              <stop offset="80%" stopColor="rgb(16, 185, 129)" stopOpacity="0.03" />
              <stop offset="100%" stopColor="rgb(20, 184, 166)" stopOpacity="0.02" />
            </linearGradient>
            <filter id="notifGlow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          <path
            d="M0,400 C200,320 400,280 600,300 C800,320 1000,360 1200,340 C1300,330 1400,320 1400,320 L1400,0 L0,0 Z"
            fill="url(#notifFlowGradient1)"
            filter="url(#notifGlow)"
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
            fill="url(#notifFlowGradient2)"
            filter="url(#notifGlow)"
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

      <Layout title="Notification Settings" showBack={true}>
        <div className="relative z-10 max-w-2xl mx-auto p-6 space-y-6">
        {/* Email Notifications */}
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
          <div className="p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Mail className="w-5 h-5" />
              Email Notifications
            </h3>
            <div className="space-y-4">
            {Object.entries(settings.email).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between">
                <div>
                  <Label htmlFor={`email-${key}`} className="text-sm font-medium">
                    {key === 'studyReminders' && 'Study Reminders'}
                    {key === 'careerUpdates' && 'Career Updates'}
                    {key === 'focusSessionReminders' && 'Focus Session Reminders'}
                    {key === 'weeklyReports' && 'Weekly Progress Reports'}
                    {key === 'newFeatures' && 'New Feature Announcements'}
                  </Label>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {key === 'studyReminders' && 'Get reminded about your study sessions and flashcard reviews'}
                    {key === 'careerUpdates' && 'Receive updates about job matches and resume insights'}
                    {key === 'focusSessionReminders' && 'Notifications for scheduled focus time'}
                    {key === 'weeklyReports' && 'Weekly summaries of your productivity and progress'}
                    {key === 'newFeatures' && 'Be the first to know about new TriBot features'}
                  </p>
                </div>
                <Switch
                  id={`email-${key}`}
                  checked={value}
                  onCheckedChange={(checked) => updateSetting('email', key, checked)}
                  data-testid={`switch-email-${key}`}
                />
              </div>
            ))}
            </div>
          </div>
        </div>

        {/* Push Notifications */}
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
          <div className="p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5" />
              Push Notifications
            </h3>
            <div className="space-y-4">
            {Object.entries(settings.push).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between">
                <div>
                  <Label htmlFor={`push-${key}`} className="text-sm font-medium">
                    {key === 'taskDeadlines' && 'Task Deadlines'}
                    {key === 'focusBreaks' && 'Focus Breaks'}
                    {key === 'dailySummary' && 'Daily Summary'}
                  </Label>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {key === 'taskDeadlines' && 'Get notified when task deadlines are approaching'}
                    {key === 'focusBreaks' && 'Reminders to take breaks during focus sessions'}
                    {key === 'dailySummary' && 'End-of-day summary of your accomplishments'}
                  </p>
                </div>
                <Switch
                  id={`push-${key}`}
                  checked={value}
                  onCheckedChange={(checked) => updateSetting('push', key, checked)}
                  data-testid={`switch-push-${key}`}
                />
              </div>
            ))}
            </div>
          </div>
        </div>

        {/* Notification Frequency */}
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
          <div className="p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5" />
              Frequency
            </h3>
            <div>
            <div className="space-y-3">
              <Label htmlFor="frequency">How often would you like to receive notifications?</Label>
              <Select value={settings.frequency} onValueChange={updateFrequency}>
                <SelectTrigger data-testid="select-frequency">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">Immediate</SelectItem>
                  <SelectItem value="daily">Daily Digest</SelectItem>
                  <SelectItem value="weekly">Weekly Summary</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {settings.frequency === 'immediate' && 'Receive notifications as they happen'}
                {settings.frequency === 'daily' && 'Get a summary of notifications once per day'}
                {settings.frequency === 'weekly' && 'Receive a weekly roundup of all notifications'}
              </p>
            </div>
          </div>
        </div>

        {/* Quiet Hours */}
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
          <div className="p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5" />
              Quiet Hours
            </h3>
            <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="quiet-hours" className="text-sm font-medium">
                  Enable Quiet Hours
                </Label>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Pause notifications during specified hours
                </p>
              </div>
              <Switch
                id="quiet-hours"
                checked={settings.quietHours.enabled}
                onCheckedChange={toggleQuietHours}
                data-testid="switch-quiet-hours"
              />
            </div>

            {settings.quietHours.enabled && (
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <Label htmlFor="quiet-start" className="text-sm">Start Time</Label>
                  <input
                    id="quiet-start"
                    type="time"
                    value={settings.quietHours.start}
                    onChange={(e) => updateQuietHoursTime('start', e.target.value)}
                    className="w-full mt-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm"
                    data-testid="input-quiet-start"
                  />
                </div>
                <div>
                  <Label htmlFor="quiet-end" className="text-sm">End Time</Label>
                  <input
                    id="quiet-end"
                    type="time"
                    value={settings.quietHours.end}
                    onChange={(e) => updateQuietHoursTime('end', e.target.value)}
                    className="w-full mt-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm"
                    data-testid="input-quiet-end"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Test Notification */}
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
          <div className="p-6">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-5 h-5" />
              Test Notification
            </h3>
            <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Send a test notification to verify your settings are working correctly.
            </p>
            <Button 
              variant="outline" 
              onClick={() => {
                toast({
                  title: "Test notification",
                  description: "If you can see this, your notifications are working!",
                });
              }}
              data-testid="button-test-notification"
            >
              Send Test Notification
            </Button>
            </div>
          </div>
        </div>
        </div>
        </div>
      </Layout>
    </div>
  );
}