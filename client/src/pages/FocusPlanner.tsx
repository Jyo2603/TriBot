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
  const [focusTimer, setFocusTimer] = useState({ duration: 25, isRunning: false, timeLeft: 25 * 60 });
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [emailSummary, setEmailSummary] = useState<any>(null);

  // Queries
  const { data: tasks, isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ['/api/planner/tasks'],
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
      const response = await fetch('/api/google/auth-url');
      const { authUrl } = await response.json();
      window.open(authUrl, '_blank', 'width=500,height=600');
    } catch (error) {
      toast({
        title: "Connection failed",
        description: "Failed to connect to Google services",
        variant: "destructive"
      });
    }
  };

  const handleEmailAction = async (action: string) => {
    try {
      let response;
      switch (action) {
        case 'urgent':
          response = await fetch('/api/google/gmail/urgent');
          const urgentData = await response.json();
          toast({
            title: "Urgent emails",
            description: `Found ${urgentData.emails.length} urgent emails`
          });
          break;
        case 'summary':
          response = await fetch('/api/google/gmail/summary');
          const summaryData = await response.json();
          setEmailSummary(summaryData);
          toast({
            title: "Email summary generated",
            description: summaryData.summary
          });
          break;
        case 'archive':
          response = await fetch('/api/google/gmail/auto-archive', { method: 'POST' });
          const archiveData = await response.json();
          toast({
            title: "Auto-archive complete",
            description: `Archived ${archiveData.archivedCount} promotional emails`
          });
          break;
      }
    } catch (error) {
      toast({
        title: "Action failed",
        description: "Please connect your Gmail first",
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
    setFocusTimer({ duration, isRunning: true, timeLeft: duration * 60 });
    if (selectedTask) {
      createFocusSessionMutation.mutate({ taskId: selectedTask.id, duration });
    } else {
      createFocusSessionMutation.mutate({ taskId: null, duration });
    }
  };

  const handleResetFocus = () => {
    setFocusTimer({ duration: 25, isRunning: false, timeLeft: 25 * 60 });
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

  const completedTasks = tasks?.filter((task) => task.status === 'completed') || [];
  const pendingTasks = tasks?.filter((task) => task.status !== 'completed') || [];
  const completionRate = tasks && tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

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
      setFocusTimer(prev => ({ ...prev, isRunning: false }));
      toast({
        title: "Focus session complete!",
        description: "Great work! Take a short break."
      });
    }
    return () => clearInterval(interval);
  }, [focusTimer.isRunning, focusTimer.timeLeft, toast]);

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
          >
            <Calendar className="w-4 h-4 mr-2" />
            {isGoogleConnected ? 'Connected' : 'Connect Google'}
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
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStartFocus(25)}
                      disabled={focusTimer.isRunning}
                      data-testid="button-focus-25"
                    >
                      25min
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStartFocus(45)}
                      disabled={focusTimer.isRunning}
                      data-testid="button-focus-45"
                    >
                      45min
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStartFocus(90)}
                      disabled={focusTimer.isRunning}
                      data-testid="button-focus-90"
                    >
                      90min
                    </Button>
                  </div>
                </div>
                
                <div className="text-center py-8">
                  <div className="w-32 h-32 mx-auto bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                    <div className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="text-timer-display">
                      {formatTime(focusTimer.timeLeft)}
                    </div>
                  </div>
                  
                  {selectedTask && (
                    <h4 className="font-medium text-gray-900 dark:text-white mb-4" data-testid="text-focus-task">
                      {selectedTask.title}
                    </h4>
                  )}
                  
                  <div className="flex space-x-3">
                    <Button
                      onClick={() => focusTimer.isRunning ? setFocusTimer(prev => ({ ...prev, isRunning: false })) : handleStartFocus(focusTimer.duration)}
                      className="bg-primary hover:bg-primary-dark text-white px-6 py-2 rounded-lg font-medium transition-colors"
                      data-testid="button-toggle-focus"
                    >
                      {focusTimer.isRunning ? (
                        <>
                          <Pause className="w-4 h-4 mr-2" />
                          Pause Focus
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Start Focus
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
                </div>
              </CardContent>
            </Card>

            {/* Email Management */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Email Management</h3>
                  <Button variant="outline" size="sm" data-testid="button-connect-email">
                    <Mail className="w-4 h-4 mr-2" />
                    Connect
                  </Button>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <AlertCircle className="w-5 h-5 text-red-500" />
                      <div>
                        <p className="font-medium text-red-900 dark:text-red-100 text-sm">Urgent Emails</p>
                        <p className="text-red-600 dark:text-red-300 text-xs">3 require immediate attention</p>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="border-red-300 text-red-700 hover:bg-red-100" 
                      onClick={() => handleEmailAction('urgent')}
                      data-testid="button-urgent-emails"
                    >
                      Review
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Mail className="w-5 h-5 text-blue-500" />
                      <div>
                        <p className="font-medium text-blue-900 dark:text-blue-100 text-sm">Daily Summary</p>
                        <p className="text-blue-600 dark:text-blue-300 text-xs">12 new emails today</p>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="border-blue-300 text-blue-700 hover:bg-blue-100" 
                      onClick={() => handleEmailAction('summary')}
                      data-testid="button-email-summary"
                    >
                      Generate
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
                      Process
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
