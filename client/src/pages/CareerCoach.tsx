import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  Upload, 
  FileText, 
  TrendingUp, 
  DollarSign, 
  Building2, 
  Users, 
  BarChart3, 
  Search, 
  Calendar, 
  Target,
  UserCheck,
  GraduationCap,
  Route,
  Wand2,
  Crown
} from 'lucide-react';
import type { Resume } from '@/../../shared/schema';

export default function CareerCoach() {
  const [activeTab, setActiveTab] = useState('analyze');
  const [selectedIndustry, setSelectedIndustry] = useState('technology');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [timeline, setTimeline] = useState('');
  const [focusArea, setFocusArea] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch resumes
  const { data: resumes, isLoading: resumesLoading } = useQuery({
    queryKey: ['/api/resumes'],
  });

  // Current resume (most recent)
  const currentResume = resumes?.[0];

  // Career plan query
  const { data: careerPlan } = useQuery({
    queryKey: ['/api/career/plan', currentResume?.id],
    enabled: !!currentResume,
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('resume', file);
      const response = await fetch('/api/resumes/upload', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/resumes'] });
      toast({ title: 'Resume uploaded successfully!' });
    },
    onError: () => {
      toast({ title: 'Upload failed', variant: 'destructive' });
    },
  });

  // Generate personalized career plan mutation
  const generateCareerPlanMutation = useMutation({
    mutationFn: async () => {
      if (!currentResume) throw new Error('No resume available');
      const response = await fetch('/api/career/generate-personalized-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeId: currentResume.id }),
      });
      if (!response.ok) throw new Error('Failed to generate career plan');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/career/plan'] });
      toast({ title: 'Personalized career plan generated!' });
    },
    onError: () => {
      toast({ title: 'Failed to generate career plan', variant: 'destructive' });
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  const generatePersonalizedCareerPlan = () => {
    if (currentResume) {
      generateCareerPlanMutation.mutate();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-purple-900/20">
      {/* Flowing background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-cyan-400/20 to-purple-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-purple-400/20 to-cyan-600/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-xl shadow-lg">
              <Crown className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-purple-600 bg-clip-text text-transparent">
              Career Coach
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            AI-powered career guidance with personalized analysis, job market insights, and strategic planning
          </p>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
            <TabsTrigger value="analyze" className="data-[state=active]:bg-cyan-100 dark:data-[state=active]:bg-cyan-900/30">
              Analyze
            </TabsTrigger>
            <TabsTrigger value="career-plan" className="data-[state=active]:bg-cyan-100 dark:data-[state=active]:bg-cyan-900/30">
              Career Plan
            </TabsTrigger>
            <TabsTrigger value="salary" className="data-[state=active]:bg-cyan-100 dark:data-[state=active]:bg-cyan-900/30">
              Salary
            </TabsTrigger>
            <TabsTrigger value="companies" className="data-[state=active]:bg-cyan-100 dark:data-[state=active]:bg-cyan-900/30">
              Companies
            </TabsTrigger>
            <TabsTrigger value="interview" className="data-[state=active]:bg-cyan-100 dark:data-[state=active]:bg-cyan-900/30">
              Interview
            </TabsTrigger>
          </TabsList>

          {/* Analyze Tab */}
          <TabsContent value="analyze" className="space-y-6 mt-0">
            <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Resume Analysis & Insights
                  </h3>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadMutation.isPending}
                    className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white border-0"
                  >
                    {uploadMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Resume
                      </>
                    )}
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                {currentResume ? (
                  <div className="space-y-6">
                    {/* Current Resume Info */}
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-lg border border-green-200/60 dark:border-green-700/60">
                      <h4 className="font-medium text-green-800 dark:text-green-200 mb-2">
                        Current Resume: {currentResume.filename}
                      </h4>
                      <p className="text-sm text-green-700 dark:text-green-300">
                        Uploaded: {new Date(currentResume.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>

                    {/* Analysis Results */}
                    {currentResume.analysis && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200/60 dark:border-blue-700/60">
                          <CardContent className="p-4">
                            <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Overall Score</h4>
                            <div className="flex items-center gap-3">
                              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                                {currentResume.analysis.overallScore}/100
                              </div>
                              <Progress value={currentResume.analysis.overallScore} className="flex-1" />
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200/60 dark:border-green-700/60">
                          <CardContent className="p-4">
                            <h4 className="font-semibold text-green-800 dark:text-green-200 mb-3">Key Strengths</h4>
                            <div className="space-y-1">
                              {currentResume.analysis.keyStrengths.slice(0, 3).map((strength, idx) => (
                                <Badge key={idx} className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 text-xs">
                                  {strength}
                                </Badge>
                              ))}
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border border-orange-200/60 dark:border-orange-700/60">
                          <CardContent className="p-4">
                            <h4 className="font-semibold text-orange-800 dark:text-orange-200 mb-3">Areas to Improve</h4>
                            <div className="space-y-1">
                              {currentResume.analysis.improvements.slice(0, 3).map((improvement, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {improvement}
                                </Badge>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                      Upload Your Resume
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 max-w-md mx-auto">
                      Get AI-powered analysis of your resume with personalized suggestions for improvement
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Career Plan Tab */}
          <TabsContent value="career-plan" className="space-y-6 mt-0">
            <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Comprehensive Career Development Plans
                  </h3>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
                    onClick={() => generatePersonalizedCareerPlan()}
                    disabled={!currentResume || generateCareerPlanMutation.isPending}
                  >
                    {generateCareerPlanMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cyan-600 mr-2"></div>
                        Analyzing Resume...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-4 h-4 mr-2" />
                        Generate Personalized Plan
                      </>
                    )}
                  </Button>
                </div>
                
                {careerPlan && careerPlan.isPersonalized ? (
                  <div className="space-y-8">
                    {careerPlan.currentProfile && (
                      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200/60 dark:border-blue-700/60">
                        <CardContent className="p-6">
                          <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-4 flex items-center gap-2">
                            <UserCheck className="w-5 h-5" />
                            Your Current Professional Profile
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <h5 className="font-medium text-gray-900 dark:text-white mb-2">Current Field & Role</h5>
                              <p className="text-sm text-gray-700 dark:text-gray-300 bg-white/60 dark:bg-gray-800/60 p-3 rounded">
                                {careerPlan.currentProfile.field || 'Analysis pending...'}
                              </p>
                            </div>
                            <div>
                              <h5 className="font-medium text-gray-900 dark:text-white mb-2">Career Stage</h5>
                              <p className="text-sm text-gray-700 dark:text-gray-300 bg-white/60 dark:bg-gray-800/60 p-3 rounded">
                                {careerPlan.currentProfile.stage || 'Assessment in progress...'}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                ) : (
                  <div className="text-center space-y-4 py-8">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Generate Your Personalized Career Plan
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 max-w-md mx-auto">
                      Upload your resume first to unlock a comprehensive, AI-powered career development roadmap tailored specifically to your experience and goals.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Salary Tab */}
          <TabsContent value="salary" className="space-y-6 mt-0">
            <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    Salary Insights & Market Data
                  </h3>
                  <div className="flex gap-2">
                    <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                      <SelectTrigger className="w-32">
                        <SelectValue placeholder="Industry" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="technology">Technology</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="healthcare">Healthcare</SelectItem>
                        <SelectItem value="marketing">Marketing</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm" className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30">
                      <Search className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="text-center py-8">
                  <p className="text-gray-600 dark:text-gray-300">
                    Salary insights feature coming soon
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Companies Tab */}
          <TabsContent value="companies" className="space-y-6 mt-0">
            <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <Building2 className="w-5 h-5" />
                  Company Research & Insights
                </h3>
                
                <div className="text-center py-8">
                  <p className="text-gray-600 dark:text-gray-300">
                    Company insights feature coming soon
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Interview Tab */}
          <TabsContent value="interview" className="space-y-6 mt-0">
            <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <Users className="w-5 h-5" />
                  Interview Preparation & Practice
                </h3>
                
                <div className="text-center py-8">
                  <p className="text-gray-600 dark:text-gray-300">
                    Interview preparation feature coming soon
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}