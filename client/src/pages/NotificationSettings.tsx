import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Mail, Smartphone, Bell, MessageSquare, CheckCircle2, Volume2 } from 'lucide-react';

export default function NotificationSettings() {
  const { toast } = useToast();
  
  const [settings, setSettings] = useState({
    email: {
      studyReminders: true,
      careerUpdates: true,
      focusSessionReminders: false,
      weeklyReports: true,
      newFeatures: false
    },
    push: {
      studyReminders: true,
      careerUpdates: false,
      focusSessionReminders: true,
      weeklyReports: false,
      newFeatures: false
    },
    inApp: {
      studyReminders: true,
      careerUpdates: true,
      focusSessionReminders: true,
      weeklyReports: true,
      newFeatures: true
    },
    frequency: 'immediate',
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00'
    },
    sounds: {
      enabled: true,
      volume: 50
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

  const toggleQuietHours = (enabled: boolean) => {
    setSettings(prev => ({
      ...prev,
      quietHours: {
        ...prev.quietHours,
        enabled
      }
    }));
  };

  const updateQuietHoursTime = (type: 'start' | 'end', time: string) => {
    setSettings(prev => ({
      ...prev,
      quietHours: {
        ...prev.quietHours,
        [type]: time
      }
    }));
  };

  const updateFrequency = (frequency: string) => {
    setSettings(prev => ({ ...prev, frequency }));
  };

  const toggleSounds = (enabled: boolean) => {
    setSettings(prev => ({
      ...prev,
      sounds: {
        ...prev.sounds,
        enabled
      }
    }));
  };

  const updateVolume = (volume: number) => {
    setSettings(prev => ({
      ...prev,
      sounds: {
        ...prev.sounds,
        volume
      }
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-30">
        <svg className="w-full h-full" viewBox="0 0 1400 900" fill="none">
          <defs>
            <linearGradient id="notifFlowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#EC4899" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="notifFlowGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.1" />
            </linearGradient>
            <filter id="notifGlow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          <path
            d="M0,300 C200,250 400,200 600,250 C800,300 1000,350 1200,300 C1300,280 1400,260 1400,260 L1400,0 L0,0 Z"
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
                <Smartphone className="w-5 h-5" />
                Push Notifications
              </h3>
              <div className="space-y-4">
                {Object.entries(settings.push).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <div>
                      <Label htmlFor={`push-${key}`} className="text-sm font-medium">
                        {key === 'studyReminders' && 'Study Reminders'}
                        {key === 'careerUpdates' && 'Career Updates'}
                        {key === 'focusSessionReminders' && 'Focus Session Reminders'}
                        {key === 'weeklyReports' && 'Weekly Progress Reports'}
                        {key === 'newFeatures' && 'New Feature Announcements'}
                      </Label>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {key === 'studyReminders' && 'Mobile notifications for study sessions'}
                        {key === 'careerUpdates' && 'Push alerts for new job opportunities'}
                        {key === 'focusSessionReminders' && 'Reminders to start focus sessions'}
                        {key === 'weeklyReports' && 'Weekly progress notifications'}
                        {key === 'newFeatures' && 'Announcements about new features'}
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

          {/* In-App Notifications */}
          <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
            <div className="p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <Bell className="w-5 h-5" />
                In-App Notifications
              </h3>
              <div className="space-y-4">
                {Object.entries(settings.inApp).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <div>
                      <Label htmlFor={`inapp-${key}`} className="text-sm font-medium">
                        {key === 'studyReminders' && 'Study Reminders'}
                        {key === 'careerUpdates' && 'Career Updates'}
                        {key === 'focusSessionReminders' && 'Focus Session Reminders'}
                        {key === 'weeklyReports' && 'Weekly Progress Reports'}
                        {key === 'newFeatures' && 'New Feature Announcements'}
                      </Label>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {key === 'studyReminders' && 'Show notifications within the app for study activities'}
                        {key === 'careerUpdates' && 'Display career-related updates in the app'}
                        {key === 'focusSessionReminders' && 'In-app reminders for focus sessions'}
                        {key === 'weeklyReports' && 'Show weekly progress within the app'}
                        {key === 'newFeatures' && 'Display new feature announcements in-app'}
                      </p>
                    </div>
                    <Switch
                      id={`inapp-${key}`}
                      checked={value}
                      onCheckedChange={(checked) => updateSetting('inApp', key, checked)}
                      data-testid={`switch-inapp-${key}`}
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
                <MessageSquare className="w-5 h-5" />
                Notification Frequency
              </h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="frequency" className="text-sm font-medium mb-2 block">
                    How often would you like to receive notifications?
                  </Label>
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
      </Layout>
    </div>
  );
}