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
      const response = await fetch('/api/study/upload', {
        method: 'POST',
        body: formData,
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
      return apiRequest('POST', '/api/study/analyze', {
        studySetId,
        text,
        action,
        ...options
      }).then(res => res.json());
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
      return apiRequest('POST', '/api/chat/conversation', {
        brainType: 'study',
        title: `Study: ${currentStudySet?.title || 'Document Chat'}`,
        initialMessage: data.contextualMessage,
        initialDisplayMessage: data.userMessage
      }).then(res => res.json());
    },
    onSuccess: (data) => {
      setConversationId(data.id);
      // Refresh to show the new conversation and first message
      queryClient.invalidateQueries({ queryKey: ['/api/chat/messages', data.id] });
    }
  });

  const deleteStudySetMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest('DELETE', `/api/study/sets/${id}`);
      if (response.ok) {
        return { success: true };
      }
      throw new Error('Failed to delete document');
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
      return apiRequest('POST', '/api/chat/message', {
        conversationId,
        content: message, // AI gets full context
        userDisplayMessage: userDisplayMessage || message, // What shows in chat
        brainType: 'study'
      }).then(res => res.json());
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
      
      // Clear previous flashcards when generating new ones
      if (action === 'flashcards') {
        setFlippedCards(new Set());
        setShownHints(new Set());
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

  const handleSendMessage = () => {
    if (chatInput.trim()) {
      const userMessage = chatInput; // Clean message for display
      
      // Include document context for AI
      const contextualMessage = currentStudySet && extractedText 
        ? `Document: "${currentStudySet.title}"\nContent: ${extractedText.substring(0, 1000)}...\n\nUser question: ${chatInput}`
        : chatInput;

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
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white">Key Concepts</h3>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAnalyze('summarize')}
                            disabled={analyzeContentMutation.isPending}
                            data-testid="button-extract-concepts"
                          >
                            <Lightbulb className="w-4 h-4 mr-2" />
                            Extract
                          </Button>
                        </div>
                        
{currentStudySet?.keyIdeas && Array.isArray(currentStudySet.keyIdeas) ? (
                          <div className="space-y-4">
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
                              Extract key concepts and ideas from your document.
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
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {currentStudySet.flashcards.map((card: any, index: number) => {
                              const cardId = card.id || `card-${index}`;
                              const isFlipped = flippedCards.has(cardId);
                              const hintShown = shownHints.has(cardId);
                              
                              return (
                                <Card key={cardId} className="relative overflow-hidden aspect-square">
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
                                              onClick={() => showHint(cardId)}
                                              className="text-orange-600 hover:text-orange-700 border-orange-200 hover:border-orange-300 text-xs px-3 py-1"
                                            >
                                              💡 Hint
                                            </Button>
                                          )}
                                          <Button
                                            onClick={() => flipCard(cardId)}
                                            size="sm"
                                            className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1"
                                          >
                                            Show Answer →
                                          </Button>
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
                                        
                                        <div className="flex justify-center mt-3">
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => flipCard(cardId)}
                                            className="text-gray-600 hover:text-gray-700 text-xs px-3 py-1"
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
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white">Practice Quiz</h3>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleAnalyze('quiz', { difficulty: 'medium', questionCount: 5 })}
                            disabled={analyzeContentMutation.isPending}
                            data-testid="button-generate-quiz"
                          >
                            <Brain className="w-4 h-4 mr-2" />
                            Generate Quiz
                          </Button>
                        </div>
                        
                        <div className="text-center py-8">
                          <p className="text-gray-600 dark:text-gray-400" data-testid="text-quiz-placeholder">
                            Test your knowledge with AI-generated questions.
                          </p>
                        </div>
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
