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
import { Calendar, Send, Plus, Play, Pause, Clock, TrendingUp, CheckCircle, Mail, Archive, AlertCircle, Folder, Target, Edit, Trash2, ChevronDown, FolderOpen, Download } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Task, Category, Project } from "@shared/schema";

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
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [showProjectDialog, setShowProjectDialog] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '', color: '#3b82f6', icon: '📁' });
  const [newProject, setNewProject] = useState({ name: '', description: '', categoryId: '', color: '', icon: '' });
  const [taskViewMode, setTaskViewMode] = useState<'all' | 'category' | 'project'>('category');
  const [conversationId, setConversationId] = useState<string | null>(null);

  // Queries
  const { data: tasks, isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ['/api/planner/tasks'],
  });

  const { data: detailedTasks, isLoading: detailedTasksLoading } = useQuery<(Task & { category?: Category; project?: Project })[]>({
    queryKey: ['/api/planner/tasks/detailed'],
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ['/api/planner/categories'],
  });

  const { data: projects, isLoading: projectsLoading } = useQuery<Project[]>({
    queryKey: ['/api/planner/projects', selectedCategory],
    queryFn: () => apiRequest(`/api/planner/projects?categoryId=${selectedCategory}`),
    enabled: !!selectedCategory,
  });

  const { data: allProjects } = useQuery<Project[]>({
    queryKey: ['/api/planner/projects', 'all'],
    queryFn: () => apiRequest('/api/planner/projects'),
  });

  // Chat messages query
  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ['/api/chat/messages', conversationId],
    queryFn: () => apiRequest(`/api/chat/messages/${conversationId}`),
    enabled: !!conversationId,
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
    mutationFn: async ({ text, categoryId, projectId }: { text: string; categoryId?: string; projectId?: string }) => {
      return apiRequest('/api/planner/parse-task', {
        method: 'POST',
        body: JSON.stringify({ text, categoryId, projectId })
      });
    },
    onSuccess: (data) => {
      setTaskInput("");
      queryClient.invalidateQueries({ queryKey: ['/api/planner/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/planner/tasks/detailed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/planner/projects'] });
      
      // Auto-export to calendar for tasks with dates
      const tasksWithDates = data.tasks.filter((task: any) => task.dueDate);
      if (tasksWithDates.length > 0) {
        setTimeout(() => {
          // Generate .ics content for new tasks
          let icsContent = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Focus Planner//Focus Planner 1.0//EN\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\n`;

          tasksWithDates.forEach((task: any) => {
            // Parse the time as IST 
            const taskDate = new Date(task.dueDate);
            const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30
            const startDate = new Date(taskDate.getTime() + istOffset);
            const endDate = new Date(startDate.getTime() + (task.duration || 30) * 60000);
            
            // Format for .ics (must be UTC for proper import)
            const formatToUTC = (date: Date) => {
              return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
            };

            const startUTC = formatToUTC(new Date(taskDate.getTime()));
            const endUTC = formatToUTC(new Date(taskDate.getTime() + (task.duration || 30) * 60000));
            const nowUTC = formatToUTC(new Date());

            icsContent += `BEGIN:VEVENT\r\n`;
            icsContent += `UID:${task.id}@focusplanner.app\r\n`;
            icsContent += `DTSTAMP:${nowUTC}\r\n`;
            icsContent += `DTSTART:${startUTC}\r\n`;
            icsContent += `DTEND:${endUTC}\r\n`;
            icsContent += `SUMMARY:${task.title}\r\n`;
            icsContent += `DESCRIPTION:Created by Focus Planner\r\n`;
            icsContent += `STATUS:CONFIRMED\r\n`;
            icsContent += `TRANSP:OPAQUE\r\n`;
            icsContent += `BEGIN:VALARM\r\n`;
            icsContent += `ACTION:DISPLAY\r\n`;
            icsContent += `DESCRIPTION:Task reminder\r\n`;
            icsContent += `TRIGGER:-PT30M\r\n`;
            icsContent += `END:VALARM\r\n`;
            icsContent += `END:VEVENT\r\n`;
          });

          icsContent += 'END:VCALENDAR\r\n';

          // Auto-download calendar file
          const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          const filename = `focus-task-${Date.now()}.ics`;
          link.download = filename;
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);

          toast({
            title: "Auto-exported to calendar!",
            description: `${filename} saved. Double-click to import into Calendar & Reminders.`,
            duration: 5000
          });
        }, 500);
        
        toast({
          title: "Tasks created with calendar export",
          description: `Created ${data.tasks.length} task(s) and auto-exported to calendar.`
        });
      } else {
        toast({
          title: "Tasks created",
          description: `Successfully created ${data.tasks.length} task(s).`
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
      queryClient.invalidateQueries({ queryKey: ['/api/planner/tasks/detailed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/planner/projects'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update task",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (category: any) => {
      return apiRequest('/api/planner/categories', {
        method: 'POST',
        body: JSON.stringify(category)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/planner/categories'] });
      setShowCategoryDialog(false);
      setNewCategory({ name: '', description: '', color: '#3b82f6', icon: '📁' });
      toast({
        title: "Category created",
        description: "Your category has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create category. Please try again.",
        variant: "destructive",
      });
    },
  });

  const createProjectMutation = useMutation({
    mutationFn: async (project: any) => {
      return apiRequest('/api/planner/projects', {
        method: 'POST',
        body: JSON.stringify(project)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/planner/projects'] });
      setShowProjectDialog(false);
      setNewProject({ name: '', description: '', categoryId: '', color: '', icon: '' });
      toast({
        title: "Project created",
        description: "Your project has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create project. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      return apiRequest(`/api/planner/tasks/${taskId}`, {
        method: 'DELETE'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/planner/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/planner/tasks/detailed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/planner/projects'] });
      toast({
        title: "Task deleted",
        description: "Task has been removed successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete task",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const deleteProjectMutation = useMutation({
    mutationFn: async (projectId: string) => {
      return apiRequest(`/api/planner/projects/${projectId}`, {
        method: 'DELETE'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/planner/projects'] });
      queryClient.invalidateQueries({ queryKey: ['/api/planner/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/planner/tasks/detailed'] });
      toast({
        title: "Project deleted",
        description: "Project and all its tasks have been removed successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete project",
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

  // Create conversation mutation
  const createConversationMutation = useMutation({
    mutationFn: async (data: { userMessage: string }) => {
      return apiRequest('/api/chat/conversation', {
        method: 'POST',
        body: JSON.stringify({
          brainType: 'planner',
          title: `Focus Planning: ${new Date().toLocaleDateString()}`,
          initialMessage: data.userMessage,
          initialDisplayMessage: data.userMessage
        })
      });
    },
    onSuccess: (data) => {
      setConversationId(data.id);
      setChatInput(""); // Clear input after creating conversation
      // Refresh to show the new conversation and first message
      queryClient.invalidateQueries({ queryKey: ['/api/chat/messages', data.id] });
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
      // Refresh messages
      if (conversationId) {
        queryClient.invalidateQueries({ queryKey: ['/api/chat/messages', conversationId] });
      }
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
      parseTaskMutation.mutate({
        text: taskInput.trim(),
        categoryId: selectedCategory || undefined,
        projectId: selectedProject || undefined
      });
    }
  };

  const handleCreateCategory = () => {
    if (newCategory.name.trim()) {
      createCategoryMutation.mutate(newCategory);
    }
  };

  const handleCreateProject = () => {
    if (newProject.name.trim() && newProject.categoryId) {
      const category = categories?.find(c => c.id === newProject.categoryId);
      createProjectMutation.mutate({
        ...newProject,
        color: newProject.color || category?.color || '#3b82f6',
        icon: newProject.icon || category?.icon || '🎯'
      });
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

  // Handle calendar export to .ics file
  const handleExportToCalendar = () => {
    const tasksWithDates = pendingTasks.filter((task: any) => task.dueDate);
    
    if (tasksWithDates.length === 0) {
      toast({
        title: "No tasks to export",
        description: "Add tasks with due dates to export to calendar",
        variant: "destructive"
      });
      return;
    }

    console.log('Tasks to export:', tasksWithDates.map(task => ({
      title: task.title,
      dueDate: task.dueDate,
      duration: task.duration
    })));

    // Generate .ics content with proper formatting
    let icsContent = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Focus Planner//Focus Planner 1.0//EN\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\n`;

    tasksWithDates.forEach((task: any) => {
      const taskDate = new Date(task.dueDate);
      console.log(`Task: ${task.title}`, {
        originalDueDate: task.dueDate,
        parsedTaskDate: taskDate.toISOString(),
        localTime: taskDate.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
      });
      
      // Format for .ics (UTC format required for proper import)
      const formatToUTC = (date: Date) => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      };

      const startUTC = formatToUTC(taskDate);
      const endUTC = formatToUTC(new Date(taskDate.getTime() + (task.duration || 30) * 60000));
      const nowUTC = formatToUTC(new Date());

      icsContent += `BEGIN:VEVENT\r\n`;
      icsContent += `UID:${task.id}@focusplanner.app\r\n`;
      icsContent += `DTSTAMP:${nowUTC}\r\n`;
      icsContent += `DTSTART:${startUTC}\r\n`;
      icsContent += `DTEND:${endUTC}\r\n`;
      icsContent += `SUMMARY:${task.title}\r\n`;
      icsContent += `DESCRIPTION:Created by Focus Planner\r\n`;
      icsContent += `STATUS:CONFIRMED\r\n`;
      icsContent += `TRANSP:OPAQUE\r\n`;
      icsContent += `BEGIN:VALARM\r\n`;
      icsContent += `ACTION:DISPLAY\r\n`;
      icsContent += `DESCRIPTION:Task reminder\r\n`;
      icsContent += `TRIGGER:-PT30M\r\n`;
      icsContent += `END:VALARM\r\n`;
      icsContent += `END:VEVENT\r\n`;
    });

    icsContent += 'END:VCALENDAR\r\n';

    console.log('Generated .ics content:', icsContent);

    // Create and download file
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const filename = `focus-planner-tasks-${new Date().toISOString().split('T')[0]}.ics`;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Calendar file downloaded!",
      description: `File: ${filename} saved to Downloads. Open it to import into Calendar app.`,
      duration: 8000
    });
  };

  // Handle auto-export (save to localStorage for future automation)
  const handleAutoExport = () => {
    const autoExport = localStorage.getItem('tribot-auto-export') === 'true';
    const newValue = !autoExport;
    localStorage.setItem('tribot-auto-export', newValue.toString());
    
    toast({
      title: newValue ? "Auto-export enabled" : "Auto-export disabled",
      description: newValue ? 
        "New tasks will automatically generate .ics files for calendar import" :
        "Auto-export has been turned off"
    });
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
      const userMessage = chatInput.trim();
      
      if (!conversationId) {
        // Create conversation first, then send message
        createConversationMutation.mutate({ userMessage });
      } else {
        sendMessageMutation.mutate({
          message: userMessage,
          conversationId: conversationId
        });
      }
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

  // Organize tasks with category and project info
  const tasksToUse = detailedTasks || tasks || [];
  
  // Filter tasks for today only
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  
  const pendingTasks = tasksToUse.filter((task: any) => task.status !== 'completed');
  const completedTasks = tasksToUse.filter((task: any) => {
    if (task.status !== 'completed') return false;
    // Only show completed tasks from today
    const taskDate = new Date(task.updatedAt);
    return taskDate >= todayStart;
  });
  
  // Group tasks by category for better organization
  const tasksByCategory = pendingTasks.reduce((acc: any, task: any) => {
    const categoryName = task.category?.name || 'Uncategorized';
    if (!acc[categoryName]) {
      acc[categoryName] = [];
    }
    acc[categoryName].push(task);
    return acc;
  }, {});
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
            <linearGradient id="focusFlowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgb(20, 184, 166)" stopOpacity="0.06" />
              <stop offset="30%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="70%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="100%" stopColor="rgb(147, 51, 234)" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id="focusFlowGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="40%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="60%" stopColor="rgb(139, 69, 219)" stopOpacity="0.03" />
              <stop offset="80%" stopColor="rgb(16, 185, 129)" stopOpacity="0.03" />
              <stop offset="100%" stopColor="rgb(20, 184, 166)" stopOpacity="0.02" />
            </linearGradient>
            <filter id="focusGlow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          <path
            d="M0,400 C200,320 400,280 600,300 C800,320 1000,360 1200,340 C1300,330 1400,320 1400,320 L1400,0 L0,0 Z"
            fill="url(#focusFlowGradient1)"
            filter="url(#focusGlow)"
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
            fill="url(#focusFlowGradient2)"
            filter="url(#focusGlow)"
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

      <div className="relative z-10 flex-1 flex flex-col">
        <Layout 
          title="Focus Planner"
          showBack={true}
        >
          <div className="flex-1 flex flex-col">
            {/* Today's Overview */}
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md px-6 py-4 border-b border-gray-200/30 dark:border-gray-700/30">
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
                  {pendingTasks?.length || 0} tasks planned • {completedTasks.length} completed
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
            {/* Categories & Projects Management */}
            <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <FolderOpen className="w-5 h-5" />
                    Categories & Projects
                  </h3>
                  <div className="flex gap-2">
                    <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" data-testid="button-create-category">
                          <Plus className="w-4 h-4 mr-1" />
                          Category
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Create New Category</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-4">
                          <div>
                            <Label htmlFor="category-name">Category Name</Label>
                            <Input
                              id="category-name"
                              value={newCategory.name}
                              onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                              placeholder="e.g., Work Projects"
                            />
                          </div>
                          <div>
                            <Label htmlFor="category-description">Description</Label>
                            <Textarea
                              id="category-description"
                              value={newCategory.description}
                              onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
                              placeholder="Brief description of this category"
                              rows={2}
                            />
                          </div>
                          <div className="flex gap-4">
                            <div className="flex-1">
                              <Label htmlFor="category-color">Color</Label>
                              <Input
                                id="category-color"
                                type="color"
                                value={newCategory.color}
                                onChange={(e) => setNewCategory({...newCategory, color: e.target.value})}
                              />
                            </div>
                            <div className="flex-1">
                              <Label htmlFor="category-icon">Icon (Emoji)</Label>
                              <Input
                                id="category-icon"
                                value={newCategory.icon}
                                onChange={(e) => setNewCategory({...newCategory, icon: e.target.value})}
                                placeholder="📁"
                                maxLength={2}
                              />
                            </div>
                          </div>
                          <Button 
                            onClick={handleCreateCategory}
                            disabled={!newCategory.name.trim() || createCategoryMutation.isPending}
                            className="w-full"
                          >
                            {createCategoryMutation.isPending ? 'Creating...' : 'Create Category'}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <Dialog open={showProjectDialog} onOpenChange={setShowProjectDialog}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" data-testid="button-create-project">
                          <Target className="w-4 h-4 mr-1" />
                          Project
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Create New Project</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-4">
                          <div>
                            <Label htmlFor="project-category">Category</Label>
                            <Select 
                              value={newProject.categoryId} 
                              onValueChange={(value) => setNewProject({...newProject, categoryId: value})}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select a category" />
                              </SelectTrigger>
                              <SelectContent>
                                {categories?.map((category) => (
                                  <SelectItem key={category.id} value={category.id}>
                                    <span className="flex items-center gap-2">
                                      <span>{category.icon}</span>
                                      {category.name}
                                    </span>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label htmlFor="project-name">Project Name</Label>
                            <Input
                              id="project-name"
                              value={newProject.name}
                              onChange={(e) => setNewProject({...newProject, name: e.target.value})}
                              placeholder="e.g., Mobile App Development"
                            />
                          </div>
                          <div>
                            <Label htmlFor="project-description">Description</Label>
                            <Textarea
                              id="project-description"
                              value={newProject.description}
                              onChange={(e) => setNewProject({...newProject, description: e.target.value})}
                              placeholder="What is this project about?"
                              rows={2}
                            />
                          </div>
                          <Button 
                            onClick={handleCreateProject}
                            disabled={!newProject.name.trim() || !newProject.categoryId || createProjectMutation.isPending}
                            className="w-full"
                          >
                            {createProjectMutation.isPending ? 'Creating...' : 'Create Project'}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
                
                {/* Categories Display */}
                {categoriesLoading ? (
                  <div className="animate-pulse space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-1/3"></div>
                    <div className="h-10 bg-gray-200 dark:bg-gray-600 rounded"></div>
                  </div>
                ) : categories && categories.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {categories.map((category) => (
                      <div
                        key={category.id}
                        className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedCategory === category.id 
                            ? 'border-primary bg-primary/5' 
                            : 'border-gray-200 dark:border-gray-600 hover:border-primary/50'
                        }`}
                        style={{ borderColor: (selectedCategory === category.id && category.color) ? category.color : undefined }}
                        onClick={() => {
                          setSelectedCategory(selectedCategory === category.id ? '' : category.id);
                          setSelectedProject('');
                        }}
                        data-testid={`category-${category.name.toLowerCase()}`}
                      >
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                            style={{ backgroundColor: category.color }}
                          >
                            {category.icon}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 dark:text-white">{category.name}</h4>
                            {category.description && (
                              <p className="text-xs text-gray-500 dark:text-gray-400">{category.description}</p>
                            )}
                          </div>
                          {allProjects?.filter(p => p.categoryId === category.id).length > 0 && (
                            <Badge variant="secondary" className="text-xs">
                              {allProjects?.filter(p => p.categoryId === category.id).length} projects
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                    <Folder className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No categories yet. Create your first category to organize your tasks!</p>
                  </div>
                )}

                {/* Projects Display */}
                {selectedCategory && (
                  <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      Projects in {categories?.find(c => c.id === selectedCategory)?.name}
                    </h4>
                    {allProjects?.filter(p => p.categoryId === selectedCategory).length > 0 ? (
                      <div className="space-y-2">
                        {allProjects?.filter(p => p.categoryId === selectedCategory).map((project) => (
                          <div
                            key={project.id}
                            className={`group p-3 rounded-lg border cursor-pointer transition-all ${
                              selectedProject === project.id 
                                ? 'border-primary bg-primary/5' 
                                : 'border-gray-200 dark:border-gray-600 hover:border-primary/50'
                            }`}
                            onClick={() => setSelectedProject(selectedProject === project.id ? '' : project.id)}
                            data-testid={`project-${project.name.toLowerCase().replace(/\s+/g, '-')}`}
                          >
                            <div className="flex items-center gap-3">
                              <div 
                                className="w-6 h-6 rounded flex items-center justify-center text-white text-xs"
                                style={{ backgroundColor: project.color || '#6366f1' }}
                              >
                                {project.icon || '🎯'}
                              </div>
                              <div className="flex-1">
                                <h5 className="font-medium text-sm text-gray-900 dark:text-white">{project.name}</h5>
                                {project.description && (
                                  <p className="text-xs text-gray-500 dark:text-gray-400">{project.description}</p>
                                )}
                              </div>
                              <div className="text-right">
                                <div className="flex items-center gap-2">
                                  <div className="w-16 bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                                    <div 
                                      className="h-1.5 rounded-full transition-all duration-300" 
                                      style={{ 
                                        width: `${project.progressPercentage || 0}%`,
                                        backgroundColor: project.color || '#6366f1'
                                      }}
                                    ></div>
                                  </div>
                                  <span className="text-xs text-gray-500 dark:text-gray-400">
                                    {project.progressPercentage || 0}%
                                  </span>
                                </div>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteProjectMutation.mutate(project.id);
                                }}
                                className="p-1 text-red-500 hover:text-red-700 transition-all"
                                data-testid={`button-delete-project-${project.name.toLowerCase().replace(/\s+/g, '-')}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                        <Target className="w-6 h-6 mx-auto mb-2 opacity-50" />
                        <p className="text-xs">No projects in this category yet.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Task Creation */}
            <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Add New Task</h3>
                  {(selectedCategory || selectedProject) && (
                    <div className="flex items-center gap-2 text-xs">
                      {selectedCategory && (
                        <Badge variant="outline" style={{ borderColor: categories?.find(c => c.id === selectedCategory)?.color || '#6366f1' }}>
                          {categories?.find(c => c.id === selectedCategory)?.icon} {categories?.find(c => c.id === selectedCategory)?.name}
                        </Badge>
                      )}
                      {selectedProject && (
                        <Badge variant="outline" style={{ borderColor: allProjects?.find(p => p.id === selectedProject)?.color || '#6366f1' }}>
                          {allProjects?.find(p => p.id === selectedProject)?.icon} {allProjects?.find(p => p.id === selectedProject)?.name}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
                <div className="space-y-3">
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
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Parsing your task...
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Task List */}
            <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Today's Tasks</h3>
                  <div className="flex items-center gap-2">
                    <Select value={taskViewMode} onValueChange={(value: any) => setTaskViewMode(value)}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="category">By Category</SelectItem>
                        <SelectItem value="project">By Project</SelectItem>
                        <SelectItem value="all">All Tasks</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                {detailedTasksLoading || tasksLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading tasks...</p>
                  </div>
                ) : tasksToUse && tasksToUse.length > 0 ? (
                  <div className="space-y-6">
                    {taskViewMode === 'category' ? (
                      // Group by Category View
                      Object.entries(tasksByCategory).map(([categoryName, categoryTasks]) => (
                        <div key={categoryName} className="space-y-3">
                          <div className="flex items-center gap-3 pb-2 border-b border-gray-200 dark:border-gray-600">
                            {categoryName !== 'Uncategorized' ? (
                              <>
                                <div 
                                  className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium"
                                  style={{ backgroundColor: (categoryTasks as any)[0]?.category?.color || '#6b7280' }}
                                >
                                  {(categoryTasks as any)[0]?.category?.icon || '📁'}
                                </div>
                                <h4 className="font-medium text-gray-900 dark:text-white">{categoryName}</h4>
                                <Badge variant="secondary" className="text-xs">
                                  {(categoryTasks as any[]).length} tasks
                                </Badge>
                              </>
                            ) : (
                              <>
                                <div className="w-6 h-6 rounded-full bg-gray-400 flex items-center justify-center text-white text-xs">
                                  📋
                                </div>
                                <h4 className="font-medium text-gray-900 dark:text-white">Uncategorized</h4>
                                <Badge variant="secondary" className="text-xs">
                                  {(categoryTasks as any[]).length} tasks
                                </Badge>
                              </>
                            )}
                          </div>
                          <div className="space-y-2 ml-9">
                            {(categoryTasks as any[]).map((task: any, index: number) => (
                              <div 
                                key={task.id} 
                                className={`group flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all ${
                                  task.status === 'completed' 
                                    ? 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 opacity-75' 
                                    : selectedTask?.id === task.id
                                    ? 'bg-primary/10 border-primary'
                                    : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 hover:border-primary/50'
                                }`}
                                style={{ 
                                  borderLeftColor: task.category?.color || '#6b7280',
                                  borderLeftWidth: '3px'
                                }}
                                onClick={() => setSelectedTask(task)}
                                data-testid={`task-item-${categoryName.toLowerCase()}-${index}`}
                              >
                                <Checkbox
                                  checked={task.status === 'completed'}
                                  onCheckedChange={() => handleToggleTask(task)}
                                  data-testid={`checkbox-task-${categoryName.toLowerCase()}-${index}`}
                                />
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className={`font-medium text-sm ${
                                      task.status === 'completed' 
                                        ? 'line-through text-gray-500 dark:text-gray-400' 
                                        : 'text-gray-900 dark:text-white'
                                    }`} data-testid={`text-task-title-${categoryName.toLowerCase()}-${index}`}>
                                      {task.title}
                                    </p>
                                    {task.project && (
                                      <Badge 
                                        variant="outline" 
                                        className="text-xs"
                                        style={{ 
                                          borderColor: task.project.color,
                                          color: task.project.color
                                        }}
                                      >
                                        {task.project.icon} {task.project.name}
                                      </Badge>
                                    )}
                                  </div>
                                  {task.dueDate && (
                                    <p className="text-gray-500 dark:text-gray-400 text-xs" data-testid={`text-task-time-${categoryName.toLowerCase()}-${index}`}>
                                      {new Date(task.dueDate).toLocaleTimeString('en-US', { 
                                        hour: 'numeric', 
                                        minute: '2-digit',
                                        hour12: true 
                                      })}
                                      {task.duration && ` • ${task.duration} min`}
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  {task.priority && task.priority !== 'medium' && (
                                    <Badge 
                                      variant={task.priority === 'high' ? 'destructive' : 'secondary'}
                                      className="text-xs"
                                    >
                                      {task.priority}
                                    </Badge>
                                  )}
                                  {selectedTask?.id === task.id && (
                                    <div 
                                      className="w-2 h-2 rounded-full"
                                      style={{ backgroundColor: task.category?.color || '#6b7280' }}
                                    ></div>
                                  )}
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteTaskMutation.mutate(task.id);
                                  }}
                                  className="p-1 text-red-500 hover:text-red-700 transition-all"
                                  data-testid={`button-delete-task-${categoryName.toLowerCase()}-${index}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : taskViewMode === 'project' ? (
                      // Group by Project View 
                      (() => {
                        const tasksByProject = pendingTasks.reduce((acc: any, task: any) => {
                          const projectName = task.project?.name || 'No Project';
                          if (!acc[projectName]) {
                            acc[projectName] = [];
                          }
                          acc[projectName].push(task);
                          return acc;
                        }, {});
                        
                        return Object.entries(tasksByProject).map(([projectName, projectTasks]) => (
                          <div key={projectName} className="space-y-3">
                            <div className="flex items-center gap-3 pb-2 border-b border-gray-200 dark:border-gray-600">
                              {projectName !== 'No Project' ? (
                                <>
                                  <div 
                                    className="w-6 h-6 rounded flex items-center justify-center text-white text-xs font-medium"
                                    style={{ backgroundColor: (projectTasks as any)[0]?.project?.color || '#6b7280' }}
                                  >
                                    {(projectTasks as any)[0]?.project?.icon || '🎯'}
                                  </div>
                                  <h4 className="font-medium text-gray-900 dark:text-white">{projectName}</h4>
                                  <Badge variant="secondary" className="text-xs">
                                    {(projectTasks as any[]).length} tasks
                                  </Badge>
                                  <div className="flex items-center gap-2 ml-auto">
                                    <div className="w-20 bg-gray-200 dark:bg-gray-600 rounded-full h-1.5">
                                      <div 
                                        className="h-1.5 rounded-full transition-all duration-300" 
                                        style={{ 
                                          width: `${(projectTasks as any)[0]?.project?.progressPercentage || 0}%`,
                                          backgroundColor: (projectTasks as any)[0]?.project?.color
                                        }}
                                      ></div>
                                    </div>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                      {(projectTasks as any)[0]?.project?.progressPercentage || 0}%
                                    </span>
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="w-6 h-6 rounded bg-gray-400 flex items-center justify-center text-white text-xs">
                                    📝
                                  </div>
                                  <h4 className="font-medium text-gray-900 dark:text-white">No Project</h4>
                                  <Badge variant="secondary" className="text-xs">
                                    {(projectTasks as any[]).length} tasks
                                  </Badge>
                                </>
                              )}
                            </div>
                            <div className="space-y-2 ml-9">
                              {(projectTasks as any[]).map((task: any, index: number) => (
                                <div 
                                  key={task.id} 
                                  className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all ${
                                    task.status === 'completed' 
                                      ? 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 opacity-75' 
                                      : selectedTask?.id === task.id
                                      ? 'bg-primary/10 border-primary'
                                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 hover:border-primary/50'
                                  }`}
                                  style={{ 
                                    borderLeftColor: task.project?.color || '#6b7280',
                                    borderLeftWidth: '3px'
                                  }}
                                  onClick={() => setSelectedTask(task)}
                                  data-testid={`task-item-${projectName.toLowerCase().replace(/\s+/g, '-')}-${index}`}
                                >
                                  <Checkbox
                                    checked={task.status === 'completed'}
                                    onCheckedChange={() => handleToggleTask(task)}
                                    data-testid={`checkbox-task-${projectName.toLowerCase().replace(/\s+/g, '-')}-${index}`}
                                  />
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <p className={`font-medium text-sm ${
                                        task.status === 'completed' 
                                          ? 'line-through text-gray-500 dark:text-gray-400' 
                                          : 'text-gray-900 dark:text-white'
                                      }`}>
                                        {task.title}
                                      </p>
                                      {task.category && (
                                        <Badge 
                                          variant="outline" 
                                          className="text-xs"
                                          style={{ 
                                            borderColor: task.category.color,
                                            color: task.category.color
                                          }}
                                        >
                                          {task.category.icon} {task.category.name}
                                        </Badge>
                                      )}
                                    </div>
                                    {task.dueDate && (
                                      <p className="text-gray-500 dark:text-gray-400 text-xs">
                                        {new Date(task.dueDate).toLocaleTimeString('en-US', { 
                                          hour: 'numeric', 
                                          minute: '2-digit',
                                          hour12: true 
                                        })}
                                        {task.duration && ` • ${task.duration} min`}
                                      </p>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    {task.priority && task.priority !== 'medium' && (
                                      <Badge 
                                        variant={task.priority === 'high' ? 'destructive' : 'secondary'}
                                        className="text-xs"
                                      >
                                        {task.priority}
                                      </Badge>
                                    )}
                                  </div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteTaskMutation.mutate(task.id);
                                    }}
                                    className="p-1 text-red-500 hover:text-red-700 transition-all"
                                    data-testid={`button-delete-task-${projectName.toLowerCase().replace(/\s+/g, '-')}-${index}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        ));
                      })()
                    ) : (
                      // All Tasks View
                      <div className="space-y-3">
                        {[...pendingTasks, ...completedTasks].map((task: any, index: number) => (
                          <div 
                            key={task.id} 
                            className={`group flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all ${
                              task.status === 'completed' 
                                ? 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 opacity-75' 
                                : selectedTask?.id === task.id
                                ? 'bg-primary/10 border-primary'
                                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 hover:border-primary/50'
                            }`}
                            style={{ 
                              borderLeftColor: task.category?.color || task.project?.color || '#6b7280',
                              borderLeftWidth: '3px'
                            }}
                            onClick={() => setSelectedTask(task)}
                            data-testid={`task-item-${index}`}
                          >
                            <Checkbox
                              checked={task.status === 'completed'}
                              onCheckedChange={() => handleToggleTask(task)}
                              data-testid={`checkbox-task-${index}`}
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className={`font-medium text-sm ${
                                  task.status === 'completed' 
                                    ? 'line-through text-gray-500 dark:text-gray-400' 
                                    : 'text-gray-900 dark:text-white'
                                }`} data-testid={`text-task-title-${index}`}>
                                  {task.title}
                                </p>
                                <div className="flex items-center gap-1">
                                  {task.category && (
                                    <Badge 
                                      variant="outline" 
                                      className="text-xs"
                                      style={{ 
                                        borderColor: task.category.color,
                                        color: task.category.color
                                      }}
                                    >
                                      {task.category.icon} {task.category.name}
                                    </Badge>
                                  )}
                                  {task.project && (
                                    <Badge 
                                      variant="outline" 
                                      className="text-xs"
                                      style={{ 
                                        borderColor: task.project.color,
                                        color: task.project.color
                                      }}
                                    >
                                      {task.project.icon} {task.project.name}
                                    </Badge>
                                  )}
                                </div>
                              </div>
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
                            <div className="flex items-center gap-2">
                              {task.priority && task.priority !== 'medium' && (
                                <Badge 
                                  variant={task.priority === 'high' ? 'destructive' : 'secondary'}
                                  className="text-xs"
                                >
                                  {task.priority}
                                </Badge>
                              )}
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteTaskMutation.mutate(task.id);
                              }}
                              className="p-1 text-red-500 hover:text-red-700 transition-all"
                              data-testid={`button-delete-task-all-${index}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Completed Tasks Section */}
                    {completedTasks.length > 0 && (
                      <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-600">
                        <div className="flex items-center gap-3 mb-4">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <h4 className="font-medium text-gray-900 dark:text-white">Completed Tasks</h4>
                          <Badge variant="secondary" className="text-xs">
                            {completedTasks.length} completed
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          {completedTasks.map((task: any, index: number) => (
                            <div 
                              key={task.id} 
                              className="flex items-center space-x-3 p-3 rounded-lg border bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600 opacity-75"
                              style={{ 
                                borderLeftColor: task.category?.color || task.project?.color || '#10b981',
                                borderLeftWidth: '3px'
                              }}
                            >
                              <Checkbox
                                checked={true}
                                onCheckedChange={() => handleToggleTask(task)}
                                data-testid={`checkbox-completed-task-${index}`}
                              />
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <p className="font-medium text-sm line-through text-gray-500 dark:text-gray-400">
                                    {task.title}
                                  </p>
                                  <div className="flex items-center gap-1">
                                    {task.category && (
                                      <Badge 
                                        variant="outline" 
                                        className="text-xs opacity-75"
                                        style={{ 
                                          borderColor: task.category.color,
                                          color: task.category.color
                                        }}
                                      >
                                        {task.category.icon} {task.category.name}
                                      </Badge>
                                    )}
                                    {task.project && (
                                      <Badge 
                                        variant="outline" 
                                        className="text-xs opacity-75"
                                        style={{ 
                                          borderColor: task.project.color,
                                          color: task.project.color
                                        }}
                                      >
                                        {task.project.icon} {task.project.name}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteTaskMutation.mutate(task.id);
                                  }}
                                  className="p-1 text-red-500 hover:text-red-700 transition-all"
                                  data-testid={`button-delete-task-completed-${index}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400" data-testid="text-no-tasks">
                      No tasks yet. Add your first task above!
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Focus Session */}
            <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
              <div className="p-6">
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
                      size="lg"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3"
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
              </div>
            </div>
            </div>

          {/* Chat Area */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-t border-gray-200/30 dark:border-gray-700/30">
            {/* Chat Messages */}
            {messages && messages.length > 0 && (
              <div className="max-h-60 overflow-y-auto p-4 space-y-3 border-b border-gray-200 dark:border-gray-700">
                {messages.map((message: any) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    data-testid={`message-${message.role}-${message.id}`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-lg ${
                        message.role === 'user'
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))}
                {(sendMessageMutation.isPending || createConversationMutation.isPending) && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">AI is thinking...</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {/* Chat Input */}
            <div className="p-4">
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
                  disabled={!chatInput.trim() || sendMessageMutation.isPending || createConversationMutation.isPending}
                  data-testid="button-send-message"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
          </div>
        </Layout>
      </div>
      
      <BottomNavigation />
    </div>
  );
}
