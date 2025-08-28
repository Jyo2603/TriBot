import { useState, useRef } from "react";
import * as React from 'react';
import { useAuth } from "@/hooks/useAuth";
import { Layout } from "@/components/Layout";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { BookOpen, Upload, Send, FileText, Lightbulb, Brain, Users, Download, Trash2, MoreHorizontal, CreditCard, HelpCircle, Search, MapPin, Star, Calendar, GraduationCap, Video, MessageCircle, Share2, Network, Wand2, ArrowRight, UserCheck, Clock, DollarSign, Award, Languages, Globe, Zap, Phone } from "lucide-react";

export default function StudyCompanion() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentStudySet, setCurrentStudySet] = useState<any>(null);
  const [chatInput, setChatInput] = useState("");
  const [activeTab, setActiveTab] = useState("summary");
  const [extractedText, setExtractedText] = useState<string>("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());
  const [quizState, setQuizState] = useState<'idle' | 'taking' | 'completed'>('idle');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<any[]>([]);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [quizType, setQuizType] = useState<'basic' | 'advanced'>('basic');
  const [basicQuizScore, setBasicQuizScore] = useState<number | null>(null);
  const [advancedUnlocked, setAdvancedUnlocked] = useState(false);

  // Enhanced Study Features State
  const [courseSearchQuery, setCourseSearchQuery] = useState("");
  const [courseSearchResults, setCourseSearchResults] = useState<any[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);
  const [tutorSearchResults, setTutorSearchResults] = useState<any[]>([]);
  const [studyGroups, setStudyGroups] = useState<any[]>([]);
  const [collaborativeStudySets, setCollaborativeStudySets] = useState<any[]>([]);
  const [mindMapData, setMindMapData] = useState<any>(null);
  const [liveSessions, setLiveSessions] = useState<any[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  // Tutor system state
  const [availableTutors, setAvailableTutors] = useState<any[]>([]);
  const [activeTutoringSessions, setActiveTutoringSessions] = useState<any[]>([]);
  const [tutorSearchQuery, setTutorSearchQuery] = useState("");
  const [selectedTutor, setSelectedTutor] = useState<any>(null);
  const [sessionType, setSessionType] = useState<'instant' | 'scheduled'>('instant');
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [websocket, setWebsocket] = useState<WebSocket | null>(null);
  const [sessionMessages, setSessionMessages] = useState<any[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isInSession, setIsInSession] = useState(false);
  
  // Study Groups search state
  const [groupsSearchQuery, setGroupsSearchQuery] = useState("");

  // Tutor-related queries
  const { data: tutors = [], isLoading: isLoadingTutors } = useQuery({
    queryKey: ['/api/tutors'],
    enabled: activeTab === 'tutors'
  });

  const { data: tutoringSessions = [], refetch: refetchSessions } = useQuery({
    queryKey: ['/api/tutoring/sessions'],
    enabled: activeTab === 'tutors'
  });

  // Tutor mutations
  const createSessionMutation = useMutation({
    mutationFn: async ({ tutorId, subject, sessionType }: { tutorId: string; subject: string; sessionType: 'instant' | 'scheduled' }) => {
      return await apiRequest('/api/tutoring/sessions', {
        method: 'POST',
        body: JSON.stringify({ tutorId, subject, sessionType })
      });
    },
    onSuccess: (session) => {
      setCurrentSessionId(session.id);
      initializeWebSocket(session.id);
      refetchSessions();
      toast({
        title: "Session Created",
        description: "Your tutoring session has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const startSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      return await apiRequest(`/api/tutoring/sessions/${sessionId}/start`, {
        method: 'POST'
      });
    },
    onSuccess: () => {
      setIsInSession(true);
      refetchSessions();
      toast({
        title: "Session Started",
        description: "Your tutoring session is now active.",
      });
    },
  });

  // Initialize WebSocket for real-time communication
  const initializeWebSocket = (sessionId: string) => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      console.log('WebSocket connected');
      ws.send(JSON.stringify({
        type: 'join_session',
        sessionId,
        userType: 'student',
        userId: user?.id
      }));
    };
    
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'session_message') {
        setSessionMessages(prev => [...prev, message]);
      } else if (message.type === 'session_status') {
        console.log('Session status:', message.status);
      }
    };
    
    ws.onclose = () => {
      console.log('WebSocket disconnected');
    };
    
    setWebsocket(ws);
  };

  // Send real-time message in tutoring session
  const sendSessionMessage = (content: string) => {
    if (websocket && currentSessionId) {
      websocket.send(JSON.stringify({
        type: 'session_message',
        sessionId: currentSessionId,
        content,
        sender: 'student'
      }));
    }
  };

  // Use data directly from React Query instead of local state to prevent infinite renders
  // The tutors and tutoringSessions are already reactive from useQuery

  // Export PNG functionality
  const handleExportPNG = async () => {
    if (!mindMapData) return;
    
    setIsExporting(true);
    try {
      // Create a canvas element to render the mind map
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // Set canvas dimensions
      canvas.width = 1200;
      canvas.height = 800;
      
      if (ctx) {
        // Fill background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw central topic
        ctx.fillStyle = '#1f2937';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(mindMapData.centralTopic, canvas.width / 2, 60);
        
        // Draw branches
        const colors = {
          blue: '#3b82f6',
          green: '#10b981',
          purple: '#8b5cf6',
          orange: '#f97316',
          red: '#ef4444',
          teal: '#14b8a6'
        };
        
        let yOffset = 120;
        mindMapData.branches?.forEach((branch: any, index: number) => {
          const x = (index % 3) * 400 + 200;
          const y = Math.floor(index / 3) * 200 + yOffset;
          
          // Draw branch background
          ctx.fillStyle = colors[branch.color as keyof typeof colors] || '#14b8a6';
          ctx.fillRect(x - 150, y - 20, 300, 40);
          
          // Draw branch title
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 16px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(branch.title, x, y + 5);
          
          // Draw subtopics
          branch.subtopics?.forEach((subtopic: any, subIndex: number) => {
            const subY = y + 60 + (subIndex * 80);
            
            // Draw subtopic background
            ctx.fillStyle = '#f3f4f6';
            ctx.fillRect(x - 140, subY - 15, 280, 60);
            
            // Draw subtopic title
            ctx.fillStyle = '#374151';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(subtopic.title, x, subY);
            
            // Draw details
            subtopic.details?.forEach((detail: string, detailIndex: number) => {
              if (detailIndex < 2) { // Limit to 2 details for space
                ctx.fillStyle = '#6b7280';
                ctx.font = '10px Arial';
                ctx.fillText(`• ${detail}`, x, subY + 15 + (detailIndex * 12));
              }
            });
          });
        });
        
        // Convert canvas to blob and download
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.download = `mind-map-${mindMapData.centralTopic.replace(/\s+/g, '-').toLowerCase()}.png`;
            link.href = url;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
          }
        }, 'image/png');
      }
      
      toast({
        title: "Export successful",
        description: "Mind map has been downloaded as PNG."
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Unable to export mind map as PNG.",
        variant: "destructive"
      });
    } finally {
      setIsExporting(false);
    }
  };

  // Course search functionality
  const searchRelevantCourses = async (documentText: string, searchQuery: string = "") => {
    setIsLoadingCourses(true);
    try {
      const response = await apiRequest('/api/courses/search', {
        method: 'POST',
        body: JSON.stringify({
          documentContent: documentText,
          searchQuery: searchQuery,
          topic: null // Let backend detect topic from content
        })
      });
      setCourseSearchResults(response.courses || []);
    } catch (error) {
      toast({
        title: "Course search failed",
        description: "Unable to fetch relevant courses.",
        variant: "destructive"
      });
    } finally {
      setIsLoadingCourses(false);
    }
  };

  // Extract main topic from document text
  const extractTopicFromText = (text: string): string | null => {
    // Let backend handle topic detection from document content
    return null;
  };

  // Load courses when document or tab changes
  React.useEffect(() => {
    if (activeTab === 'courses' && extractedText && !courseSearchResults.length) {
      searchRelevantCourses(extractedText, courseSearchQuery);
    }
  }, [activeTab, extractedText]);

  // Search courses with query
  const handleCourseSearch = () => {
    if (extractedText) {
      searchRelevantCourses(extractedText, courseSearchQuery);
    }
  };

  // Share Map functionality
  const handleShareMap = async () => {
    if (!mindMapData) return;
    
    setIsSharing(true);
    try {
      // Create shareable text content
      const shareText = `🧠 Mind Map: ${mindMapData.centralTopic}\n\n` +
        mindMapData.branches?.map((branch: any) => 
          `${branch.title}:\n` +
          branch.subtopics?.map((subtopic: any) => 
            `  • ${subtopic.title}\n` +
            subtopic.details?.map((detail: string) => `    - ${detail}`).join('\n')
          ).join('\n')
        ).join('\n\n') +
        '\n\n📝 Generated with TriBot Study Companion';
      
      // Try to use Web Share API if available
      if (navigator.share) {
        await navigator.share({
          title: `Mind Map: ${mindMapData.centralTopic}`,
          text: shareText,
        });
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(shareText);
        toast({
          title: "Copied to clipboard",
          description: "Mind map content has been copied. You can paste it anywhere to share."
        });
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        toast({
          title: "Share failed",
          description: "Unable to share mind map.",
          variant: "destructive"
        });
      }
    } finally {
      setIsSharing(false);
    }
  };

  // Queries
  const { data: studySets, isLoading: studySetsLoading } = useQuery<any[]>({
    queryKey: ['/api/study/sets'],
  });

  const { data: conversationMessages } = useQuery<any[]>({
    queryKey: ['/api/chat/messages', conversationId],
    enabled: !!conversationId,
  });

  // Mutations
  const uploadFileMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      
      const response = await fetch('/api/study/upload', {
        method: 'POST',
        body: formData,
        headers,
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error(`${response.status}: ${await response.text()}`);
      }
      return response.json();
    },
    onSuccess: (data) => {
      setCurrentStudySet(data.studySet);
      setExtractedText(data.extractedText);
      setSelectedFile(null);
      setConversationId(null); // Reset conversation for new document
      queryClient.invalidateQueries({ queryKey: ['/api/study/sets'] });
      toast({
        title: "File uploaded successfully",
        description: "Your document has been processed and is ready for analysis."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const analyzeContentMutation = useMutation({
    mutationFn: async ({ studySetId, text, action, ...options }: any) => {
      return apiRequest('/api/study/analyze', {
        method: 'POST',
        body: JSON.stringify({
          studySetId,
          text,
          action,
          ...options
        })
      });
    },
    onSuccess: (data, variables) => {

      // Refresh the study sets to get updated data with analysis results
      queryClient.invalidateQueries({ queryKey: ['/api/study/sets'] });
      
      // Update the current study set based on action type
      if (currentStudySet) {
        if (variables.action === 'summarize') {
          setCurrentStudySet({
            ...currentStudySet,
            summary: data.summary,
            keyIdeas: data.keyIdeas
          });
        } else if (variables.action === 'flashcards') {
          setCurrentStudySet({
            ...currentStudySet,
            flashcards: data.flashcards
          });
        } else if (variables.action === 'quiz') {
          setCurrentStudySet({
            ...currentStudySet,
            quiz: data.quiz
          });
        } else if (variables.action === 'basic_quiz') {
          setCurrentStudySet({
            ...currentStudySet,
            basicQuiz: data.basicQuiz
          });
        } else if (variables.action === 'advanced_quiz') {
          setCurrentStudySet({
            ...currentStudySet,
            advancedQuiz: data.advancedQuiz
          });
        } else if (variables.action === 'mind_map') {

          setMindMapData(data);
          setCurrentStudySet({
            ...currentStudySet,
            mindMap: data
          });
        }
      }
      
      toast({
        title: "Analysis complete",
        description: `${variables.action} generated successfully.`
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis failed", 
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Delete study set mutation
  const deleteStudySetMutation = useMutation({
    mutationFn: async (studySetId: string) => {
      return apiRequest(`/api/study/sets/${studySetId}`, {
        method: 'DELETE'
      });
    },
    onMutate: async (studySetId) => {
      // Cancel any outgoing refetches so they don't overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: ['/api/study/sets'] });

      // Snapshot the previous value
      const previousStudySets = queryClient.getQueryData(['/api/study/sets']);

      // Optimistically update by removing the study set from the cache
      queryClient.setQueryData(['/api/study/sets'], (old: any) => {
        if (!old) return old;
        return old.filter((studySet: any) => studySet.id !== studySetId);
      });

      // Return a context object with the snapshotted value
      return { previousStudySets };
    },
    onSuccess: (_, studySetId) => {
      toast({
        title: "Document deleted",
        description: "Document removed successfully"
      });
      // If deleted study set was currently selected, clear it
      if (currentStudySet?.id === studySetId) {
        setCurrentStudySet(null);
      }
    },
    onError: (error: any, studySetId, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      queryClient.setQueryData(['/api/study/sets'], context?.previousStudySets);
      toast({
        title: "Delete failed",
        description: error.message,
        variant: "destructive"
      });
    },
    onSettled: () => {
      // Always refetch after error or success to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: ['/api/study/sets'] });
    }
  });

  // Create conversation mutation
  const createConversationMutation = useMutation({
    mutationFn: async (data: { userMessage: string, contextualMessage: string }) => {
      return apiRequest('/api/chat/conversation', {
        method: 'POST',
        body: JSON.stringify({
          brainType: 'study',
          title: `Study: ${currentStudySet?.title || 'Document Chat'}`,
          initialMessage: data.contextualMessage,
          initialDisplayMessage: data.userMessage
        })
      });
    },
    onSuccess: (data) => {
      setConversationId(data.id);
      // Refresh to show the new conversation and first message
      queryClient.invalidateQueries({ queryKey: ['/api/chat/messages', data.id] });
    }
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({ message, conversationId, userDisplayMessage }: any) => {
      return apiRequest('/api/chat/message', {
        method: 'POST',
        body: JSON.stringify({
          conversationId,
          content: message, // AI gets full context
          userDisplayMessage: userDisplayMessage || message, // What shows in chat
          brainType: 'study'
        })
      });
    },
    onSuccess: () => {
      // Don't clear input here, it's cleared in handleSendMessage
      // Refresh messages to show the response
      queryClient.invalidateQueries({ queryKey: ['/api/chat/messages', conversationId] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to send message",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Auto-upload immediately when file is selected
      uploadFileMutation.mutate(file);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadFileMutation.mutate(selectedFile);
    }
  };

  const handleAnalyze = (action: string, options?: any) => {
    if (currentStudySet) {
      // Prevent multiple calls if already analyzing
      if (analyzeContentMutation.isPending) {
        return;
      }
      
      // ALWAYS use extractedText from the current document to ensure we're analyzing the right content
      if (!extractedText || extractedText.length < 100) {
        toast({
          title: "No document content",
          description: "Please upload a new document first before generating content.",
          variant: "destructive"
        });
        return;
      }
      
      console.log('Frontend - Text to analyze preview:', extractedText.substring(0, 200));
      console.log('Frontend - Text length:', extractedText.length);
      console.log('Frontend - Using current extracted text only');
      
      // Clear previous state when generating new content
      if (action === 'flashcards') {
        setFlippedCards(new Set());
      } else if (action === 'basic_quiz' || action === 'advanced_quiz') {
        setQuizState('idle');
        setCurrentQuestionIndex(0);
        setQuizAnswers([]);
        setQuizScore(null);
        setQuizType(action === 'basic_quiz' ? 'basic' : 'advanced');
      }
      
      analyzeContentMutation.mutate({
        studySetId: currentStudySet.id,
        text: extractedText, // Only use current document content
        action,
        ...options
      });
    }
  };

  const flipCard = (cardId: string) => {
    setFlippedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(cardId)) {
        newSet.delete(cardId);
      } else {
        newSet.add(cardId);
      }
      return newSet;
    });
  };


  const startQuiz = () => {
    const currentQuiz = quizType === 'basic' ? currentStudySet?.basicQuiz : currentStudySet?.advancedQuiz;
    if (currentQuiz) {
      setQuizState('taking');
      setCurrentQuestionIndex(0);
      setQuizAnswers(new Array(currentQuiz.questions.length).fill(null));
    }
  };

  const selectQuizAnswer = (answerIndex: number) => {
    const newAnswers = [...quizAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setQuizAnswers(newAnswers);
  };

  const nextQuestion = () => {
    const currentQuiz = quizType === 'basic' ? currentStudySet?.basicQuiz : currentStudySet?.advancedQuiz;
    if (currentQuiz && currentQuestionIndex < currentQuiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const submitQuiz = () => {
    const currentQuiz = quizType === 'basic' ? currentStudySet?.basicQuiz : currentStudySet?.advancedQuiz;
    if (currentQuiz) {
      let correctCount = 0;
      currentQuiz.questions.forEach((question: any, index: number) => {
        if (question.type === 'multiple_choice' || question.type === 'multiple choice') {
          if (quizAnswers[index] === question.correctAnswer) {
            correctCount++;
          }
        } else if (question.type === 'true_false' || question.type === 'true/false') {
          // Handle both boolean and number formats for correctAnswer
          if (quizAnswers[index] === question.correctAnswer ||
              (quizAnswers[index] === 0 && (question.correctAnswer === true || question.correctAnswer === 0)) || 
              (quizAnswers[index] === 1 && (question.correctAnswer === false || question.correctAnswer === 1))) {
            correctCount++;
          }
        }
      });
      
      const score = Math.round((correctCount / currentQuiz.questions.length) * 100);
      setQuizScore(score);
      
      // If basic quiz and score >= 80%, unlock advanced
      if (quizType === 'basic') {
        setBasicQuizScore(score);
        if (score >= 80) {
          setAdvancedUnlocked(true);
        }
      }
      
      setQuizState('completed');
    }
  };

  const retakeQuiz = () => {
    setQuizState('idle');
    setCurrentQuestionIndex(0);
    setQuizAnswers([]);
    setQuizScore(null);
  };

  const handleSendMessage = () => {
    if (chatInput.trim()) {
      const userMessage = chatInput; // Clean message for display
      
      // Include complete document analysis context for AI
      let contextualMessage = chatInput;
      
      if (currentStudySet) {
        let documentContext = `Document: "${currentStudySet.title}"\n`;
        
        // Include summary if available
        if (currentStudySet.summary) {
          documentContext += `\nSummary: ${currentStudySet.summary}\n`;
        }
        
        // Include detailed topics if available
        if (currentStudySet.detailedTopics && currentStudySet.detailedTopics.length > 0) {
          documentContext += `\nDetailed Topics Analysis:\n`;
          currentStudySet.detailedTopics.forEach((topic: any, index: number) => {
            documentContext += `\n${index + 1}. ${topic.mainTopic}\n`;
            if (topic.subtopics && topic.subtopics.length > 0) {
              documentContext += `   Subtopics: ${topic.subtopics.join(', ')}\n`;
            }
            if (topic.keyPoints && topic.keyPoints.length > 0) {
              documentContext += `   Key Points:\n`;
              topic.keyPoints.forEach((point: string) => {
                documentContext += `   - ${point}\n`;
              });
            }
          });
        }
        
        // Include key ideas if available
        if (currentStudySet.keyIdeas && currentStudySet.keyIdeas.length > 0) {
          documentContext += `\nKey Ideas:\n`;
          currentStudySet.keyIdeas.forEach((idea: any) => {
            documentContext += `- ${idea.concept}: ${idea.explanation}\n`;
          });
        }
        
        contextualMessage = `${documentContext}\n\nUser question: ${chatInput}`;
      }

      if (!conversationId) {
        // Create conversation first, then send message
        createConversationMutation.mutate({ userMessage, contextualMessage });
      } else {
        sendMessageMutation.mutate({
          message: contextualMessage,
          userDisplayMessage: userMessage,
          conversationId: conversationId
        });
      }
      
      // Clear the input immediately
      setChatInput("");
    }
  };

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
            <linearGradient id="studyFlowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgb(20, 184, 166)" stopOpacity="0.06" />
              <stop offset="30%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="70%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="100%" stopColor="rgb(147, 51, 234)" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id="studyFlowGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="40%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="60%" stopColor="rgb(139, 69, 219)" stopOpacity="0.03" />
              <stop offset="80%" stopColor="rgb(16, 185, 129)" stopOpacity="0.03" />
              <stop offset="100%" stopColor="rgb(20, 184, 166)" stopOpacity="0.02" />
            </linearGradient>
            <filter id="studyGlow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          <path
            d="M0,300 C150,180 300,420 450,300 C600,180 750,420 900,300 C1050,180 1200,420 1400,300 L1400,0 L0,0 Z"
            fill="url(#studyFlowGradient1)"
            filter="url(#studyGlow)"
            opacity="0.5"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0;50,0;0,0"
              dur="25s"
              repeatCount="indefinite"
            />
          </path>
          <path
            d="M0,180 C200,80 400,280 600,180 C800,80 1000,280 1200,180 C1300,80 1350,180 1400,150 L1400,0 L0,0 Z"
            fill="url(#studyFlowGradient2)"
            filter="url(#studyGlow)"
            opacity="0.4"
          >
            <animateTransform
              attributeName="transform"
              type="translate"
              values="0,0;-30,0;0,0"
              dur="30s"
              repeatCount="indefinite"
            />
          </path>
        </svg>
        
        <div className="absolute top-20 left-10 w-2 h-2 bg-cyan-400/15 dark:bg-cyan-400/10 rounded-full animate-pulse">
          <div className="absolute inset-0 bg-cyan-400/20 rounded-full animate-ping" />
        </div>
        <div className="absolute bottom-32 right-16 w-3 h-3 bg-blue-400/10 dark:bg-blue-400/8 rounded-full animate-pulse animation-delay-2000">
          <div className="absolute inset-0 bg-blue-400/15 rounded-full animate-ping animation-delay-2000" />
        </div>
      </div>

      <Layout 
        title="Study Companion"
        showBack={true}
        actions={null}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          onChange={handleFileSelect}
          className="hidden"
          data-testid="input-file-upload"
        />

        <div className="flex-1 flex flex-col relative z-10">
          {/* Upload Progress - Enhanced */}
          {uploadFileMutation.isPending && selectedFile && (
            <div className="bg-gradient-to-r from-cyan-50/80 via-blue-50/80 to-purple-50/80 dark:from-cyan-900/30 dark:via-blue-900/30 dark:to-purple-900/30 backdrop-blur-sm px-6 py-4 border-b border-cyan-200/50 dark:border-cyan-800/50">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-cyan-600 dark:border-cyan-400"></div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white" data-testid="text-uploading-file">
                    Uploading {selectedFile.name}...
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Processing document ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Document Info - Enhanced */}
          {currentStudySet && (
            <div className="bg-gradient-to-r from-white/70 via-blue-50/70 to-cyan-50/70 dark:from-gray-800/70 dark:via-blue-900/40 dark:to-cyan-900/40 backdrop-blur-sm px-6 py-5 border-b border-cyan-200/40 dark:border-cyan-800/40">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-100 to-blue-100 dark:from-cyan-900/50 dark:to-blue-900/50 rounded-xl flex items-center justify-center shadow-sm">
                  <FileText className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-lg" data-testid="text-current-document">
                    {currentStudySet.title}
                  </h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">
                      Ready for AI analysis
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Welcome Section when no current document - Enhanced */}
          {!currentStudySet && (
            <div className="flex-1 flex flex-col">
              {/* Welcome Hero - Landing Page Theme */}
              <div className="flex-1 flex items-center justify-center p-8">
                <div className="text-center max-w-lg">
                  <div className="w-16 h-16 bg-gradient-to-br from-cyan-100 via-blue-100 to-purple-100 dark:from-cyan-900/50 dark:via-blue-900/50 dark:to-purple-900/50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-md">
                    <BookOpen className="w-8 h-8 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mb-6 text-base leading-relaxed">
                    Transform your documents into powerful learning tools with AI-driven summaries, interactive flashcards, and adaptive quizzes.
                  </p>
                  <div className="grid grid-cols-3 gap-3 mb-6 text-xs">
                    <div className="text-center">
                      <div className="w-10 h-10 bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/40 dark:to-teal-900/40 rounded-lg flex items-center justify-center mx-auto mb-2">
                        <Brain className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <p className="font-medium text-gray-700 dark:text-gray-300">Smart Summaries</p>
                    </div>
                    <div className="text-center">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-violet-100 dark:from-purple-900/40 dark:to-violet-900/40 rounded-lg flex items-center justify-center mx-auto mb-2">
                        <Lightbulb className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <p className="font-medium text-gray-700 dark:text-gray-300">Study Cards</p>
                    </div>
                    <div className="text-center">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/40 dark:to-cyan-900/40 rounded-lg flex items-center justify-center mx-auto mb-2">
                        <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <p className="font-medium text-gray-700 dark:text-gray-300">AI Quizzes</p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => fileInputRef.current?.click()}
                    size="lg"
                    className="bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 hover:from-cyan-700 hover:via-blue-700 hover:to-purple-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                    data-testid="button-upload-empty-state"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Document
                  </Button>
                </div>
              </div>

              {/* Recent Documents Section - Enhanced */}
              {studySets && studySets.length > 0 && (
                <div className="bg-gradient-to-br from-white/30 via-blue-50/30 to-cyan-50/30 dark:from-gray-800/30 dark:via-blue-900/20 dark:to-cyan-900/20 backdrop-blur-sm border-t border-cyan-200/30 dark:border-cyan-700/30 p-6">
                  <div className="flex items-center space-x-2 mb-4">
                    <BookOpen className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                    <h4 className="font-medium text-gray-700 dark:text-gray-300">Or continue with recent documents</h4>
                  </div>
                  <div className="space-y-2">
                    {studySets.slice(0, 3).map((studySet: any) => (
                      <Card 
                        key={studySet.id}
                        className="group cursor-pointer hover:shadow-lg transition-all duration-300 border border-cyan-200/40 dark:border-cyan-700/40 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm hover:bg-white/80 hover:dark:bg-gray-800/80"
                        onClick={() => {
                          setCurrentStudySet(studySet);
                          setConversationId(null); // Reset chat for each document
                          
                          // Set extracted text for context (use existing summary if available)
                          if (studySet.summary) {
                            setExtractedText(studySet.summary);
                          } else {
                            // Generate fallback content based on title
                            const title = studySet.title.toLowerCase();
                            if (title.includes('css')) {
                              setExtractedText('CSS (Cascading Style Sheets) is used to style and layout web pages. CSS controls colors, fonts, spacing, positioning, and responsive design. Selectors target HTML elements, classes, and IDs. Properties define styling rules. CSS uses the box model with margins, borders, padding, and content. Flexbox and Grid provide powerful layout systems. Media queries enable responsive design for different screen sizes. CSS preprocessors like Sass and LESS add variables and functions. CSS frameworks like Bootstrap provide pre-built styles and components.');
                            } else if (title.includes('html')) {
                              setExtractedText('HTML (HyperText Markup Language) is the standard markup language for creating web pages. It describes the structure and content of web pages using elements and tags. HTML elements are the building blocks of HTML pages. Common elements include headings (h1-h6), paragraphs (p), links (a), images (img), and div containers.');
                            } else {
                              setExtractedText(`This document contains educational content about ${studySet.title}. The material covers key concepts, definitions, and practical applications.`);
                            }
                          }
                        }}
                        data-testid={`card-study-set-${studySet.id}`}
                      >
                        <CardContent className="p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 flex-1 min-w-0">
                              <div className="w-6 h-6 bg-gradient-to-br from-cyan-100 to-blue-100 dark:from-cyan-900/40 dark:to-blue-900/40 rounded flex items-center justify-center">
                                <FileText className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{studySet.title}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {new Date(studySet.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-2 h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteStudySetMutation.mutate(studySet.id);
                              }}
                              disabled={deleteStudySetMutation.isPending}
                              data-testid={`button-delete-${studySet.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {currentStudySet && (
            <>
              {/* Tabs - Enhanced */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm px-6 border-b border-cyan-200/40 dark:border-cyan-700/40">
                  <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8 bg-gradient-to-r from-cyan-50/80 to-blue-50/80 dark:from-cyan-900/30 dark:to-blue-900/30 overflow-x-auto">
                    <TabsTrigger value="summary" className="text-xs whitespace-nowrap" data-testid="tab-summary">
                      <FileText className="w-4 h-4 mr-1" />
                      Summary
                    </TabsTrigger>
                    <TabsTrigger value="keyideas" className="text-xs whitespace-nowrap" data-testid="tab-key-ideas">
                      <Lightbulb className="w-4 h-4 mr-1" />
                      Key Ideas
                    </TabsTrigger>
                    <TabsTrigger value="flashcards" className="text-xs whitespace-nowrap" data-testid="tab-flashcards">
                      <CreditCard className="w-4 h-4 mr-1" />
                      Flashcards
                    </TabsTrigger>
                    <TabsTrigger value="quiz" className="text-xs whitespace-nowrap" data-testid="tab-quiz">
                      <HelpCircle className="w-4 h-4 mr-1" />
                      Quiz
                    </TabsTrigger>
                    <TabsTrigger value="courses" className="text-xs whitespace-nowrap" data-testid="tab-courses">
                      <GraduationCap className="w-4 h-4 mr-1" />
                      Courses
                    </TabsTrigger>
                    <TabsTrigger value="tutors" className="text-xs whitespace-nowrap relative" data-testid="tab-tutors">
                      <Users className="w-4 h-4 mr-1" />
                      Tutors
                      {availableTutors.filter(t => t.isOnline).length > 0 && (
                        <Badge variant="secondary" className="ml-1 text-xs">
                          {availableTutors.filter(t => t.isOnline).length} online
                        </Badge>
                      )}
                    </TabsTrigger>
                    <TabsTrigger value="study-groups" className="text-xs whitespace-nowrap" data-testid="tab-study-groups">
                      <Share2 className="w-4 h-4 mr-1" />
                      Groups
                    </TabsTrigger>
                    <TabsTrigger value="mind-maps" className="text-xs whitespace-nowrap" data-testid="tab-mind-maps">
                      <Network className="w-4 h-4 mr-1" />
                      Mind Maps
                    </TabsTrigger>
                  </TabsList>
                </div>

                {/* Tab Content - Enhanced */}
                <div className="flex-1 p-6 overflow-auto bg-gradient-to-br from-white/20 via-cyan-50/20 to-blue-50/20 dark:from-gray-800/20 dark:via-cyan-900/10 dark:to-blue-900/10">
                  <TabsContent value="summary" className="space-y-6 mt-0">
                    <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white">Document Summary</h3>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAnalyze('summarize')}
                              disabled={analyzeContentMutation.isPending}
                              className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
                              data-testid="button-generate-summary"
                            >
                              <Brain className="w-4 h-4 mr-2" />
                              Generate
                            </Button>
                            <Button variant="outline" size="sm" className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30" data-testid="button-export-summary">
                              <Download className="w-4 h-4 mr-2" />
                              Export
                            </Button>
                          </div>
                        </div>
                        
                        {analyzeContentMutation.isPending ? (
                          <div className="text-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className="text-gray-600 dark:text-gray-400">Generating summary...</p>
                          </div>
                        ) : currentStudySet?.summary ? (
                          <div className="prose prose-sm dark:prose-invert max-w-none">
                            <p className="text-gray-700 dark:text-gray-300" data-testid="text-summary-content">
                              {currentStudySet.summary}
                            </p>
                          </div>
                        ) : (
                          <div className="prose prose-sm dark:prose-invert max-w-none">
                            <p className="text-gray-700 dark:text-gray-300" data-testid="text-summary-content">
                              Click "Generate" to create a summary of your document using AI analysis.
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="keyideas" className="space-y-6 mt-0">
                    {/* Detailed Topics Section - Enhanced */}
                    <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white">Document Topics & Structure</h3>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAnalyze('summarize')}
                            disabled={analyzeContentMutation.isPending}
                            className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
                            data-testid="button-extract-concepts"
                          >
                            <Lightbulb className="w-4 h-4 mr-2" />
                            Analyze
                          </Button>
                        </div>
                        
                        {analyzeContentMutation.isPending ? (
                          <div className="text-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className="text-gray-600 dark:text-gray-400">Analyzing document structure...</p>
                          </div>
                        ) : currentStudySet?.detailedTopics && Array.isArray(currentStudySet.detailedTopics) ? (
                          <div className="space-y-6">
                            {currentStudySet.detailedTopics.map((topic: any, index: number) => (
                              <Card key={index} className="border-l-4 border-l-cyan-500 bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm">
                                <CardContent className="p-4">
                                  <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-3">
                                    {index + 1}. {topic.mainTopic}
                                  </h4>
                                  
                                  {topic.subtopics && topic.subtopics.length > 0 && (
                                    <div className="mb-4">
                                      <h5 className="font-medium text-gray-800 dark:text-gray-200 mb-2">Subtopics:</h5>
                                      <ul className="list-disc list-inside space-y-1 ml-4">
                                        {topic.subtopics.map((subtopic: string, subIndex: number) => (
                                          <li key={subIndex} className="text-gray-700 dark:text-gray-300 text-sm">
                                            {subtopic}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                  
                                  {topic.keyPoints && topic.keyPoints.length > 0 && (
                                    <div>
                                      <h5 className="font-medium text-gray-800 dark:text-gray-200 mb-2">Key Points:</h5>
                                      <ul className="list-disc list-inside space-y-1 ml-4">
                                        {topic.keyPoints.map((point: string, pointIndex: number) => (
                                          <li key={pointIndex} className="text-gray-600 dark:text-gray-400 text-sm">
                                            {point}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : currentStudySet?.keyIdeas && Array.isArray(currentStudySet.keyIdeas) ? (
                          <div className="space-y-4">
                            <h4 className="font-medium text-gray-800 dark:text-gray-200 mb-3">Key Concepts:</h4>
                            {currentStudySet.keyIdeas.map((idea: any, index: number) => (
                              <Card key={index} className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm border border-cyan-200/30 dark:border-cyan-700/30">
                                <CardContent className="p-4">
                                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                                    {idea.concept}
                                  </h4>
                                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                                    {idea.explanation}
                                  </p>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8">
                            <p className="text-gray-600 dark:text-gray-400" data-testid="text-key-ideas-placeholder">
                              Click "Analyze" to extract detailed topics, structure, and key concepts from your document.
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="flashcards" className="space-y-6 mt-0">
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white">Flashcards</h3>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAnalyze('flashcards')}
                            disabled={analyzeContentMutation.isPending}
                            data-testid="button-generate-flashcards"
                          >
                            <Users className="w-4 h-4 mr-2" />
                            Generate
                          </Button>
                        </div>
                        
                        {currentStudySet?.flashcards && Array.isArray(currentStudySet.flashcards) ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {currentStudySet.flashcards.map((card: any, index: number) => {
                              const cardId = card.id || `card-${index}`;
                              const isFlipped = flippedCards.has(cardId);
                              
                              return (
                                <Card key={cardId} className="relative overflow-hidden h-48 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40" data-card-index={index}>
                                  <CardContent className="p-3 h-full">
                                    {/* Card Front */}
                                    <div className={`transition-all duration-500 ${isFlipped ? 'opacity-0 absolute inset-0 pointer-events-none' : 'opacity-100'} h-full`}>
                                      <div className="h-full flex flex-col justify-between p-1">
                                        <div className="flex-1 flex items-center justify-center">
                                          <div className="text-center">
                                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Question {index + 1}</h3>
                                            <p className="text-gray-700 dark:text-gray-300 text-xs leading-relaxed">{card.front}</p>
                                          </div>
                                        </div>
                                        
                                        <div className="flex justify-center mt-2">
                                          <Button
                                            onClick={() => flipCard(cardId)}
                                            size="sm"
                                            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white text-xs px-3 py-1 h-7"
                                            data-testid={`button-show-answer-${index}`}
                                          >
                                            Show Answer →
                                          </Button>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Card Back */}
                                    <div className={`transition-all duration-500 ${isFlipped ? 'opacity-100' : 'opacity-0 absolute inset-0 pointer-events-none'} h-full`}>
                                      <div className="h-full flex flex-col justify-between p-3">
                                        <div className="flex-1 flex items-center justify-center">
                                          <div className="text-center">
                                            <h3 className="text-sm font-semibold text-emerald-900 dark:text-emerald-100 mb-2">Answer</h3>
                                            <p className="text-gray-700 dark:text-gray-300 text-xs leading-relaxed">{card.back}</p>
                                          </div>
                                        </div>
                                        
                                        <div className="flex justify-center mt-2">
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => flipCard(cardId)}
                                            className="text-gray-600 hover:text-gray-700 text-xs px-3 py-1 h-7 border-cyan-300 dark:border-cyan-600"
                                            data-testid={`button-back-to-question-${index}`}
                                          >
                                            ← Back to Question
                                          </Button>
                                        </div>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-center py-8">
                            <p className="text-gray-600 dark:text-gray-400" data-testid="text-flashcards-placeholder">
                              Generate flashcards for active learning and review.
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="quiz" className="space-y-6 mt-0">
                    {/* Quiz Type Selector - Enhanced */}
                    <div className="flex justify-center mb-6">
                      <div className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm p-1 rounded-lg flex border border-cyan-200/40 dark:border-cyan-700/40">
                        <Button
                          variant={quizType === 'basic' ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setQuizType('basic')}
                          className={`px-6 ${quizType === 'basic' ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white' : 'hover:bg-cyan-50 dark:hover:bg-cyan-900/30'}`}
                        >
                          Basic Quiz
                        </Button>
                        <Button
                          variant={quizType === 'advanced' ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setQuizType('advanced')}
                          disabled={!advancedUnlocked}
                          className={`px-6 ${quizType === 'advanced' ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white' : 'hover:bg-cyan-50 dark:hover:bg-cyan-900/30'} ${!advancedUnlocked ? 'opacity-50' : ''}`}
                        >
                          Advanced Quiz
                          {!advancedUnlocked && <span className="ml-1">🔒</span>}
                        </Button>
                      </div>
                    </div>

                    {!advancedUnlocked && quizType === 'advanced' && (
                      <Card className="bg-orange-50/80 dark:bg-orange-900/20 border-orange-200/60 dark:border-orange-800 backdrop-blur-sm">
                        <CardContent className="p-4 text-center">
                          <h3 className="font-semibold text-orange-800 dark:text-orange-200 mb-2">Advanced Quiz Locked</h3>
                          <p className="text-orange-700 dark:text-orange-300 text-sm">
                            Score 80% or higher on the Basic Quiz to unlock Advanced Quiz
                          </p>
                          {basicQuizScore && (
                            <p className="text-orange-600 dark:text-orange-400 text-xs mt-1">
                              Current Basic Score: {basicQuizScore}% {basicQuizScore >= 80 ? '✅' : '❌'}
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {quizType === 'basic' ? '📚 Basic Quiz' : '🎯 Advanced Quiz'}
                          </h3>
                          {((quizType === 'basic' && !currentStudySet?.basicQuiz) || 
                            (quizType === 'advanced' && !currentStudySet?.advancedQuiz && advancedUnlocked)) && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAnalyze(quizType === 'basic' ? 'basic_quiz' : 'advanced_quiz', { 
                                difficulty: quizType === 'basic' ? 'easy' : 'hard', 
                                questionCount: 5 
                              })}
                              disabled={analyzeContentMutation.isPending}
                              className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
                              data-testid="button-generate-quiz"
                            >
                              <Brain className="w-4 h-4 mr-2" />
                              Generate {quizType === 'basic' ? 'Basic' : 'Advanced'} Quiz
                            </Button>
                          )}
                        </div>
                        
                        {(() => {
                          const hasBasicQuiz = currentStudySet?.basicQuiz;
                          const hasAdvancedQuiz = currentStudySet?.advancedQuiz;
                          const showPlaceholder = (quizType === 'basic' && !hasBasicQuiz) || 
                                                 (quizType === 'advanced' && !hasAdvancedQuiz);
                          
                          if (showPlaceholder) {
                            return (
                              <div className="text-center py-8">
                                <p className="text-gray-600 dark:text-gray-400" data-testid="text-quiz-placeholder">
                                  {quizType === 'basic' 
                                    ? 'Test your foundational knowledge with basic questions.' 
                                    : 'Challenge yourself with advanced analytical questions.'}
                                </p>
                              </div>
                            );
                          }
                          
                          // Check if we have the current quiz
                          const currentQuiz = quizType === 'basic' ? hasBasicQuiz : hasAdvancedQuiz;
                          if (!currentQuiz) return null;
                          
                          if (quizState === 'idle') {
                            return (
                              <div className="text-center py-8">
                                <div className="mb-6">
                                  <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                    Quiz Ready!
                                  </h4>
                                  <p className="text-gray-600 dark:text-gray-400 mb-2">
                                    {currentQuiz?.questions.length} questions • 
                                    {quizType === 'basic' ? 'Foundational concepts' : 'Advanced analysis'}
                                  </p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {quizType === 'basic' 
                                      ? 'Test your basic understanding of "' + currentStudySet.title + '"'
                                      : 'Challenge your advanced knowledge of "' + currentStudySet.title + '"'}
                                  </p>
                                </div>
                                <Button
                                  onClick={startQuiz}
                                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-8 py-2"
                                  data-testid="button-start-quiz"
                                >
                                  Start Quiz
                                </Button>
                              </div>
                            );
                          }
                          
                          return null;
                        })()}
                        
                        {quizState === 'taking' && (
                          // Taking Quiz
                          <div className="space-y-6">
                            {/* Progress Bar */}
                            {(() => {
                              const currentQuiz = quizType === 'basic' ? currentStudySet.basicQuiz : currentStudySet.advancedQuiz;
                              if (!currentQuiz) return null;
                              
                              return (
                                <>
                                  {/* Progress Bar */}
                                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                    <div 
                                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                      style={{ 
                                        width: `${((currentQuestionIndex + 1) / currentQuiz.questions.length) * 100}%` 
                                      }}
                                    ></div>
                                  </div>
                                  
                                  {/* Question Counter */}
                                  <div className="text-center">
                                    <span className="text-sm text-gray-500 dark:text-gray-400">
                                      Question {currentQuestionIndex + 1} of {currentQuiz.questions.length}
                                    </span>
                                  </div>
                                  
                                  {/* Current Question - Enhanced */}
                                  {currentQuiz.questions[currentQuestionIndex] && (
                                    <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                                      <CardContent className="p-4">
                                        <h4 className="text-base font-medium text-gray-900 dark:text-white mb-4 leading-tight">
                                          {currentQuiz.questions[currentQuestionIndex].question}
                                        </h4>
                                        
                                        {/* Multiple Choice Questions */}
                                        {(currentQuiz.questions[currentQuestionIndex].type === 'multiple_choice' || 
                                          currentQuiz.questions[currentQuestionIndex].type === 'multiple choice') && 
                                         currentQuiz.questions[currentQuestionIndex].options && (
                                          <div className="space-y-2">
                                            {currentQuiz.questions[currentQuestionIndex].options.map((option: string, optionIndex: number) => (
                                              <Button
                                                key={optionIndex}
                                                variant={quizAnswers[currentQuestionIndex] === optionIndex ? "default" : "outline"}
                                                className={`w-full text-left justify-start p-3 h-auto min-h-[2.5rem] text-sm leading-tight ${
                                                  quizAnswers[currentQuestionIndex] === optionIndex 
                                                    ? 'bg-blue-600 text-white' 
                                                    : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                                                }`}
                                                onClick={() => selectQuizAnswer(optionIndex)}
                                              >
                                                <span className="mr-2 font-bold flex-shrink-0">
                                                  {String.fromCharCode(65 + optionIndex)}.
                                                </span>
                                                <span className="text-left break-words">{option}</span>
                                              </Button>
                                            ))}
                                          </div>
                                        )}
                                        
                                        {(currentQuiz.questions[currentQuestionIndex].type === 'true_false' || 
                                          currentQuiz.questions[currentQuestionIndex].type === 'true/false') && (
                                          <div className="space-y-2">
                                            <Button
                                              variant={quizAnswers[currentQuestionIndex] === 0 ? "default" : "outline"}
                                              className={`w-full text-left justify-start p-3 ${
                                                quizAnswers[currentQuestionIndex] === 0 
                                                  ? 'bg-green-600 text-white' 
                                                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                                              }`}
                                              onClick={() => selectQuizAnswer(0)}
                                            >
                                              ✅ True
                                            </Button>
                                            <Button
                                              variant={quizAnswers[currentQuestionIndex] === 1 ? "default" : "outline"}
                                              className={`w-full text-left justify-start p-3 ${
                                                quizAnswers[currentQuestionIndex] === 1 
                                                  ? 'bg-red-600 text-white' 
                                                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                                              }`}
                                              onClick={() => selectQuizAnswer(1)}
                                            >
                                              ❌ False
                                            </Button>
                                          </div>
                                        )}
                                      </CardContent>
                                    </Card>
                                  )}
                                  
                                  {/* Navigation Buttons */}
                                  <div className="flex justify-between items-center">
                                    <Button
                                      variant="outline"
                                      onClick={prevQuestion}
                                      disabled={currentQuestionIndex === 0}
                                    >
                                      ← Previous
                                    </Button>
                                    
                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                      {quizAnswers.filter(answer => answer !== null).length} / {currentQuiz.questions.length} answered
                                    </div>
                                    
                                    {currentQuestionIndex === currentQuiz.questions.length - 1 ? (
                                      <Button
                                        onClick={submitQuiz}
                                        className="bg-green-600 hover:bg-green-700 text-white"
                                        disabled={quizAnswers.some(answer => answer === null)}
                                      >
                                        Submit Quiz 🎯
                                      </Button>
                                    ) : (
                                      <Button
                                        onClick={nextQuestion}
                                        disabled={quizAnswers[currentQuestionIndex] === null}
                                      >
                                        Next →
                                      </Button>
                                    )}
                                  </div>
                                </>
                              );
                            })()}
                          </div>
                        )}
                        
                        {quizState === 'completed' && (
                          <div className="space-y-6">
                            <div className="text-center py-8">
                              <div className="mb-6">
                                <h4 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                                  Quiz Complete! 🎉
                                </h4>
                                <div className={`text-6xl font-bold mb-4 ${
                                  quizScore! >= 80 ? 'text-green-600' : 
                                  quizScore! >= 60 ? 'text-yellow-600' : 'text-red-600'
                                }`}>
                                  {quizScore}%
                                </div>
                                <p className="text-gray-600 dark:text-gray-400">
                                  {quizScore! >= 80 ? 'Excellent work!' :
                                   quizScore! >= 60 ? 'Good job!' : 'Keep studying!'}
                                </p>
                              </div>
                              
                              <div className="grid grid-cols-3 gap-4 mb-6">
                                {(() => {
                                  const currentQuiz = quizType === 'basic' ? currentStudySet.basicQuiz : currentStudySet.advancedQuiz;
                                  if (!currentQuiz) return null;
                                  
                                  const correctAnswers = currentQuiz.questions.filter((_: any, index: number) => {
                                    const question = currentQuiz.questions[index];
                                    if (question.type === 'multiple_choice' || question.type === 'multiple choice') {
                                      return quizAnswers[index] === question.correctAnswer;
                                    } else if (question.type === 'true_false' || question.type === 'true/false') {
                                      return (quizAnswers[index] === 0 && question.correctAnswer === true) || 
                                             (quizAnswers[index] === 1 && question.correctAnswer === false);
                                    }
                                    return false;
                                  }).length;
                                  
                                  return (
                                    <>
                                      <div className="text-center">
                                        <div className="text-2xl font-bold text-green-600">
                                          {correctAnswers}
                                        </div>
                                        <div className="text-sm text-gray-500">Correct</div>
                                      </div>
                                      <div className="text-center">
                                        <div className="text-2xl font-bold text-red-600">
                                          {currentQuiz.questions.length - correctAnswers}
                                        </div>
                                        <div className="text-sm text-gray-500">Incorrect</div>
                                      </div>
                                      <div className="text-center">
                                        <div className="text-2xl font-bold text-blue-600">
                                          {currentQuiz.questions.length}
                                        </div>
                                        <div className="text-sm text-gray-500">Total</div>
                                      </div>
                                    </>
                                  );
                                })()}
                              </div>
                              
                              <div className="flex justify-center gap-4">
                                <Button
                                  onClick={retakeQuiz}
                                  variant="outline"
                                >
                                  🔄 Retake Quiz
                                </Button>
                                <Button
                                  onClick={() => {
                                    // Reset quiz state completely
                                    setQuizState('idle');
                                    setCurrentQuestionIndex(0);
                                    setQuizAnswers([]);
                                    setQuizScore(null);
                                    // Generate new quiz
                                    handleAnalyze(quizType === 'basic' ? 'basic_quiz' : 'advanced_quiz', { 
                                      difficulty: quizType === 'basic' ? 'easy' : 'hard', 
                                      questionCount: 5 
                                    });
                                  }}
                                  className="bg-blue-600 hover:bg-blue-700 text-white"
                                >
                                  🎯 New {quizType === 'basic' ? 'Basic' : 'Advanced'} Quiz
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Enhanced Features - New Tabs */}
                  <TabsContent value="courses" className="space-y-6 mt-0">
                    <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                            <GraduationCap className="w-5 h-5" />
                            Related Courses & Learning Paths
                          </h3>
                          <div className="flex gap-2">
                            <Input 
                              placeholder="Search courses..."
                              value={courseSearchQuery}
                              onChange={(e) => setCourseSearchQuery(e.target.value)}
                              className="w-48"
                              data-testid="input-course-search"
                            />
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
                              onClick={handleCourseSearch}
                              disabled={isLoadingCourses}
                            >
                              {isLoadingCourses ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                              ) : (
                                <Search className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        </div>
                        
                        {isLoadingCourses ? (
                          <div className="text-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className="text-gray-600 dark:text-gray-400">Finding relevant courses...</p>
                          </div>
                        ) : courseSearchResults.length > 0 ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {courseSearchResults.map((course, index) => (
                              <Card key={index} className="border-l-4 border-l-cyan-500 bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm hover:bg-white/60 dark:hover:bg-gray-800/60 transition-all">
                                <CardContent className="p-4">
                                  <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm">{course.title}</h4>
                                    <Badge variant="outline" className="text-xs">{course.level}</Badge>
                                  </div>
                                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{course.provider}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">{course.description}</p>
                                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
                                    <div className="flex items-center gap-1">
                                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                      <span>{course.rating}</span>
                                    </div>
                                    <span>{course.duration}</span>
                                    {course.price && <span className="font-semibold text-green-600">{course.price}</span>}
                                  </div>
                                  

                                  
                                  <Button 
                                    size="sm" 
                                    className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                                    onClick={() => course.url && window.open(course.url, '_blank')}
                                  >
                                    {course.price === 'Free' ? 'Enroll Free' : 'View Course'}
                                  </Button>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 to-gray-900 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
                            <GraduationCap className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Find Relevant Courses</h4>
                            <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-md mx-auto">
                              Click the search button to find courses related to your document content
                            </p>
                            <Button 
                              className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                              onClick={handleCourseSearch}
                              disabled={!extractedText || isLoadingCourses}
                            >
                              <Search className="w-4 h-4 mr-2" />
                              Search Courses
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="tutors" className="space-y-6 mt-0">
                    <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                            <Users className="w-5 h-5" />
                            Real-Time Tutors & Live Courses for 12 Subjects - 2025
                          </h3>
                        </div>
                        
                        {/* Clean Table Format */}
                        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-lg border border-cyan-200/40 dark:border-cyan-700/40 overflow-hidden">
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/30 dark:to-blue-900/30">
                                <tr>
                                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Subject</th>
                                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Tutor/Course</th>
                                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Platform</th>
                                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Type</th>
                                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Price</th>
                                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">Schedule / Link</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {isLoadingTutors ? (
                                  Array.from({ length: 8 }).map((_, i) => (
                                    <tr key={i}>
                                      <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div></td>
                                      <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div></td>
                                      <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div></td>
                                      <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div></td>
                                      <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div></td>
                                      <td className="px-4 py-3"><div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div></td>
                                    </tr>
                                  ))
                                ) : (
                                  <>
                                    {/* DSA Tutors */}
                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">DSA (Data Structures & Algorithms)</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">Live DSA Masterclass with MAANG Faculty</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Coding Ninjas</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">Group Live</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">₹4,955-₹34,650 (~$60-$400)</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.codingninjas.com/" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          codingninjas.com
                                        </a>
                                      </td>
                                    </tr>
                                    
                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">DSA (Data Structures & Algorithms)</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">DSA Academy Program</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Scaler</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">Group Live</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">~₹3,00,000 (~$3,600)</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.scaler.com/" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          scaler.com
                                        </a>
                                      </td>
                                    </tr>

                                    {/* Operating Systems */}
                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">Operating Systems</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">OS Concepts Live Course</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Scaler Academy</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">Group Live</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">$3,472 (~₹2.9L)</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.scaler.com/topics/operating-system/" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          scaler.com/topics/operating-system
                                        </a>
                                      </td>
                                    </tr>

                                    {/* CNS (Computer Networks & Security) */}
                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">CNS (Computer Networks & Security)</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">Cybersecurity Live Training</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">SANS Institute</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">Group Live</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">$3,000-$7,000+</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.sans.org/" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          sans.org
                                        </a>
                                      </td>
                                    </tr>

                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">CNS (Computer Networks & Security)</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">1:1 Cybersecurity Tutoring</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Superprof</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">1:1</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">$31/hr average</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.superprof.com/lessons/cybersecurite/united-states/" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          superprof.com
                                        </a>
                                      </td>
                                    </tr>

                                    {/* Python Programming */}
                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">Python Programming</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">1:1 Python Tutoring</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Varsity Tutors</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">1:1</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">$81-$105/hr</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.varsitytutors.com/" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          varsitytutors.com
                                        </a>
                                      </td>
                                    </tr>

                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">Python Programming</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">Python Live Tutoring</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Wiingy</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">1:1</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">$28/hr</td>
                                      <td className="px-4 py-3">
                                        <a href="https://wiingy.com/" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          wiingy.com
                                        </a>
                                      </td>
                                    </tr>

                                    {/* Engineering Mathematics */}
                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">Engineering Mathematics</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">Engineering Maths Live Classes</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Unacademy Plus</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">Group Live</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">₹2,333/month (~$28)</td>
                                      <td className="px-4 py-3">
                                        <a href="https://unacademy.com/" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          unacademy.com
                                        </a>
                                      </td>
                                    </tr>

                                    {/* Robotics */}
                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">Robotics</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">Modern Robotics Specialization</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Coursera (Northwestern)</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">Group Live</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">$49-79/month</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.coursera.org/specializations/modernrobotics" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          coursera.org/specializations/modernrobotics
                                        </a>
                                      </td>
                                    </tr>

                                    {/* Biology */}
                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">Biology</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">1:1 Biology Tutoring</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Varsity Tutors</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">1:1</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">$70-$100/hr</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.varsitytutors.com/" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          varsitytutors.com
                                        </a>
                                      </td>
                                    </tr>

                                    {/* Anatomy & Physiology */}
                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">Anatomy</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">Anatomy & Physiology Tutoring</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Wyzant</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">1:1</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">$45-$100/hr</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.wyzant.com/Human_Anatomy_and_Physiology_tutors.aspx" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          wyzant.com
                                        </a>
                                      </td>
                                    </tr>

                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">Physiology</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">Physiology Live Tutoring</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Wyzant</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">1:1</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">$45-$100/hr</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.wyzant.com/physiology_tutors.aspx" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          wyzant.com/physiology_tutors
                                        </a>
                                      </td>
                                    </tr>

                                    {/* Cloud Computing */}
                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">Cloud Computing</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">AWS Cloud Bootcamp (UT Austin)</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Great Learning</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">Group Live</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">₹1,25,000 (~$1,500)</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.mygreatlearning.com/" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          mygreatlearning.com
                                        </a>
                                      </td>
                                    </tr>

                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">Cloud Computing</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">AWS Free Beginners Course</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Great Learning</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">Group Live</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-emerald-600 dark:text-emerald-400">FREE</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.mygreatlearning.com/academy/learn-for-free/courses/aws-for-beginners1" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          mygreatlearning.com/academy
                                        </a>
                                      </td>
                                    </tr>

                                    {/* DevOps */}
                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">DevOps</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">DevOps Certification Live Training</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">Edureka</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">Group Live</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">$449 / ₹17,995</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.edureka.co/devops-certification-training" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          edureka.co/devops-certification-training
                                        </a>
                                      </td>
                                    </tr>

                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">DevOps</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">DevOps Bootcamp</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">TechWorld with Nana</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">Group Live</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">~$2,000-$3,000</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.techworld-with-nana.com/devops-bootcamp" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          techworld-with-nana.com/devops-bootcamp
                                        </a>
                                      </td>
                                    </tr>

                                    {/* Quantum Computing */}
                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">Quantum Computing</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">Qiskit Global Summer School 2025</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">IBM Quantum</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">Group Live</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-emerald-600 dark:text-emerald-400">FREE</td>
                                      <td className="px-4 py-3">
                                        <a href="http://ibm.biz/QGSS25-REG" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          ibm.biz/QGSS25-REG
                                        </a>
                                      </td>
                                    </tr>

                                    <tr className="hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20 transition-colors">
                                      <td className="px-4 py-3 font-medium text-cyan-700 dark:text-cyan-300">Quantum Computing</td>
                                      <td className="px-4 py-3 text-gray-900 dark:text-white">IBM Quantum Developer Certification</td>
                                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">IBM/Pearson VUE</td>
                                      <td className="px-4 py-3"><Badge variant="outline" className="text-xs">Self-paced + Live Support</Badge></td>
                                      <td className="px-4 py-3 font-semibold text-green-600 dark:text-green-400">$200</td>
                                      <td className="px-4 py-3">
                                        <a href="https://www.ibm.com/training/certification/" target="_blank" rel="noopener noreferrer" 
                                           className="text-cyan-600 dark:text-cyan-400 hover:underline text-xs">
                                          ibm.com/training
                                        </a>
                                      </td>
                                    </tr>
                                  </>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Best Value Highlights */}
                        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 p-4 rounded-lg border border-emerald-200/40 dark:border-emerald-700/40">
                            <h4 className="font-semibold text-emerald-800 dark:text-emerald-300 mb-2 flex items-center gap-2">
                              <DollarSign className="w-4 h-4" />
                              Most Affordable Options
                            </h4>
                            <ul className="text-sm text-emerald-700 dark:text-emerald-300 space-y-1">
                              <li>• <strong>Quantum Computing:</strong> IBM Qiskit Summer School (FREE)</li>
                              <li>• <strong>Cloud Computing:</strong> Great Learning AWS Basics (FREE)</li>
                              <li>• <strong>Python:</strong> Wiingy ($28/hr)</li>
                              <li>• <strong>Engineering Math:</strong> Unacademy Plus ($28/month)</li>
                            </ul>
                          </div>
                          
                          <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 p-4 rounded-lg border border-amber-200/40 dark:border-amber-700/40">
                            <h4 className="font-semibold text-amber-800 dark:text-amber-300 mb-2 flex items-center gap-2">
                              <Award className="w-4 h-4" />
                              Premium Quality Options
                            </h4>
                            <ul className="text-sm text-amber-700 dark:text-amber-300 space-y-1">
                              <li>• <strong>DSA:</strong> Scaler Academy ($3,600) - 100% MAANG placement</li>
                              <li>• <strong>Cybersecurity:</strong> SANS Institute ($3,000+) - Industry gold standard</li>
                              <li>• <strong>Cloud Computing:</strong> Great Learning UT Austin ($1,500)</li>
                              <li>• <strong>DevOps:</strong> Edureka Live Training ($449)</li>
                            </ul>
                          </div>
                        </div>

                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="study-groups" className="space-y-6 mt-0">
                    <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                            <Share2 className="w-5 h-5" />
                            Real-Time Study Groups & Interactive Communities
                          </h3>
                        </div>
                        
                        {/* Search Bar */}
                        <div className="mb-6">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input
                              placeholder="Find study groups for [SUBJECT NAME]..."
                              value={groupsSearchQuery}
                              onChange={(e) => setGroupsSearchQuery(e.target.value)}
                              className="pl-10 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm"
                            />
                          </div>
                        </div>

                        {/* Real-Time Study Groups List */}
                        <div className="space-y-4">
                          
                          {/* DSA Groups */}
                          {(!groupsSearchQuery || 
                            'dsa data structures algorithms leetcode codechef scaler programming competitive coding'.includes(groupsSearchQuery.toLowerCase()) ||
                            groupsSearchQuery.toLowerCase().includes('dsa') ||
                            groupsSearchQuery.toLowerCase().includes('algorithm') ||
                            groupsSearchQuery.toLowerCase().includes('data structure')
                          ) && (
                          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-4 rounded-lg border border-blue-200/40 dark:border-blue-700/40">
                            <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-3 flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              Data Structures & Algorithms (DSA)
                            </h4>
                            <div className="space-y-3">
                              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border-l-4 border-blue-500">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900 dark:text-white">LeetCode Study Group</h5>
                                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">LIVE</Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Platform:</strong> Discord | <strong>Type:</strong> Open Community | <strong>Members:</strong> 15,000+
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Schedule:</strong> Daily coding sessions at 8 PM EST, weekend contests
                                </p>
                                <a href="https://discord.gg/leetcode" target="_blank" rel="noopener noreferrer" 
                                   className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium">
                                  <MessageCircle className="w-3 h-3 mr-1" />
                                  Join Discord Server
                                </a>
                              </div>

                              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border-l-4 border-purple-500">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900 dark:text-white">CodeChef Study Circle</h5>
                                  <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300">ACTIVE</Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Platform:</strong> Telegram | <strong>Type:</strong> Open Community | <strong>Members:</strong> 8,500+
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Schedule:</strong> Contest discussions, algorithm tutorials 24/7
                                </p>
                                <a href="https://t.me/codechef_official" target="_blank" rel="noopener noreferrer" 
                                   className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium">
                                  <Phone className="w-3 h-3 mr-1" />
                                  Join Telegram Group
                                </a>
                              </div>

                              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border-l-4 border-red-500">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900 dark:text-white">Scaler DSA Cohort</h5>
                                  <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">PREMIUM</Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Platform:</strong> Scaler Discord | <strong>Type:</strong> Cohort-based | <strong>Members:</strong> 500+ active
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Schedule:</strong> Live sessions Mon-Fri 7 PM IST
                                </p>
                                <a href="https://www.scaler.com/academy/" target="_blank" rel="noopener noreferrer" 
                                   className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium">
                                  <GraduationCap className="w-3 h-3 mr-1" />
                                  Join Scaler Academy
                                </a>
                              </div>
                            </div>
                          </div>
                          )}

                          {/* Python Groups */}
                          {(!groupsSearchQuery || 
                            'python programming code freecodecamp discord development'.includes(groupsSearchQuery.toLowerCase()) ||
                            groupsSearchQuery.toLowerCase().includes('python') ||
                            groupsSearchQuery.toLowerCase().includes('programming')
                          ) && (
                          <div className="bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 p-4 rounded-lg border border-yellow-200/40 dark:border-yellow-700/40">
                            <h4 className="font-semibold text-yellow-800 dark:text-yellow-300 mb-3 flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              Python Programming
                            </h4>
                            <div className="space-y-3">
                              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border-l-4 border-yellow-500">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900 dark:text-white">Python Discord Community</h5>
                                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">LIVE</Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Platform:</strong> Discord | <strong>Type:</strong> Open Community | <strong>Members:</strong> 450,000+
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Schedule:</strong> 24/7 help channels, weekly events, code reviews
                                </p>
                                <a href="https://discord.gg/python" target="_blank" rel="noopener noreferrer" 
                                   className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium">
                                  <MessageCircle className="w-3 h-3 mr-1" />
                                  Join Python Discord
                                </a>
                              </div>

                              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border-l-4 border-green-500">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900 dark:text-white">FreeCodeCamp Python Study Group</h5>
                                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">LIVE</Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Platform:</strong> Discord | <strong>Type:</strong> Open Community | <strong>Members:</strong> 25,000+
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Schedule:</strong> Study sessions every Tue/Thu 6 PM EST
                                </p>
                                <a href="https://discord.gg/freecodecamp" target="_blank" rel="noopener noreferrer" 
                                   className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium">
                                  <MessageCircle className="w-3 h-3 mr-1" />
                                  Join FCC Discord
                                </a>
                              </div>
                            </div>
                          </div>
                          )}

                          {/* Quantum Computing Groups */}
                          {(!groupsSearchQuery || 
                            'quantum computing qiskit ibm physics slack telegram research'.includes(groupsSearchQuery.toLowerCase()) ||
                            groupsSearchQuery.toLowerCase().includes('quantum') ||
                            groupsSearchQuery.toLowerCase().includes('qiskit')
                          ) && (
                          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 p-4 rounded-lg border border-purple-200/40 dark:border-purple-700/40">
                            <h4 className="font-semibold text-purple-800 dark:text-purple-300 mb-3 flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              Quantum Computing
                            </h4>
                            <div className="space-y-3">
                              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border-l-4 border-purple-500">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900 dark:text-white">Qiskit Community Slack</h5>
                                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">LIVE</Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Platform:</strong> Slack | <strong>Type:</strong> Open Community | <strong>Members:</strong> 30,000+
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Schedule:</strong> Daily discussions, monthly office hours with IBM researchers
                                </p>
                                <a href="https://qiskit.slack.com/" target="_blank" rel="noopener noreferrer" 
                                   className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium">
                                  <MessageCircle className="w-3 h-3 mr-1" />
                                  Join Qiskit Slack
                                </a>
                              </div>

                              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border-l-4 border-blue-500">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900 dark:text-white">Quantum Computing Study Group</h5>
                                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">ACTIVE</Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Platform:</strong> Telegram | <strong>Type:</strong> Open Study Group | <strong>Members:</strong> 5,200+
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Schedule:</strong> Weekly paper discussions, Q&A sessions Sundays 2 PM GMT
                                </p>
                                <a href="https://t.me/QuantumComputingStudyGroup" target="_blank" rel="noopener noreferrer" 
                                   className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium">
                                  <Phone className="w-3 h-3 mr-1" />
                                  Join Telegram Group
                                </a>
                              </div>
                            </div>
                          </div>
                          )}

                          {/* DevOps Groups */}
                          {(!groupsSearchQuery || 
                            'devops cloud aws docker kubernetes infrastructure deployment'.includes(groupsSearchQuery.toLowerCase()) ||
                            groupsSearchQuery.toLowerCase().includes('devops') ||
                            groupsSearchQuery.toLowerCase().includes('cloud') ||
                            groupsSearchQuery.toLowerCase().includes('aws')
                          ) && (
                          <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-lg border border-green-200/40 dark:border-green-700/40">
                            <h4 className="font-semibold text-green-800 dark:text-green-300 mb-3 flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              DevOps & Cloud Computing
                            </h4>
                            <div className="space-y-3">
                              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border-l-4 border-green-500">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900 dark:text-white">DevOps Learning Community</h5>
                                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">LIVE</Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Platform:</strong> Discord | <strong>Type:</strong> Open Community | <strong>Members:</strong> 18,000+
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Schedule:</strong> Weekly workshops Wed 7 PM EST, hands-on labs weekends
                                </p>
                                <a href="https://discord.gg/devops" target="_blank" rel="noopener noreferrer" 
                                   className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium">
                                  <MessageCircle className="w-3 h-3 mr-1" />
                                  Join DevOps Discord
                                </a>
                              </div>

                              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border-l-4 border-orange-500">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900 dark:text-white">AWS Study Group India</h5>
                                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">ACTIVE</Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Platform:</strong> WhatsApp + Zoom | <strong>Type:</strong> Regional Community | <strong>Members:</strong> 12,000+
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Schedule:</strong> Bi-weekly sessions Sat 10 AM IST, certification prep
                                </p>
                                <a href="https://www.meetup.com/awsugblr/" target="_blank" rel="noopener noreferrer" 
                                   className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium">
                                  <Calendar className="w-3 h-3 mr-1" />
                                  Join Meetup Group
                                </a>
                              </div>
                            </div>
                          </div>
                          )}

                          {/* Biology Groups */}
                          {(!groupsSearchQuery || 
                            'biology medical anatomy physiology med school mcat study together'.includes(groupsSearchQuery.toLowerCase()) ||
                            groupsSearchQuery.toLowerCase().includes('biology') ||
                            groupsSearchQuery.toLowerCase().includes('medical') ||
                            groupsSearchQuery.toLowerCase().includes('anatomy') ||
                            groupsSearchQuery.toLowerCase().includes('physiology')
                          ) && (
                          <div className="bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 p-4 rounded-lg border border-teal-200/40 dark:border-teal-700/40">
                            <h4 className="font-semibold text-teal-800 dark:text-teal-300 mb-3 flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              Biology & Medical Sciences
                            </h4>
                            <div className="space-y-3">
                              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border-l-4 border-teal-500">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900 dark:text-white">Study Together - Biology</h5>
                                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">LIVE</Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Platform:</strong> Study Together App | <strong>Type:</strong> Virtual Study Rooms | <strong>Members:</strong> 10,000+
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Schedule:</strong> 24/7 study rooms, guided sessions daily 6-9 PM
                                </p>
                                <a href="https://studytogether.com/" target="_blank" rel="noopener noreferrer" 
                                   className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium">
                                  <Video className="w-3 h-3 mr-1" />
                                  Join Study Together
                                </a>
                              </div>

                              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border-l-4 border-pink-500">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900 dark:text-white">Med School Study Group</h5>
                                  <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300">PREMIUM</Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Platform:</strong> Discord + Notion | <strong>Type:</strong> Cohort-based | <strong>Members:</strong> 3,500+
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Schedule:</strong> MCAT prep sessions Tue/Fri 8 PM EST
                                </p>
                                <a href="https://discord.gg/medschool" target="_blank" rel="noopener noreferrer" 
                                   className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium">
                                  <MessageCircle className="w-3 h-3 mr-1" />
                                  Join Med School Discord
                                </a>
                              </div>
                            </div>
                          </div>
                          )}

                          {/* General Academic Groups */}
                          {(!groupsSearchQuery || 
                            'study hall coursera general academic cross subject discord community'.includes(groupsSearchQuery.toLowerCase()) ||
                            groupsSearchQuery.toLowerCase().includes('study') ||
                            groupsSearchQuery.toLowerCase().includes('general') ||
                            groupsSearchQuery.toLowerCase().includes('coursera')
                          ) && (
                          <div className="bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-900/20 dark:to-slate-900/20 p-4 rounded-lg border border-gray-200/40 dark:border-gray-700/40">
                            <h4 className="font-semibold text-gray-800 dark:text-gray-300 mb-3 flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              Cross-Subject Study Communities
                            </h4>
                            <div className="space-y-3">
                              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border-l-4 border-indigo-500">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900 dark:text-white">The Study Hall</h5>
                                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">LIVE</Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Platform:</strong> Discord | <strong>Type:</strong> Multi-subject Open Community | <strong>Members:</strong> 85,000+
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Schedule:</strong> 24/7 study rooms, subject-specific channels, daily check-ins
                                </p>
                                <a href="https://discord.gg/study" target="_blank" rel="noopener noreferrer" 
                                   className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium">
                                  <MessageCircle className="w-3 h-3 mr-1" />
                                  Join The Study Hall
                                </a>
                              </div>

                              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border-l-4 border-emerald-500">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-gray-900 dark:text-white">Coursera Study Groups</h5>
                                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">COHORT</Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Platform:</strong> Coursera Forums + Zoom | <strong>Type:</strong> Course-specific Cohorts | <strong>Members:</strong> Varies by course
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                  <strong>Schedule:</strong> Course-dependent, weekly group assignments and discussions
                                </p>
                                <a href="https://www.coursera.org/browse" target="_blank" rel="noopener noreferrer" 
                                   className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium">
                                  <GraduationCap className="w-3 h-3 mr-1" />
                                  Browse Coursera Courses
                                </a>
                              </div>
                            </div>
                          </div>
                          )}
                        </div>

                        {/* No Results Message */}
                        {groupsSearchQuery && 
                         !('dsa data structures algorithms leetcode codechef scaler programming competitive coding python freecodecamp discord development quantum computing qiskit ibm physics slack telegram research devops cloud aws docker kubernetes infrastructure deployment biology medical anatomy physiology med school mcat study together coursera general academic cross subject community'.includes(groupsSearchQuery.toLowerCase()) ||
                           ['dsa', 'algorithm', 'data structure', 'python', 'programming', 'quantum', 'qiskit', 'devops', 'cloud', 'aws', 'biology', 'medical', 'anatomy', 'physiology', 'study', 'general', 'coursera'].some(term => groupsSearchQuery.toLowerCase().includes(term))
                         ) && (
                          <div className="text-center py-8 bg-gray-50 dark:bg-gray-800/50 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
                            <Search className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                            <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">No study groups found</h4>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
                              Try searching for: DSA, Python, Quantum Computing, DevOps, Biology, or general study topics
                            </p>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setGroupsSearchQuery("")}
                              className="text-xs"
                            >
                              Clear Search
                            </Button>
                          </div>
                        )}

                        {/* Highlight Box */}
                        <div className="mt-6 bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 p-4 rounded-lg border border-cyan-200/40 dark:border-cyan-700/40">
                          <h4 className="font-semibold text-cyan-800 dark:text-cyan-300 mb-2 flex items-center gap-2">
                            <Star className="w-4 h-4" />
                            Most Active & Reputable Communities
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-cyan-700 dark:text-cyan-300 font-medium">🔥 Highest Activity:</p>
                              <ul className="text-cyan-600 dark:text-cyan-400 space-y-1 mt-1">
                                <li>• Python Discord (450k members, 24/7 active)</li>
                                <li>• The Study Hall (85k members, continuous sessions)</li>
                                <li>• Qiskit Slack (30k members, daily researcher office hours)</li>
                              </ul>
                            </div>
                            <div>
                              <p className="text-cyan-700 dark:text-cyan-300 font-medium">⭐ Best Quality:</p>
                              <ul className="text-cyan-600 dark:text-cyan-400 space-y-1 mt-1">
                                <li>• Scaler DSA Cohort (structured curriculum)</li>
                                <li>• DevOps Learning Community (hands-on labs)</li>
                                <li>• Coursera Study Groups (university-level content)</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="mind-maps" className="space-y-6 mt-0">
                    <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                            <Network className="w-5 h-5" />
                            Mind Maps & Visual Learning
                          </h3>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
                            onClick={() => handleAnalyze('mind_map')}
                            disabled={!currentStudySet || analyzeContentMutation.isPending}
                          >
                            <Wand2 className="w-4 h-4 mr-2" />
                            Generate Mind Map
                          </Button>
                        </div>
                        
                        {analyzeContentMutation.isPending ? (
                          <div className="text-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className="text-gray-600 dark:text-gray-400">Creating visual mind map...</p>
                          </div>
                        ) : mindMapData ? (
                          <div className="bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 rounded-lg p-6 border border-cyan-200/40 dark:border-cyan-700/40">
                            <div className="text-center mb-6">
                              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Document Concept Map</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">Visual representation of key concepts and relationships</p>
                            </div>
                            {/* Mind Map Visualization */}
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 min-h-[400px] border border-gray-200 dark:border-gray-700">
                              <div className="text-center mb-6">
                                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{mindMapData.centralTopic}</h4>
                              </div>
                              
                              {/* Mind Map Branches */}
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {mindMapData.branches?.map((branch: any, index: number) => (
                                  <div key={index} className={`p-4 rounded-lg border-l-4 ${
                                    branch.color === 'blue' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' :
                                    branch.color === 'green' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' :
                                    branch.color === 'purple' ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' :
                                    branch.color === 'orange' ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20' :
                                    branch.color === 'red' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' :
                                    'border-teal-500 bg-teal-50 dark:bg-teal-900/20'
                                  }`}>
                                    <h5 className="font-semibold text-gray-900 dark:text-white mb-3">{branch.title}</h5>
                                    <div className="space-y-3">
                                      {branch.subtopics?.map((subtopic: any, subIndex: number) => (
                                        <div key={subIndex} className="bg-white dark:bg-gray-800 p-3 rounded border">
                                          <h6 className="font-medium text-gray-800 dark:text-gray-200 text-sm mb-2">{subtopic.title}</h6>
                                          <ul className="space-y-1">
                                            {subtopic.details?.map((detail: string, detailIndex: number) => (
                                              <li key={detailIndex} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-2">
                                                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-1.5 flex-shrink-0"></div>
                                                {detail}
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                              
                              {/* Connections */}
                              {mindMapData.connections && mindMapData.connections.length > 0 && (
                                <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                  <h5 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                    <ArrowRight className="w-4 h-4" />
                                    Key Relationships
                                  </h5>
                                  <div className="space-y-2">
                                    {mindMapData.connections.map((connection: any, index: number) => (
                                      <div key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                                        <span className="font-medium">{connection.from}</span>
                                        <ArrowRight className="w-3 h-3" />
                                        <span className="italic">{connection.relationship}</span>
                                        <ArrowRight className="w-3 h-3" />
                                        <span className="font-medium">{connection.to}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="flex justify-center gap-4 mt-4">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={handleExportPNG}
                                disabled={isExporting}
                                className="hover:bg-blue-50 dark:hover:bg-blue-900/20"
                              >
                                {isExporting ? (
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                                ) : (
                                  <Download className="w-4 h-4 mr-2" />
                                )}
                                {isExporting ? 'Exporting...' : 'Export PNG'}
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={handleShareMap}
                                disabled={isSharing}
                                className="hover:bg-green-50 dark:hover:bg-green-900/20"
                              >
                                {isSharing ? (
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                                ) : (
                                  <Share2 className="w-4 h-4 mr-2" />
                                )}
                                {isSharing ? 'Sharing...' : 'Share Map'}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 to-gray-900 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
                            <Network className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Create Visual Mind Maps</h4>
                            <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-md mx-auto">
                              Transform your document into an interactive mind map to visualize concepts, relationships, and key ideas
                            </p>
                            <Button 
                              className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                              onClick={() => handleAnalyze('mind_map')}
                              disabled={!currentStudySet}
                            >
                              <Wand2 className="w-4 h-4 mr-2" />
                              Generate Mind Map
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>
                </div>
              </Tabs>

              {/* Chat Area */}
              <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                {/* Chat Messages */}
                {conversationMessages && conversationMessages.length > 0 && (
                  <div className="max-h-60 overflow-y-auto p-4 space-y-3 border-b border-gray-200 dark:border-gray-700">
                    {conversationMessages.map((message: any) => (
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
                    {sendMessageMutation.isPending && (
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
                      placeholder="Ask me anything about your document..."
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
            </>
          )}
        </div>
      </Layout>
      
      <BottomNavigation />
    </div>
  );
}
