import { useState, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Layout } from "@/components/Layout";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Briefcase, Upload, Send, FileText, CheckCircle, AlertTriangle, Edit, MessageSquare } from "lucide-react";

export default function CareerCoach() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentResume, setCurrentResume] = useState<any>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [atsResults, setATSResults] = useState<any>(null);
  const [currentConversation, setCurrentConversation] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);

  // Mutations
  const uploadResumeMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('resume', file);
      
      const token = localStorage.getItem('auth_token');
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      
      const response = await fetch('/api/career/resume/upload', {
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
      // Ensure the resume has the extracted text
      const resumeWithContent = {
        ...data.resume,
        content: data.extractedText || data.resume.content
      };
      setCurrentResume(resumeWithContent);
      setSelectedFile(null);
      toast({
        title: "Resume uploaded successfully", 
        description: `Content extracted: ${data.extractedText?.length || 0} characters`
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

  const analyzeResumeMutation = useMutation({
    mutationFn: async ({ resumeId, content }: any) => {
      return apiRequest('/api/career/resume/analyze', {
        method: 'POST',
        body: JSON.stringify({
          resumeId,
          content
        })
      });
    },
    onSuccess: (data) => {
      setCurrentResume((prev: any) => ({ ...prev, analysis: data, score: data.score }));
      toast({
        title: "Analysis complete",
        description: "Your resume has been analyzed successfully."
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

  const atsCheckMutation = useMutation({
    mutationFn: async ({ resumeId, jobDescription }: any) => {
      return apiRequest('/api/career/ats-check', {
        method: 'POST',
        body: JSON.stringify({
          resumeId,
          jobDescription
        })
      });
    },
    onSuccess: (data) => {
      setATSResults(data);
      toast({
        title: "ATS analysis complete",
        description: `Your resume has a ${data.matchScore}% match with the job description.`
      });
    },
    onError: (error: Error) => {
      toast({
        title: "ATS check failed",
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
          brainType: 'career'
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

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      uploadResumeMutation.mutate(selectedFile);
    }
  };

  const handleAnalyzeResume = () => {
    if (currentResume) {
      analyzeResumeMutation.mutate({
        resumeId: currentResume.id,
        content: currentResume.content || currentResume.extractedText || "No content extracted"
      });
    }
  };

  const handleATSCheck = () => {
    if (currentResume && jobDescription.trim()) {
      atsCheckMutation.mutate({
        resumeId: currentResume.id,
        jobDescription: jobDescription.trim()
      });
    } else {
      toast({
        title: "Missing information",
        description: "Please upload a resume and paste a job description first.",
        variant: "destructive"
      });
    }
  };

  const handleSendMessage = () => {
    if (chatInput.trim()) {
      sendMessageMutation.mutate({
        message: chatInput,
        conversationId: 'mock-conversation-id'
      });
    }
  };

  const fetchMessagesMutation = useMutation({
    mutationFn: async (conversationId: string) => {
      return apiRequest(`/api/chat/messages/${conversationId}`);
    },
    onSuccess: (data) => {
      setMessages(data);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to load messages",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const createConversationMutation = useMutation({
    mutationFn: async ({ brainType, title, initialMessage, initialDisplayMessage }: any) => {
      return apiRequest('/api/chat/conversation', {
        method: 'POST',
        body: JSON.stringify({
          brainType,
          title,
          initialMessage,
          initialDisplayMessage
        })
      });
    },
    onSuccess: (data) => {
      setCurrentConversation(data);
      // Fetch messages for the new conversation
      fetchMessagesMutation.mutate(data.id);
      toast({
        title: "Chat started",
        description: "AI response generated!"
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to start chat",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleRewriteBullets = () => {
    if (!currentResume) {
      toast({
        title: "No resume uploaded",
        description: "Please upload a resume first to rewrite bullet points.",
        variant: "destructive"
      });
      return;
    }
    
    const resumeContent = currentResume.content || currentResume.extractedText || "";
    
    if (!resumeContent || resumeContent.length < 50) {
      toast({
        title: "Resume content missing",
        description: "Please re-upload your resume to extract the content properly.",
        variant: "destructive"
      });
      return;
    }
    
    const message = `Please help me rewrite the bullet points in my resume to make them more impactful and ATS-friendly. Focus on using action verbs, quantifying achievements, and making the language more compelling.

Here's my actual resume content:
${resumeContent}`;
    
    const displayMessage = "Please help me rewrite the bullet points in my resume to make them more impactful and ATS-friendly.";
    
    createConversationMutation.mutate({
      brainType: 'career',
      title: 'Resume Bullet Point Rewrite',
      initialMessage: message,
      initialDisplayMessage: displayMessage
    });
  };

  const handleInterviewPrep = () => {
    if (!currentResume) {
      toast({
        title: "No resume uploaded", 
        description: "Please upload a resume first to generate interview questions.",
        variant: "destructive"
      });
      return;
    }
    
    const resumeContent = currentResume.content || currentResume.extractedText || "";
    
    if (!resumeContent || resumeContent.length < 50) {
      toast({
        title: "Resume content missing",
        description: "Please re-upload your resume to extract the content properly.",
        variant: "destructive"
      });
      return;
    }
    
    const message = `Based on my resume, please generate 10 common interview questions I should prepare for, including both behavioral and technical questions relevant to my background and experience.

Here's my actual resume content:
${resumeContent}`;

    const displayMessage = "Based on my resume, please generate 10 common interview questions I should prepare for.";
    
    createConversationMutation.mutate({
      brainType: 'career',
      title: 'Interview Preparation',
      initialMessage: message,
      initialDisplayMessage: displayMessage
    });
  };

  return (
    <div className="flex-1 flex flex-col">
      <Layout 
        title="Career Coach"
        showBack={true}
        actions={
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadResumeMutation.isPending}
            data-testid="button-upload-resume"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload Resume
          </Button>
        }
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleFileSelect}
          className="hidden"
          data-testid="input-file-upload"
        />

        <div className="flex-1 flex flex-col">
          {/* File Selection/Upload */}
          {selectedFile && !currentResume && (
            <div className="bg-white dark:bg-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <FileText className="w-6 h-6 text-green-600 dark:text-green-400" />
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
                  disabled={uploadResumeMutation.isPending}
                  data-testid="button-confirm-upload"
                >
                  {uploadResumeMutation.isPending ? "Uploading..." : "Upload"}
                </Button>
              </div>
            </div>
          )}

          {/* Resume Score Card */}
          {currentResume && (
            <div className="bg-white dark:bg-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white" data-testid="text-current-resume">
                    {currentResume.fileName}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Uploaded • Ready for analysis
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-resume-score">
                    {currentResume.score ? `${currentResume.score}/10` : "—"}
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Resume Score</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex-1 p-6 space-y-6 overflow-auto">
            {currentResume ? (
              <>
                {/* Resume Analysis */}
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-900 dark:text-white">Resume Analysis</h3>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleAnalyzeResume}
                        disabled={analyzeResumeMutation.isPending}
                        data-testid="button-analyze-resume"
                      >
                        {analyzeResumeMutation.isPending ? "Analyzing..." : "Analyze"}
                      </Button>
                    </div>
                    
                    {currentResume.analysis ? (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">
                          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                            <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                          </div>
                          <h4 className="font-medium text-gray-900 dark:text-white text-sm">Strengths</h4>
                          <ul className="text-xs text-gray-600 dark:text-gray-400 mt-2 space-y-1">
                            {currentResume.analysis.strengths?.slice(0, 3).map((strength: string, index: number) => (
                              <li key={index} data-testid={`text-strength-${index}`}>• {strength}</li>
                            )) || <li>Click analyze to see strengths</li>}
                          </ul>
                        </div>
                        <div className="text-center">
                          <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                            <AlertTriangle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                          </div>
                          <h4 className="font-medium text-gray-900 dark:text-white text-sm">Improvements</h4>
                          <ul className="text-xs text-gray-600 dark:text-gray-400 mt-2 space-y-1">
                            {currentResume.analysis.suggestions?.slice(0, 3).map((suggestion: string, index: number) => (
                              <li key={index} data-testid={`text-suggestion-${index}`}>• {suggestion}</li>
                            )) || <li>Click analyze to see suggestions</li>}
                          </ul>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-gray-600 dark:text-gray-400" data-testid="text-analysis-placeholder">
                          Click "Analyze" to get detailed feedback on your resume.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Job Description Input */}
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-900 dark:text-white">Job Description</h3>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleATSCheck}
                        disabled={atsCheckMutation.isPending || !jobDescription.trim()}
                        data-testid="button-ats-check"
                      >
                        {atsCheckMutation.isPending ? "Analyzing..." : "ATS Check"}
                      </Button>
                    </div>
                    <Textarea
                      placeholder="Paste the job description here to perform an ATS compatibility check..."
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      rows={4}
                      data-testid="textarea-job-description"
                    />
                  </CardContent>
                </Card>

                {/* ATS Results */}
                {atsResults && (
                  <Card>
                    <CardContent className="p-6">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-4">ATS Compatibility</h3>
                      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                        <div className="flex items-center space-x-2 mb-3">
                          <div className={`w-3 h-3 rounded-full ${atsResults.matchScore >= 70 ? 'bg-green-500' : atsResults.matchScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                          <span className="font-medium text-gray-900 dark:text-white text-sm" data-testid="text-match-score">
                            {atsResults.matchScore}% Match
                          </span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Keywords matched</span>
                            <span className="text-gray-900 dark:text-white font-medium" data-testid="text-keyword-count">
                              {atsResults.matchedKeywords?.length || 0}/{(atsResults.matchedKeywords?.length || 0) + (atsResults.missingKeywords?.length || 0)}
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full" 
                              style={{ width: `${atsResults.matchScore}%` }}
                            ></div>
                          </div>
                        </div>
                        {atsResults.missingKeywords?.length > 0 && (
                          <div className="mt-4">
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Missing Keywords</h4>
                            <div className="flex flex-wrap gap-2">
                              {atsResults.missingKeywords.slice(0, 6).map((keyword: string, index: number) => (
                                <Badge key={index} variant="destructive" className="text-xs" data-testid={`badge-missing-keyword-${index}`}>
                                  {keyword}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Quick Actions */}
                <div className="grid grid-cols-2 gap-4">
                  <Card 
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={handleRewriteBullets}
                    data-testid="card-rewrite-bullets"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                          <Edit className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white text-sm" data-testid="text-rewrite-bullets">
                            Rewrite Bullets
                          </h4>
                          <p className="text-gray-500 dark:text-gray-400 text-xs">Improve impact & clarity</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card 
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={handleInterviewPrep}
                    data-testid="card-interview-prep"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                          <MessageSquare className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white text-sm" data-testid="text-interview-prep">
                            Interview Prep
                          </h4>
                          <p className="text-gray-500 dark:text-gray-400 text-xs">Generate practice questions</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            ) : (
              /* Empty State */
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center max-w-md">
                  <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Briefcase className="w-8 h-8 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2" data-testid="text-empty-state-title">
                    Upload Your Resume
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6" data-testid="text-empty-state-description">
                    Get started by uploading your resume to receive personalized feedback and ATS optimization suggestions.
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

          {/* Chat Messages */}
          {currentConversation && messages.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 p-4 max-h-96 overflow-y-auto">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">{currentConversation.title}</h3>
              <div className="space-y-4">
                {messages.map((message: any, index: number) => (
                  <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-3xl px-4 py-3 rounded-lg ${
                      message.role === 'user' 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700'
                    }`}>
                      <div className="whitespace-pre-wrap text-sm">{message.content}</div>
                    </div>
                  </div>
                ))}
                {(createConversationMutation.isPending || fetchMessagesMutation.isPending) && (
                  <div className="flex justify-start">
                    <div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 px-4 py-3 rounded-lg">
                      <div className="text-sm text-gray-500 dark:text-gray-400">AI is thinking...</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Chat Area */}
          {currentResume && (
            <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
              <div className="flex space-x-3">
                <Input
                  placeholder="How can I improve my resume?"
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
          )}
        </div>
      </Layout>
      
      <BottomNavigation />
    </div>
  );
}
