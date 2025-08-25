import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Layout } from "@/components/Layout";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Calendar, Send, Plus, Play, Pause, Clock, TrendingUp, CheckCircle, Mail, Archive, AlertCircle } from "lucide-react";
import type { Task } from "@shared/schema";

export default function FocusPlanner() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [taskInput, setTaskInput] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [focusTimer, setFocusTimer] = useState({ 
    duration: 25, 
    isRunning: false, 
    timeLeft: 25 * 60,
    isBreak: false,
    sessionCount: 0,
    totalFocusTime: 0
  });
  const [customDuration, setCustomDuration] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [emailSummary, setEmailSummary] = useState<any>(null);
  const [urgentEmails, setUrgentEmails] = useState<any[]>([]);
  const [gmailConnected, setGmailConnected] = useState(false);
  const [calendarConnected, setCalendarConnected] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  // Queries
  const { data: tasks, isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ['/api/planner/tasks'],
  });

  // Check Gmail connection status
  const { data: gmailStatus } = useQuery({
    queryKey: ['/api/google/gmail/summary'],
    retry: false,
    meta: { errorHandler: () => {} }
  });

  // Get email summary if connected
  const { data: emailData } = useQuery({
    queryKey: ['/api/google/gmail/summary'],
    enabled: gmailConnected,
    refetchInterval: 300000 // Refresh every 5 minutes
  });

  // Get urgent emails if connected
  const { data: urgentEmailData } = useQuery({
    queryKey: ['/api/google/gmail/urgent'],
    enabled: gmailConnected,
    refetchInterval: 600000 // Refresh every 10 minutes
  });

  // Mutations
  const parseTaskMutation = useMutation({
    mutationFn: async (text: string) => {
      return apiRequest('/api/planner/parse-task', {
        method: 'POST',
        body: JSON.stringify({ text })
      });
    },
    onSuccess: (data) => {
      setTaskInput("");
      queryClient.invalidateQueries({ queryKey: ['/api/planner/tasks'] });
      toast({
        title: "Tasks created",
        description: `Successfully created ${data.tasks.length} task(s).`
      });
      
      // Auto-create calendar events for tasks with due dates
      if (calendarConnected && data.tasks) {
        data.tasks.forEach((task: any) => {
          if (task.dueDate && task.duration) {
            createCalendarEventMutation.mutate({
              taskId: task.id,
              title: task.title,
              description: task.description,
              startTime: new Date(task.dueDate).toISOString(),
              endTime: new Date(new Date(task.dueDate).getTime() + (task.duration * 60000)).toISOString()
            });
          }
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create tasks",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: any) => {
      return apiRequest(`/api/planner/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/planner/tasks'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update task",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const createFocusSessionMutation = useMutation({
    mutationFn: async ({ taskId, duration }: any) => {
      return apiRequest('/api/planner/focus-session', {
        method: 'POST',
        body: JSON.stringify({ taskId, duration })
      });
    },
    onSuccess: () => {
      toast({
        title: "Focus session started",
        description: "Stay focused and productive!"
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to start focus session",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const createCalendarEventMutation = useMutation({
    mutationFn: async (eventData: any) => {
      return apiRequest('/api/google/calendar/create-event', {
        method: 'POST',
        body: JSON.stringify(eventData)
      });
    },
    onSuccess: () => {
      toast({
        title: "Calendar event created",
        description: "Task added to your Google Calendar"
      });
    },
    onError: (error: Error) => {
      console.error('Calendar event creation failed:', error);
    }
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({ message, conversationId }: any) => {
      return apiRequest('/api/chat/message', {
        method: 'POST',
        body: JSON.stringify({
          conversationId,
          content: message,
          brainType: 'planner'
        })
      });
    },
    onSuccess: () => {
      setChatInput("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to send message",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleCreateTask = () => {
    if (taskInput.trim()) {
      parseTaskMutation.mutate(taskInput.trim());
    }
  };

  const handleConnectGoogle = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await apiRequest('/api/google/auth-url', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const { authUrl } = response;
      
      // Open in popup and listen for completion
      const popup = window.open(authUrl, 'google-auth', 'width=500,height=600');
      
      // Listen for message from OAuth callback
      const handleMessage = async (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        
        window.removeEventListener('message', handleMessage);
        
        if (event.data.success && event.data.code) {
          try {
            // Exchange code for tokens
            await apiRequest('/api/google/oauth/callback', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                code: event.data.code,
                scope: event.data.scope || 'both'
              })
            });
            
            toast({
              title: "Gmail Connected!",
              description: "Your Google account has been successfully connected."
            });
            
            // Refresh connection status and email data
            setTimeout(() => {
              queryClient.invalidateQueries({ queryKey: ['/api/google/gmail/summary'] });
              queryClient.invalidateQueries({ queryKey: ['/api/google/gmail/urgent'] });
              checkConnectionStatus();
            }, 1000);
            
          } catch (exchangeError: any) {
            toast({
              title: "Connection failed",
              description: exchangeError.message || "Failed to complete Google connection",
              variant: "destructive"
            });
          }
        } else {
          toast({
            title: "Connection failed",
            description: event.data.error || "Google authorization was cancelled",
            variant: "destructive"
          });
        }
      };
      
      window.addEventListener('message', handleMessage);
      
      // Also listen for popup closure as fallback
      const checkClosed = setInterval(() => {
        if (popup?.closed) {
          clearInterval(checkClosed);
          window.removeEventListener('message', handleMessage);
        }
      }, 1000);
      
    } catch (error: any) {
      toast({
        title: "Connection failed",
        description: error.message || "Failed to connect to Google services",
        variant: "destructive"
      });
    }
  };

  const handleDemoMode = () => {
    setDemoMode(true);
    setGmailConnected(true);
    setCalendarConnected(true);
    setEmailSummary({
      total: 24,
      unread: 8,
      summary: "You have 24 emails today. 8 are unread."
    });
    setUrgentEmails([
      { id: '1', subject: 'Urgent: Project Deadline Tomorrow' },
      { id: '2', subject: 'ASAP: Client Meeting Rescheduled' },
      { id: '3', subject: 'High Priority: Server Issues' }
    ]);
    toast({
      title: "Demo Mode Activated",
      description: "Showing demo Gmail data while Google OAuth is being configured"
    });
  };

  const checkConnectionStatus = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      
      // Check Gmail connection
      try {
        await apiRequest('/api/google/gmail/summary', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setGmailConnected(true);
      } catch {
        setGmailConnected(false);
      }
      
      // Update overall connection status
      setIsGoogleConnected(gmailConnected);
      
    } catch (error) {
      setGmailConnected(false);
      setCalendarConnected(false);
      setIsGoogleConnected(false);
    }
  };

  const handleEmailAction = async (action: string) => {
    if (demoMode) {
      // Handle demo mode actions
      switch (action) {
        case 'urgent':
          toast({
            title: "Urgent emails (Demo)",
            description: `Found ${urgentEmails.length} urgent emails in demo mode`
          });
          break;
        case 'summary':
          toast({
            title: "Email summary generated (Demo)",
            description: emailSummary?.summary || "Demo email summary"
          });
          break;
        case 'archive':
          toast({
            title: "Auto-archive complete (Demo)",
            description: "Archived 15 promotional emails in demo mode"
          });
          break;
      }
      return;
    }

    try {
      const token = localStorage.getItem('auth_token');
      let response;
      
      switch (action) {
        case 'urgent':
          response = await apiRequest('/api/google/gmail/urgent', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          setUrgentEmails(response.emails);
          toast({
            title: "Urgent emails",
            description: `Found ${response.emails.length} urgent emails`
          });
          break;
        case 'summary':
          response = await apiRequest('/api/google/gmail/summary', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          setEmailSummary(response);
          toast({
            title: "Email summary generated",
            description: response.summary
          });
          break;
        case 'archive':
          response = await apiRequest('/api/google/gmail/auto-archive', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          toast({
            title: "Auto-archive complete",
            description: `Archived ${response.archivedCount} promotional emails`
          });
          // Refresh email data
          queryClient.invalidateQueries({ queryKey: ['/api/google/gmail/summary'] });
          break;
      }
    } catch (error: any) {
      toast({
        title: "Action failed",
        description: error.message || "Please connect your Gmail first",
        variant: "destructive"
      });
    }
  };

  const handleToggleTask = (task: any) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    updateTaskMutation.mutate({
      id: task.id,
      updates: { status: newStatus }
    });
  };

  const handleStartFocus = (duration: number) => {
    setFocusTimer(prev => ({ 
      ...prev, 
      duration, 
      isRunning: true, 
      timeLeft: duration * 60,
      isBreak: false
    }));
    if (selectedTask) {
      createFocusSessionMutation.mutate({ taskId: selectedTask.id, duration });
    } else {
      createFocusSessionMutation.mutate({ taskId: null, duration });
    }
    // Play start sound
    playNotificationSound('start');
  };

  const handleStartBreak = (duration: number) => {
    setFocusTimer(prev => ({ 
      ...prev, 
      duration, 
      isRunning: true, 
      timeLeft: duration * 60,
      isBreak: true
    }));
    playNotificationSound('break');
  };

  const handleResetFocus = () => {
    setFocusTimer(prev => ({ 
      ...prev,
      duration: 25, 
      isRunning: false, 
      timeLeft: 25 * 60,
      isBreak: false
    }));
  };

  const handleCustomDuration = () => {
    const duration = parseInt(customDuration);
    if (duration > 0 && duration <= 180) {
      handleStartFocus(duration);
      setShowCustomInput(false);
      setCustomDuration('');
    } else {
      toast({
        title: "Invalid duration",
        description: "Please enter a duration between 1-180 minutes",
        variant: "destructive"
      });
    }
  };

  const playNotificationSound = (type: 'start' | 'break' | 'complete') => {
    // Simple audio feedback using Web Audio API
    try {
      const audioContext = new AudioContext();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Different tones for different notifications
      if (type === 'start') {
        oscillator.frequency.value = 800;
      } else if (type === 'break') {
        oscillator.frequency.value = 600;
      } else {
        oscillator.frequency.value = 1000;
      }
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      // Fallback for browsers that don't support Web Audio API
      console.log(`${type} notification`);
    }
  };

  const handleSendMessage = () => {
    if (chatInput.trim()) {
      sendMessageMutation.mutate({
        message: chatInput,
        conversationId: 'mock-planner-conversation-id'
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    const totalTime = focusTimer.duration * 60;
    const elapsed = totalTime - focusTimer.timeLeft;
    return (elapsed / totalTime) * 100;
  };

  const getProgressColor = () => {
    if (focusTimer.isBreak) return '#10b981'; // green for breaks
    return '#3b82f6'; // blue for focus sessions
  };

  const completedTasks = tasks?.filter((task) => task.status === 'completed') || [];
  const pendingTasks = tasks?.filter((task) => task.status !== 'completed') || [];
  const completionRate = tasks && tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  // Check connection status on mount
  useEffect(() => {
    checkConnectionStatus();
  }, []);

  // Update email data when Gmail connection status changes
  useEffect(() => {
    if (emailData) {
      setEmailSummary(emailData);
    }
  }, [emailData]);

  useEffect(() => {
    if (urgentEmailData && typeof urgentEmailData === 'object' && 'emails' in urgentEmailData) {
      setUrgentEmails((urgentEmailData as any).emails || []);
    }
  }, [urgentEmailData]);

  // Update calendar connection based on successful Gmail connection
  useEffect(() => {
    if (gmailConnected) {
      setCalendarConnected(true); // If Gmail works, Calendar likely works too
    }
  }, [gmailConnected]);

  // Timer countdown effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (focusTimer.isRunning && focusTimer.timeLeft > 0) {
      interval = setInterval(() => {
        setFocusTimer(prev => ({
          ...prev,
          timeLeft: prev.timeLeft - 1
        }));
      }, 1000);
    } else if (focusTimer.timeLeft === 0) {
      if (focusTimer.isBreak) {
        // Break completed - ready for next focus session
        setFocusTimer(prev => ({ 
          ...prev, 
          isRunning: false,
          isBreak: false,
          duration: 25,
          timeLeft: 25 * 60
        }));
        playNotificationSound('complete');
        toast({
          title: "Break complete!",
          description: "Ready for your next focus session?"
        });
      } else {
        // Focus session completed - start break
        const sessionCount = focusTimer.sessionCount + 1;
        const isLongBreak = sessionCount % 4 === 0;
        const breakDuration = isLongBreak ? 15 : 5;
        
        setFocusTimer(prev => ({ 
          ...prev, 
          sessionCount,
          totalFocusTime: prev.totalFocusTime + prev.duration,
          isRunning: false
        }));
        
        playNotificationSound('complete');
        toast({
          title: `Focus session #${sessionCount} complete!`,
          description: `Great work! ${isLongBreak ? 'Take a 15-minute long break' : 'Take a 5-minute break'}`,
          action: (
            <Button 
              size="sm" 
              onClick={() => handleStartBreak(breakDuration)}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              Start {breakDuration}min Break
            </Button>
          )
        });
      }
    }
    return () => clearInterval(interval);
  }, [focusTimer.isRunning, focusTimer.timeLeft, focusTimer.isBreak, focusTimer.sessionCount, focusTimer.duration, toast]);

  return (
    <div className="flex-1 flex flex-col">
      <Layout 
        title="Focus Planner"
        showBack={true}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={handleConnectGoogle}
            data-testid="button-connect-calendar"
            className={gmailConnected ? 'border-green-500 text-green-600' : ''}
          >
            <Calendar className="w-4 h-4 mr-2" />
            {gmailConnected ? 'Connected' : 'Connect Google'}
          </Button>
        }
      >
        <div className="flex-1 flex flex-col">
          {/* Today's Overview */}
          <div className="bg-white dark:bg-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white" data-testid="text-today-date">
                  Today - {new Date().toLocaleDateString('en-US', { 
                    weekday: 'long',
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400" data-testid="text-task-summary">
                  {tasks?.length || 0} tasks planned • {completedTasks.length} completed
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-green-600 dark:text-green-400" data-testid="text-completion-rate">
                  {completionRate}% Complete
                </div>
                <div className="w-20 bg-gray-200 dark:bg-gray-600 rounded-full h-2 mt-1">
                  <div 
                    className="bg-green-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${completionRate}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 p-6 space-y-6 overflow-auto">
            {/* Task Creation */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Add New Task</h3>
                </div>
                <div className="flex space-x-3">
                  <Input
                    placeholder="What do you need to do today? (e.g., Study Chapter 5 for 2 hours at 3pm)"
                    value={taskInput}
                    onChange={(e) => setTaskInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleCreateTask()}
                    data-testid="input-new-task"
                  />
                  <Button 
                    onClick={handleCreateTask}
                    disabled={!taskInput.trim() || parseTaskMutation.isPending}
                    data-testid="button-create-task"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {parseTaskMutation.isPending && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    Parsing your task...
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Task List */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Today's Tasks</h3>
                </div>
                
                {tasksLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading tasks...</p>
                  </div>
                ) : tasks && tasks.length > 0 ? (
                  <div className="space-y-3">
                    {[...pendingTasks, ...completedTasks].map((task, index: number) => (
                      <div 
                        key={task.id} 
                        className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all ${
                          task.status === 'completed' 
                            ? 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600' 
                            : selectedTask?.id === task.id
                            ? 'bg-primary/10 border-primary'
                            : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedTask(task)}
                        data-testid={`task-item-${index}`}
                      >
                        <Checkbox
                          checked={task.status === 'completed'}
                          onCheckedChange={() => handleToggleTask(task)}
                          data-testid={`checkbox-task-${index}`}
                        />
                        <div className="flex-1">
                          <p className={`font-medium text-sm ${
                            task.status === 'completed' 
                              ? 'line-through text-gray-500 dark:text-gray-400' 
                              : 'text-gray-900 dark:text-white'
                          }`} data-testid={`text-task-title-${index}`}>
                            {task.title}
                          </p>
                          {task.dueDate && (
                            <p className="text-gray-500 dark:text-gray-400 text-xs" data-testid={`text-task-time-${index}`}>
                              {new Date(task.dueDate).toLocaleTimeString('en-US', { 
                                hour: 'numeric', 
                                minute: '2-digit',
                                hour12: true 
                              })}
                              {task.duration && ` • ${task.duration} min`}
                            </p>
                          )}
                        </div>
                        {task.priority && task.priority !== 'medium' && (
                          <Badge 
                            variant={task.priority === 'high' ? 'destructive' : 'secondary'}
                            className="text-xs"
                          >
                            {task.priority}
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400" data-testid="text-no-tasks">
                      No tasks yet. Add your first task above!
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Focus Session */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Focus Session</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <span>Sessions: {focusTimer.sessionCount}</span>
                    <span>•</span>
                    <span>Total: {Math.floor(focusTimer.totalFocusTime / 60)}h {focusTimer.totalFocusTime % 60}m</span>
                  </div>
                </div>
                
                {/* Timer Display with Circular Progress */}
                <div className="text-center py-8">
                  <div className="relative w-40 h-40 mx-auto mb-6">
                    {/* Background Circle */}
                    <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 160 160">
                      <circle
                        cx="80"
                        cy="80"
                        r="70"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="none"
                        className="text-gray-200 dark:text-gray-700"
                      />
                      {/* Progress Circle */}
                      <circle
                        cx="80"
                        cy="80"
                        r="70"
                        stroke={getProgressColor()}
                        strokeWidth="8"
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 70}`}
                        strokeDashoffset={`${2 * Math.PI * 70 * (1 - getProgressPercentage() / 100)}`}
                        className="transition-all duration-1000 ease-in-out"
                      />
                    </svg>
                    {/* Timer Text */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="text-timer-display">
                        {formatTime(focusTimer.timeLeft)}
                      </div>
                      <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                        {focusTimer.isBreak ? 'Break Time' : 'Focus Time'}
                      </div>
                    </div>
                  </div>
                  
                  {selectedTask && (
                    <h4 className="font-medium text-gray-900 dark:text-white mb-4" data-testid="text-focus-task">
                      🎯 {selectedTask.title}
                    </h4>
                  )}
                  
                  <div className="flex justify-center space-x-3 mb-6">
                    <Button
                      onClick={() => focusTimer.isRunning ? setFocusTimer(prev => ({ ...prev, isRunning: false })) : handleStartFocus(focusTimer.duration)}
                      className="bg-primary hover:bg-primary-dark text-white px-6 py-2 rounded-lg font-medium transition-colors"
                      data-testid="button-toggle-focus"
                    >
                      {focusTimer.isRunning ? (
                        <>
                          <Pause className="w-4 h-4 mr-2" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          {focusTimer.isBreak ? 'Start Break' : 'Start Focus'}
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleResetFocus}
                      data-testid="button-reset-focus"
                    >
                      Reset
                    </Button>
                  </div>
                  
                  {/* Quick Start Buttons */}
                  {!focusTimer.isRunning && (
                    <div className="space-y-3">
                      <div className="flex justify-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleStartFocus(25)}
                          data-testid="button-focus-25"
                        >
                          🍅 25min
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleStartFocus(45)}
                          data-testid="button-focus-45"
                        >
                          ⏱️ 45min
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleStartFocus(90)}
                          data-testid="button-focus-90"
                        >
                          🎯 90min
                        </Button>
                      </div>
                      
                      {/* Custom Duration */}
                      <div className="flex justify-center items-center space-x-2">
                        {showCustomInput ? (
                          <>
                            <input
                              type="number"
                              placeholder="Minutes"
                              value={customDuration}
                              onChange={(e) => setCustomDuration(e.target.value)}
                              className="w-20 px-2 py-1 text-sm border rounded text-center bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                              min="1"
                              max="180"
                            />
                            <Button
                              size="sm"
                              onClick={handleCustomDuration}
                              disabled={!customDuration}
                            >
                              Start
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setShowCustomInput(false);
                                setCustomDuration('');
                              }}
                            >
                              Cancel
                            </Button>
                          </>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowCustomInput(true)}
                            className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                          >
                            ✏️ Custom duration
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Email Management */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white">Email Management</h3>
                    {demoMode && (
                      <Badge variant="secondary" className="text-xs">Demo Mode</Badge>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={handleConnectGoogle}
                      data-testid="button-connect-email"
                      className={gmailConnected && !demoMode ? 'border-green-500 text-green-600' : ''}
                    >
                      <Mail className="w-4 h-4 mr-2" />
                      {gmailConnected && !demoMode ? 'Connected' : 'Connect Gmail'}
                    </Button>
                    {!gmailConnected && (
                      <Button 
                        variant="secondary"
                        size="sm" 
                        onClick={handleDemoMode}
                        data-testid="button-demo-mode"
                      >
                        Try Demo
                      </Button>
                    )}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <AlertCircle className="w-5 h-5 text-red-500" />
                      <div>
                        <p className="font-medium text-red-900 dark:text-red-100 text-sm">Urgent Emails</p>
                        <p className="text-red-600 dark:text-red-300 text-xs">
                          {gmailConnected ? 
                            (urgentEmails.length > 0 ? `${urgentEmails.length} require immediate attention${demoMode ? ' (Demo)' : ''}` : 'No urgent emails') :
                            'Connect Gmail to check'
                          }
                        </p>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="border-red-300 text-red-700 hover:bg-red-100" 
                      onClick={() => handleEmailAction('urgent')}
                      data-testid="button-urgent-emails"
                    >
                      {gmailConnected ? 'Review' : 'Connect'}
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Mail className="w-5 h-5 text-blue-500" />
                      <div>
                        <p className="font-medium text-blue-900 dark:text-blue-100 text-sm">Daily Summary</p>
                        <p className="text-blue-600 dark:text-blue-300 text-xs">
                          {gmailConnected ? 
                            (emailSummary ? `${emailSummary.total || 0} emails today, ${emailSummary.unread || 0} unread${demoMode ? ' (Demo)' : ''}` : 'Loading...') :
                            'Connect Gmail to see summary'
                          }
                        </p>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="border-blue-300 text-blue-700 hover:bg-blue-100" 
                      onClick={() => handleEmailAction('summary')}
                      data-testid="button-email-summary"
                    >
                      {gmailConnected ? 'Generate' : 'Connect'}
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Archive className="w-5 h-5 text-gray-500" />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">Auto-Archive</p>
                        <p className="text-gray-600 dark:text-gray-300 text-xs">Process promotional emails</p>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleEmailAction('archive')}
                      data-testid="button-auto-archive"
                    >
                      {gmailConnected ? 'Process' : 'Connect'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chat Area */}
          <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
            <div className="flex space-x-3">
              <Input
                placeholder="What do you need to plan today?"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                data-testid="input-chat-message"
              />
              <Button 
                onClick={handleSendMessage}
                disabled={!chatInput.trim() || sendMessageMutation.isPending}
                data-testid="button-send-message"
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </Layout>
      
      <BottomNavigation />
    </div>
  );
}
