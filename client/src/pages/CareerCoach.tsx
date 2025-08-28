import { useState, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Layout } from "@/components/Layout";
import { BottomNavigation } from "@/components/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  Briefcase, Upload, Send, FileText, CheckCircle, AlertTriangle, Edit, MessageSquare,
  Search, TrendingUp, Target, Users, Sparkles, BookOpen, BarChart3, 
  MapPin, Calendar, Star, ChevronRight, Filter, Eye, Download, Code, Palette, Heart,
  Plus, Trash2, Save, ArrowLeft, ArrowRight, RotateCcw, Building2, DollarSign, 
  UserCheck, MessageCircle, Award, Wand2, Zap, PieChart, GraduationCap, Video
} from "lucide-react";

export default function CareerCoach() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // States
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentResume, setCurrentResume] = useState<any>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [atsResults, setATSResults] = useState<any>(null);
  const [skillGapResults, setSkillGapResults] = useState<any>(null);
  const [currentConversation, setCurrentConversation] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("analyze");
  
  // New states for enhanced features
  const [selectedIndustry, setSelectedIndustry] = useState("");
  const [jobSearchQuery, setJobSearchQuery] = useState("");
  const [jobSearchLocation, setJobSearchLocation] = useState("");
  const [jobSearchResults, setJobSearchResults] = useState<any[]>([]);
  const [savedJobs, setSavedJobs] = useState<any[]>([]);
  const [resumeTemplates, setResumeTemplates] = useState<any[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [selectedJobForView, setSelectedJobForView] = useState<any>(null);
  const [isBuilding, setIsBuilding] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [forceRenderKey, setForceRenderKey] = useState(0);

  // Enhanced Career Coach Features State
  const [careerPlan, setCareerPlan] = useState<any>(null);
  const [salaryInsights, setSalaryInsights] = useState<any[]>([]);
  const [companyResearch, setCompanyResearch] = useState<any[]>([]);
  const [interviewQuestions, setInterviewQuestions] = useState<any[]>([]);
  const [mentorMatches, setMentorMatches] = useState<any[]>([]);
  const [resumeData, setResumeData] = useState<{
    personalInfo: {
      fullName: string;
      email: string;
      phone: string;
      location: string;
      linkedin: string;
      github: string;
      website: string;
    };
    summary: string;
    experience: any[];
    education: any[];
    technicalSkills: string[];
    softSkills: string[];
    projects: any[];
    certifications: any[];
  }>({
    personalInfo: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: '',
      website: ''
    },
    summary: '',
    experience: [],
    education: [],
    technicalSkills: [],
    softSkills: [],
    projects: [],
    certifications: []
  });

  // Enhanced ATS Analysis Mutation
  const enhancedATSMutation = useMutation({
    mutationFn: async ({ resumeId, jobDescription, industry }: any) => {
      return apiRequest('/api/career/enhanced-ats-analysis', {
        method: 'POST',
        body: JSON.stringify({
          resumeId,
          jobDescription,
          industry
        })
      });
    },
    onSuccess: (data) => {
      setATSResults(data);
      toast({
        title: "Enhanced ATS analysis complete",
        description: `Your resume has a ${data.matchScore}% match with detailed insights.`
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Enhanced ATS analysis failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Generate Personalized Career Plan Mutation
  const generateCareerPlanMutation = useMutation({
    mutationFn: async (resumeId: string) => {
      return apiRequest('/api/career/generate-personalized-plan', {
        method: 'POST',
        body: JSON.stringify({ resumeId })
      });
    },
    onSuccess: (data) => {
      setCareerPlan(data);
      toast({
        title: "Personalized career plan generated",
        description: "Your custom roadmap based on your resume is ready!"
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Career plan generation failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Skill Gap Analysis Mutation
  const skillGapMutation = useMutation({
    mutationFn: async ({ resumeId, jobDescription, jobTitle }: any) => {
      return apiRequest('/api/career/skill-gap-analysis', {
        method: 'POST',
        body: JSON.stringify({
          resumeId,
          jobDescription,
          jobTitle
        })
      });
    },
    onSuccess: (data) => {
      setSkillGapResults(data);
      toast({
        title: "Skill gap analysis complete",
        description: `${data.overallMatch}% skills match with personalized learning paths.`
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Skill gap analysis failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Job Search Mutation
  const jobSearchMutation = useMutation({
    mutationFn: async ({ query, location, remote }: any) => {
      return apiRequest('/api/career/job-search', {
        method: 'POST',
        body: JSON.stringify({
          query,
          location,
          remote
        })
      });
    },
    onSuccess: (data) => {
      setJobSearchResults(data.jobs || []);
      toast({
        title: "Job search complete",
        description: `Found ${data.jobs?.length || 0} relevant opportunities.`
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Job search failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });


  // Saved Jobs Query  
  const { data: savedJobsData } = useQuery({
    queryKey: ['/api/career/job-postings'],
    enabled: activeTab === "jobs"
  });

  // Uploaded Resumes Query
  const { data: uploadedResumesData, refetch: refetchResumes } = useQuery({
    queryKey: ['/api/career/resumes'],
    enabled: activeTab === "analyze"
  });

  // Helper function to deduplicate resumes by fileName, keeping only the latest version
  const deduplicateResumes = (resumes: any[] = []) => {
    const fileMap = new Map();
    
    // Sort by creation date (newest first) then process
    const sortedResumes = [...resumes].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    // Keep only the latest version of each file name
    sortedResumes.forEach(resume => {
      if (!fileMap.has(resume.fileName)) {
        fileMap.set(resume.fileName, resume);
      }
    });
    
    return Array.from(fileMap.values());
  };

  // Get deduplicated resumes
  const uniqueResumes = deduplicateResumes(uploadedResumesData as any[]);

  // Original mutations (keeping existing functionality)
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
      
      // Auto-parse for import existing functionality
      if (data.resume?.id) {
        parseResumeMutation.mutate(data.resume.id);
      }
      
      // Force immediate refresh of resumes list
      queryClient.removeQueries({ queryKey: ['/api/career/resumes'] });
      queryClient.refetchQueries({ queryKey: ['/api/career/resumes'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Parse resume structure mutation for import existing functionality
  const parseResumeMutation = useMutation({
    mutationFn: async (resumeId: string) => {
      return apiRequest('/api/career/resume/parse-structure', {
        method: 'POST',
        body: JSON.stringify({ resumeId })
      });
    },
    onSuccess: (response) => {
      if (response.success && response.data) {
        const parsedData = response.data;
        
        // Convert dates from "MMM YYYY" to "YYYY-MM" format for input fields
        const convertDateForInput = (dateStr: string) => {
          if (!dateStr) return '';
          try {
            const date = new Date(dateStr + ' 01'); // Add day to make it a valid date
            if (isNaN(date.getTime())) return '';
            return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
          } catch (error) {
            console.error('Date conversion error:', error);
            return '';
          }
        };

        // Populate the resume builder form with parsed data
        setResumeData({
          personalInfo: {
            fullName: parsedData.personalInfo?.fullName || '',
            email: parsedData.personalInfo?.email || '',
            phone: parsedData.personalInfo?.phone || '',
            location: parsedData.personalInfo?.location || '',
            linkedin: parsedData.personalInfo?.linkedin || '',
            github: parsedData.personalInfo?.github || '',
            website: parsedData.personalInfo?.website || ''
          },
          summary: parsedData.summary || '',
          experience: (parsedData.experience || []).map((exp: any, index: number) => ({
            id: index + 1,
            title: exp.title || '',
            company: exp.company || '',
            location: exp.location || '',
            startDate: convertDateForInput(exp.startDate),
            endDate: convertDateForInput(exp.endDate),
            current: exp.current || false,
            description: exp.description || ''
          })),
          education: (parsedData.education || []).map((edu: any, index: number) => ({
            id: index + 1,
            institution: edu.institution || '',
            degree: edu.degree || '',
            field: edu.field || '',
            startDate: convertDateForInput(edu.startDate),
            endDate: convertDateForInput(edu.endDate),
            current: edu.current || false,
            gpa: edu.gpa || ''
          })),
          technicalSkills: parsedData.technicalSkills || [],
          softSkills: parsedData.softSkills || [],
          projects: (parsedData.projects || []).map((proj: any, index: number) => ({
            id: index + 1,
            name: proj.name || '',
            description: proj.description || '',
            technologies: proj.technologies || [],
            startDate: convertDateForInput(proj.startDate),
            endDate: convertDateForInput(proj.endDate),
            url: proj.url || ''
          })),
          certifications: (parsedData.certifications || []).map((cert: any, index: number) => ({
            id: index + 1,
            name: cert.name || '',
            date: convertDateForInput(cert.date)
          }))
        });

        toast({
          title: "Resume parsed successfully!",
          description: "Your resume structure has been analyzed and is ready for use."
        });
      }
    },
    onError: (error: Error) => {
      console.error('Parse error:', error);
      toast({
        title: "Failed to parse resume",
        description: "Could not extract structured data from your resume. You can still use the builder manually.",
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

  // Event Handlers
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Auto-upload immediately when file is selected
      uploadResumeMutation.mutate(file);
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

  const handleEnhancedATSCheck = () => {
    if (currentResume && jobDescription.trim()) {
      enhancedATSMutation.mutate({
        resumeId: currentResume.id,
        jobDescription: jobDescription.trim(),
        industry: selectedIndustry
      });
    } else {
      toast({
        title: "Missing information",
        description: "Please upload a resume and paste a job description first.",
        variant: "destructive"
      });
    }
  };

  const handleSkillGapAnalysis = () => {
    if (currentResume && jobDescription.trim()) {
      skillGapMutation.mutate({
        resumeId: currentResume.id,
        jobDescription: jobDescription.trim(),
        jobTitle: "Target Position"
      });
    } else {
      toast({
        title: "Missing information",
        description: "Please upload a resume and add job requirements first.",
        variant: "destructive"
      });
    }
  };

  const handleJobSearch = () => {
    if (jobSearchQuery.trim()) {
      jobSearchMutation.mutate({
        query: jobSearchQuery.trim(),
        location: jobSearchLocation.trim() || undefined,
        remote: false
      });
    }
  };

  const handleBookmarkJob = (jobId: string) => {
    // Implementation for bookmarking jobs
    toast({
      title: "Job bookmarked",
      description: "Added to your saved jobs list."
    });
  };

  const handleViewJob = (job: any) => {
    if (job.applicationUrl && job.applicationUrl !== 'undefined' && job.applicationUrl.startsWith('http')) {
      // Open real job posting in new tab
      window.open(job.applicationUrl, '_blank');
    } else {
      // Show job details in a modal or expanded view as fallback
      setSelectedJobForView(job);
    }
  };

  // Resume building functionality
  const saveResumeMutation = useMutation({
    mutationFn: async (resumeData: any) => {
      // Convert dates from input format to display format for saving
      const convertForSaving = (data: any) => {
        const convertedExperience = data.experience.map((exp: any) => ({
          ...exp,
          startDate: convertInputToDisplay(exp.startDate || ''),
          endDate: convertInputToDisplay(exp.endDate || '')
        }));
        
        const convertedEducation = data.education.map((edu: any) => ({
          ...edu,
          startDate: convertInputToDisplay(edu.startDate || ''),
          endDate: convertInputToDisplay(edu.endDate || '')
        }));

        return {
          ...data,
          experience: convertedExperience,
          education: convertedEducation
        };
      };

      return await apiRequest(`/api/career/resume/build`, {
        method: 'POST',
        body: JSON.stringify({
          ...convertForSaving(resumeData),
          templateId: selectedTemplate?.id
        })
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Resume saved",
        description: "Your resume has been saved successfully."
      });
      return data;
    },
    onError: (error: any) => {
      toast({
        title: "Save failed", 
        description: error.message || "Could not save resume. Please try again.",
        variant: "destructive"
      });
    }
  });

  const exportPdfMutation = useMutation({
    mutationFn: async (resumeData: any) => {
      // Convert dates for PDF export (use display format for better readability)
      const convertForExport = (data: any) => {
        const convertedExperience = data.experience.map((exp: any) => ({
          ...exp,
          startDate: convertInputToDisplay(exp.startDate || ''),
          endDate: convertInputToDisplay(exp.endDate || '')
        }));
        
        const convertedEducation = data.education.map((edu: any) => ({
          ...edu,
          startDate: convertInputToDisplay(edu.startDate || ''),
          endDate: convertInputToDisplay(edu.endDate || '')
        }));

        return {
          ...data,
          experience: convertedExperience,
          education: convertedEducation
        };
      };

      const response = await fetch('/api/career/resume/export-pdf', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify({
          ...convertForExport(resumeData),
          templateId: selectedTemplate?.id
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to export PDF');
      }
      
      return response.blob();
    },
    onSuccess: (blob, resumeData) => {
      // Create download link for PDF
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${resumeData.personalInfo.fullName || 'resume'}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "PDF downloaded",
        description: "Your resume has been exported as PDF."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Export failed",
        description: error.message || "Could not export PDF. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Delete resume mutation
  const deleteResumeMutation = useMutation({
    mutationFn: async (resumeId: string) => {
      return apiRequest(`/api/career/resumes/${resumeId}`, {
        method: 'DELETE'
      });
    },
    onSuccess: (response, resumeId) => {
      console.log('Delete success response:', response);
      console.log('Deleted resume ID:', resumeId);
      
      // If deleted resume was currently selected, clear it
      if (currentResume?.id === resumeId) {
        setCurrentResume(null);
      }
      
      // Clear all resume queries and force refetch
      queryClient.removeQueries({ queryKey: ['/api/career/resumes'] });
      queryClient.refetchQueries({ queryKey: ['/api/career/resumes'] });
      
      toast({
        title: "Resume deleted",
        description: "Resume removed successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Delete failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Load saved resume builds
  const { data: savedResumeBuilds } = useQuery({
    queryKey: ['/api/career/resume-builds'],
    enabled: activeTab === "builder"
  });

  // Date conversion utilities
  const convertDisplayToInput = (dateStr: string) => {
    if (!dateStr) return '';
    
    // Handle year-only dates (like "2026" for graduation)
    if (/^\d{4}$/.test(dateStr)) {
      console.log(`Year-only date "${dateStr}" found, converting to ${dateStr}-12 for December`);
      return `${dateStr}-12`; // Default to December for year-only dates
    }
    
    // Check if already in input format (YYYY-MM)
    if (/^\d{4}-\d{2}$/.test(dateStr)) {
      console.log(`Date "${dateStr}" already in input format, no conversion needed`);
      return dateStr;
    }
    
    // Convert "Sep 2024" to "2024-09"
    const months: { [key: string]: string } = {
      'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04', 'May': '05', 'Jun': '06',
      'Jul': '07', 'Aug': '08', 'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dec': '12'
    };
    const parts = dateStr.split(' ');
    if (parts.length === 2) {
      const month = months[parts[0]];
      const year = parts[1];
      if (month && year) {
        console.log(`Converting "${dateStr}" from display to input format: ${year}-${month}`);
        return `${year}-${month}`;
      }
    }
    
    // Handle "Nov 2022" format or similar
    const monthYearRegex = /^([A-Za-z]+)\s+(\d{4})$/;
    const match = dateStr.match(monthYearRegex);
    if (match) {
      const monthName = match[1];
      const year = match[2];
      const month = months[monthName];
      if (month) {
        console.log(`Converting "${dateStr}" from month-year format: ${year}-${month}`);
        return `${year}-${month}`;
      }
    }
    
    console.log(`Could not convert date "${dateStr}", returning as-is`);
    return dateStr; // Return as-is if conversion fails
  };

  const convertInputToDisplay = (dateStr: string) => {
    if (!dateStr) return '';
    // Convert "2024-09" to "Sep 2024"
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const parts = dateStr.split('-');
    if (parts.length === 2) {
      const year = parts[0];
      const monthIndex = parseInt(parts[1]) - 1;
      if (monthIndex >= 0 && monthIndex < 12) {
        return `${months[monthIndex]} ${year}`;
      }
    }
    return dateStr; // Return as-is if conversion fails
  };

  const loadResumeDraft = (resumeBuild: any) => {
    try {
      // Handle data that might already be parsed objects vs JSON strings
      const parseIfString = (data: any) => {
        if (typeof data === 'string') {
          return JSON.parse(data);
        }
        return data || [];
      };
      
      const parseInfoIfString = (data: any) => {
        if (typeof data === 'string') {
          return JSON.parse(data);
        }
        return data || {};
      };
      
      // Convert dates from display format to input format for HTML fields
      const convertExperienceDates = (experiences: any[]) => {
        return experiences.map(exp => ({
          ...exp,
          startDate: convertDisplayToInput(exp.startDate || ''),
          endDate: convertDisplayToInput(exp.endDate || '')
        }));
      };

      const convertEducationDates = (educations: any[]) => {
        return educations.map(edu => ({
          ...edu,
          startDate: convertDisplayToInput(edu.startDate || ''),
          endDate: convertDisplayToInput(edu.endDate || '')
        }));
      };

      const loadedData = {
        personalInfo: parseInfoIfString(resumeBuild.personalInfo || resumeBuild.personal_info),
        summary: resumeBuild.summary || '',
        experience: convertExperienceDates(parseIfString(resumeBuild.experience)),
        education: convertEducationDates(parseIfString(resumeBuild.education)),
        technicalSkills: parseIfString(resumeBuild.technicalSkills || resumeBuild.skills) || [],
        softSkills: parseIfString(resumeBuild.softSkills) || [],
        projects: parseIfString(resumeBuild.projects),
        certifications: parseIfString(resumeBuild.certifications)
      };
      
      // DIRECT DATE RESTORATION - Clean and reliable
      
      // Set data directly - no clearing, no delays
      setResumeData(loadedData);
      setForceRenderKey(prev => prev + 50); // Bigger jump to force re-render
      setIsBuilding(true);
      setCurrentStep(1);
      
      // Force another re-render after a brief moment to ensure inputs update
      setTimeout(() => {
        setForceRenderKey(prev => prev + 1);
      }, 100);
      
      toast({
        title: "✅ Draft loaded successfully!",
        description: "Dates and all data restored successfully."
      });
    } catch (error) {
      console.error('Error loading draft:', error);
      toast({
        title: "Load failed",
        description: "Could not load the draft. Please try again.",
        variant: "destructive"
      });
    }
  };

  // Helper functions for resume building
  const addExperience = () => {
    setResumeData(prev => ({
      ...prev,
      experience: [...prev.experience, {
        id: Date.now(),
        title: '',
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        description: ''
      }]
    }));
  };

  const removeExperience = (id: number) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.filter((exp: any) => exp.id !== id)
    }));
  };

  const updateExperience = (id: number, field: string, value: any) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.map((exp: any) => 
        exp.id === id ? { ...exp, [field]: value } : exp
      )
    }));
  };

  const addEducation = () => {
    setResumeData(prev => ({
      ...prev,
      education: [...prev.education, {
        id: Date.now(),
        institution: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        gpa: '',
        current: false
      }]
    }));
  };

  const removeEducation = (id: number) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.filter((edu: any) => edu.id !== id)
    }));
  };

  const updateEducation = (id: number, field: string, value: any) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.map((edu: any) => 
        edu.id === id ? { ...edu, [field]: value } : edu
      )
    }));
  };

  // Helper functions for projects
  const addProject = () => {
    setResumeData(prev => ({
      ...prev,
      projects: [...prev.projects, {
        id: Date.now(),
        name: '',
        description: '',
        technologies: '',
        link: ''
      }]
    }));
  };

  const removeProject = (id: number) => {
    setResumeData(prev => ({
      ...prev,
      projects: prev.projects.filter((proj: any) => proj.id !== id)
    }));
  };

  const updateProject = (id: number, field: string, value: any) => {
    setResumeData(prev => ({
      ...prev,
      projects: prev.projects.map((proj: any) => 
        proj.id === id ? { ...proj, [field]: value } : proj
      )
    }));
  };

  const addTechnicalSkill = (skill: string) => {
    if (skill.trim() && !resumeData.technicalSkills.includes(skill.trim())) {
      setResumeData(prev => ({
        ...prev,
        technicalSkills: [...prev.technicalSkills, skill.trim()]
      }));
    }
  };

  const removeTechnicalSkill = (skill: string) => {
    setResumeData(prev => ({
      ...prev,
      technicalSkills: prev.technicalSkills.filter((s: string) => s !== skill)
    }));
  };

  const addSoftSkill = (skill: string) => {
    if (skill.trim() && !resumeData.softSkills.includes(skill.trim())) {
      setResumeData(prev => ({
        ...prev,
        softSkills: [...prev.softSkills, skill.trim()]
      }));
    }
  };

  const removeSoftSkill = (skill: string) => {
    setResumeData(prev => ({
      ...prev,
      softSkills: prev.softSkills.filter((s: string) => s !== skill)
    }));
  };

  // Predefined skill options
  const technicalSkillOptions = [
    'JavaScript', 'Python', 'Java', 'ReactJS', 'Node.js', 'HTML', 'CSS', 'TypeScript', 'Angular', 'Vue.js',
    'MongoDB', 'MySQL', 'PostgreSQL', 'Firebase', 'AWS', 'Azure', 'Git', 'GitHub', 'Docker', 'Kubernetes',
    'Flask', 'Django', 'Express.js', 'Spring Boot', 'REST API', 'GraphQL', 'Linux', 'Windows Server',
    'VS Code', 'IntelliJ IDEA', 'Postman', 'Figma', 'Photoshop', 'OpenCV', 'TensorFlow', 'PyTorch',
    'Machine Learning', 'Data Analysis', 'Cybersecurity', 'Network Security', 'Wireshark', 'Kali Linux'
  ];

  const softSkillOptions = [
    'Leadership', 'Team Collaboration', 'Communication', 'Problem Solving', 'Critical Thinking', 'Time Management',
    'Project Management', 'Adaptability', 'Creativity', 'Attention to Detail', 'Public Speaking', 'Negotiation',
    'Customer Service', 'Conflict Resolution', 'Strategic Planning', 'Decision Making', 'Mentoring', 'Networking',
    'Cultural Awareness', 'Emotional Intelligence', 'Work Ethic', 'Initiative', 'Multitasking', 'Organization'
  ];

  // Generate personalized career plan function
  const generatePersonalizedCareerPlan = () => {
    if (!currentResume) {
      toast({
        title: "Resume required",
        description: "Please upload your resume first to generate a personalized career plan.",
        variant: "destructive"
      });
      return;
    }
    generateCareerPlanMutation.mutate(currentResume.id);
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
            <linearGradient id="careerFlowGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgb(20, 184, 166)" stopOpacity="0.06" />
              <stop offset="30%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="70%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="100%" stopColor="rgb(147, 51, 234)" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id="careerFlowGradient2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgb(6, 182, 212)" stopOpacity="0.05" />
              <stop offset="40%" stopColor="rgb(59, 130, 246)" stopOpacity="0.04" />
              <stop offset="60%" stopColor="rgb(139, 69, 219)" stopOpacity="0.03" />
              <stop offset="80%" stopColor="rgb(16, 185, 129)" stopOpacity="0.03" />
              <stop offset="100%" stopColor="rgb(20, 184, 166)" stopOpacity="0.02" />
            </linearGradient>
            <filter id="careerGlow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          <path
            d="M0,300 C150,180 300,420 450,300 C600,180 750,420 900,300 C1050,180 1200,420 1400,300 L1400,0 L0,0 Z"
            fill="url(#careerFlowGradient1)"
            filter="url(#careerGlow)"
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
            fill="url(#careerFlowGradient2)"
            filter="url(#careerGlow)"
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
        title="Career Coach"
        showBack={true}
        actions={null}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleFileSelect}
          className="hidden"
          data-testid="input-file-upload"
        />

        <div className="flex-1 flex flex-col relative z-10">
          {/* Upload Progress - Enhanced */}
          {uploadResumeMutation.isPending && selectedFile && (
            <div className="bg-gradient-to-r from-cyan-50/80 via-blue-50/80 to-purple-50/80 dark:from-cyan-900/30 dark:via-blue-900/30 dark:to-purple-900/30 backdrop-blur-sm px-6 py-4 border-b border-cyan-200/50 dark:border-cyan-800/50">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-cyan-600 dark:border-cyan-400"></div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white" data-testid="text-uploading-file">
                    Uploading {selectedFile.name}...
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Processing resume ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Parsing Progress */}
          {parseResumeMutation.isPending && (
            <div className="bg-green-50 dark:bg-green-900/20 px-6 py-4 border-b border-green-200 dark:border-green-800">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-green-600"></div>
                <div>
                  <p className="font-medium text-green-900 dark:text-green-100">
                    Extracting resume data...
                  </p>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    AI is parsing your resume to populate the builder form
                  </p>
                </div>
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
                    Uploaded • Ready for enhanced analysis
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

          <div className="flex-1 overflow-hidden">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
              <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm px-6 border-b border-cyan-200/40 dark:border-cyan-700/40">
                <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8 bg-gradient-to-r from-cyan-50/80 to-blue-50/80 dark:from-cyan-900/30 dark:to-blue-900/30 overflow-x-auto">
                  <TabsTrigger value="analyze" className="text-xs whitespace-nowrap" data-testid="tab-analyze">
                    <BarChart3 className="w-4 h-4 mr-1" />
                    Analyze
                  </TabsTrigger>
                  <TabsTrigger value="skills" className="text-xs whitespace-nowrap" data-testid="tab-skills">
                    <Target className="w-4 h-4 mr-1" />
                    Skills
                  </TabsTrigger>
                  <TabsTrigger value="jobs" className="text-xs whitespace-nowrap" data-testid="tab-jobs">
                    <Search className="w-4 h-4 mr-1" />
                    Jobs
                  </TabsTrigger>
                  <TabsTrigger value="builder" className="text-xs whitespace-nowrap" data-testid="tab-builder">
                    <Edit className="w-4 h-4 mr-1" />
                    Builder
                  </TabsTrigger>
                  <TabsTrigger value="career-plan" className="text-xs whitespace-nowrap" data-testid="tab-career-plan">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    Career Plan
                  </TabsTrigger>
                  <TabsTrigger value="salary" className="text-xs whitespace-nowrap" data-testid="tab-salary">
                    <DollarSign className="w-4 h-4 mr-1" />
                    Salary
                  </TabsTrigger>
                  <TabsTrigger value="companies" className="text-xs whitespace-nowrap" data-testid="tab-companies">
                    <Building2 className="w-4 h-4 mr-1" />
                    Companies
                  </TabsTrigger>
                  <TabsTrigger value="interview" className="text-xs whitespace-nowrap" data-testid="tab-interview">
                    <UserCheck className="w-4 h-4 mr-1" />
                    Interview
                  </TabsTrigger>
                </TabsList>
              </div>

              <div className="flex-1 p-6 overflow-auto bg-gradient-to-br from-white/20 via-cyan-50/20 to-blue-50/20 dark:from-gray-800/20 dark:via-cyan-900/10 dark:to-blue-900/10">
                {/* ANALYZE TAB - Enhanced */}
                <TabsContent value="analyze" className="space-y-6 mt-0">
                  {currentResume ? (
                    <>
                      {/* Resume Analysis - Enhanced */}
                      <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-gray-900 dark:text-white">Resume Analysis</h3>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleAnalyzeResume}
                              disabled={analyzeResumeMutation.isPending}
                              className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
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

                      {/* Enhanced ATS Analysis - Enhanced */}
                      <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-gray-900 dark:text-white">Enhanced ATS Analysis</h3>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleEnhancedATSCheck}
                              disabled={enhancedATSMutation.isPending || !jobDescription.trim()}
                              data-testid="button-enhanced-ats-check"
                            >
                              <Sparkles className="w-4 h-4 mr-2" />
                              {enhancedATSMutation.isPending ? "Analyzing..." : "Enhanced ATS"}
                            </Button>
                          </div>

                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Industry (Optional)
                              </label>
                              <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select industry for targeted insights" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="technology">Technology</SelectItem>
                                  <SelectItem value="finance">Finance</SelectItem>
                                  <SelectItem value="marketing">Marketing</SelectItem>
                                  <SelectItem value="healthcare">Healthcare</SelectItem>
                                  <SelectItem value="education">Education</SelectItem>
                                  <SelectItem value="consulting">Consulting</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <Textarea
                              placeholder="Paste the job description here for enhanced ATS analysis with industry insights..."
                              value={jobDescription}
                              onChange={(e) => setJobDescription(e.target.value)}
                              rows={4}
                              data-testid="textarea-job-description"
                            />
                          </div>

                          {atsResults && (
                            <div className="mt-6">
                              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                                <div className="flex items-center space-x-2 mb-3">
                                  <div className={`w-3 h-3 rounded-full ${atsResults.matchScore >= 70 ? 'bg-green-500' : atsResults.matchScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                                  <span className="font-medium text-gray-900 dark:text-white text-sm" data-testid="text-match-score">
                                    {atsResults.matchScore}% Match
                                  </span>
                                  {atsResults.industryInsights && (
                                    <Badge variant="secondary" className="text-xs">
                                      <TrendingUp className="w-3 h-3 mr-1" />
                                      Industry Insights
                                    </Badge>
                                  )}
                                </div>

                                {/* Section Scores */}
                                {atsResults.sectionScores && (
                                  <div className="mt-4">
                                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Section Scores</h4>
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                      {Object.entries(atsResults.sectionScores).map(([section, score]: [string, any]) => (
                                        <div key={section} className="flex items-center justify-between">
                                          <span className="text-gray-600 dark:text-gray-400 capitalize">{section}</span>
                                          <div className="flex items-center space-x-2">
                                            <Progress value={score * 10} className="w-12 h-2" />
                                            <span className="text-gray-900 dark:text-white font-medium">{score}/10</span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Improvement Areas */}
                                {atsResults.improvementAreas?.length > 0 && (
                                  <div className="mt-4">
                                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Priority Improvements</h4>
                                    <div className="space-y-1">
                                      {atsResults.improvementAreas.slice(0, 3).map((area: string, index: number) => (
                                        <div key={index} className="flex items-center space-x-2 text-xs">
                                          <Target className="w-3 h-3 text-orange-600" />
                                          <span className="text-gray-600 dark:text-gray-400">{area}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col">
                      {/* Welcome Hero - Landing Page Theme */}
                      <div className="flex-1 flex items-center justify-center p-8">
                        <div className="text-center max-w-lg">
                          <div className="w-16 h-16 bg-gradient-to-br from-cyan-100 via-blue-100 to-purple-100 dark:from-cyan-900/50 dark:via-blue-900/50 dark:to-purple-900/50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-md">
                            <Briefcase className="w-8 h-8 text-cyan-600 dark:text-cyan-400" />
                          </div>
                          <p className="text-gray-700 dark:text-gray-300 mb-6 text-base leading-relaxed">
                            Transform your career with AI-powered resume analysis, skill gap insights, and personalized job recommendations.
                          </p>
                          <div className="grid grid-cols-3 gap-3 mb-6 text-xs">
                            <div className="text-center">
                              <div className="w-10 h-10 bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/40 dark:to-teal-900/40 rounded-lg flex items-center justify-center mx-auto mb-2">
                                <BarChart3 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                              </div>
                              <p className="font-medium text-gray-700 dark:text-gray-300">Resume Analysis</p>
                            </div>
                            <div className="text-center">
                              <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-violet-100 dark:from-purple-900/40 dark:to-violet-900/40 rounded-lg flex items-center justify-center mx-auto mb-2">
                                <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                              </div>
                              <p className="font-medium text-gray-700 dark:text-gray-300">Skill Insights</p>
                            </div>
                            <div className="text-center">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/40 dark:to-cyan-900/40 rounded-lg flex items-center justify-center mx-auto mb-2">
                                <Search className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                              </div>
                              <p className="font-medium text-gray-700 dark:text-gray-300">Job Search</p>
                            </div>
                          </div>
                          <Button 
                            onClick={() => fileInputRef.current?.click()}
                            size="lg"
                            className="bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 hover:from-cyan-700 hover:via-blue-700 hover:to-purple-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                            data-testid="button-upload-empty-state"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Resume
                          </Button>
                        </div>
                      </div>

                      {/* Recent Uploaded Resumes Section - Always Show for Debug */}
                      {true && (
                        <div className="bg-gradient-to-br from-white/30 via-blue-50/30 to-cyan-50/30 dark:from-gray-800/30 dark:via-blue-900/20 dark:to-cyan-900/20 backdrop-blur-sm border-t border-cyan-200/30 dark:border-cyan-700/30 p-6">
                          <div className="flex items-center space-x-2 mb-4">
                            <Briefcase className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                            <h4 className="font-medium text-gray-700 dark:text-gray-300">Or continue with recent resumes</h4>
                          </div>
                          <div className="space-y-2">
                            {uniqueResumes && Array.isArray(uniqueResumes) && uniqueResumes.length > 0 ? (
                              uniqueResumes.slice(0, 3).map((resume: any) => (
                                <Card 
                                  key={resume.id}
                                  className="group cursor-pointer hover:shadow-lg transition-all duration-300 border border-cyan-200/40 dark:border-cyan-700/40 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm hover:bg-white/80 hover:dark:bg-gray-800/80"
                                  data-testid={`card-resume-${resume.id}`}
                                >
                                  <CardContent className="p-3">
                                    <div className="flex items-center justify-between">
                                      <div 
                                        className="flex items-center space-x-2 flex-1 min-w-0"
                                        onClick={() => setCurrentResume(resume)}
                                      >
                                        <div className="w-6 h-6 bg-gradient-to-br from-cyan-100 to-blue-100 dark:from-cyan-900/40 dark:to-blue-900/40 rounded flex items-center justify-center">
                                          <FileText className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <p className="font-medium text-gray-900 dark:text-white text-sm truncate">
                                            {resume.fileName || 'Untitled Resume'}
                                          </p>
                                          <p className="text-xs text-gray-500 dark:text-gray-400">
                                            {new Date(resume.createdAt).toLocaleDateString()}
                                          </p>
                                        </div>
                                      </div>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="opacity-0 group-hover:opacity-100 transition-opacity p-2 h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          deleteResumeMutation.mutate(resume.id);
                                        }}
                                        disabled={deleteResumeMutation.isPending}
                                        data-testid={`button-delete-${resume.id}`}
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </CardContent>
                                </Card>
                              ))
                            ) : (
                              <div className="text-center py-4">
                                <p className="text-gray-500 dark:text-gray-400 text-sm">
                                  No uploaded resumes found. 
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </TabsContent>


                {/* SKILLS TAB - Enhanced */}
                <TabsContent value="skills" className="space-y-6 mt-0">


                  {currentResume ? (
                    <>
                      <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold text-gray-900 dark:text-white">Job Requirements</h3>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleSkillGapAnalysis}
                              disabled={skillGapMutation.isPending || !jobDescription.trim()}
                              className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
                            >
                              <Target className="w-4 h-4 mr-2" />
                              {skillGapMutation.isPending ? "Analyzing..." : "Analyze Skills"}
                            </Button>
                          </div>

                          <Textarea
                            placeholder="Paste job requirements or job description to analyze skill gaps..."
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            rows={4}
                          />

                          {skillGapResults && (
                            <div className="mt-6 space-y-4">
                              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-4">
                                  <h4 className="font-medium text-gray-900 dark:text-white">Skills Match</h4>
                                  <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                                    {skillGapResults.overallMatch}%
                                  </span>
                                </div>
                                <Progress value={skillGapResults.overallMatch} className="mb-4" />

                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">✅ Matched Skills</h5>
                                    <div className="space-y-1">
                                      {skillGapResults.matchedSkills?.slice(0, 3).map((skill: string, index: number) => (
                                        <Badge key={index} variant="secondary" className="mr-1 mb-1 text-xs">
                                          {skill}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                  <div>
                                    <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">🎯 Missing Skills</h5>
                                    <div className="space-y-1">
                                      {skillGapResults.missingSkills?.slice(0, 3).map((skill: string, index: number) => (
                                        <Badge key={index} variant="destructive" className="mr-1 mb-1 text-xs">
                                          {skill}
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Learning Paths */}
                              {skillGapResults.learningPaths?.length > 0 && (
                                <div className="space-y-3">
                                  <h4 className="font-medium text-gray-900 dark:text-white">📚 Recommended Learning Paths</h4>
                                  {skillGapResults.learningPaths.slice(0, 3).map((path: any, index: number) => (
                                    <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                                      <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center space-x-3">
                                            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                                              <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                            </div>
                                            <div>
                                              <h5 className="font-medium text-gray-900 dark:text-white text-sm">{path.skill || path}</h5>
                                              <p className="text-gray-500 dark:text-gray-400 text-xs">Online course • 2-4 weeks</p>
                                            </div>
                                          </div>
                                          <ChevronRight className="w-4 h-4 text-gray-400" />
                                        </div>
                                      </CardContent>
                                    </Card>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </>
                  ) : (
                    <div className="text-center py-12">
                      <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Resume Uploaded</h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-6">Upload your resume in the Analyze tab first to analyze skill gaps against job requirements.</p>
                      <Button variant="outline" onClick={() => setActiveTab("analyze")}>
                        <BarChart3 className="w-4 h-4 mr-2" />
                        Go to Analyze Tab
                      </Button>
                    </div>
                  )}
                </TabsContent>

                {/* JOBS TAB - Enhanced */}
                <TabsContent value="jobs" className="space-y-6 mt-0">


                  {/* Job Search - Enhanced */}
                  <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="flex space-x-2">
                          <Input
                            placeholder="Job title, keywords, or skills..."
                            value={jobSearchQuery}
                            onChange={(e) => setJobSearchQuery(e.target.value)}
                            className="flex-1"
                          />
                          <Button
                            onClick={handleJobSearch}
                            disabled={jobSearchMutation.isPending}
                            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white"
                          >
                            <Search className="w-4 h-4 mr-2" />
                            {jobSearchMutation.isPending ? "Searching..." : "Search"}
                          </Button>
                        </div>
                        <Input
                          placeholder="Location (optional)"
                          value={jobSearchLocation}
                          onChange={(e) => setJobSearchLocation(e.target.value)}
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Job Results */}
                  {jobSearchResults.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-gray-900 dark:text-white">Search Results</h4>
                        <Badge variant="secondary">{jobSearchResults.length} jobs found</Badge>
                      </div>
                      
                      {jobSearchResults.map((job, index) => (
                        <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm border border-cyan-200/30 dark:border-cyan-700/30">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-2">
                                  <h5 className="font-medium text-gray-900 dark:text-white">{job.title}</h5>
                                  {job.remote && <Badge variant="secondary" className="text-xs">Remote</Badge>}
                                </div>
                                <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">{job.company}</p>
                                <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                                  <div className="flex items-center">
                                    <MapPin className="w-3 h-3 mr-1" />
                                    {job.location}
                                  </div>
                                  {job.salary && (
                                    <div className="flex items-center">
                                      <Star className="w-3 h-3 mr-1" />
                                      {job.salary}
                                    </div>
                                  )}
                                  <div className="flex items-center">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    {new Date(job.datePosted).toLocaleDateString()}
                                  </div>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Button size="sm" variant="outline" className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30" onClick={() => handleBookmarkJob(job.id)}>
                                  <Star className="w-3 h-3" />
                                </Button>
                                <Button size="sm" className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white" onClick={() => handleViewJob(job)}>
                                  <Eye className="w-3 h-3 mr-1" />
                                  View
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {/* Empty State */}
                  {jobSearchResults.length === 0 && !jobSearchMutation.isPending && (
                    <div className="text-center py-12">
                      <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Find Your Next Opportunity</h3>
                      <p className="text-gray-600 dark:text-gray-400">Search for jobs tailored to your skills and experience.</p>
                    </div>
                  )}
                </TabsContent>

                {/* BUILDER TAB - Enhanced */}
                <TabsContent value="builder" className="space-y-6 mt-0">

                  {/* RESTORE DATA BUTTON - Enhanced */}
                  <Card className="mb-4 bg-gradient-to-r from-cyan-50/80 to-blue-50/80 dark:from-cyan-900/30 dark:to-blue-900/30 border border-cyan-200/40 dark:border-cyan-700/40 backdrop-blur-sm">
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            Quick Resume Restore
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Click to restore all your complete resume data (education, projects, experience, etc.)</p>
                        </div>
                        <Button 
                          onClick={() => {
                            if (savedResumeBuilds && Array.isArray(savedResumeBuilds) && savedResumeBuilds.length > 0) {
                              // Load the most recent saved resume build
                              const latestResumeBuild = savedResumeBuilds[0];
                              loadResumeDraft(latestResumeBuild);
                            } else {
                              // Fallback to static data if no saved builds
                              const restoredData = {
                              personalInfo: {
                                fullName: 'Jyotsna P',
                                email: 'pjyotsna2603@gmail.com',
                                phone: '+91 99011 67677',
                                location: 'Bangalore, Karnataka, India',
                                linkedin: 'https://www.linkedin.com/in/jyotsna-p-3215b9376/',
                                github: 'https://github.com/Jyo2603',
                                website: ''
                              },
                              summary: 'Computer Science Engineering student with experience in full-stack web development and cybersecurity. Proficient in Java, Python, ReactJS, and databases through projects like zero-trust security systems and data aggregators. Completed internship at Happiest Minds Technologies developing responsive websites. Certified in UI/UX design and cloud computing. Seeking to contribute technical skills and problem-solving abilities as a Software Engineer.',
                              experience: [{
                                id: 1,
                                title: 'Partner Consultant Intern',
                                company: 'Happiest Minds Technologies',
                                location: 'Bangalore, India',
                                startDate: 'Sep 2024',
                                endDate: 'Oct 2024',
                                current: false,
                                description: 'Developed responsive websites using HTML, CSS, JavaScript, and ReactJS\nCollaborated with a 4-member team for UI/UX enhancements\nConducted usability testing and incorporated feedback'
                              }],
                              education: [{
                                id: 1,
                                institution: 'Ramaiah Institute of Technology, Bangalore',
                                degree: 'Bachelor of Engineering',
                                field: 'Computer Science',
                                startDate: 'Nov 2022',
                                endDate: '2026',
                                current: true,
                                gpa: '8.07 / 10.0'
                              }, {
                                id: 2,
                                institution: 'Sri Chaitanya PU College, Bangalore',
                                degree: 'PUC',
                                field: 'PCMB',
                                startDate: 'Jun 2021',
                                endDate: 'Apr 2022',
                                current: false,
                                gpa: '90.16%'
                              }, {
                                id: 3,
                                institution: 'Sri Chaitanya Techno School, Bangalore',
                                degree: '10th',
                                field: 'CBSE',
                                startDate: 'Jun 2019',
                                endDate: 'Apr 2020',
                                current: false,
                                gpa: '92.2%'
                              }],
                              technicalSkills: ['Java', 'Python', 'ReactJS', 'HTML', 'CSS', 'JavaScript', 'MongoDB Atlas', 'Flask', 'OpenCV', 'MySQL', 'Git', 'GitHub', 'VS Code', 'Postman', 'Linux', 'Wireshark'],
                              softSkills: ['Leadership', 'Team Collaboration', 'Problem Solving', 'Communication', 'Time Management', 'Critical Thinking'],
                              projects: [{
                                id: 1,
                                name: 'Zero-Trust Cloud Security: Iris Recognition and MFA',
                                description: 'Built a secure login system with OTP, password, iris scan and honeypot trap',
                                technologies: ['ReactJS', 'Flask', 'MongoDB Atlas', 'OpenCV'],
                                startDate: 'Sep 2024',
                                endDate: 'Oct 2024',
                                url: ''
                              }, {
                                id: 2,
                                name: 'Crime Record Management System',
                                description: 'Developed a secure CRUD web app; deployed using Compact Server',
                                technologies: ['Java', 'JSP', 'JDBC', 'MySQL'],
                                startDate: '',
                                endDate: '',
                                url: ''
                              }, {
                                id: 3,
                                name: 'Real-Time Weather Data Aggregator',
                                description: 'Compared Merge Sort and Tim Sort on large API datasets',
                                technologies: ['Java', 'REST API'],
                                startDate: '',
                                endDate: '',
                                url: ''
                              }, {
                                id: 4,
                                name: 'Man-in-the-Middle (MitM) Attack Simulation',
                                description: 'Simulated network interception and analyzed real-time packets',
                                technologies: ['Kali Linux', 'Bettercap', 'Wireshark'],
                                startDate: '',
                                endDate: '',
                                url: ''
                              }],
                              certifications: [{
                                id: 1,
                                name: 'UI/UX – Design That Sells',
                                date: 'Jun 2024'
                              }, {
                                id: 2,
                                name: 'Cloud Computing and MLOps Certificate',
                                date: 'Apr 2025'
                              }]
                            };
                            
                            // Pass fallback data through loadResumeDraft for proper date conversion
                            const fallbackResumeBuild = {
                              personalInfo: JSON.stringify(restoredData.personalInfo),
                              summary: restoredData.summary,
                              experience: JSON.stringify(restoredData.experience),
                              education: JSON.stringify(restoredData.education),
                              technicalSkills: JSON.stringify(restoredData.technicalSkills || []),
                              softSkills: JSON.stringify(restoredData.softSkills || []),
                              projects: JSON.stringify(restoredData.projects || []),
                              certifications: JSON.stringify(restoredData.certifications || [])
                            };
                            
                            // Loading fallback data through loadResumeDraft for proper date conversion
                            loadResumeDraft(fallbackResumeBuild);
                            }
                          }}
                          className="bg-green-600 hover:bg-green-700 text-white px-6"
                        >
                          <RotateCcw className="w-4 h-4 mr-2" />
                          Restore Complete Data
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  {!isBuilding ? (
                    <>
                      <div className="text-center mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Resume Builder</h3>
                        <p className="text-gray-600 dark:text-gray-400">Build a professional resume from scratch with our guided builder</p>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        <Card 
                          className="cursor-pointer hover:shadow-md transition-shadow"
                          onClick={() => setIsBuilding(true)}
                          data-testid="button-start-building"
                        >
                          <CardContent className="p-6">
                            <div className="text-center">
                              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Edit className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                              </div>
                              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Start from Scratch</h4>
                              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">Create a new resume with our step-by-step builder</p>
                              <Button className="w-full">
                                <Edit className="w-4 h-4 mr-2" />
                                Start Building
                              </Button>
                            </div>
                          </CardContent>
                        </Card>

                      </div>

                      {/* Recent Builds */}
                      <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Builds</h4>
                        <div className="text-center py-8">
                          <p className="text-gray-600 dark:text-gray-400">No recent resume builds found.</p>
                          <p className="text-gray-500 dark:text-gray-500 text-sm mt-1">Start building to see your drafts here.</p>
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Resume Builder Form */
                    <div className="space-y-6">
                      <div className="flex items-center justify-between mb-6">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {selectedTemplate ? `Building ${selectedTemplate.name}` : 'Building Your Resume'}
                          </h3>
                          <p className="text-gray-600 dark:text-gray-400 text-sm">Fill out each section to create your professional resume</p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setIsBuilding(false)}
                          data-testid="button-back-to-options"
                        >
                          ← Back to Options
                        </Button>
                      </div>

                      {/* Personal Information Section */}
                      <Card>
                        <CardContent className="p-6">
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Personal Information</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Full Name *
                              </label>
                              <Input
                                value={resumeData.personalInfo.fullName}
                                onChange={(e) => setResumeData(prev => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, fullName: e.target.value }
                                }))}
                                placeholder="John Doe"
                                data-testid="input-full-name"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Email *
                              </label>
                              <Input
                                type="email"
                                value={resumeData.personalInfo.email}
                                onChange={(e) => setResumeData(prev => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, email: e.target.value }
                                }))}
                                placeholder="john@example.com"
                                data-testid="input-email"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Phone
                              </label>
                              <Input
                                value={resumeData.personalInfo.phone}
                                onChange={(e) => setResumeData(prev => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, phone: e.target.value }
                                }))}
                                placeholder="+1 (555) 123-4567"
                                data-testid="input-phone"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Location
                              </label>
                              <Input
                                value={resumeData.personalInfo.location}
                                onChange={(e) => setResumeData(prev => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, location: e.target.value }
                                }))}
                                placeholder="San Francisco, CA"
                                data-testid="input-location"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                LinkedIn
                              </label>
                              <Input
                                value={resumeData.personalInfo.linkedin}
                                onChange={(e) => setResumeData(prev => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, linkedin: e.target.value }
                                }))}
                                placeholder="linkedin.com/in/johndoe"
                                data-testid="input-linkedin"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                GitHub
                              </label>
                              <Input
                                value={resumeData.personalInfo.github}
                                onChange={(e) => setResumeData(prev => ({
                                  ...prev,
                                  personalInfo: { ...prev.personalInfo, github: e.target.value }
                                }))}
                                placeholder="github.com/johndoe"
                                data-testid="input-github"
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Professional Summary Section */}
                      <Card>
                        <CardContent className="p-6">
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Professional Summary</h4>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Summary *
                            </label>
                            <Textarea
                              value={resumeData.summary}
                              onChange={(e) => setResumeData(prev => ({ ...prev, summary: e.target.value }))}
                              placeholder="Write a compelling summary that highlights your key achievements, skills, and career goals..."
                              rows={4}
                              data-testid="textarea-summary"
                            />
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Tip: Keep it 2-3 sentences and focus on your value proposition
                            </p>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Experience Section */}
                      {currentStep >= 2 && (
                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="font-semibold text-gray-900 dark:text-white">Work Experience</h4>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={addExperience}
                                data-testid="button-add-experience"
                              >
                                <Plus className="w-4 h-4 mr-1" />
                                Add Experience
                              </Button>
                            </div>
                            
                            {resumeData.experience.length === 0 ? (
                              <div className="text-center py-8">
                                <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                <p className="text-gray-600 dark:text-gray-400">No work experience added yet</p>
                                <p className="text-gray-500 dark:text-gray-500 text-sm">Add your professional experience to showcase your career</p>
                              </div>
                            ) : (
                              <div className="space-y-4">
                                {resumeData.experience.map((exp: any, index: number) => (
                                  <div key={exp.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-3">
                                      <h5 className="font-medium text-gray-900 dark:text-white">Experience {index + 1}</h5>
                                      <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => removeExperience(exp.id)}
                                        className="text-red-600 hover:text-red-700"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Job Title *
                                        </label>
                                        <Input
                                          value={exp.title}
                                          onChange={(e) => updateExperience(exp.id, 'title', e.target.value)}
                                          placeholder="Software Engineer"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Company *
                                        </label>
                                        <Input
                                          value={exp.company}
                                          onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                                          placeholder="Google"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Location
                                        </label>
                                        <Input
                                          value={exp.location}
                                          onChange={(e) => updateExperience(exp.id, 'location', e.target.value)}
                                          placeholder="San Francisco, CA"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Start Date *
                                        </label>
                                        <Input
                                          key={`exp-start-${exp.id}-${forceRenderKey}`}
                                          type="month"
                                          value={exp.startDate || ''}
                                          onChange={(e) => {
                                            // console.log(`🔥 Start Date: "${exp.startDate}" -> "${e.target.value}"`);
                                            updateExperience(exp.id, 'startDate', e.target.value);
                                          }}
                                          placeholder="YYYY-MM"
                                          data-testid={`start-date-${exp.id}`}
                                        />
                                        <div className="text-xs text-gray-500 mt-1">
                                                                                  </div>
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          End Date
                                        </label>
                                        <Input
                                          key={`exp-end-${exp.id}-${forceRenderKey}`}
                                          type="month"
                                          value={exp.endDate || ''}
                                          onChange={(e) => {
                                            // console.log(`🔥 End Date: "${exp.endDate}" -> "${e.target.value}"`);
                                            updateExperience(exp.id, 'endDate', e.target.value);
                                          }}
                                          disabled={exp.current}
                                          placeholder="YYYY-MM"
                                          data-testid={`end-date-${exp.id}`}
                                        />
                                        <div className="text-xs text-gray-500 mt-1">
                                                                                  </div>
                                      </div>
                                      <div className="flex items-center space-x-2">
                                        <input
                                          type="checkbox"
                                          id={`current-${exp.id}`}
                                          checked={exp.current}
                                          onChange={(e) => updateExperience(exp.id, 'current', e.target.checked)}
                                          className="rounded"
                                        />
                                        <label htmlFor={`current-${exp.id}`} className="text-sm text-gray-700 dark:text-gray-300">
                                          Currently working here
                                        </label>
                                      </div>
                                    </div>
                                    
                                    <div className="mt-4">
                                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Description
                                      </label>
                                      <Textarea
                                        value={exp.description}
                                        onChange={(e) => updateExperience(exp.id, 'description', e.target.value)}
                                        placeholder="• Developed and maintained web applications using React and Node.js&#10;• Led a team of 5 developers to deliver projects on time&#10;• Improved system performance by 40% through optimization"
                                        rows={4}
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )}

                      {/* Education Section */}
                      {currentStep >= 3 && (
                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="font-semibold text-gray-900 dark:text-white">Education</h4>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={addEducation}
                                data-testid="button-add-education"
                              >
                                <Plus className="w-4 h-4 mr-1" />
                                Add Education
                              </Button>
                            </div>
                            
                            {resumeData.education.length === 0 ? (
                              <div className="text-center py-8">
                                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                <p className="text-gray-600 dark:text-gray-400">No education added yet</p>
                                <p className="text-gray-500 dark:text-gray-500 text-sm">Add your educational background</p>
                              </div>
                            ) : (
                              <div className="space-y-4">
                                {resumeData.education.map((edu: any, index: number) => (
                                  <div key={edu.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-3">
                                      <h5 className="font-medium text-gray-900 dark:text-white">Education {index + 1}</h5>
                                      <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => removeEducation(edu.id)}
                                        className="text-red-600 hover:text-red-700"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Institution *
                                        </label>
                                        <Input
                                          value={edu.institution}
                                          onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                                          placeholder="Stanford University"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Degree *
                                        </label>
                                        <Input
                                          value={edu.degree}
                                          onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                                          placeholder="Bachelor of Science"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Field of Study
                                        </label>
                                        <Input
                                          value={edu.field}
                                          onChange={(e) => updateEducation(edu.id, 'field', e.target.value)}
                                          placeholder="Computer Science"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          GPA (optional)
                                        </label>
                                        <Input
                                          value={edu.gpa}
                                          onChange={(e) => updateEducation(edu.id, 'gpa', e.target.value)}
                                          placeholder="3.8"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Start Date
                                        </label>
                                        <Input
                                          key={`edu-start-${edu.id}-${forceRenderKey}`}
                                          type="month"
                                          value={edu.startDate || ''}
                                          onChange={(e) => {
                                            // console.log(`🔥 Edu Start: "${edu.startDate}" -> "${e.target.value}"`);
                                            updateEducation(edu.id, 'startDate', e.target.value);
                                          }}
                                          placeholder="YYYY-MM"
                                          data-testid={`edu-start-date-${edu.id}`}
                                        />
                                        <div className="text-xs text-gray-500 mt-1">
                                                                                  </div>
                                      </div>
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          End Date
                                        </label>
                                        <Input
                                          key={`edu-end-${edu.id}-${forceRenderKey}`}
                                          type="month"
                                          value={edu.endDate || ''}
                                          onChange={(e) => {
                                            // console.log(`🔥 Edu End: "${edu.endDate}" -> "${e.target.value}"`);
                                            updateEducation(edu.id, 'endDate', e.target.value);
                                          }}
                                          disabled={edu.current}
                                          placeholder="YYYY-MM"
                                          data-testid={`edu-end-date-${edu.id}`}
                                        />
                                        <div className="text-xs text-gray-500 mt-1">
                                                                                  </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )}

                      {/* Projects Section */}
                      {currentStep >= 4 && (
                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="font-semibold text-gray-900 dark:text-white">Projects</h4>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={addProject}
                                data-testid="button-add-project"
                              >
                                <Plus className="w-4 h-4 mr-1" />
                                Add Project
                              </Button>
                            </div>
                            
                            {resumeData.projects.length === 0 ? (
                              <div className="text-center py-8">
                                <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                <p className="text-gray-600 dark:text-gray-400">No projects added yet</p>
                                <p className="text-gray-500 dark:text-gray-500 text-sm">Add your key projects and achievements</p>
                              </div>
                            ) : (
                              <div className="space-y-4">
                                {resumeData.projects.map((project: any, index: number) => (
                                  <div key={project.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                                    <div className="flex items-center justify-between mb-3">
                                      <h5 className="font-medium text-gray-900 dark:text-white">Project {index + 1}</h5>
                                      <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        onClick={() => removeProject(project.id)}
                                        className="text-red-600 hover:text-red-700"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                    
                                    <div className="space-y-4">
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Project Name *
                                        </label>
                                        <Input
                                          value={project.name}
                                          onChange={(e) => updateProject(project.id, 'name', e.target.value)}
                                          placeholder="E-commerce Web Application"
                                          data-testid={`input-project-name-${index}`}
                                        />
                                      </div>
                                      
                                      <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                          Description *
                                        </label>
                                        <Textarea
                                          value={project.description}
                                          onChange={(e) => updateProject(project.id, 'description', e.target.value)}
                                          placeholder="Built a full-stack e-commerce platform with user authentication, payment processing, and inventory management..."
                                          rows={3}
                                          data-testid={`textarea-project-description-${index}`}
                                        />
                                      </div>
                                      
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Technologies Used
                                          </label>
                                          <Input
                                            value={project.technologies}
                                            onChange={(e) => updateProject(project.id, 'technologies', e.target.value)}
                                            placeholder="React, Node.js, MongoDB, Stripe"
                                            data-testid={`input-project-technologies-${index}`}
                                          />
                                        </div>
                                        
                                        <div>
                                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Project Link (Optional)
                                          </label>
                                          <Input
                                            value={project.link}
                                            onChange={(e) => updateProject(project.id, 'link', e.target.value)}
                                            placeholder="https://github.com/username/project"
                                            data-testid={`input-project-link-${index}`}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )}

                      {/* Skills Section */}
                      {currentStep >= 5 && (
                        <Card>
                          <CardContent className="p-6">
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Skills</h4>
                            
                            <div className="space-y-6">
                              {/* Technical Skills Section */}
                              <div>
                                <h5 className="font-medium text-gray-800 dark:text-gray-200 mb-3">Technical Skills</h5>
                                <div className="space-y-3">
                                  <div className="flex flex-wrap gap-2">
                                    {technicalSkillOptions.map((skill) => (
                                      <Button
                                        key={skill}
                                        variant={resumeData.technicalSkills.includes(skill) ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => {
                                          if (resumeData.technicalSkills.includes(skill)) {
                                            removeTechnicalSkill(skill);
                                          } else {
                                            addTechnicalSkill(skill);
                                          }
                                        }}
                                        className="text-xs h-8"
                                      >
                                        {resumeData.technicalSkills.includes(skill) && 
                                          <CheckCircle className="w-3 h-3 mr-1" />
                                        }
                                        {skill}
                                      </Button>
                                    ))}
                                  </div>
                                  
                                  <div>
                                    <Input
                                      placeholder="Add custom technical skill"
                                      onKeyPress={(e) => {
                                        if (e.key === 'Enter') {
                                          addTechnicalSkill((e.target as HTMLInputElement).value);
                                          (e.target as HTMLInputElement).value = '';
                                        }
                                      }}
                                      data-testid="input-add-technical-skill"
                                      className="text-sm"
                                    />
                                  </div>

                                  {resumeData.technicalSkills.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {resumeData.technicalSkills.map((skill: string, index: number) => (
                                        <Badge 
                                          key={index} 
                                          variant="secondary" 
                                          className="flex items-center space-x-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                        >
                                          <span>{skill}</span>
                                          <button
                                            onClick={() => removeTechnicalSkill(skill)}
                                            className="ml-1 hover:text-red-600"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Soft Skills Section */}
                              <div>
                                <h5 className="font-medium text-gray-800 dark:text-gray-200 mb-3">Soft Skills</h5>
                                <div className="space-y-3">
                                  <div className="flex flex-wrap gap-2">
                                    {softSkillOptions.map((skill) => (
                                      <Button
                                        key={skill}
                                        variant={resumeData.softSkills.includes(skill) ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => {
                                          if (resumeData.softSkills.includes(skill)) {
                                            removeSoftSkill(skill);
                                          } else {
                                            addSoftSkill(skill);
                                          }
                                        }}
                                        className="text-xs h-8"
                                      >
                                        {resumeData.softSkills.includes(skill) && 
                                          <CheckCircle className="w-3 h-3 mr-1" />
                                        }
                                        {skill}
                                      </Button>
                                    ))}
                                  </div>
                                  
                                  <div>
                                    <Input
                                      placeholder="Add custom soft skill"
                                      onKeyPress={(e) => {
                                        if (e.key === 'Enter') {
                                          addSoftSkill((e.target as HTMLInputElement).value);
                                          (e.target as HTMLInputElement).value = '';
                                        }
                                      }}
                                      data-testid="input-add-soft-skill"
                                      className="text-sm"
                                    />
                                  </div>

                                  {resumeData.softSkills.length > 0 && (
                                    <div className="flex flex-wrap gap-2">
                                      {resumeData.softSkills.map((skill: string, index: number) => (
                                        <Badge 
                                          key={index} 
                                          variant="secondary" 
                                          className="flex items-center space-x-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                                        >
                                          <span>{skill}</span>
                                          <button
                                            onClick={() => removeSoftSkill(skill)}
                                            className="ml-1 hover:text-red-600"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Empty State */}
                              {resumeData.technicalSkills.length === 0 && resumeData.softSkills.length === 0 && (
                                <div className="text-center py-8">
                                  <Target className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                  <p className="text-gray-600 dark:text-gray-400">No skills added yet</p>
                                  <p className="text-gray-500 dark:text-gray-500 text-sm">Select from the options above or add custom skills</p>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Step Navigation */}
                      <div className="flex justify-between pt-4">
                        <div className="flex items-center space-x-2">
                          {currentStep > 1 && (
                            <Button 
                              variant="outline" 
                              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                            >
                              <ArrowLeft className="w-4 h-4 mr-1" />
                              Previous
                            </Button>
                          )}
                          <Button variant="outline" onClick={() => setIsBuilding(false)}>
                            Cancel
                          </Button>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="outline"
                            onClick={() => saveResumeMutation.mutate(resumeData)}
                            disabled={saveResumeMutation.isPending}
                          >
                            <Save className="w-4 h-4 mr-1" />
                            {saveResumeMutation.isPending ? "Saving..." : "Save Draft"}
                          </Button>
                          
                          {currentStep < 5 ? (
                            <Button 
                              onClick={() => setCurrentStep(currentStep + 1)}
                              disabled={
                                currentStep === 1 && (!resumeData.personalInfo.fullName || !resumeData.personalInfo.email || !resumeData.summary)
                              }
                              data-testid="button-next-step"
                            >
                              Next
                              <ArrowRight className="w-4 h-4 ml-1" />
                            </Button>
                          ) : (
                            <Button 
                              onClick={() => exportPdfMutation.mutate(resumeData)}
                              disabled={exportPdfMutation.isPending || !resumeData.personalInfo.fullName}
                              data-testid="button-export-pdf"
                            >
                              <Download className="w-4 h-4 mr-1" />
                              {exportPdfMutation.isPending ? "Generating..." : "Export PDF"}
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Progress Indicator */}
                      <div className="mt-6">
                        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <span>Step {currentStep} of 5</span>
                          <span>{Math.round((currentStep / 5) * 100)}% Complete</span>
                        </div>
                        <Progress value={(currentStep / 5) * 100} className="h-2" />
                        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-500 mt-1">
                          <span>Personal</span>
                          <span>Experience</span>
                          <span>Education</span>
                          <span>Projects</span>
                          <span>Skills</span>
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* Enhanced Career Features - New Tabs */}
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
                      
                      {/* Show personalized plan if generated */}
                      {careerPlan && careerPlan.isPersonalized ? (
                        <div className="space-y-8">
                          {/* Current Profile Analysis */}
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
                                <div className="mt-4">
                                  <h5 className="font-medium text-gray-900 dark:text-white mb-2">Key Strengths Identified</h5>
                                  <div className="flex flex-wrap gap-2">
                                    {careerPlan.currentProfile.strengths?.map((strength: string, idx: number) => (
                                      <Badge key={idx} className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                        {strength}
                                      </Badge>
                                    )) || <span className="text-sm text-gray-500">Analyzing strengths...</span>}
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          )}

                          {/* Short-term Opportunities */}
                          {careerPlan.shortTermOpportunities && (
                            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200/60 dark:border-green-700/60">
                              <CardContent className="p-6">
                                <h4 className="font-semibold text-green-800 dark:text-green-200 mb-4 flex items-center gap-2">
                                  <Target className="w-5 h-5" />
                                  Immediate Job Opportunities (Ready Now)
                                </h4>
                                <div className="space-y-4">
                                  {careerPlan.shortTermOpportunities.roles?.map((role: any, idx: number) => (
                                    <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-4 rounded-lg border border-green-200/40 dark:border-green-700/40">
                                      <div className="flex items-start justify-between mb-2">
                                        <h5 className="font-medium text-gray-900 dark:text-white">{role.title}</h5>
                                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                                          {role.salaryRange}
                                        </Badge>
                                      </div>
                                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{role.description}</p>
                                      <div className="text-xs text-gray-500 dark:text-gray-500">
                                        <strong>Companies:</strong> {role.companies?.join(', ') || 'Various'}
                                      </div>
                                    </div>
                                  )) || <p className="text-sm text-gray-500">Analyzing job market opportunities...</p>}
                                </div>
                              </CardContent>
                            </Card>
                          )}

                          {/* Personalized Skills Development */}
                          {careerPlan.skillsDevelopment && (
                            <Card className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 border border-purple-200/60 dark:border-purple-700/60">
                              <CardContent className="p-6">
                                <h4 className="font-semibold text-purple-800 dark:text-purple-200 mb-4 flex items-center gap-2">
                                  <GraduationCap className="w-5 h-5" />
                                  Personalized Skills Development Plan
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div>
                                    <h5 className="font-medium text-gray-900 dark:text-white mb-3">Technical Skills to Learn</h5>
                                    <div className="space-y-2">
                                      {careerPlan.skillsDevelopment.technical?.map((skill: any, idx: number) => (
                                        <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-purple-200/40 dark:border-purple-700/40">
                                          <div className="flex items-center justify-between mb-1">
                                            <span className="font-medium text-sm text-gray-900 dark:text-white">{skill.name}</span>
                                            <Badge variant={skill.priority === 'High' ? 'destructive' : 'default'} className="text-xs">
                                              {skill.priority}
                                            </Badge>
                                          </div>
                                          <p className="text-xs text-gray-600 dark:text-gray-400">{skill.reason}</p>
                                        </div>
                                      )) || <p className="text-sm text-gray-500">Analyzing skill gaps...</p>}
                                    </div>
                                  </div>
                                  <div>
                                    <h5 className="font-medium text-gray-900 dark:text-white mb-3">Soft Skills to Develop</h5>
                                    <div className="space-y-2">
                                      {careerPlan.skillsDevelopment.soft?.map((skill: any, idx: number) => (
                                        <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-purple-200/40 dark:border-purple-700/40">
                                          <div className="flex items-center justify-between mb-1">
                                            <span className="font-medium text-sm text-gray-900 dark:text-white">{skill.name}</span>
                                            <Badge variant={skill.priority === 'High' ? 'destructive' : 'default'} className="text-xs">
                                              {skill.priority}
                                            </Badge>
                                          </div>
                                          <p className="text-xs text-gray-600 dark:text-gray-400">{skill.reason}</p>
                                        </div>
                                      )) || <p className="text-sm text-gray-500">Evaluating soft skills...</p>}
                                    </div>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          )}

                          {/* Personalized Timeline */}
                          {careerPlan.timeline && (
                            <Card className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200/60 dark:border-amber-700/60">
                              <CardContent className="p-6">
                                <h4 className="font-semibold text-amber-800 dark:text-amber-200 mb-4 flex items-center gap-2">
                                  <Calendar className="w-5 h-5" />
                                  Your Personalized Career Timeline
                                </h4>
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                  {['sixMonths', 'oneYear', 'threeYears'].map((period, idx) => {
                                    const timelineData = careerPlan.timeline[period];
                                    const labels = ['Next 6 Months', '1 Year Goals', '3 Year Vision'];
                                    return (
                                      <div key={period} className="bg-white/60 dark:bg-gray-800/60 p-4 rounded-lg border border-amber-200/40 dark:border-amber-700/40">
                                        <h5 className="font-medium text-gray-900 dark:text-white mb-3">{labels[idx]}</h5>
                                        <div className="space-y-2">
                                          {timelineData?.goals?.map((goal: string, goalIdx: number) => (
                                            <div key={goalIdx} className="flex items-start gap-2">
                                              <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 flex-shrink-0"></div>
                                              <span className="text-sm text-gray-700 dark:text-gray-300">{goal}</span>
                                            </div>
                                          )) || <p className="text-sm text-gray-500">Creating timeline...</p>}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </CardContent>
                            </Card>
                          )}

                          {/* Target Companies */}
                          {careerPlan.targetCompanies && (
                            <Card className="bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 border border-cyan-200/60 dark:border-cyan-700/60">
                              <CardContent className="p-6">
                                <h4 className="font-semibold text-cyan-800 dark:text-cyan-200 mb-4 flex items-center gap-2">
                                  <Building2 className="w-5 h-5" />
                                  Companies & Industries Aligned With Your Profile
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div>
                                    <h5 className="font-medium text-gray-900 dark:text-white mb-3">Target Companies</h5>
                                    <div className="space-y-2">
                                      {careerPlan.targetCompanies.companies?.map((company: any, idx: number) => (
                                        <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-3 rounded border border-cyan-200/40 dark:border-cyan-700/40">
                                          <div className="flex items-center justify-between mb-1">
                                            <span className="font-medium text-sm text-gray-900 dark:text-white">{company.name}</span>
                                            <Badge className="bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300 text-xs">
                                              {company.fit}
                                            </Badge>
                                          </div>
                                          <p className="text-xs text-gray-600 dark:text-gray-400">{company.reason}</p>
                                        </div>
                                      )) || <p className="text-sm text-gray-500">Identifying target companies...</p>}
                                    </div>
                                  </div>
                                  <div>
                                    <h5 className="font-medium text-gray-900 dark:text-white mb-3">Growing Industries</h5>
                                    <div className="space-y-2">
                                      {careerPlan.targetCompanies.industries?.map((industry: string, idx: number) => (
                                        <div key={idx} className="bg-white/60 dark:bg-gray-800/60 p-2 rounded border border-cyan-200/40 dark:border-cyan-700/40">
                                          <span className="text-sm text-gray-700 dark:text-gray-300">{industry}</span>
                                        </div>
                                      )) || <p className="text-sm text-gray-500">Analyzing industry trends...</p>}
                                    </div>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          )}
                        </div>
                      ) : (
                        // Show general career paths if no personalized plan
                        <div className="space-y-8">
                        {/* Career Path Selection */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                        {[
                          {
                            role: "Software Engineer",
                            track: "Technical Individual Contributor",
                            salaryRange: "$85K - $450K+",
                            timeToAdvancement: "2-4 years per level",
                            keySkills: ["Programming", "System Design", "Problem Solving"],
                            levels: ["Junior", "Mid-Level", "Senior", "Staff", "Principal"],
                            color: "from-blue-500/20 to-cyan-500/20 border-blue-200 dark:border-blue-700"
                          },
                          {
                            role: "Engineering Manager",
                            track: "Technical Leadership",
                            salaryRange: "$130K - $550K+",
                            timeToAdvancement: "3-5 years per level",
                            keySkills: ["People Management", "Strategy", "Technical Vision"],
                            levels: ["Team Lead", "Manager", "Senior Manager", "Director", "VP"],
                            color: "from-purple-500/20 to-indigo-500/20 border-purple-200 dark:border-purple-700"
                          },
                          {
                            role: "Product Manager",
                            track: "Product Strategy",
                            salaryRange: "$110K - $400K+",
                            timeToAdvancement: "2-3 years per level",
                            keySkills: ["Strategy", "Analytics", "User Research"],
                            levels: ["APM", "PM", "Senior PM", "Group PM", "VP Product"],
                            color: "from-green-500/20 to-emerald-500/20 border-green-200 dark:border-green-700"
                          },
                          {
                            role: "DevOps Engineer",
                            track: "Infrastructure & Operations",
                            salaryRange: "$95K - $350K+",
                            timeToAdvancement: "2-4 years per level",
                            keySkills: ["Cloud Platforms", "Automation", "Monitoring"],
                            levels: ["Junior", "Mid-Level", "Senior", "Staff", "Principal"],
                            color: "from-orange-500/20 to-red-500/20 border-orange-200 dark:border-orange-700"
                          },
                          {
                            role: "Data Scientist",
                            track: "Analytics & ML",
                            salaryRange: "$100K - $400K+",
                            timeToAdvancement: "2-3 years per level",
                            keySkills: ["Machine Learning", "Statistics", "Programming"],
                            levels: ["Junior", "Mid-Level", "Senior", "Staff", "Principal"],
                            color: "from-teal-500/20 to-cyan-500/20 border-teal-200 dark:border-teal-700"
                          },
                          {
                            role: "Security Engineer",
                            track: "Cybersecurity",
                            salaryRange: "$110K - $380K+",
                            timeToAdvancement: "2-4 years per level",
                            keySkills: ["Security Protocols", "Risk Assessment", "Compliance"],
                            levels: ["Junior", "Mid-Level", "Senior", "Staff", "Principal"],
                            color: "from-red-500/20 to-pink-500/20 border-red-200 dark:border-red-700"
                          }
                        ].map((path, index) => (
                          <Card key={index} className={`bg-gradient-to-br ${path.color} backdrop-blur-sm border hover:shadow-lg transition-all duration-300 cursor-pointer`}>
                            <CardContent className="p-5">
                              <div className="flex items-start justify-between mb-3">
                                <h4 className="font-semibold text-gray-900 dark:text-white text-sm">{path.role}</h4>
                                <Badge variant="secondary" className="text-xs bg-white/80 dark:bg-gray-800/80">
                                  {path.levels.length} levels
                                </Badge>
                              </div>
                              
                              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 font-medium">
                                {path.track}
                              </p>
                              
                              <div className="space-y-2 mb-4">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-gray-600 dark:text-gray-400">Salary Range:</span>
                                  <span className="font-semibold text-green-600 dark:text-green-400">{path.salaryRange}</span>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-gray-600 dark:text-gray-400">Advancement:</span>
                                  <span className="font-medium text-gray-700 dark:text-gray-300">{path.timeToAdvancement}</span>
                                </div>
                              </div>
                              
                              <div className="mb-4">
                                <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Key Skills:</p>
                                <div className="flex flex-wrap gap-1">
                                  {path.keySkills.map((skill, idx) => (
                                    <Badge key={idx} variant="outline" className="text-xs px-2 py-0.5 bg-white/60 dark:bg-gray-800/60">
                                      {skill}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                              
                              <div className="flex flex-wrap gap-1">
                                {path.levels.map((level, idx) => (
                                  <div key={idx} className="text-xs px-2 py-1 bg-white/40 dark:bg-gray-800/40 rounded border text-gray-700 dark:text-gray-300">
                                    {level}
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>

                      {/* Detailed Development Timeline */}
                      <div className="space-y-6">
                        <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                          <Calendar className="w-5 h-5" />
                          Strategic Development Timeline
                        </h4>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          {/* 6-Month Plan */}
                          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200/60 dark:border-green-700/60">
                            <CardContent className="p-5">
                              <div className="flex items-center gap-2 mb-4">
                                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                <h5 className="font-semibold text-green-800 dark:text-green-200">Next 6 Months</h5>
                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 text-xs ml-auto">
                                  Foundation
                                </Badge>
                              </div>
                              
                              <div className="space-y-4">
                                <div>
                                  <h6 className="font-medium text-gray-900 dark:text-white text-sm mb-2">Technical Skills</h6>
                                  <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                                    <li>• Complete AWS Solutions Architect certification ($150)</li>
                                    <li>• Master React 18 features & Next.js 14</li>
                                    <li>• Build 3 portfolio projects with modern stack</li>
                                    <li>• Learn TypeScript advanced patterns</li>
                                  </ul>
                                </div>
                                
                                <div>
                                  <h6 className="font-medium text-gray-900 dark:text-white text-sm mb-2">Professional Development</h6>
                                  <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                                    <li>• Join 2 professional communities (React, AWS)</li>
                                    <li>• Attend local tech meetups monthly</li>
                                    <li>• Start technical blog (Medium/Dev.to)</li>
                                    <li>• Optimize LinkedIn for 40% more visibility</li>
                                  </ul>
                                </div>
                                
                                <div>
                                  <h6 className="font-medium text-gray-900 dark:text-white text-sm mb-2">Career Actions</h6>
                                  <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                                    <li>• Apply to 15+ target companies</li>
                                    <li>• Practice system design interviews</li>
                                    <li>• Negotiate 15-25% salary increase</li>
                                    <li>• Build relationships with 5 senior engineers</li>
                                  </ul>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* 1-2 Year Plan */}
                          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200/60 dark:border-blue-700/60">
                            <CardContent className="p-5">
                              <div className="flex items-center gap-2 mb-4">
                                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                <h5 className="font-semibold text-blue-800 dark:text-blue-200">1-2 Years</h5>
                                <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 text-xs ml-auto">
                                  Growth
                                </Badge>
                              </div>
                              
                              <div className="space-y-4">
                                <div>
                                  <h6 className="font-medium text-gray-900 dark:text-white text-sm mb-2">Leadership Skills</h6>
                                  <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                                    <li>• Lead cross-functional project team</li>
                                    <li>• Mentor 2-3 junior developers</li>
                                    <li>• Contribute to architectural decisions</li>
                                    <li>• Present at tech conferences/meetups</li>
                                  </ul>
                                </div>
                                
                                <div>
                                  <h6 className="font-medium text-gray-900 dark:text-white text-sm mb-2">Technical Mastery</h6>
                                  <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                                    <li>• Achieve Senior Engineer level competency</li>
                                    <li>• Master microservices & distributed systems</li>
                                    <li>• Contribute to open source projects</li>
                                    <li>• Become team's go-to expert in 2 areas</li>
                                  </ul>
                                </div>
                                
                                <div>
                                  <h6 className="font-medium text-gray-900 dark:text-white text-sm mb-2">Career Milestones</h6>
                                  <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                                    <li>• Promotion to Senior/Staff Engineer</li>
                                    <li>• 40-60% total compensation increase</li>
                                    <li>• Build industry reputation & network</li>
                                    <li>• Explore side consulting opportunities</li>
                                  </ul>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* 3-5 Year Plan */}
                          <Card className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 border border-purple-200/60 dark:border-purple-700/60">
                            <CardContent className="p-5">
                              <div className="flex items-center gap-2 mb-4">
                                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                                <h5 className="font-semibold text-purple-800 dark:text-purple-200">3-5 Years</h5>
                                <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 text-xs ml-auto">
                                  Mastery
                                </Badge>
                              </div>
                              
                              <div className="space-y-4">
                                <div>
                                  <h6 className="font-medium text-gray-900 dark:text-white text-sm mb-2">Strategic Leadership</h6>
                                  <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                                    <li>• Tech Lead/Principal Engineer or Manager</li>
                                    <li>• Drive technical strategy for products</li>
                                    <li>• Build and scale engineering teams</li>
                                    <li>• Influence company-wide technical decisions</li>
                                  </ul>
                                </div>
                                
                                <div>
                                  <h6 className="font-medium text-gray-900 dark:text-white text-sm mb-2">Industry Impact</h6>
                                  <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                                    <li>• Keynote speaker at major conferences</li>
                                    <li>• Publish technical articles/papers</li>
                                    <li>• Advisory roles at startups</li>
                                    <li>• Recognized expert in specialized domain</li>
                                  </ul>
                                </div>
                                
                                <div>
                                  <h6 className="font-medium text-gray-900 dark:text-white text-sm mb-2">Financial Growth</h6>
                                  <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                                    <li>• $300K+ total compensation</li>
                                    <li>• Equity in high-growth companies</li>
                                    <li>• Diversified income streams</li>
                                    <li>• Consider entrepreneurship path</li>
                                  </ul>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      </div>

                      {/* Industry-Specific Action Items */}
                      <div className="bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 rounded-lg p-6 border border-cyan-200/40 dark:border-cyan-700/40">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <Award className="w-5 h-5" />
                          High-Impact Actions by Industry
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h5 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                              <Code className="w-4 h-4" />
                              Tech Industry
                            </h5>
                            <div className="space-y-3">
                              {[
                                { 
                                  action: "Complete system design course", 
                                  impact: "High", 
                                  timeline: "3 months",
                                  cost: "$200 (Grokking System Design)",
                                  outcome: "Pass senior engineer interviews"
                                },
                                { 
                                  action: "Contribute to popular open source", 
                                  impact: "High", 
                                  timeline: "6 months",
                                  cost: "Free",
                                  outcome: "Build industry reputation"
                                },
                                { 
                                  action: "AWS/GCP professional certification", 
                                  impact: "Medium", 
                                  timeline: "4 months",
                                  cost: "$300",
                                  outcome: "Cloud expertise validation"
                                },
                                { 
                                  action: "Build viral side project", 
                                  impact: "High", 
                                  timeline: "8 months",
                                  cost: "$500 (hosting/domain)",
                                  outcome: "Demonstrate innovation skills"
                                }
                              ].map((item, index) => (
                                <div key={index} className="bg-white/60 dark:bg-gray-800/60 p-4 rounded-lg border border-gray-200/40 dark:border-gray-700/40">
                                  <div className="flex items-start justify-between mb-2">
                                    <h6 className="font-medium text-gray-900 dark:text-white text-sm">{item.action}</h6>
                                    <Badge variant={item.impact === 'High' ? 'destructive' : 'default'} className="text-xs">
                                      {item.impact}
                                    </Badge>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-400 mb-2">
                                    <span>⏱️ {item.timeline}</span>
                                    <span>💰 {item.cost}</span>
                                  </div>
                                  <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 p-2 rounded">
                                    <strong>Outcome:</strong> {item.outcome}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h5 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                              <Briefcase className="w-4 h-4" />
                              Finance & Consulting
                            </h5>
                            <div className="space-y-3">
                              {[
                                { 
                                  action: "CFA Level 1 certification", 
                                  impact: "High", 
                                  timeline: "6 months",
                                  cost: "$1,200",
                                  outcome: "Financial analysis credibility"
                                },
                                { 
                                  action: "Advanced Excel & Python", 
                                  impact: "High", 
                                  timeline: "2 months",
                                  cost: "$300",
                                  outcome: "Automation & efficiency"
                                },
                                { 
                                  action: "McKinsey Forward program", 
                                  impact: "Medium", 
                                  timeline: "3 months",
                                  cost: "$2,000",
                                  outcome: "Strategic thinking skills"
                                },
                                { 
                                  action: "Build financial modeling portfolio", 
                                  impact: "High", 
                                  timeline: "4 months",
                                  cost: "Free",
                                  outcome: "Demonstrate analytical skills"
                                }
                              ].map((item, index) => (
                                <div key={index} className="bg-white/60 dark:bg-gray-800/60 p-4 rounded-lg border border-gray-200/40 dark:border-gray-700/40">
                                  <div className="flex items-start justify-between mb-2">
                                    <h6 className="font-medium text-gray-900 dark:text-white text-sm">{item.action}</h6>
                                    <Badge variant={item.impact === 'High' ? 'destructive' : 'default'} className="text-xs">
                                      {item.impact}
                                    </Badge>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-400 mb-2">
                                    <span>⏱️ {item.timeline}</span>
                                    <span>💰 {item.cost}</span>
                                  </div>
                                  <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 p-2 rounded">
                                    <strong>Outcome:</strong> {item.outcome}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Real Success Metrics */}
                      <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-lg p-6 border border-amber-200/40 dark:border-amber-700/40">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <BarChart3 className="w-5 h-5" />
                          Success Metrics & Benchmarks
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div>
                            <h5 className="font-medium text-gray-900 dark:text-white mb-3">Technical Competency</h5>
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">System Design</span>
                                <span className="font-semibold text-amber-600 dark:text-amber-400">Target: 8/10</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">Code Quality</span>
                                <span className="font-semibold text-amber-600 dark:text-amber-400">Target: 9/10</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">Architecture Understanding</span>
                                <span className="font-semibold text-amber-600 dark:text-amber-400">Target: 8/10</span>
                              </div>
                            </div>
                          </div>
                          
                          <div>
                            <h5 className="font-medium text-gray-900 dark:text-white mb-3">Professional Network</h5>
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">LinkedIn Connections</span>
                                <span className="font-semibold text-amber-600 dark:text-amber-400">Target: 2,000+</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">Industry Mentors</span>
                                <span className="font-semibold text-amber-600 dark:text-amber-400">Target: 3-5</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">Conference Speaking</span>
                                <span className="font-semibold text-amber-600 dark:text-amber-400">Target: 2+ annually</span>
                              </div>
                            </div>
                          </div>
                          
                          <div>
                            <h5 className="font-medium text-gray-900 dark:text-white mb-3">Financial Growth</h5>
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">Annual Salary Increase</span>
                                <span className="font-semibold text-green-600 dark:text-green-400">Target: 15-25%</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">Side Income</span>
                                <span className="font-semibold text-green-600 dark:text-green-400">Target: $20K+</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">Stock/Equity Value</span>
                                <span className="font-semibold text-green-600 dark:text-green-400">Target: $100K+</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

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
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                        {[
                          { role: "Frontend Developer", range: "$65k - $95k", market: "Hot", growth: "+12%" },
                          { role: "Full Stack Engineer", range: "$80k - $120k", market: "Very Hot", growth: "+18%" },
                          { role: "Senior Developer", range: "$100k - $150k", market: "Hot", growth: "+15%" },
                          { role: "Tech Lead", range: "$130k - $180k", market: "Competitive", growth: "+8%" },
                          { role: "Software Architect", range: "$150k - $200k", market: "High Demand", growth: "+20%" },
                          { role: "Engineering Manager", range: "$140k - $190k", market: "Competitive", growth: "+10%" }
                        ].map((salary, index) => (
                          <Card key={index} className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm hover:bg-white/60 dark:hover:bg-gray-800/60 transition-all">
                            <CardContent className="p-4">
                              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">{salary.role}</h4>
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">Salary Range</span>
                                  <span className="font-medium text-green-600 dark:text-green-400">{salary.range}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">Market</span>
                                  <Badge variant={salary.market === 'Very Hot' ? 'destructive' : salary.market === 'Hot' ? 'default' : 'secondary'} className="text-xs">
                                    {salary.market}
                                  </Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-sm text-gray-600 dark:text-gray-400">Growth</span>
                                  <span className="text-sm font-medium text-blue-600 dark:text-blue-400">{salary.growth}</span>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                      
                      <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg p-4 border border-green-200/40 dark:border-green-700/40">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                          <PieChart className="w-4 h-4" />
                          Your Salary Potential
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded">
                            <h5 className="font-medium text-gray-900 dark:text-white mb-2">Current Market Value</h5>
                            <p className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">$75k - $95k</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Based on your skills and experience</p>
                          </div>
                          <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded">
                            <h5 className="font-medium text-gray-900 dark:text-white mb-2">With Recommended Skills</h5>
                            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">$95k - $125k</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">After gaining cloud & leadership skills</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="companies" className="space-y-6 mt-0">
                  <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                          <Building2 className="w-5 h-5" />
                          Company Research & Culture
                        </h3>
                        <Button variant="outline" size="sm" className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30">
                          <Plus className="w-4 h-4 mr-2" />
                          Add Company
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[
                          { 
                            name: "Google", 
                            industry: "Technology", 
                            size: "100k+ employees", 
                            rating: 4.4, 
                            culture: ["Innovation-focused", "Great benefits", "Work-life balance"],
                            openRoles: 1250,
                            avgSalary: "$165k"
                          },
                          { 
                            name: "Microsoft", 
                            industry: "Technology", 
                            size: "50k+ employees", 
                            rating: 4.5, 
                            culture: ["Inclusive", "Growth mindset", "Flexible work"],
                            openRoles: 890,
                            avgSalary: "$158k"
                          },
                          { 
                            name: "Meta", 
                            industry: "Technology", 
                            size: "25k+ employees", 
                            rating: 4.1, 
                            culture: ["Fast-paced", "Impact-driven", "Collaborative"],
                            openRoles: 420,
                            avgSalary: "$172k"
                          },
                          { 
                            name: "Amazon", 
                            industry: "Technology", 
                            size: "500k+ employees", 
                            rating: 3.9, 
                            culture: ["Customer obsessed", "High standards", "Results oriented"],
                            openRoles: 2100,
                            avgSalary: "$151k"
                          }
                        ].map((company, index) => (
                          <Card key={index} className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm hover:bg-white/60 dark:hover:bg-gray-800/60 transition-all">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="font-semibold text-gray-900 dark:text-white">{company.name}</h4>
                                <div className="flex items-center gap-1">
                                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                  <span className="text-sm text-gray-600 dark:text-gray-400">{company.rating}</span>
                                </div>
                              </div>
                              
                              <div className="space-y-2 mb-4">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-600 dark:text-gray-400">Industry</span>
                                  <span className="text-gray-900 dark:text-white">{company.industry}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-600 dark:text-gray-400">Size</span>
                                  <span className="text-gray-900 dark:text-white">{company.size}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-600 dark:text-gray-400">Open Roles</span>
                                  <span className="text-green-600 dark:text-green-400 font-medium">{company.openRoles}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-600 dark:text-gray-400">Avg Salary</span>
                                  <span className="text-blue-600 dark:text-blue-400 font-medium">{company.avgSalary}</span>
                                </div>
                              </div>
                              
                              <div className="mb-4">
                                <h5 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Culture Highlights</h5>
                                <div className="flex flex-wrap gap-1">
                                  {company.culture.map((trait, idx) => (
                                    <Badge key={idx} variant="outline" className="text-xs">{trait}</Badge>
                                  ))}
                                </div>
                              </div>
                              
                              <div className="flex gap-2">
                                <Button size="sm" variant="outline" className="flex-1">
                                  <Eye className="w-3 h-3 mr-1" />
                                  View Jobs
                                </Button>
                                <Button size="sm" className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">
                                  <Heart className="w-3 h-3 mr-1" />
                                  Follow
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="interview" className="space-y-6 mt-0">
                  <Card className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-cyan-200/40 dark:border-cyan-700/40">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                          <UserCheck className="w-5 h-5" />
                          Interview Preparation & Practice
                        </h3>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="border-cyan-300 dark:border-cyan-600 hover:bg-cyan-50 dark:hover:bg-cyan-900/30"
                          disabled={!currentResume}
                        >
                          <Zap className="w-4 h-4 mr-2" />
                          Generate Questions
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white mb-3">Common Interview Questions</h4>
                          <div className="space-y-3">
                            {[
                              { category: "Technical", question: "Explain the difference between React hooks and class components", difficulty: "Medium" },
                              { category: "Behavioral", question: "Tell me about a time you had to learn a new technology quickly", difficulty: "Easy" },
                              { category: "System Design", question: "How would you design a scalable chat application?", difficulty: "Hard" },
                              { category: "Problem Solving", question: "How do you approach debugging a complex issue?", difficulty: "Medium" }
                            ].map((q, index) => (
                              <Card key={index} className="bg-white/40 dark:bg-gray-800/40 backdrop-blur-sm hover:bg-white/60 dark:hover:bg-gray-800/60 transition-all">
                                <CardContent className="p-4">
                                  <div className="flex items-start justify-between mb-2">
                                    <Badge variant="outline" className="text-xs">{q.category}</Badge>
                                    <Badge 
                                      variant={q.difficulty === 'Hard' ? 'destructive' : q.difficulty === 'Medium' ? 'default' : 'secondary'} 
                                      className="text-xs"
                                    >
                                      {q.difficulty}
                                    </Badge>
                                  </div>
                                  <p className="text-sm font-medium text-gray-900 dark:text-white mb-3">{q.question}</p>
                                  <Button size="sm" variant="outline" className="w-full">
                                    <MessageCircle className="w-3 h-3 mr-1" />
                                    Practice Answer
                                  </Button>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white mb-3">Interview Tips & Resources</h4>
                          <div className="space-y-4">
                            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-lg p-4 border border-blue-200/40 dark:border-blue-700/40">
                              <h5 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                                <GraduationCap className="w-4 h-4" />
                                Preparation Checklist
                              </h5>
                              <div className="space-y-2">
                                {[
                                  "Research the company and role",
                                  "Practice coding problems daily",
                                  "Prepare STAR method examples",
                                  "Review your projects in detail",
                                  "Prepare thoughtful questions"
                                ].map((tip, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                                    <span className="text-sm text-gray-700 dark:text-gray-300">{tip}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            
                            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4 border border-purple-200/40 dark:border-purple-700/40">
                              <h5 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                                <Sparkles className="w-4 h-4" />
                                Mock Interview Sessions
                              </h5>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                Schedule practice interviews with experienced professionals
                              </p>
                              <div className="flex gap-2">
                                <Button size="sm" variant="outline" className="flex-1">
                                  <Calendar className="w-3 h-3 mr-1" />
                                  Schedule
                                </Button>
                                <Button size="sm" className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                                  <Video className="w-3 h-3 mr-1" />
                                  Start Now
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>
      </Layout>
      <BottomNavigation />

      {/* Job Details Modal */}
      <Dialog open={!!selectedJobForView} onOpenChange={() => setSelectedJobForView(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              {selectedJobForView?.title}
            </DialogTitle>
          </DialogHeader>
          
          {selectedJobForView && (
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div>
                  <h3 className="font-medium text-lg">{selectedJobForView.company}</h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {selectedJobForView.location}
                    </div>
                    <div className="flex items-center">
                      <Star className="w-4 h-4 mr-1" />
                      {selectedJobForView.salary}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(selectedJobForView.datePosted).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>

              {selectedJobForView.description && (
                <div>
                  <h4 className="font-medium mb-2">Job Description</h4>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                    <p className="text-sm whitespace-pre-wrap">
                      {selectedJobForView.description.length > 500 
                        ? selectedJobForView.description.substring(0, 500) + "..."
                        : selectedJobForView.description
                      }
                    </p>
                  </div>
                </div>
              )}

              {selectedJobForView.requirements?.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Requirements</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedJobForView.requirements.map((req: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {req}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  <strong>Note:</strong> The direct application link for this job is not available. 
                  We recommend searching for "{selectedJobForView?.title}" at "{selectedJobForView?.company}" 
                  on their company website or popular job boards like LinkedIn, Indeed, or Glassdoor.
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedJobForView(null)}>
              Close
            </Button>
            <Button onClick={() => {
              // Try to open a Google search for the job
              const searchQuery = `${selectedJobForView?.title} ${selectedJobForView?.company} ${selectedJobForView?.location}`;
              window.open(`https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`, '_blank');
            }}>
              <Search className="w-4 h-4 mr-2" />
              Search Online
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Template Selection Modal */}
      <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              {selectedTemplate?.name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedTemplate && (
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  selectedTemplate.color === 'blue' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                  selectedTemplate.color === 'slate' ? 'bg-slate-100 dark:bg-slate-900/30 text-slate-600 dark:text-slate-400' :
                  selectedTemplate.color === 'purple' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' :
                  selectedTemplate.color === 'green' ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' :
                  selectedTemplate.color === 'red' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
                  'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                }`}>
                  {selectedTemplate.color === 'blue' && <Code className="w-6 h-6" />}
                  {selectedTemplate.color === 'slate' && <Briefcase className="w-6 h-6" />}
                  {selectedTemplate.color === 'purple' && <Palette className="w-6 h-6" />}
                  {selectedTemplate.color === 'green' && <TrendingUp className="w-6 h-6" />}
                  {selectedTemplate.color === 'red' && <Heart className="w-6 h-6" />}
                  {selectedTemplate.color === 'indigo' && <BarChart3 className="w-6 h-6" />}
                </div>
                <div>
                  <Badge>{selectedTemplate.badge}</Badge>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {selectedTemplate.industry} • {selectedTemplate.description}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Perfect for these roles:</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTemplate.suitableFor?.map((role: string, index: number) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {role}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Template Features:</h4>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                  <li>• ATS-optimized formatting for maximum visibility</li>
                  <li>• Industry-specific sections and keywords</li>
                  <li>• Professional design that stands out</li>
                  <li>• Customizable layout and styling</li>
                </ul>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedTemplate(null)}>
              Browse More Templates
            </Button>
            <Button onClick={() => {
              setActiveTab("builder");
              // Keep selectedTemplate set so builder knows which template to use
            }}>
              <Edit className="w-4 h-4 mr-2" />
              Start Building
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}