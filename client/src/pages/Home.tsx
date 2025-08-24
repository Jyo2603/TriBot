import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Layout } from "@/components/Layout";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { BookOpen, Briefcase, Calendar, Upload, FileText, Plus, ArrowRight } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const brainCards = [
    {
      title: "Study Companion",
      description: "Summaries, highlights, flashcards & quizzes",
      icon: BookOpen,
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
      iconColor: "text-blue-600 dark:text-blue-400",
      path: "/study",
      testId: "card-study"
    },
    {
      title: "Career Coach", 
      description: "Optimize resume and tailor to jobs",
      icon: Briefcase,
      bgColor: "bg-green-100 dark:bg-green-900/30",
      iconColor: "text-green-600 dark:text-green-400",
      path: "/career",
      testId: "card-career"
    },
    {
      title: "Focus Planner",
      description: "Plan your day and sync with calendar",
      icon: Calendar,
      bgColor: "bg-purple-100 dark:bg-purple-900/30",
      iconColor: "text-purple-600 dark:text-purple-400",
      path: "/planner",
      testId: "card-planner"
    }
  ];

  const quickActions = [
    {
      title: "Upload PDF",
      icon: Upload,
      iconColor: "text-blue-600 dark:text-blue-400",
      action: () => setLocation("/study"),
      testId: "action-upload"
    },
    {
      title: "Paste JD",
      icon: FileText,
      iconColor: "text-green-600 dark:text-green-400",
      action: () => setLocation("/career"),
      testId: "action-paste-jd"
    },
    {
      title: "Add Task",
      icon: Plus,
      iconColor: "text-purple-600 dark:text-purple-400",
      action: () => setLocation("/planner"),
      testId: "action-add-task"
    }
  ];

  return (
    <div className="flex-1 flex flex-col">
      <Layout
        title={`Good morning, ${user?.firstName || 'there'}`}
      >
        <div className="flex-1 px-6 py-6 overflow-auto">
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-8" data-testid="text-greeting-subtitle">
            How can I help you today?
          </p>

          {/* Brain Cards */}
          <div className="space-y-4 mb-8">
            {brainCards.map((brain, index) => {
              const Icon = brain.icon;
              return (
                <Card 
                  key={index}
                  className="cursor-pointer hover:shadow-md transition-shadow duration-200 border border-gray-200 dark:border-gray-700"
                  onClick={() => setLocation(brain.path)}
                  data-testid={brain.testId}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 ${brain.bgColor} rounded-lg flex items-center justify-center`}>
                        <Icon className={`w-6 h-6 ${brain.iconColor}`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1" data-testid={`text-brain-title-${index}`}>
                          {brain.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm" data-testid={`text-brain-description-${index}`}>
                          {brain.description}
                        </p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4" data-testid="text-quick-actions-title">
              Quick Actions
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={index}
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-center space-y-2 bg-white dark:bg-gray-800 hover:shadow-md transition-shadow"
                    onClick={action.action}
                    data-testid={action.testId}
                  >
                    <Icon className={`w-6 h-6 ${action.iconColor}`} />
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {action.title}
                    </span>
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4" data-testid="text-recent-activity-title">
              Recent Activity
            </h3>
            <div className="space-y-3">
              {/* Empty state for now */}
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-gray-500 dark:text-gray-400 text-sm" data-testid="text-no-recent-activity">
                    No recent activity yet. Start by uploading a document or creating a task!
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </Layout>
      
      <BottomNavigation />
    </div>
  );
}
