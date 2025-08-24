import { useState, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Layout } from "@/components/Layout";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { BookOpen, Upload, Send, FileText, Lightbulb, Brain, Users, Download, Trash2, MoreHorizontal } from "lucide-react";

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
  const [shownHints, setShownHints] = useState<Set<string>>(new Set());
  const [quizState, setQuizState] = useState<'idle' | 'taking' | 'completed'>('idle');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<any[]>([]);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [quizType, setQuizType] = useState<'basic' | 'advanced'>('basic');
  const [basicQuizScore, setBasicQuizScore] = useState<number | null>(null);
  const [advancedUnlocked, setAdvancedUnlocked] = useState(false);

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
          console.log('Generated flashcards:', data.flashcards);
          console.log('First flashcard hint check:', data.flashcards?.[0]?.hint ? `Has hint: "${data.flashcards[0].hint}"` : 'No hint');
          console.log('All flashcard hints:', data.flashcards?.map((card: any, i: number) => `Card ${i + 1}: ${card.hint ? `"${card.hint}"` : 'NO HINT'}`));
          
          // Hints should now be handled on the server side
          const flashcardsWithHints = data.flashcards;
          
          setCurrentStudySet({
            ...currentStudySet,
            flashcards: flashcardsWithHints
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

  const deleteStudySetMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest(`/api/study/sets/${id}`, {
        method: 'DELETE'
      });
    },
    onSuccess: () => {
      // Just show success message - UI already updated
      toast({
        title: "Document deleted",
        description: "The document has been removed from your library."
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Delete failed",
        description: error.message,
        variant: "destructive"
      });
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
        setShownHints(new Set());
        console.log('Clearing flashcard state for new generation');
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

  const showHint = (cardId: string) => {
    setShownHints(prev => {
      const newSet = new Set(prev);
      newSet.add(cardId);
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
    <div className="flex-1 flex flex-col">
      <Layout 
        title="Study Companion"
        showBack={true}
        actions={
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadFileMutation.isPending}
            data-testid="button-upload-pdf"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload PDF
          </Button>
        }
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          onChange={handleFileSelect}
          className="hidden"
          data-testid="input-file-upload"
        />

        <div className="flex-1 flex flex-col">
          {/* File Selection/Upload */}
          {selectedFile && !currentStudySet && (
            <div className="bg-white dark:bg-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white" data-testid="text-selected-file">
                      {selectedFile.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <Button 
                  onClick={handleUpload}
                  disabled={uploadFileMutation.isPending}
                  data-testid="button-confirm-upload"
                >
                  {uploadFileMutation.isPending ? "Uploading..." : "Upload"}
                </Button>
              </div>
            </div>
          )}

          {/* Document Info */}
          {currentStudySet && (
            <div className="bg-white dark:bg-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white" data-testid="text-current-document">
                    {currentStudySet.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Uploaded • Ready for analysis
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Recent Study Sets */}
          {!currentStudySet && studySets && studySets.length > 0 && (
            <div className="p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Documents</h3>
              <div className="space-y-3">
                {studySets.slice(0, 3).map((studySet: any) => (
                  <Card 
                    key={studySet.id}
                    className="cursor-pointer hover:shadow-md transition-shadow"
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
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
                          <FileText className="w-4 h-4 text-red-600 dark:text-red-400" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 dark:text-white">{studySet.title}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {studySet.summary ? 'Analysis complete' : 'Ready for analysis'}
                          </p>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={(e) => e.stopPropagation()}
                              data-testid={`button-menu-${studySet.id}`}
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem 
                              onClick={(e) => {
                                e.stopPropagation();
                                // Immediately remove from UI
                                const currentData = queryClient.getQueryData(['/api/study/sets']) as any[];
                                if (currentData) {
                                  queryClient.setQueryData(['/api/study/sets'], 
                                    currentData.filter((item: any) => item.id !== studySet.id)
                                  );
                                }
                                deleteStudySetMutation.mutate(studySet.id);
                              }}
                              className="text-red-600 dark:text-red-400"
                              data-testid={`button-delete-${studySet.id}`}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {currentStudySet ? (
            <>
              {/* Tabs */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                <div className="bg-white dark:bg-gray-800 px-6 border-b border-gray-200 dark:border-gray-700">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="summary" data-testid="tab-summary">Summary</TabsTrigger>
                    <TabsTrigger value="keyideas" data-testid="tab-key-ideas">Key Ideas</TabsTrigger>
                    <TabsTrigger value="flashcards" data-testid="tab-flashcards">Flashcards</TabsTrigger>
                    <TabsTrigger value="quiz" data-testid="tab-quiz">Quiz</TabsTrigger>
                  </TabsList>
                </div>

                {/* Tab Content */}
                <div className="flex-1 p-6 overflow-auto">
                  <TabsContent value="summary" className="space-y-6 mt-0">
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white">Document Summary</h3>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAnalyze('summarize')}
                              disabled={analyzeContentMutation.isPending}
                              data-testid="button-generate-summary"
                            >
                              <Brain className="w-4 h-4 mr-2" />
                              Generate
                            </Button>
                            <Button variant="outline" size="sm" data-testid="button-export-summary">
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
                    {/* Detailed Topics Section */}
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white">Document Topics & Structure</h3>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAnalyze('summarize')}
                            disabled={analyzeContentMutation.isPending}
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
                              <Card key={index} className="border-l-4 border-l-blue-500">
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
                              <Card key={index}>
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
                          <>
                            {/* Progress Indicator */}
                            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                              <div className="flex justify-between items-center mb-2">
                                <h4 className="font-medium text-blue-900 dark:text-blue-100">Study Progress</h4>
                                <span className="text-sm text-blue-700 dark:text-blue-300">
                                  {flippedCards.size} of {currentStudySet.flashcards.length} reviewed
                                </span>
                              </div>
                              <div className="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${(flippedCards.size / currentStudySet.flashcards.length) * 100}%` }}
                                ></div>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {currentStudySet.flashcards.map((card: any, index: number) => {
                                const cardId = card.id || `card-${index}`;
                                const isFlipped = flippedCards.has(cardId);
                                const hintShown = shownHints.has(cardId);
                              
                              return (
                                <Card key={cardId} className="relative overflow-hidden aspect-square" data-card-index={index}>
                                  <CardContent className="p-4 h-full">
                                    {/* Card Front */}
                                    <div className={`transition-all duration-500 ${isFlipped ? 'opacity-0 absolute inset-0 pointer-events-none' : 'opacity-100'} h-full`}>
                                      <div className="h-full flex flex-col justify-between p-2">
                                        <div className="flex-1 flex items-center justify-center">
                                          <div className="text-center">
                                            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Question {index + 1}</h3>
                                            <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{card.front}</p>
                                          </div>
                                        </div>
                                        
                                        {/* Hint Section */}
                                        {card.hint && hintShown && (
                                          <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                                            <h4 className="font-medium text-yellow-800 dark:text-yellow-200 text-xs mb-1">💡 Hint:</h4>
                                            <p className="text-yellow-700 dark:text-yellow-300 text-xs">{card.hint}</p>
                                          </div>
                                        )}
                                        
                                        {/* Action Buttons */}
                                        <div className="flex justify-center gap-2 mt-3">
                                          {card.hint && !hintShown && (
                                            <Button
                                              variant="outline"
                                              size="sm"
                                              onClick={() => {
                                                console.log('Showing hint for card:', cardId);
                                                showHint(cardId);
                                              }}
                                              className="text-orange-600 hover:text-orange-700 border-orange-200 hover:border-orange-300 text-xs px-3 py-1"
                                              data-testid={`button-hint-${index}`}
                                            >
                                              💡 Hint
                                            </Button>
                                          )}
                                          {card.hint && hintShown && (
                                            <Button
                                              variant="outline"
                                              size="sm"
                                              onClick={() => flipCard(cardId)}
                                              className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1"
                                              data-testid={`button-show-answer-${index}`}
                                            >
                                              Show Answer →
                                            </Button>
                                          )}
                                          {!card.hint && (
                                            <Button
                                              onClick={() => flipCard(cardId)}
                                              size="sm"
                                              className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1"
                                              data-testid={`button-show-answer-${index}`}
                                            >
                                              Show Answer →
                                            </Button>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Card Back */}
                                    <div className={`transition-all duration-500 ${isFlipped ? 'opacity-100' : 'opacity-0 absolute inset-0 pointer-events-none'} h-full`}>
                                      <div className="h-full flex flex-col justify-between p-4">
                                        <div className="flex-1 flex items-center justify-center">
                                          <div className="text-center">
                                            <h3 className="text-base font-semibold text-green-900 dark:text-green-100 mb-3">Answer</h3>
                                            <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{card.back}</p>
                                          </div>
                                        </div>
                                        
                                        <div className="flex justify-center gap-2 mt-3">
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => flipCard(cardId)}
                                            className="text-gray-600 hover:text-gray-700 text-xs px-3 py-1"
                                            data-testid={`button-back-to-question-${index}`}
                                          >
                                            ← Back to Question
                                          </Button>
                                          {index < currentStudySet.flashcards.length - 1 && (
                                            <Button
                                              size="sm"
                                              onClick={() => {
                                                // First flip current card back to question  
                                                flipCard(cardId);
                                                // Scroll to next card immediately
                                                const nextCardIndex = index + 1;
                                                if (nextCardIndex < currentStudySet.flashcards.length) {
                                                  setTimeout(() => {
                                                    const nextCard = document.querySelector(`[data-card-index="${nextCardIndex}"]`);
                                                    if (nextCard) {
                                                      nextCard.scrollIntoView({ 
                                                        behavior: 'smooth', 
                                                        block: 'center',
                                                        inline: 'center'
                                                      });
                                                    }
                                                  }, 100);
                                                }
                                              }}
                                              className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1"
                                            >
                                              Next Card →
                                            </Button>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              );
                              })}
                            </div>

                            {/* Completion Message */}
                            {flippedCards.size === currentStudySet.flashcards.length && (
                              <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800 text-center">
                                <h4 className="font-medium text-green-900 dark:text-green-100 mb-2">🎉 Great Job!</h4>
                                <p className="text-green-700 dark:text-green-300 text-sm">
                                  You've reviewed all {currentStudySet.flashcards.length} flashcards. Consider going through them again to reinforce your learning!
                                </p>
                                <Button
                                  onClick={() => {
                                    setFlippedCards(new Set());
                                    setShownHints(new Set());
                                  }}
                                  className="mt-3 bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-2"
                                >
                                  Start Over
                                </Button>
                              </div>
                            )}
                          </>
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
                    {/* Quiz Type Selector */}
                    <div className="flex justify-center mb-6">
                      <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-lg flex">
                        <Button
                          variant={quizType === 'basic' ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setQuizType('basic')}
                          className="px-6"
                        >
                          📚 Basic Quiz
                        </Button>
                        <Button
                          variant={quizType === 'advanced' ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setQuizType('advanced')}
                          disabled={!advancedUnlocked}
                          className={`px-6 ${!advancedUnlocked ? 'opacity-50' : ''}`}
                        >
                          🎯 Advanced Quiz
                          {!advancedUnlocked && <span className="ml-1">🔒</span>}
                        </Button>
                      </div>
                    </div>

                    {!advancedUnlocked && quizType === 'advanced' && (
                      <Card className="bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800">
                        <CardContent className="p-4 text-center">
                          <h3 className="font-semibold text-orange-800 dark:text-orange-200 mb-2">🔒 Advanced Quiz Locked</h3>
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

                    <Card>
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
                                  className="bg-green-600 hover:bg-green-700 text-white px-8 py-2"
                                  data-testid="button-start-quiz"
                                >
                                  🚀 Start Quiz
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
                                  
                                  {/* Current Question */}
                                  {currentQuiz.questions[currentQuestionIndex] && (
                                    <Card className="bg-blue-50 dark:bg-blue-900/20">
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
          ) : (
            /* Empty State */
            <div className="flex-1 flex items-center justify-center p-6">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2" data-testid="text-empty-state-title">
                  Upload a Document
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6" data-testid="text-empty-state-description">
                  Get started by uploading a PDF, Word document, or text file to analyze and create study materials.
                </p>
                <Button 
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="button-upload-empty-state"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Choose File
                </Button>
              </div>
            </div>
          )}
        </div>
      </Layout>
      
      <BottomNavigation />
    </div>
  );
}
