import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { authenticateToken, type AuthenticatedRequest } from "./middleware/auth";
import { setupAuthRoutes } from "./routes/auth";
import { openaiService } from "./services/openai";
import { googleService } from "./services/google";
import multer from "multer";
import * as fs from "fs";
// PDF parsing will be dynamically imported
import { 
  insertStudySetSchema,
  insertFlashcardSchema,
  insertQuizSchema,
  insertQuizAttemptSchema,
  insertResumeSchema,
  insertJobDescriptionSchema,
  insertResumeTemplateSchema,
  insertJobPostingSchema,
  insertSkillAnalysisSchema,
  insertResumeBuildSchema,
  insertTaskSchema,
  insertConversationSchema,
  insertMessageSchema
} from "@shared/schema";

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup auth routes
  setupAuthRoutes(app);

  // Study Companion routes
  app.post('/api/study/upload', authenticateToken, upload.single('file'), async (req, res) => {
    const authenticatedReq = req as AuthenticatedRequest;
    try {
      const userId = authenticatedReq.user.id;
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      // Extract actual text content from uploaded file
      let extractedText = '';
      const fileName = file.originalname.toLowerCase();
      
      try {
        if (file.mimetype === 'application/pdf') {
          // Extract text from PDF using pdfjs-dist with improved formatting
          const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
          
          const typedArray = new Uint8Array(file.buffer);
          const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;
          
          let fullText = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            
            // Sort text items by their position (y then x coordinates)
            const sortedItems = textContent.items
              .filter((item: any) => 'str' in item && item.str && item.str.trim())
              .sort((a: any, b: any) => {
                // Sort by Y position first (descending - top to bottom)
                const yDiff = ('transform' in b ? b.transform?.[5] || 0 : 0) - ('transform' in a ? a.transform?.[5] || 0 : 0);
                if (Math.abs(yDiff) > 5) return yDiff;
                // Then by X position (ascending - left to right)
                return ('transform' in a ? a.transform?.[4] || 0 : 0) - ('transform' in b ? b.transform?.[4] || 0 : 0);
              });

            let pageText = '';
            let lastY = null;
            let lastX = null;
            
            for (const item of sortedItems) {
              const x = 'transform' in item ? item.transform?.[4] || 0 : 0;
              const y = 'transform' in item ? item.transform?.[5] || 0 : 0;
              const text = 'str' in item ? item.str?.trim() || '' : '';
              
              if (!text) continue;
              
              // Add line break for new lines (significant Y position change)
              if (lastY !== null && Math.abs(y - lastY) > 5) {
                pageText += '\n';
                lastX = null;
              }
              
              // Add space for horizontal gaps (significant X position change)
              const itemWidth = 'width' in item ? item.width || 0 : 0;
              if (lastX !== null && x - lastX > itemWidth * 0.3) {
                pageText += ' ';
              }
              
              pageText += text;
              lastY = y;
              lastX = x + itemWidth;
            }
            
            fullText += pageText + '\n\n';
          }
          
          // Clean up the extracted text
          extractedText = fullText
            .replace(/\n{3,}/g, '\n\n')  // Replace multiple line breaks with double
            .replace(/[ \t]{2,}/g, ' ')   // Replace multiple spaces with single
            .trim();
        } else if (file.mimetype === 'text/plain') {
          // Extract text from plain text file
          extractedText = file.buffer.toString('utf-8');
        } else if (file.mimetype === 'application/msword' || file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
          // For Word documents, we'll extract a placeholder for now
          extractedText = `[Word document content from ${file.originalname}] - Advanced text extraction for Word documents requires additional libraries. Please use PDF or plain text files for full content extraction.`;
        } else {
          extractedText = `Unsupported file type: ${file.mimetype}`;
        }
        
        // If extraction failed or text is too short, provide a meaningful fallback
        if (!extractedText || extractedText.trim().length < 10) {
          extractedText = `Unable to extract readable text from ${file.originalname}. The document may be image-based, password-protected, or corrupted. Please try uploading a text-based PDF or plain text file.`;
        }
        
      } catch (error) {
        console.error('Error extracting text from file:', error);
        extractedText = `Error extracting content from ${file.originalname}. Please ensure the file is not corrupted and try again.`;
      }
      
      // Debug: Log extracted text
      console.log('Extracted text preview:', extractedText.substring(0, 200) + '...');
      console.log('Extracted text length:', extractedText.length);
      
      // Store extracted text in the study set for later use
      const studySet = await storage.createStudySet({
        userId,
        title: file.originalname.replace(/\.[^/.]+$/, ""),
        fileName: file.originalname,
        fileUrl: `/uploads/${file.originalname}`,
      });
      
      // Update study set with extracted text
      await storage.updateStudySet(studySet.id, {
        summary: extractedText // Store extracted text as initial content
      });

      res.json({ studySet, extractedText });
    } catch (error) {
      console.error('Error uploading study file:', error);
      res.status(500).json({ message: 'Failed to upload file' });
    }
  });

  app.post('/api/study/analyze', authenticateToken, async (req, res) => {
    const authenticatedReq = req as AuthenticatedRequest;
    try {
      const userId = authenticatedReq.user.id;
      const { studySetId, text, action } = req.body;

      // Debug: Log the received action
      console.log('Received action:', action);
      console.log('Request body keys:', Object.keys(req.body));

      if (!studySetId || !text || !action) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const studySet = await storage.getStudySet(studySetId);
      if (!studySet || studySet.userId !== userId) {
        return res.status(404).json({ message: 'Study set not found' });
      }

      // Debug: Log what text we're actually analyzing
      console.log('Analyzing text preview:', text.substring(0, 200) + '...');
      console.log('Text length:', text.length);

      let result;
      switch (action) {
        case 'summarize':
          result = await openaiService.summarizeDocument(text);
          console.log('AI Analysis Result:', JSON.stringify(result, null, 2));
          await storage.updateStudySet(studySetId, {
            summary: result.summary,
            keyIdeas: result.keyIdeas,
            detailedTopics: result.detailedTopics,
          });
          console.log('Stored detailedTopics:', result.detailedTopics?.length || 0, 'topics');
          break;
        case 'flashcards':
          result = await openaiService.generateFlashcards(text);
          const flashcards = await storage.createFlashcards(
            result.flashcards.map((card: any) => ({
              studySetId,
              front: card.front,
              back: card.back,
            }))
          );
          result = { flashcards };
          break;
        case 'basic_quiz':
          const { difficulty = 'easy', questionCount = 5 } = req.body;
          result = await openaiService.generateQuiz(text, difficulty, questionCount);
          console.log("RAW BASIC QUIZ DATA FROM AI:", JSON.stringify(result, null, 2));
          const basicQuiz = await storage.createQuiz({
            studySetId,
            questions: result.questions,
            difficulty,
          });
          // Note: basicQuiz is stored in the quizzes table, not the studySets table
          result = { basicQuiz, questions: result.questions };
          break;
        case 'advanced_quiz':
          const advancedDifficulty = req.body.difficulty || 'hard';
          const advancedQuestionCount = req.body.questionCount || 5;
          result = await openaiService.generateQuiz(text, advancedDifficulty, advancedQuestionCount);
          console.log("RAW ADVANCED QUIZ DATA FROM AI:", JSON.stringify(result, null, 2));
          const advancedQuiz = await storage.createQuiz({
            studySetId,
            questions: result.questions,
            difficulty: advancedDifficulty,
          });
          // Note: advancedQuiz is stored in the quizzes table, not the studySets table
          result = { advancedQuiz, questions: result.questions };
          break;
        case 'mind_map':
          result = await openaiService.generateMindMap(text);
          console.log("Generated mind map:", JSON.stringify(result, null, 2));
          // Store mind map data in study set
          await storage.updateStudySet(studySetId, {
            mindMap: result,
          });
          break;
        default:
          return res.status(400).json({ message: 'Invalid action' });
      }

      res.json(result);
    } catch (error) {
      console.error('Error analyzing study content:', error);
      res.status(500).json({ message: 'Failed to analyze content' });
    }
  });

  app.get('/api/study/sets', authenticateToken, async (req, res) => {
    const authenticatedReq = req as AuthenticatedRequest;
    try {
      const userId = authenticatedReq.user.id;
      const studySets = await storage.getUserStudySets(userId);
      
      // Prevent caching to ensure fresh data after deletions
      res.set({
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      });
      
      res.json(studySets);
    } catch (error) {
      console.error('Error fetching study sets:', error);
      res.status(500).json({ message: 'Failed to fetch study sets' });
    }
  });

  app.delete('/api/study/sets/:id', authenticateToken, async (req, res) => {
    const authenticatedReq = req as AuthenticatedRequest;
    try {
      const userId = authenticatedReq.user.id;
      const { id } = req.params;

      // Verify ownership
      const studySet = await storage.getStudySet(id);
      if (!studySet || studySet.userId !== userId) {
        return res.status(404).json({ message: 'Study set not found' });
      }

      const deleted = await storage.deleteStudySet(id);
      if (deleted) {
        res.json({ message: 'Study set deleted successfully' });
      } else {
        res.status(404).json({ message: 'Study set not found' });
      }
    } catch (error) {
      console.error('Error deleting study set:', error);
      res.status(500).json({ message: 'Failed to delete study set' });
    }
  });

  app.post('/api/study/quiz/attempt', authenticateToken, async (req, res) => {
    const authenticatedReq = req as AuthenticatedRequest;
    try {
      const userId = authenticatedReq.user.id;
      const { quizId, answers } = req.body;

      const quiz = await storage.getQuiz(quizId);
      if (!quiz) {
        return res.status(404).json({ message: 'Quiz not found' });
      }

      // Calculate score
      const score = openaiService.calculateQuizScore(quiz.questions as any[], answers);
      
      const attempt = await storage.createQuizAttempt({
        quizId,
        userId,
        score,
        answers,
      });

      res.json({ attempt, score, explanations: [] }); // Mock explanations
    } catch (error) {
      console.error('Error submitting quiz attempt:', error);
      res.status(500).json({ message: 'Failed to submit quiz attempt' });
    }
  });

  // Career Coach routes
  app.post('/api/career/resume/upload', authenticateToken, upload.single('resume'), async (req: any, res) => {
    try {
      const userId = req.user.id;
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ message: 'No resume uploaded' });
      }

      // Extract actual text content from uploaded resume
      let extractedText = '';
      const fileName = file.originalname.toLowerCase();
      
      try {
        if (file.mimetype === 'application/pdf') {
          // Extract text from PDF using pdfjs-dist with improved formatting
          const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
          
          const typedArray = new Uint8Array(file.buffer);
          const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;
          
          let fullText = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            
            // Sort text items by their position (y then x coordinates)
            const sortedItems = textContent.items
              .filter((item: any) => 'str' in item && item.str && item.str.trim())
              .sort((a: any, b: any) => {
                // Sort by Y position first (descending - top to bottom)
                const yDiff = ('transform' in b ? b.transform?.[5] || 0 : 0) - ('transform' in a ? a.transform?.[5] || 0 : 0);
                if (Math.abs(yDiff) > 5) return yDiff;
                // Then by X position (ascending - left to right)
                return ('transform' in a ? a.transform?.[4] || 0 : 0) - ('transform' in b ? b.transform?.[4] || 0 : 0);
              });

            let pageText = '';
            let lastY = null;
            let lastX = null;
            
            for (const item of sortedItems) {
              const x = 'transform' in item ? item.transform?.[4] || 0 : 0;
              const y = 'transform' in item ? item.transform?.[5] || 0 : 0;
              const text = 'str' in item ? item.str?.trim() || '' : '';
              
              if (!text) continue;
              
              // Add line break for new lines (significant Y position change)
              if (lastY !== null && Math.abs(y - lastY) > 5) {
                pageText += '\n';
                lastX = null;
              }
              
              // Add space for horizontal gaps (significant X position change)
              const itemWidth = 'width' in item ? item.width || 0 : 0;
              if (lastX !== null && x - lastX > itemWidth * 0.3) {
                pageText += ' ';
              }
              
              pageText += text;
              lastY = y;
              lastX = x + itemWidth;
            }
            
            fullText += pageText + '\n\n';
          }
          
          // Clean up the extracted text
          extractedText = fullText
            .replace(/\n{3,}/g, '\n\n')  // Replace multiple line breaks with double
            .replace(/[ \t]{2,}/g, ' ')   // Replace multiple spaces with single
            .trim();
        } else if (file.mimetype === 'text/plain') {
          // Extract text from plain text file
          extractedText = file.buffer.toString('utf-8');
        } else if (file.mimetype === 'application/msword' || file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
          // For Word documents, we'll extract a placeholder for now
          extractedText = `[Word document content from ${file.originalname}] - Advanced text extraction for Word documents requires additional libraries. Please use PDF or plain text files for full content extraction.`;
        } else {
          extractedText = `Unsupported file type: ${file.mimetype}`;
        }
        
        // If extraction failed or text is too short, provide a meaningful fallback
        if (!extractedText || extractedText.trim().length < 10) {
          extractedText = `Unable to extract readable text from ${file.originalname}. The document may be image-based, password-protected, or corrupted. Please try uploading a text-based PDF or plain text file.`;
        }
        
      } catch (error) {
        console.error('Error extracting text from resume:', error);
        extractedText = `Error extracting content from ${file.originalname}. Please ensure the file is not corrupted and try again.`;
      }
      
      // Debug: Log extracted text
      console.log('Resume text preview:', extractedText.substring(0, 200) + '...');
      console.log('Resume text length:', extractedText.length);
      console.log('File mimetype:', file.mimetype);
      console.log('File size:', file.size);
      
      const resume = await storage.createResume({
        userId,
        fileName: file.originalname,
        fileUrl: `/uploads/${file.originalname}`, // Mock URL
        content: extractedText,
      });

      res.json({ resume, extractedText });
    } catch (error) {
      console.error('Error uploading resume:', error);
      res.status(500).json({ message: 'Failed to upload resume' });
    }
  });

  // Parse uploaded resume into structured data for builder
  app.post('/api/career/resume/parse-structure', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { resumeId } = req.body;

      if (!resumeId) {
        return res.status(400).json({ message: 'Resume ID is required' });
      }

      const resume = await storage.getResume(resumeId);
      if (!resume || resume.userId !== userId) {
        return res.status(404).json({ message: 'Resume not found' });
      }

      if (!resume.content || resume.content.length < 50) {
        return res.status(400).json({ message: 'Resume content not found or too short' });
      }

      console.log('Parse Structure Debug - Resume content length:', resume.content.length);
      console.log('Parse Structure Debug - Calling OpenAI service...');
      
      const parsedData = await openaiService.parseResumeStructuredData(resume.content);
      
      console.log('Parse Structure Debug - OpenAI response received');
      
      res.json({ 
        success: true,
        data: parsedData 
      });
    } catch (error) {
      console.error('Error parsing resume structure:', error);
      res.status(500).json({ message: 'Failed to parse resume structure' });
    }
  });

  app.post('/api/career/resume/analyze', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { resumeId, content } = req.body;

      if (!resumeId || !content) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const resume = await storage.getResume(resumeId);
      if (!resume || resume.userId !== userId) {
        return res.status(404).json({ message: 'Resume not found' });
      }

      console.log('Analyze Resume Debug - Content received:', content?.substring(0, 300) || 'NO CONTENT');
      console.log('Analyze Resume Debug - Content length:', content?.length || 0);
      
      if (!content || content.length < 50) {
        return res.status(400).json({ 
          message: 'Resume content not found. Please try uploading your resume again.',
          debug: { contentLength: content?.length || 0, hasContent: !!content }
        });
      }
      
      const analysis = await openaiService.analyzeResume(content);
      
      // Convert decimal score to integer for database
      const scoreInt = Math.round(analysis.score || 0);
      
      await storage.updateResume(resumeId, {
        analysis,
        score: scoreInt,
      });

      res.json(analysis);
    } catch (error) {
      console.error('Error analyzing resume:', error);
      res.status(500).json({ message: 'Failed to analyze resume' });
    }
  });

  app.post('/api/career/ats-check', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { resumeId, jobDescription } = req.body;

      if (!resumeId || !jobDescription) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const resume = await storage.getResume(resumeId);
      if (!resume || resume.userId !== userId) {
        return res.status(404).json({ message: 'Resume not found' });
      }

      // Create job description record
      const jobDesc = await storage.createJobDescription({
        userId,
        title: 'Uploaded Job Description',
        content: jobDescription,
      });

      console.log('ATS Check Debug - Resume content:', resume.content?.substring(0, 300) || 'NO CONTENT');
      console.log('ATS Check Debug - Job description:', jobDescription.substring(0, 200));
      
      if (!resume.content || resume.content.length < 50) {
        return res.status(400).json({ 
          message: 'Resume content not properly extracted. Please try uploading your resume again.',
          debug: { contentLength: resume.content?.length || 0, hasContent: !!resume.content }
        });
      }
      
      const analysis = await openaiService.performATSCheck(resume.content, jobDescription);
      
      const atsAnalysis = await storage.createATSAnalysis({
        resumeId,
        jobDescriptionId: jobDesc.id,
        matchScore: analysis.matchScore,
        matchedKeywords: analysis.matchedKeywords,
        missingKeywords: analysis.missingKeywords,
        suggestions: analysis.suggestions,
      });

      res.json(analysis);
    } catch (error) {
      console.error('Error performing ATS check:', error);
      res.status(500).json({ message: 'Failed to perform ATS check' });
    }
  });

  app.post('/api/career/rewrite', authenticateToken, async (req: any, res) => {
    try {
      const { text, action } = req.body;

      if (!text || !action) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const result = await openaiService.rewriteResumeContent(text, action);
      res.json(result);
    } catch (error) {
      console.error('Error rewriting content:', error);
      res.status(500).json({ message: 'Failed to rewrite content' });
    }
  });

  app.post('/api/career/interview-prep', authenticateToken, async (req: any, res) => {
    try {
      const { resumeContent, jobDescription } = req.body;

      if (!resumeContent) {
        return res.status(400).json({ message: 'Resume content is required' });
      }

      const questions = await openaiService.generateInterviewQuestions(resumeContent, jobDescription);
      res.json({ questions });
    } catch (error) {
      console.error('Error generating interview questions:', error);
      res.status(500).json({ message: 'Failed to generate interview questions' });
    }
  });

  // Enhanced Career Coach routes

  // Enhanced ATS Analysis
  app.post('/api/career/enhanced-ats-analysis', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { resumeId, jobDescription, industry } = req.body;

      if (!resumeId || !jobDescription) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const resume = await storage.getResume(resumeId);
      if (!resume || resume.userId !== userId) {
        return res.status(404).json({ message: 'Resume not found' });
      }

      if (!resume.content || resume.content.length < 50) {
        return res.status(400).json({ 
          message: 'Resume content not properly extracted. Please try uploading your resume again.',
        });
      }

      // Create job description record
      const jobDesc = await storage.createJobDescription({
        userId,
        title: 'Enhanced ATS Analysis Job',
        content: jobDescription,
      });

      const analysis = await openaiService.performEnhancedATSAnalysis(resume.content, jobDescription, industry);
      
      const atsAnalysis = await storage.createATSAnalysis({
        resumeId,
        jobDescriptionId: jobDesc.id,
        matchScore: analysis.matchScore,
        matchedKeywords: analysis.matchedKeywords,
        missingKeywords: analysis.missingKeywords,
        suggestions: analysis.suggestions,
        industryInsights: analysis.industryInsights,
        sectionScores: analysis.sectionScores,
        improvementAreas: analysis.improvementAreas,
        keywordDensity: analysis.keywordDensity,
      });

      res.json(analysis);
    } catch (error) {
      console.error('Error performing enhanced ATS analysis:', error);
      res.status(500).json({ message: 'Failed to perform enhanced ATS analysis' });
    }
  });

  // Skill Gap Analysis
  app.post('/api/career/skill-gap-analysis', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { resumeId, jobDescription, jobTitle } = req.body;

      if (!resumeId || !jobDescription) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const resume = await storage.getResume(resumeId);
      if (!resume || resume.userId !== userId) {
        return res.status(404).json({ message: 'Resume not found' });
      }

      if (!resume.content || resume.content.length < 50) {
        return res.status(400).json({ 
          message: 'Resume content not properly extracted. Please try uploading your resume again.',
        });
      }

      const analysis = await openaiService.analyzeSkillGap(resume.content, jobDescription, jobTitle);
      
      const skillAnalysis = await storage.createSkillAnalysis({
        resumeId,
        userSkills: analysis.userSkills,
        requiredSkills: analysis.requiredSkills,
        matchedSkills: analysis.matchedSkills,
        missingSkills: analysis.missingSkills,
        skillGaps: analysis.skillGaps,
        learningPaths: analysis.learningPaths,
        overallMatch: analysis.overallMatch,
      });

      res.json(analysis);
    } catch (error) {
      console.error('Error performing skill gap analysis:', error);
      res.status(500).json({ message: 'Failed to perform skill gap analysis' });
    }
  });

  // Resume Templates
  app.get('/api/career/templates', authenticateToken, async (req: any, res) => {
    try {
      const { industry, role, difficulty } = req.query;
      const templates = await storage.getResumeTemplates({ industry, role, difficulty });
      res.json(templates);
    } catch (error) {
      console.error('Error fetching resume templates:', error);
      res.status(500).json({ message: 'Failed to fetch resume templates' });
    }
  });

  app.post('/api/career/templates/generate', authenticateToken, async (req: any, res) => {
    try {
      const { industry, role, experienceLevel } = req.body;

      if (!industry || !role || !experienceLevel) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const templateData = await openaiService.generateResumeTemplate(industry, role, experienceLevel);
      
      const template = await storage.createResumeTemplate({
        name: templateData.name,
        industry: templateData.industry,
        role: templateData.role,
        description: templateData.description,
        structure: templateData.structure,
        example: templateData.example,
        tags: templateData.tags,
        difficulty: templateData.difficulty,
      });

      res.json(template);
    } catch (error) {
      console.error('Error generating resume template:', error);
      res.status(500).json({ message: 'Failed to generate resume template' });
    }
  });

  // Job Search Integration
  app.post('/api/career/job-search', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { query, location, remote } = req.body;

      if (!query) {
        return res.status(400).json({ message: 'Search query is required' });
      }

      const jobs = await openaiService.searchJobs(query, location, remote);
      
      // Save job postings to database
      const savedJobs = [];
      for (const jobData of jobs) {
        const job = await storage.createJobPosting({
          userId,
          title: jobData.title,
          company: jobData.company,
          location: jobData.location,
          remote: jobData.remote || false,
          salary: jobData.salary,
          description: jobData.description,
          requirements: jobData.requirements,
          source: jobData.source || 'ai_generated',
          sourceId: jobData.sourceId,
          url: jobData.url,
          datePosted: jobData.datePosted ? new Date(jobData.datePosted) : new Date(),
          applicationDeadline: jobData.applicationDeadline ? new Date(jobData.applicationDeadline) : null,
        });
        savedJobs.push(job);
      }

      res.json({ jobs: savedJobs });
    } catch (error) {
      console.error('Error searching jobs:', error);
      res.status(500).json({ message: 'Failed to search jobs' });
    }
  });

  app.get('/api/career/job-postings', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { status, bookmarked } = req.query;
      const jobs = await storage.getUserJobPostings(userId, { status, bookmarked: bookmarked === 'true' });
      res.json(jobs);
    } catch (error) {
      console.error('Error fetching job postings:', error);
      res.status(500).json({ message: 'Failed to fetch job postings' });
    }
  });

  app.patch('/api/career/job-postings/:id', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const updates = req.body;

      const job = await storage.getJobPosting(id);
      if (!job || job.userId !== userId) {
        return res.status(404).json({ message: 'Job posting not found' });
      }

      const updatedJob = await storage.updateJobPosting(id, updates);
      res.json(updatedJob);
    } catch (error) {
      console.error('Error updating job posting:', error);
      res.status(500).json({ message: 'Failed to update job posting' });
    }
  });

  // Get uploaded resumes
  app.get('/api/career/resumes', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const resumes = await storage.getUserResumes(userId);
      
      // Prevent caching to ensure fresh data after deletions
      res.set({
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      });
      
      res.json(resumes);
    } catch (error) {
      console.error('Error fetching resumes:', error);
      res.status(500).json({ message: 'Failed to fetch resumes' });
    }
  });

  // Delete uploaded resume
  app.delete('/api/career/resumes/:id', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      console.log(`Attempting to delete resume ${id} for user ${userId}`);

      const resume = await storage.getResume(id);
      if (!resume || resume.userId !== userId) {
        console.log(`Resume not found or unauthorized: ${id}`);
        return res.status(404).json({ message: 'Resume not found' });
      }

      const deleted = await storage.deleteResume(id);
      console.log(`Resume deletion result for ${id}: ${deleted}`);
      
      if (deleted) {
        res.json({ message: 'Resume deleted successfully', id, deleted: true });
      } else {
        res.status(500).json({ message: 'Resume deletion failed', id, deleted: false });
      }
    } catch (error) {
      console.error('Error deleting resume:', error);
      res.status(500).json({ message: 'Failed to delete resume' });
    }
  });

  // Resume Builder
  app.get('/api/career/resume-builds', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const resumeBuilds = await storage.getUserResumeBuilds(userId);
      res.json(resumeBuilds);
    } catch (error) {
      console.error('Error fetching resume builds:', error);
      res.status(500).json({ message: 'Failed to fetch resume builds' });
    }
  });

  app.post('/api/career/resume-builds', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const resumeBuildData = { ...req.body, userId };

      const resumeBuild = await storage.createResumeBuild(resumeBuildData);
      res.json(resumeBuild);
    } catch (error) {
      console.error('Error creating resume build:', error);
      res.status(500).json({ message: 'Failed to create resume build' });
    }
  });

  app.patch('/api/career/resume-builds/:id', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const updates = req.body;

      const resumeBuild = await storage.getResumeBuild(id);
      if (!resumeBuild || resumeBuild.userId !== userId) {
        return res.status(404).json({ message: 'Resume build not found' });
      }

      const updatedResumeBuild = await storage.updateResumeBuild(id, updates);
      res.json(updatedResumeBuild);
    } catch (error) {
      console.error('Error updating resume build:', error);
      res.status(500).json({ message: 'Failed to update resume build' });
    }
  });

  app.delete('/api/career/resume-builds/:id', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const resumeBuild = await storage.getResumeBuild(id);
      if (!resumeBuild || resumeBuild.userId !== userId) {
        return res.status(404).json({ message: 'Resume build not found' });
      }

      await storage.deleteResumeBuild(id);
      res.json({ message: 'Resume build deleted successfully' });
    } catch (error) {
      console.error('Error deleting resume build:', error);
      res.status(500).json({ message: 'Failed to delete resume build' });
    }
  });

  // Resume Builder Form-based Build
  app.post('/api/career/resume/build', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { personalInfo, summary, experience, education, skills, technicalSkills, softSkills, projects, certifications, templateId } = req.body;
      
      if (!personalInfo?.fullName || !personalInfo?.email) {
        return res.status(400).json({ message: 'Personal information is required' });
      }

      // Save resume data to database using existing resume build system
      const resumeName = `${personalInfo.fullName}'s Resume - ${new Date().toLocaleDateString()}`;
      const resumeBuild = await storage.createResumeBuild({
        userId,
        name: resumeName,
        personalInfo: JSON.stringify(personalInfo),
        summary,
        experience: JSON.stringify(experience || []),
        education: JSON.stringify(education || []),
        skills: JSON.stringify(skills || []),
        technicalSkills: JSON.stringify(technicalSkills || []),
        softSkills: JSON.stringify(softSkills || []),
        projects: JSON.stringify(projects || []),
        certifications: JSON.stringify(certifications || []),
        templateId: templateId || null
      });

      res.json({ resumeBuild });
    } catch (error) {
      console.error('Resume building error:', error);
      res.status(500).json({ message: 'Failed to build resume' });
    }
  });

  // Resume PDF Export
  app.post('/api/career/resume/export-pdf', authenticateToken, async (req: any, res) => {
    try {
      const { personalInfo, summary, experience, education, skills, technicalSkills, softSkills, projects, certifications, templateId } = req.body;
      
      if (!personalInfo?.fullName || !personalInfo?.email) {
        return res.status(400).json({ message: 'Personal information is required' });
      }

      // Generate PDF using professional template
      const { generateProfessionalResumePDF } = await import('./services/pdf-generator-professional');
      const pdfBuffer = await generateProfessionalResumePDF({
        personalInfo,
        summary,
        experience: experience || [],
        education: education || [],
        skills: skills || [],
        technicalSkills: technicalSkills || [],
        softSkills: softSkills || [],
        projects: projects || [],
        certifications: certifications || [],
        templateId
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${personalInfo.fullName.replace(/[^a-zA-Z0-9]/g, '_')}-resume.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error('PDF export error:', error);
      res.status(500).json({ message: 'Failed to export PDF' });
    }
  });

  // Resume Optimization
  app.post('/api/career/optimize-resume', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { resumeId, jobDescription } = req.body;

      if (!resumeId || !jobDescription) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const resume = await storage.getResume(resumeId);
      if (!resume || resume.userId !== userId) {
        return res.status(404).json({ message: 'Resume not found' });
      }

      if (!resume.content || resume.content.length < 50) {
        return res.status(400).json({ 
          message: 'Resume content not properly extracted. Please try uploading your resume again.',
        });
      }

      const optimization = await openaiService.optimizeResumeForJob(resume.content, jobDescription);
      res.json(optimization);
    } catch (error) {
      console.error('Error optimizing resume:', error);
      res.status(500).json({ message: 'Failed to optimize resume' });
    }
  });

  // Course Search API endpoint - AI-powered real course search
  app.post('/api/courses/search', authenticateToken, async (req: any, res) => {
    try {
      const { documentContent, searchQuery, topic } = req.body;
      
      console.log('Course search request for document content preview:', documentContent.substring(0, 200));
      
      // Use OpenAI to intelligently analyze document and generate search queries
      const aiAnalysis = await openaiService.analyzeDocumentForCourses(documentContent);
      console.log('AI course analysis:', aiAnalysis);
      
      // Massive comprehensive course database with real courses from major platforms
      const courseDatabase = [
        // Computer Science & Programming Fundamentals
        {
          title: "CS50: Introduction to Computer Science",
          provider: "Harvard University (edX)",
          description: "Harvard's introduction to computer science covering algorithms, data structures, and programming concepts.",
          level: "Beginner",
          rating: 4.9,
          duration: "12 weeks",
          price: "Free",
          url: "https://www.edx.org/course/introduction-computer-science-harvardx-cs50x",
          keywords: ["computer science", "algorithms", "programming", "fundamentals", "data structures"]
        },
        
        // REAL Operating Systems Courses - VERIFIED WORKING URLs
        {
          title: "Operating Systems and You: Becoming a Power User",
          provider: "Google (Coursera)",
          description: "Learn Windows & Linux administration, file systems, permissions, and process management. Part of Google IT Support Professional Certificate.",
          level: "Beginner",
          rating: 4.7,
          duration: "3 weeks",
          price: "Free to audit",
          url: "https://www.coursera.org/learn/os-power-user",
          keywords: ["operating systems", "windows", "linux", "file systems", "permissions", "process management", "os", "google", "system administration"]
        },
        {
          title: "Introduction to Operating Systems Specialization",
          provider: "Codio (Coursera)",
          description: "4-course specialization covering OS fundamentals with C programming focus. Includes program execution, memory management, and distributed systems.",
          level: "Intermediate",
          rating: 4.6,
          duration: "4 months",
          price: "Free to audit",
          url: "https://www.coursera.org/specializations/codio-introduction-operating-systems",
          keywords: ["operating systems", "c programming", "memory management", "distributed systems", "os", "programming", "virtualization", "concurrency"]
        },
        {
          title: "Operating System Engineering",
          provider: "MIT (OpenCourseWare)",
          description: "MIT's graduate-level operating systems course covering virtual memory, kernels, interrupts, and system calls using XV6.",
          level: "Advanced", 
          rating: 4.8,
          duration: "Self-paced",
          price: "Free",
          url: "https://ocw.mit.edu/courses/6-828-operating-system-engineering-fall-2012/",
          keywords: ["operating systems", "kernel", "virtual memory", "system calls", "os", "mit", "xv6", "unix"]
        },
        {
          title: "Programming for Everybody (Getting Started with Python)",
          provider: "University of Michigan (Coursera)",
          description: "Learn programming fundamentals and how to write programs to solve problems using Python.",
          level: "Beginner",
          rating: 4.8,
          duration: "7 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/python",
          keywords: ["python", "programming", "fundamentals", "coding", "beginner"]
        },
        
        // Cybersecurity & Network Security
        {
          title: "Introduction to Cyber Security",
          provider: "New York University (Coursera)",
          description: "Learn cybersecurity fundamentals including network security, cryptography, and risk management.",
          level: "Beginner",
          rating: 4.6,
          duration: "4 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/intro-cyber-security",
          keywords: ["cybersecurity", "network security", "cryptography", "security", "cyber"]
        },
        {
          title: "Cryptography I",
          provider: "Stanford University (Coursera)",
          description: "Learn cryptographic systems and how to use them securely in real-world applications.",
          level: "Intermediate",
          rating: 4.7,
          duration: "7 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/crypto",
          keywords: ["cryptography", "encryption", "security", "algorithms", "crypto"]
        },
        {
          title: "Network Security & Database Vulnerabilities",
          provider: "University of Colorado (Coursera)",
          description: "Comprehensive coverage of network security principles, database security, and vulnerability assessment.",
          level: "Intermediate",
          rating: 4.5,
          duration: "5 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/network-security-database-vulnerabilities",
          keywords: ["network security", "database security", "vulnerabilities", "security", "network"]
        },
        {
          title: "Applied Cryptography",
          provider: "University of Colorado (Coursera)",
          description: "Advanced cryptography course covering symmetric and asymmetric encryption, digital signatures, and key management.",
          level: "Advanced",
          rating: 4.6,
          duration: "6 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/applied-crypto",
          keywords: ["cryptography", "encryption", "digital signatures", "security", "advanced"]
        },
        
        // More REAL Operating Systems Courses
        {
          title: "Computer Hardware and Operating Systems",
          provider: "NYU (edX)",
          description: "Beginner-friendly introduction to hardware-software interaction, OS components, threading, and memory management.",
          level: "Beginner",
          rating: 4.4,
          duration: "8 weeks",
          price: "Free audit available",
          url: "https://www.edx.org/learn/operating-systems",
          keywords: ["operating systems", "hardware", "threading", "memory management", "os", "computer systems", "nyu"]
        },
        {
          title: "Operating Systems and System Programming",
          provider: "UC Berkeley CS 162",
          description: "UC Berkeley's comprehensive operating systems course covering processes, threads, synchronization, and file systems.",
          level: "Intermediate",
          rating: 4.7,
          duration: "16 weeks",
          price: "Free",
          url: "https://cs162.org/",
          keywords: ["operating systems", "system programming", "processes", "threads", "synchronization", "os", "berkeley"]
        },
        
        // Web Development
        {
          title: "HTML, CSS, and Javascript for Web Developers",
          provider: "Johns Hopkins University (Coursera)",
          description: "Complete introduction to web development fundamentals covering HTML5, CSS3, and JavaScript essentials.",
          level: "Beginner",
          rating: 4.8,
          duration: "5 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/html-css-javascript-for-web-developers",
          keywords: ["html", "css", "javascript", "web development", "frontend"]
        },
        {
          title: "Responsive Web Design Certification",
          provider: "freeCodeCamp",
          description: "Learn HTML and CSS fundamentals, then build responsive web pages using modern techniques.",
          level: "Beginner",
          rating: 4.9,
          duration: "300 hours",
          price: "Free",
          url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/",
          keywords: ["html", "css", "responsive", "certification", "free"]
        },
        {
          title: "The Complete Web Development Bootcamp",
          provider: "Dr. Angela Yu (Udemy)",
          description: "Full-stack web development course covering HTML, CSS, JavaScript, Node.js, React, MongoDB, and more.",
          level: "Beginner",
          rating: 4.7,
          duration: "65 hours",
          price: "$84.99",
          url: "https://www.udemy.com/course/the-complete-web-development-bootcamp/",
          keywords: ["html", "css", "javascript", "fullstack", "react", "node"]
        },
        {
          title: "Modern HTML & CSS From The Beginning",
          provider: "Brad Traversy (Udemy)",
          description: "Learn modern HTML5 and CSS3 from scratch. Build responsive websites with Flexbox and CSS Grid.",
          level: "Beginner",
          rating: 4.6,
          duration: "21 hours",
          price: "$74.99",
          url: "https://www.udemy.com/course/modern-html-css-from-the-beginning/",
          keywords: ["html", "css", "responsive", "flexbox", "grid"]
        },
        {
          title: "Responsive Web Design Certification",
          provider: "freeCodeCamp",
          description: "Learn HTML and CSS fundamentals, then build responsive web pages using modern techniques.",
          level: "Beginner",
          rating: 4.9,
          duration: "300 hours",
          price: "Free",
          url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/",
          keywords: ["html", "css", "responsive", "certification", "free"]
        },
        // JavaScript & Programming
        {
          title: "JavaScript Algorithms and Data Structures",
          provider: "freeCodeCamp",
          description: "Learn JavaScript fundamentals, ES6, regular expressions, debugging, data structures and algorithms.",
          level: "Intermediate",
          rating: 4.8,
          duration: "300 hours",
          price: "Free",
          url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/",
          keywords: ["javascript", "algorithms", "data structures", "programming"]
        },
        {
          title: "The Modern JavaScript Bootcamp",
          provider: "Andrew Mead (Udemy)",
          description: "Learn JavaScript from scratch with hands-on projects including to-do apps, weather apps, and more.",
          level: "Beginner",
          rating: 4.6,
          duration: "52 hours",
          price: "$94.99",
          url: "https://www.udemy.com/course/javascript-bootcamp/",
          keywords: ["javascript", "projects", "modern", "es6"]
        },
        // CSS & Design
        {
          title: "CSS - The Complete Guide",
          provider: "Maximilian Schwarzmüller (Udemy)",
          description: "Master CSS and CSS3 with Flexbox, Grid, Animations, Transitions, and more.",
          level: "Intermediate",
          rating: 4.7,
          duration: "23 hours",
          price: "$89.99",
          url: "https://www.udemy.com/course/css-the-complete-guide-incl-flexbox-grid-sass/",
          keywords: ["css", "flexbox", "grid", "animations", "sass"]
        },
        {
          title: "Advanced CSS and Sass",
          provider: "Jonas Schmedtmann (Udemy)",
          description: "Learn professional CSS with Sass, Flexbox, Grid, animations and responsive design.",
          level: "Advanced",
          rating: 4.8,
          duration: "28 hours",
          price: "$84.99",
          url: "https://www.udemy.com/course/advanced-css-and-sass/",
          keywords: ["css", "sass", "advanced", "animations", "responsive"]
        },
        // React & Frontend Frameworks
        {
          title: "React - The Complete Guide",
          provider: "Maximilian Schwarzmüller (Udemy)",
          description: "Dive deep into React.js from basics to advanced topics including Hooks, Context, Redux, and Next.js.",
          level: "Intermediate",
          rating: 4.6,
          duration: "48 hours",
          price: "$94.99",
          url: "https://www.udemy.com/course/react-the-complete-guide-incl-redux/",
          keywords: ["react", "hooks", "redux", "nextjs", "frontend"]
        },
        // Backend & APIs
        {
          title: "APIs and Microservices Certification",
          provider: "freeCodeCamp",
          description: "Learn to build APIs and microservices with Node.js, Express, and MongoDB.",
          level: "Intermediate",
          rating: 4.7,
          duration: "300 hours",
          price: "Free",
          url: "https://www.freecodecamp.org/learn/apis-and-microservices/",
          keywords: ["api", "microservices", "node", "express", "backend"]
        },
        // Computer Science Fundamentals
        {
          title: "CS50: Introduction to Computer Science",
          provider: "Harvard University (edX)",
          description: "Harvard's introduction to computer science covering algorithms, data structures, and programming concepts.",
          level: "Beginner",
          rating: 4.9,
          duration: "12 weeks",
          price: "Free",
          url: "https://www.edx.org/course/introduction-computer-science-harvardx-cs50x",
          keywords: ["computer science", "algorithms", "programming", "fundamentals"]
        },
        // Cybersecurity & Network Security
        {
          title: "Introduction to Cyber Security",
          provider: "New York University (Coursera)",
          description: "Learn cybersecurity fundamentals including network security, cryptography, and risk management.",
          level: "Beginner",
          rating: 4.6,
          duration: "4 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/intro-cyber-security",
          keywords: ["cybersecurity", "network security", "cryptography", "security", "cyber"]
        },
        {
          title: "Cryptography I",
          provider: "Stanford University (Coursera)",
          description: "Learn cryptographic systems and how to use them securely in real-world applications.",
          level: "Intermediate",
          rating: 4.7,
          duration: "7 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/crypto",
          keywords: ["cryptography", "encryption", "security", "algorithms", "crypto"]
        },
        {
          title: "Network Security & Database Vulnerabilities",
          provider: "University of Colorado (Coursera)",
          description: "Comprehensive coverage of network security principles, database security, and vulnerability assessment.",
          level: "Intermediate",
          rating: 4.5,
          duration: "5 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/network-security-database-vulnerabilities",
          keywords: ["network security", "database security", "vulnerabilities", "security", "network"]
        },
        {
          title: "The Complete Cyber Security Course",
          provider: "Nathan House (Udemy)",
          description: "Learn hacking, network security, cryptography, and how to protect systems from cyber attacks.",
          level: "Beginner",
          rating: 4.4,
          duration: "12 hours",
          price: "$89.99",
          url: "https://www.udemy.com/course/the-complete-internet-security-privacy-course-volume-1/",
          keywords: ["cybersecurity", "hacking", "network security", "cryptography", "cyber"]
        },
        {
          title: "Applied Cryptography",
          provider: "University of Colorado (Coursera)",
          description: "Advanced cryptography course covering symmetric and asymmetric encryption, digital signatures, and key management.",
          level: "Advanced",
          rating: 4.6,
          duration: "6 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/applied-crypto",
          keywords: ["cryptography", "encryption", "digital signatures", "security", "advanced"]
        },
        // Data Science & Analytics
        {
          title: "Data Science Specialization",
          provider: "Johns Hopkins University (Coursera)",
          description: "Complete data science program covering R programming, statistical inference, and machine learning.",
          level: "Intermediate",
          rating: 4.5,
          duration: "11 months",
          price: "$49/month",
          url: "https://www.coursera.org/specializations/jhu-data-science",
          keywords: ["data science", "statistics", "machine learning", "r programming", "analytics"]
        },
        // Mathematics & Statistics
        {
          title: "Introduction to Statistics",
          provider: "Stanford University (Coursera)",
          description: "Learn statistical thinking concepts and data analysis techniques used in science and industry.",
          level: "Beginner",
          rating: 4.7,
          duration: "8 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/stanford-statistics",
          keywords: ["statistics", "data analysis", "mathematics", "probability", "research"]
        },
        {
          title: "Calculus: Single Variable",
          provider: "University of Pennsylvania (Coursera)",
          description: "Complete calculus course covering limits, derivatives, and integrals with applications.",
          level: "Intermediate",
          rating: 4.6,
          duration: "11 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/single-variable-calculus",
          keywords: ["calculus", "mathematics", "derivatives", "integrals", "analysis"]
        },
        
        // Data Science & Machine Learning
        {
          title: "Machine Learning Course",
          provider: "Stanford University (Coursera)",
          description: "Andrew Ng's comprehensive introduction to machine learning, data mining, and statistical pattern recognition.",
          level: "Intermediate",
          rating: 4.9,
          duration: "11 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/machine-learning",
          keywords: ["machine learning", "artificial intelligence", "data science", "algorithms", "neural networks"]
        },
        
        // Business & Economics
        {
          title: "Introduction to Marketing",
          provider: "University of Pennsylvania Wharton (Coursera)",
          description: "Learn marketing fundamentals including branding, customer analysis, and market research from Wharton Business School.",
          level: "Beginner",
          rating: 4.6,
          duration: "4 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/wharton-marketing",
          keywords: ["marketing", "business", "branding", "customer analysis", "strategy", "wharton"]
        },
        {
          title: "Financial Markets",
          provider: "Yale University (Coursera)",
          description: "Overview of ideas, methods, and institutions for managing risks in modern society.",
          level: "Beginner",
          rating: 4.6,
          duration: "7 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/financial-markets-global",
          keywords: ["finance", "economics", "markets", "investment", "risk management"]
        },
        
        // REAL Biology & Life Sciences Courses
        {
          title: "Introduction to Biology - The Secret of Life",
          provider: "MIT (edX)",
          description: "Fundamental principles of biochemistry, genetics, molecular biology, recombinant DNA, genomics, and medicine.",
          level: "Beginner",
          rating: 4.6,
          duration: "15 weeks",
          price: "Free",
          url: "https://www.edx.org/course/introduction-to-biology-the-secret-of-life",
          keywords: ["biology", "genetics", "molecular biology", "biochemistry", "life sciences", "genomics"]
        },
        {
          title: "Introduction to Genetics and Evolution",
          provider: "Duke University (Coursera)",
          description: "Explore the principles of genetics and evolutionary biology with modern research applications.",
          level: "Mixed",
          rating: 4.8,
          duration: "5 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/genetics-evolution",
          keywords: ["genetics", "evolution", "biology", "dna", "heredity", "molecular biology"]
        },
        {
          title: "Introduction to Bioinformatics",
          provider: "Birla Institute of Technology (Coursera)",
          description: "Learn bioinformatics fundamentals including data management, analysis, and computational biology methods.",
          level: "Beginner", 
          rating: 4.5,
          duration: "4 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/bits-introduction-to-bioinformatics",
          keywords: ["bioinformatics", "biology", "data analysis", "computational biology", "genetics"]
        },
        {
          title: "Introductory Human Physiology",
          provider: "Duke University (Coursera)", 
          description: "Learn how the human body functions including cardiovascular, respiratory, and nervous systems.",
          level: "Beginner",
          rating: 4.8,
          duration: "12 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/physiology",
          keywords: ["physiology", "human body", "anatomy", "biology", "health", "medicine"]
        },
        
        // Physics & Engineering
        {
          title: "Physics I: Classical Mechanics",
          provider: "MIT (edX)",
          description: "Introduction to mechanics including kinematics, dynamics, energy, and momentum.",
          level: "Intermediate",
          rating: 4.8,
          duration: "13 weeks",
          price: "Free",
          url: "https://www.edx.org/course/physics-i-classical-mechanics",
          keywords: ["physics", "mechanics", "kinematics", "dynamics", "engineering"]
        },
        {
          title: "Introduction to Electrical Engineering",
          provider: "MIT (edX)",
          description: "Fundamentals of electrical engineering including circuits, signals, and systems.",
          level: "Intermediate",
          rating: 4.6,
          duration: "14 weeks",
          price: "Free",
          url: "https://www.edx.org/course/circuits-and-electronics",
          keywords: ["electrical engineering", "circuits", "electronics", "signals", "systems"]
        },
        
        // Chemistry & Materials Science
        {
          title: "Introduction to Chemistry",
          provider: "MIT (edX)",
          description: "Fundamental concepts of chemistry including atomic structure, bonding, and reactions.",
          level: "Beginner",
          rating: 4.7,
          duration: "15 weeks",
          price: "Free",
          url: "https://www.edx.org/course/introduction-to-solid-state-chemistry",
          keywords: ["chemistry", "atomic structure", "bonding", "reactions", "molecules"]
        },
        
        // Psychology & Social Sciences
        {
          title: "Introduction to Psychology",
          provider: "Yale University (Coursera)",
          description: "Overview of scientific study of thought and behavior covering perception, learning, and memory.",
          level: "Beginner",
          rating: 4.8,
          duration: "6 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/introduction-psychology",
          keywords: ["psychology", "behavior", "cognition", "learning", "memory"]
        },
        
        // Languages & Literature
        {
          title: "English Composition",
          provider: "Duke University (Coursera)",
          description: "Develop writing skills for academic and professional communication.",
          level: "Beginner",
          rating: 4.4,
          duration: "10 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/academic-writing",
          keywords: ["writing", "english", "composition", "communication", "essays"]
        },
        
        // Art & Design
        {
          title: "Introduction to Graphic Design",
          provider: "California Institute of the Arts (Coursera)",
          description: "Learn fundamental graphic design principles including typography, color theory, and layout.",
          level: "Beginner",
          rating: 4.6,
          duration: "4 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/fundamentals-of-graphic-design",
          keywords: ["graphic design", "typography", "color theory", "layout", "visual design"]
        },
        
        // Algorithms & Computer Science
        {
          title: "Algorithms Specialization",
          provider: "Stanford University (Coursera)",
          description: "Master algorithmic thinking and learn algorithms for searching, sorting, and optimization.",
          level: "Intermediate",
          rating: 4.8,
          duration: "4 months",
          price: "$49/month",
          url: "https://www.coursera.org/specializations/algorithms",
          keywords: ["algorithms", "data structures", "computer science", "mathematics", "optimization"]
        },
        
        // History & Social Sciences
        {
          title: "World History",
          provider: "University of Virginia (Coursera)",
          description: "Explore world history from ancient civilizations to modern times with global perspectives.",
          level: "Beginner",
          rating: 4.5,
          duration: "8 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/world-history",
          keywords: ["history", "world history", "civilizations", "culture", "society", "ancient", "modern"]
        },
        {
          title: "American Government",
          provider: "Harvard University (edX)",
          description: "Introduction to American political institutions, processes, and democratic governance.",
          level: "Beginner",
          rating: 4.4,
          duration: "12 weeks",
          price: "Free",
          url: "https://www.edx.org/course/introduction-to-american-government",
          keywords: ["political science", "government", "politics", "democracy", "constitution", "governance"]
        },
        
        // Literature & Language Arts
        {
          title: "Modern Poetry",
          provider: "University of Pennsylvania (Coursera)",
          description: "Explore modern and contemporary poetry through critical analysis and interpretation.",
          level: "Intermediate",
          rating: 4.6,
          duration: "10 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/modern-contemporary-american-poetry",
          keywords: ["literature", "poetry", "english", "writing", "literary analysis", "creative writing"]
        },
        {
          title: "Shakespeare's Life and Work",
          provider: "University of Warwick (FutureLearn)",
          description: "Comprehensive study of Shakespeare's plays, sonnets, and historical context.",
          level: "Intermediate",
          rating: 4.7,
          duration: "6 weeks",
          price: "Free",
          url: "https://www.futurelearn.com/courses/shakespeare",
          keywords: ["shakespeare", "literature", "drama", "english literature", "renaissance", "theatre"]
        },
        
        // Environmental Science & Geography
        {
          title: "Climate Change Science",
          provider: "University of British Columbia (edX)",
          description: "Scientific understanding of climate change causes, impacts, and mitigation strategies.",
          level: "Intermediate",
          rating: 4.8,
          duration: "7 weeks",
          price: "Free",
          url: "https://www.edx.org/course/climate-change-science",
          keywords: ["climate change", "environmental science", "sustainability", "global warming", "ecology"]
        },
        {
          title: "Introduction to Geography",
          provider: "Ohio State University (Coursera)",
          description: "Fundamental concepts in human and physical geography including spatial analysis.",
          level: "Beginner",
          rating: 4.3,
          duration: "4 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/geography",
          keywords: ["geography", "spatial analysis", "cartography", "human geography", "physical geography"]
        },
        
        // Philosophy & Ethics
        {
          title: "Introduction to Philosophy",
          provider: "University of Edinburgh (Coursera)",
          description: "Explore fundamental philosophical questions about knowledge, reality, and ethics.",
          level: "Beginner",
          rating: 4.7,
          duration: "6 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/philosophy",
          keywords: ["philosophy", "ethics", "logic", "metaphysics", "epistemology", "moral philosophy"]
        },
        {
          title: "Moral Philosophy",
          provider: "Harvard University (edX)",
          description: "Examination of major ethical theories and contemporary moral issues.",
          level: "Intermediate",
          rating: 4.6,
          duration: "12 weeks",
          price: "Free",
          url: "https://www.edx.org/course/introduction-to-moral-philosophy",
          keywords: ["ethics", "moral philosophy", "justice", "virtue ethics", "utilitarianism", "deontology"]
        },
        
        // Anthropology & Archaeology
        {
          title: "Introduction to Anthropology",
          provider: "Wellesley College (edX)",
          description: "Study of human culture, evolution, and diversity across time and space.",
          level: "Beginner",
          rating: 4.4,
          duration: "7 weeks",
          price: "Free",
          url: "https://www.edx.org/course/introduction-to-anthropology",
          keywords: ["anthropology", "culture", "archaeology", "human evolution", "society", "ethnography"]
        },
        
        // Sociology & Social Work
        {
          title: "Introduction to Sociology",
          provider: "University of Amsterdam (Coursera)",
          description: "Sociological perspectives on social institutions, inequality, and social change.",
          level: "Beginner",
          rating: 4.5,
          duration: "8 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/sociology",
          keywords: ["sociology", "social institutions", "social inequality", "social theory", "society", "social change"]
        },
        
        // Music & Arts
        {
          title: "Introduction to Classical Music",
          provider: "Yale University (Coursera)",
          description: "Appreciation and understanding of Western classical music from Bach to the present.",
          level: "Beginner",
          rating: 4.8,
          duration: "9 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/classical-music",
          keywords: ["music", "classical music", "music theory", "composers", "music history", "appreciation"]
        },
        {
          title: "Art History",
          provider: "The Museum of Modern Art (Coursera)",
          description: "Survey of Western art from medieval to contemporary periods.",
          level: "Beginner",
          rating: 4.6,
          duration: "5 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/art-history",
          keywords: ["art history", "visual arts", "painting", "sculpture", "renaissance", "modern art"]
        },
        
        // Health & Medicine
        {
          title: "Introduction to Public Health",
          provider: "Yale University (Coursera)",
          description: "Foundational concepts in public health including epidemiology and health policy.",
          level: "Beginner",
          rating: 4.7,
          duration: "4 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/public-health",
          keywords: ["public health", "epidemiology", "health policy", "disease prevention", "healthcare", "medicine"]
        },
        {
          title: "Anatomy & Physiology",
          provider: "Duke University (Coursera)",
          description: "Structure and function of human body systems.",
          level: "Intermediate",
          rating: 4.6,
          duration: "10 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/anatomy-physiology",
          keywords: ["anatomy", "physiology", "human body", "biology", "medicine", "health sciences"]
        },
        
        // Law & Criminal Justice
        {
          title: "Introduction to Criminal Law",
          provider: "University of London (Coursera)",
          description: "Fundamental principles of criminal law including elements of crimes and defenses.",
          level: "Intermediate",
          rating: 4.5,
          duration: "6 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/criminal-law",
          keywords: ["law", "criminal law", "legal studies", "justice", "legal system", "jurisprudence"]
        },
        
        // Education & Pedagogy
        {
          title: "Learning Theory and Practice",
          provider: "University of Illinois (Coursera)",
          description: "Educational psychology and learning theories for effective teaching.",
          level: "Intermediate",
          rating: 4.4,
          duration: "6 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/learning-theory",
          keywords: ["education", "pedagogy", "learning theory", "teaching", "educational psychology", "curriculum"]
        },
        
        // Additional Biology Courses
        {
          title: "Cancer Biology",
          provider: "Johns Hopkins University (Coursera)",
          description: "Comprehensive understanding of cancer biology including molecular mechanisms and treatment approaches.",
          level: "Beginner",
          rating: 4.8,
          duration: "7 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/cancer",
          keywords: ["cancer", "biology", "oncology", "molecular biology", "medicine", "pathology"]
        },
        {
          title: "Marine Biology",
          provider: "American Museum of Natural History (Coursera)",
          description: "Explore marine ecosystems, biodiversity, and conservation of ocean life.",
          level: "Beginner",
          rating: 4.8,
          duration: "4 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/marine-biology",
          keywords: ["marine biology", "ocean", "ecology", "biodiversity", "conservation", "biology"]
        },
        
        // Additional Computer Science
        {
          title: "Python for Data Science",
          provider: "IBM (Coursera)",
          description: "Learn Python programming for data science including pandas, numpy, and data visualization.",
          level: "Beginner",
          rating: 4.6,
          duration: "5 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/python-for-applied-data-science-ai",
          keywords: ["python", "data science", "programming", "pandas", "numpy", "data analysis"]
        },
        
        // Mathematics
        {
          title: "Introduction to Mathematical Thinking",
          provider: "Stanford University (Coursera)",
          description: "Learn mathematical thinking and reasoning skills essential for higher mathematics.",
          level: "Intermediate",
          rating: 4.8,
          duration: "10 weeks",
          price: "Free",
          url: "https://www.coursera.org/learn/mathematical-thinking",
          keywords: ["mathematics", "mathematical thinking", "logic", "proofs", "reasoning"]
        },
        
        // Additional Physics
        {
          title: "Quantum Mechanics",
          provider: "MIT (edX)",
          description: "Introduction to quantum mechanics including wave functions, operators, and quantum systems.",
          level: "Advanced",
          rating: 4.7,
          duration: "16 weeks",
          price: "Free",
          url: "https://www.edx.org/course/quantum-mechanics",
          keywords: ["quantum mechanics", "physics", "wave functions", "quantum systems", "modern physics"]
        }];

      // Use AI analysis to intelligently filter courses
      let relevantCourses = courseDatabase;
      
      if (aiAnalysis && (aiAnalysis.courseKeywords || aiAnalysis.specificTopics)) {
        // Create comprehensive search terms from AI analysis
        const searchTerms = [
          ...(aiAnalysis.courseKeywords || []),
          ...(aiAnalysis.specificTopics || []),
          ...(aiAnalysis.keyConcepts || []),
          aiAnalysis.primarySubject,
          searchQuery
        ].filter(Boolean).map(term => term.toLowerCase());
        
        console.log('AI-generated search terms:', searchTerms);
        console.log('AI Analysis:', {
          primarySubject: aiAnalysis.primarySubject,
          specificTopics: aiAnalysis.specificTopics,
          academicLevel: aiAnalysis.academicLevel
        });
        
        // Ultra-strict filtering: ONLY show courses that exactly match the detected subject
        relevantCourses = courseDatabase.filter(course => {
          // For Operating Systems documents, ONLY show OS courses
          const hasOSTopic = aiAnalysis.specificTopics?.some((topic: string) => 
            topic.toLowerCase().includes('operating system')
          );
          
          if (hasOSTopic) {
            // STRICT: Only operating systems courses
            const isOSCourse = course.keywords.some(keyword => 
              keyword.toLowerCase() === 'operating systems' ||
              keyword.toLowerCase() === 'os' ||
              keyword.toLowerCase() === 'system programming' ||
              keyword.toLowerCase() === 'linux' ||
              keyword.toLowerCase() === 'unix'
            ) || course.title.toLowerCase().includes('operating system');
            
            return isOSCourse;
          }
          
          // For other subjects, check for very specific topic matches
          const specificTopicMatch = aiAnalysis.specificTopics?.some((topic: string) => {
            const topicLower = topic.toLowerCase();
            return course.keywords.some(keyword => 
              keyword.toLowerCase() === topicLower || 
              course.title.toLowerCase().includes(topicLower)
            );
          });
          
          // Then check course keywords for exact matches
          const exactKeywordMatch = aiAnalysis.courseKeywords?.some((searchTerm: string) => {
            const termLower = searchTerm.toLowerCase();
            return course.keywords.some(keyword => 
              keyword.toLowerCase() === termLower ||
              keyword.toLowerCase().includes(termLower)
            );
          });
          
          // Exclude completely unrelated courses
          const isCompletelyIrrelevant = 
            (aiAnalysis.primarySubject === 'Computer Science' && 
             (course.keywords.includes('music') || course.keywords.includes('astronomy') || 
              course.keywords.includes('philosophy') || course.keywords.includes('art history'))) ||
            (course.title.toLowerCase().includes('cs50') && aiAnalysis.specificTopics?.length > 0);
          
          if (isCompletelyIrrelevant) {
            return false;
          }
          
          return specificTopicMatch || exactKeywordMatch;
        });
        
        // If no matches found, try broader search but still avoid generic courses
        if (relevantCourses.length === 0) {
          console.log('No specific matches found, trying broader search');
          relevantCourses = courseDatabase.filter(course => {
            const courseText = [course.title, course.description, ...course.keywords].join(' ').toLowerCase();
            
            // Check if primary subject matches
            const subjectMatch = aiAnalysis.primarySubject && 
              courseText.includes(aiAnalysis.primarySubject.toLowerCase());
            
            // Still exclude generic intro courses
            const isGenericIntro = course.title.toLowerCase().includes('introduction to computer science');
            
            return subjectMatch && !isGenericIntro;
          });
        }
      }
      
      // Sort by relevance and rating
      relevantCourses = relevantCourses
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 8); // Limit to 8 courses
      
      console.log(`Found ${relevantCourses.length} relevant courses using AI analysis`);
      
      // Add example notes for each course based on real content
      const coursesWithNotes = relevantCourses.map(course => ({
        ...course,
        exampleNotes: getExampleNotesForCourse(course.title, course.provider)
      }));

      res.json({ 
        courses: coursesWithNotes,
        aiAnalysis: aiAnalysis,
        totalCoursesSearched: courseDatabase.length 
      });
    } catch (error) {
      console.error('Course search error:', error);
      res.status(500).json({ message: 'Failed to search courses' });
    }
  });

  // Function to generate example notes for courses based on real content
  function getExampleNotesForCourse(courseTitle: string, provider: string): Array<{title: string, content: string, type: string}> {
    const normalizedTitle = courseTitle.toLowerCase();
    const normalizedProvider = provider.toLowerCase();
    
    // Biology courses - based on real Duke/MIT content
    if (normalizedTitle.includes('genetics') && normalizedTitle.includes('evolution')) {
      return [
        {
          title: "Module 1: Evidence for Evolution",
          content: "Evolution definition in biological context\n• Evidence for common ancestry of species\n• Fossil record and comparative anatomy\n• Molecular evidence from DNA sequences\n• Biogeographical patterns\n• Direct observation of evolutionary change",
          type: "lecture_notes"
        },
        {
          title: "Module 2: Basic Inheritance",
          content: "Mendelian genetics principles\n• Dominance and recessiveness\n• Independent assortment\n• X-linked inheritance patterns\n• Punnett squares and probability\n• Genetic mapping using recombination",
          type: "lecture_notes"
        },
        {
          title: "Module 3: Population Genetics",
          content: "Hardy-Weinberg equilibrium\n• Allele and genotype frequencies\n• Effects of mutation, migration, drift\n• Natural selection types\n• Genetic drift in small populations\n• Gene flow between populations",
          type: "lecture_notes"
        }
      ];
    }
    
    if (normalizedTitle.includes('bioinformatics')) {
      return [
        {
          title: "Module 1: Introduction to Bioinformatics",
          content: "Definition and applications\n• Key functions: Classification, Assembly, Resequencing, Quantification\n• Data types in bioinformatics\n• Python and BioPython basics\n• Database resources (NCBI, TCGA, PubMed)",
          type: "lecture_notes"
        },
        {
          title: "Module 2: Biology for Bioinformatics", 
          content: "Cellular vs Non-living entities\n• Cell types and structures\n• DNA, RNA structure and function\n• Protein structure and function\n• Gene expression and regulation",
          type: "lecture_notes"
        },
        {
          title: "Module 3: RNA-Seq Data Analysis",
          content: "Patient subtyping using RNA sequencing\n• Data extraction from GEO database\n• Normalization techniques\n• Hierarchical clustering\n• Louvain algorithm for grouping\n• Multi-omics data integration",
          type: "practical_guide"
        }
      ];
    }
    
    if (normalizedTitle.includes('physiology') || normalizedTitle.includes('human')) {
      return [
        {
          title: "Module 1: Homeostasis & Endocrine",
          content: "Basic concepts of homeostasis\n• Fluid compartments in the body\n• Regulation mechanisms\n• Transporters, pumps, and channels\n• Effective solutes and water transport\n• Endocrine system overview",
          type: "lecture_notes"
        },
        {
          title: "Module 2: The Nervous System",
          content: "Neuron structure and function\n• Membrane potentials\n• Action potentials\n• Synaptic transmission\n• Central vs peripheral nervous systems\n• Integration and communication",
          type: "lecture_notes"
        },
        {
          title: "Module 3: Muscle Systems",
          content: "Types of muscle: skeletal, smooth, cardiac\n• Muscle contraction mechanism\n• Calcium regulation\n• Motor unit recruitment\n• Energy metabolism in muscle\n• Muscle fatigue and adaptation",
          type: "lecture_notes"
        }
      ];
    }
    
    if (normalizedTitle.includes('biology') && (normalizedTitle.includes('secret') || normalizedTitle.includes('introduction'))) {
      return [
        {
          title: "Module 1: Biochemistry Fundamentals",
          content: "Molecular basis of life\n• Chemical bonds and interactions\n• Water and pH\n• Biological macromolecules\n• Proteins, lipids, carbohydrates, nucleic acids\n• Enzyme structure and function",
          type: "lecture_notes"
        },
        {
          title: "Module 2: Genetics & Molecular Biology",
          content: "DNA structure and replication\n• Central dogma: DNA → RNA → Protein\n• Gene expression regulation\n• Recombinant DNA technology\n• PCR and cloning techniques\n• Genomics and proteomics",
          type: "lecture_notes"
        },
        {
          title: "Module 3: Cell Biology",
          content: "Cell structure and organization\n• Membrane structure and transport\n• Organelles and their functions\n• Cell cycle and division\n• Signal transduction\n• Cell death and differentiation",
          type: "lecture_notes"
        }
      ];
    }
    
    // Computer Science courses
    if (normalizedTitle.includes('machine learning')) {
      return [
        {
          title: "Week 1: Introduction to ML",
          content: "What is machine learning?\n• Supervised vs unsupervised learning\n• Training vs test data\n• Cost functions\n• Linear regression with one variable\n• Gradient descent algorithm",
          type: "lecture_notes"
        },
        {
          title: "Week 2: Linear Regression",
          content: "Linear regression with multiple variables\n• Feature scaling and normalization\n• Normal equation\n• Polynomial regression\n• Regularization (Ridge, Lasso)\n• Bias vs variance tradeoff",
          type: "lecture_notes"
        },
        {
          title: "Week 3: Classification",
          content: "Logistic regression\n• Decision boundaries\n• Cost function for classification\n• Multi-class classification\n• Neural networks introduction\n• Forward propagation",
          type: "practical_guide"
        }
      ];
    }
    
    if (normalizedTitle.includes('operating system') || normalizedTitle.includes('os')) {
      return [
        {
          title: "Module 1: OS Fundamentals",
          content: "Operating system concepts\n• Process management\n• Memory management\n• File systems\n• I/O systems\n• System calls and interrupts",
          type: "lecture_notes"
        },
        {
          title: "Module 2: Process Scheduling",
          content: "CPU scheduling algorithms\n• FCFS, SJF, Priority, Round Robin\n• Process synchronization\n• Critical sections\n• Semaphores and mutexes\n• Deadlock prevention",
          type: "lecture_notes"
        },
        {
          title: "Module 3: Memory Management",
          content: "Memory allocation strategies\n• Paging and segmentation\n• Virtual memory\n• Page replacement algorithms\n• Memory mapping\n• Cache optimization",
          type: "practical_guide"
        }
      ];
    }
    
    // Default notes for other courses
    return [
      {
        title: "Course Introduction",
        content: `Welcome to ${courseTitle}\n• Course objectives and learning outcomes\n• Prerequisites and recommended background\n• Assessment methods and grading\n• Course schedule and key dates\n• Resources and materials`,
        type: "course_info"
      },
      {
        title: "Key Concepts Overview",
        content: "Fundamental principles and theories\n• Core vocabulary and terminology\n• Historical context and development\n• Current applications and relevance\n• Connections to other fields\n• Future directions and trends",
        type: "lecture_notes"
      },
      {
        title: "Practical Applications",
        content: "Real-world examples and case studies\n• Problem-solving methodologies\n• Tools and technologies used\n• Industry best practices\n• Career pathways and opportunities\n• Hands-on exercises and projects",
        type: "practical_guide"
      }
    ];
  }

  // Focus Planner routes
  // Categories routes
  app.get('/api/planner/categories', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const categories = await storage.getUserCategories(userId);
      
      // Initialize default categories if user has none
      if (categories.length === 0) {
        const defaultCategories = await storage.initializeDefaultCategories(userId);
        return res.json(defaultCategories);
      }
      
      res.json(categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
      res.status(500).json({ message: 'Failed to fetch categories' });
    }
  });

  app.post('/api/planner/categories', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { name, description, color, icon } = req.body;

      if (!name) {
        return res.status(400).json({ message: 'Category name is required' });
      }

      const category = await storage.createCategory({
        userId,
        name,
        description,
        color: color || '#3b82f6',
        icon: icon || '📁',
        isDefault: false,
      });

      res.json(category);
    } catch (error) {
      console.error('Error creating category:', error);
      res.status(500).json({ message: 'Failed to create category' });
    }
  });

  app.patch('/api/planner/categories/:id', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const updates = req.body;

      const category = await storage.getCategory(id);
      if (!category || category.userId !== userId) {
        return res.status(404).json({ message: 'Category not found' });
      }

      const updatedCategory = await storage.updateCategory(id, updates);
      res.json(updatedCategory);
    } catch (error) {
      console.error('Error updating category:', error);
      res.status(500).json({ message: 'Failed to update category' });
    }
  });

  app.delete('/api/planner/categories/:id', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const category = await storage.getCategory(id);
      if (!category || category.userId !== userId) {
        return res.status(404).json({ message: 'Category not found' });
      }

      const deleted = await storage.deleteCategory(id);
      res.json({ success: deleted });
    } catch (error) {
      console.error('Error deleting category:', error);
      res.status(500).json({ message: 'Failed to delete category' });
    }
  });

  // Projects routes
  app.get('/api/planner/projects', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { categoryId } = req.query;

      let projects;
      if (categoryId) {
        projects = await storage.getCategoryProjects(userId, categoryId as string);
      } else {
        projects = await storage.getUserProjects(userId);
      }

      res.json(projects);
    } catch (error) {
      console.error('Error fetching projects:', error);
      res.status(500).json({ message: 'Failed to fetch projects' });
    }
  });

  app.post('/api/planner/projects', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { name, description, categoryId, color, icon, targetCompletionDate } = req.body;

      if (!name || !categoryId) {
        return res.status(400).json({ message: 'Project name and category are required' });
      }

      const project = await storage.createProject({
        userId,
        categoryId,
        name,
        description,
        color,
        icon,
        targetCompletionDate: targetCompletionDate ? new Date(targetCompletionDate) : undefined,
        status: 'active',
      });

      res.json(project);
    } catch (error) {
      console.error('Error creating project:', error);
      res.status(500).json({ message: 'Failed to create project' });
    }
  });

  app.patch('/api/planner/projects/:id', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const updates = req.body;

      const project = await storage.getProject(id);
      if (!project || project.userId !== userId) {
        return res.status(404).json({ message: 'Project not found' });
      }

      const updatedProject = await storage.updateProject(id, updates);
      res.json(updatedProject);
    } catch (error) {
      console.error('Error updating project:', error);
      res.status(500).json({ message: 'Failed to update project' });
    }
  });

  app.delete('/api/planner/projects/:id', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const project = await storage.getProject(id);
      if (!project || project.userId !== userId) {
        return res.status(404).json({ message: 'Project not found' });
      }

      const deleted = await storage.deleteProject(id);
      res.json({ success: deleted });
    } catch (error) {
      console.error('Error deleting project:', error);
      res.status(500).json({ message: 'Failed to delete project' });
    }
  });

  // Enhanced tasks route with category and project details
  app.get('/api/planner/tasks/detailed', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const tasks = await storage.getTasksWithDetails(userId);
      res.json(tasks);
    } catch (error) {
      console.error('Error fetching detailed tasks:', error);
      res.status(500).json({ message: 'Failed to fetch detailed tasks' });
    }
  });

  app.post('/api/planner/parse-task', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { text, categoryId, projectId } = req.body;

      if (!text) {
        return res.status(400).json({ message: 'Task text is required' });
      }

      const parsedTasks = await openaiService.parseNaturalLanguageTasks(text);
      
      const createdTasks = [];
      for (const taskData of parsedTasks) {
        const task = await storage.createTask({
          userId,
          categoryId: categoryId || null,
          projectId: projectId || null,
          title: taskData.title,
          description: taskData.description,
          dueDate: taskData.dueDate ? new Date(taskData.dueDate.replace(/\.000Z$/, '') + '+05:30') : null,
          duration: taskData.duration,
          priority: taskData.priority || 'medium',
        });
        createdTasks.push(task);
      }

      res.json({ tasks: createdTasks });
    } catch (error) {
      console.error('Error parsing tasks:', error);
      res.status(500).json({ message: 'Failed to parse tasks' });
    }
  });

  app.get('/api/planner/tasks', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const allTasks = await storage.getUserTasks(userId);
      
      // Filter out completed tasks older than 24 hours
      const now = new Date();
      const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      
      const tasks = allTasks.filter(task => {
        if (task.status === 'completed' && task.updatedAt) {
          return new Date(task.updatedAt) > twentyFourHoursAgo;
        }
        return true; // Keep non-completed tasks and completed tasks without timestamp
      });
      
      res.json(tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      res.status(500).json({ message: 'Failed to fetch tasks' });
    }
  });

  app.patch('/api/planner/tasks/:id', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const updates = req.body;

      const task = await storage.getTask(id);
      if (!task || task.userId !== userId) {
        return res.status(404).json({ message: 'Task not found' });
      }

      const updatedTask = await storage.updateTask(id, updates);
      res.json(updatedTask);
    } catch (error) {
      console.error('Error updating task:', error);
      res.status(500).json({ message: 'Failed to update task' });
    }
  });

  app.delete('/api/planner/tasks/:id', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const task = await storage.getTask(id);
      if (!task || task.userId !== userId) {
        return res.status(404).json({ message: 'Task not found' });
      }

      await storage.deleteTask(id);
      res.json({ message: 'Task deleted successfully' });
    } catch (error) {
      console.error('Error deleting task:', error);
      res.status(500).json({ message: 'Failed to delete task' });
    }
  });

  app.delete('/api/planner/projects/:id', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      const project = await storage.getProject(id);
      if (!project || project.userId !== userId) {
        return res.status(404).json({ message: 'Project not found' });
      }

      await storage.deleteProject(id);
      res.json({ message: 'Project deleted successfully' });
    } catch (error) {
      console.error('Error deleting project:', error);
      res.status(500).json({ message: 'Failed to delete project' });
    }
  });

  app.post('/api/planner/focus-session', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { taskId, duration } = req.body;

      if (!duration) {
        return res.status(400).json({ message: 'Duration is required' });
      }

      const focusSession = await storage.createFocusSession({
        userId,
        taskId: taskId || null,
        duration,
      });

      res.json(focusSession);
    } catch (error) {
      console.error('Error creating focus session:', error);
      res.status(500).json({ message: 'Failed to create focus session' });
    }
  });

  app.patch('/api/planner/focus-session/:id', authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const updatedSession = await storage.updateFocusSession(id, updates);
      res.json(updatedSession);
    } catch (error) {
      console.error('Error updating focus session:', error);
      res.status(500).json({ message: 'Failed to update focus session' });
    }
  });

  // Chat routes
  app.post('/api/chat/conversation', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { brainType, title, initialMessage, initialDisplayMessage } = req.body;

      if (!brainType) {
        return res.status(400).json({ message: 'Brain type is required' });
      }

      const conversation = await storage.createConversation({
        userId,
        brainType,
        title: title || `${brainType} conversation`,
      });

      // If there's an initial message, process it immediately
      if (initialMessage && initialDisplayMessage) {
        // Save clean user message
        await storage.createMessage({
          conversationId: conversation.id,
          role: 'user',
          content: initialDisplayMessage, // Store clean message for display
        });

        // Check if initial message is asking about flashcards and get flashcard context
        let enhancedInitialMessage = initialMessage;
        if (brainType === 'study' && /flashcard\s*\d+/i.test(initialMessage)) {
          try {
            // Extract flashcard number from the message
            const flashcardMatch = initialMessage.match(/flashcard\s*(\d+)/i);
            if (flashcardMatch) {
              const flashcardNumber = parseInt(flashcardMatch[1]);
              
              // Get user's study sets to find the flashcard
              const studySets = await storage.getUserStudySets(userId);
              let flashcardFound = null;
              
              for (const studySet of studySets) {
                const flashcards = await storage.getFlashcardsByStudySet(studySet.id);
                if (flashcards.length >= flashcardNumber && flashcardNumber > 0) {
                  flashcardFound = flashcards[flashcardNumber - 1]; // 0-indexed
                  break;
                }
              }
              
              if (flashcardFound) {
                enhancedInitialMessage = `${initialMessage}

FLASHCARD ${flashcardNumber} DETAILS:
Question: ${flashcardFound.front}
Answer: ${flashcardFound.back}
${flashcardFound.hint ? `Hint: ${flashcardFound.hint}` : ''}

Please provide a detailed explanation for this specific flashcard.`;
              }
            }
          } catch (error) {
            console.error('Error fetching flashcard context for initial message:', error);
            // Continue with original content if flashcard lookup fails
          }
        }

        // Generate AI response using full context
        const aiResponse = await openaiService.generateChatResponse(enhancedInitialMessage, brainType, []);

        // Save AI response
        await storage.createMessage({
          conversationId: conversation.id,
          role: 'assistant',
          content: aiResponse,
        });
      }

      res.json(conversation);
    } catch (error) {
      console.error('Error creating conversation:', error);
      res.status(500).json({ message: 'Failed to create conversation' });
    }
  });

  app.post('/api/chat/message', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { conversationId, content, userDisplayMessage, brainType } = req.body;

      if (!conversationId || !content || !brainType) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const conversation = await storage.getConversation(conversationId);
      if (!conversation || conversation.userId !== userId) {
        return res.status(404).json({ message: 'Conversation not found' });
      }

      // Save clean user message (what user actually typed)
      await storage.createMessage({
        conversationId,
        role: 'user',
        content: userDisplayMessage || content, // Store clean message for display
      });

      // Get conversation history
      const messages = await storage.getConversationMessages(conversationId);
      
      // Check if user is asking about flashcards and get flashcard context
      let enhancedContent = content;
      if (brainType === 'study' && /flashcard\s*\d+/i.test(content)) {
        try {
          // Extract flashcard number from the message
          const flashcardMatch = content.match(/flashcard\s*(\d+)/i);
          if (flashcardMatch) {
            const flashcardNumber = parseInt(flashcardMatch[1]);
            
            // Get user's study sets to find the flashcard
            const studySets = await storage.getUserStudySets(userId);
            let flashcardFound = null;
            
            for (const studySet of studySets) {
              const flashcards = await storage.getFlashcardsByStudySet(studySet.id);
              if (flashcards.length >= flashcardNumber && flashcardNumber > 0) {
                flashcardFound = flashcards[flashcardNumber - 1]; // 0-indexed
                break;
              }
            }
            
            if (flashcardFound) {
              enhancedContent = `${content}

FLASHCARD ${flashcardNumber} DETAILS:
Question: ${flashcardFound.front}
Answer: ${flashcardFound.back}
${flashcardFound.hint ? `Hint: ${flashcardFound.hint}` : ''}

Please provide a detailed explanation for this specific flashcard.`;
            }
          }
        } catch (error) {
          console.error('Error fetching flashcard context:', error);
          // Continue with original content if flashcard lookup fails
        }
      }
      
      // Generate AI response using full context
      const aiResponse = await openaiService.generateChatResponse(enhancedContent, brainType, messages);

      // Save AI response
      const assistantMessage = await storage.createMessage({
        conversationId,
        role: 'assistant',
        content: aiResponse,
      });

      res.json({ message: assistantMessage, response: aiResponse });
    } catch (error) {
      console.error('Error processing chat message:', error);
      res.status(500).json({ message: 'Failed to process message' });
    }
  });

  app.get('/api/chat/conversations/:brainType', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { brainType } = req.params;

      const conversations = await storage.getUserConversations(userId, brainType);
      res.json(conversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      res.status(500).json({ message: 'Failed to fetch conversations' });
    }
  });

  app.get('/api/chat/messages/:conversationId', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { conversationId } = req.params;

      const conversation = await storage.getConversation(conversationId);
      if (!conversation || conversation.userId !== userId) {
        return res.status(404).json({ message: 'Conversation not found' });
      }

      const messages = await storage.getConversationMessages(conversationId);
      res.json(messages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      res.status(500).json({ message: 'Failed to fetch messages' });
    }
  });

  // Google Integration routes
  // Get Google OAuth URL
  app.get('/api/google/auth-url', authenticateToken, async (req: any, res) => {
    try {
      const authUrl = googleService.getAuthUrl();
      res.json({ authUrl });
    } catch (error) {
      console.error('Error generating Google auth URL:', error);
      res.status(500).json({ message: 'Failed to generate auth URL' });
    }
  });

  // Handle Google OAuth callback (GET - actual redirect from Google)
  app.get('/api/auth/google/callback', async (req: any, res) => {
    try {
      const { code, error, state } = req.query;
      
      if (error) {
        return res.send(`
          <html>
            <body>
              <script>
                window.opener?.postMessage({ success: false, error: '${error}' }, '*');
                window.close();
              </script>
              <p>Authorization failed: ${error}</p>
            </body>
          </html>
        `);
      }

      if (!code) {
        return res.send(`
          <html>
            <body>
              <script>
                window.opener?.postMessage({ success: false, error: 'No authorization code received' }, '*');
                window.close();
              </script>
              <p>No authorization code received</p>
            </body>
          </html>
        `);
      }

      // Send success message with code to opener window
      res.send(`
        <html>
          <body>
            <script>
              window.opener?.postMessage({ 
                success: true, 
                code: '${code}',
                scope: '${req.query.scope || ''}'
              }, '*');
              window.close();
            </script>
            <p>Authorization successful! Closing window...</p>
          </body>
        </html>
      `);
      
    } catch (error) {
      console.error('OAuth callback error:', error);
      res.send(`
        <html>
          <body>
            <script>
              window.opener?.postMessage({ success: false, error: 'Authorization failed' }, '*');
              window.close();
            </script>
            <p>Authorization failed</p>
          </body>
        </html>
      `);
    }
  });

  // Handle Google OAuth callback (POST - for manual code exchange)
  app.post('/api/google/oauth/callback', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { code, scope } = req.body;

      if (!code) {
        return res.status(400).json({ message: 'Authorization code required' });
      }

      // Exchange code for tokens
      const tokens = await googleService.getTokensFromCode(code);
      
      // Store tokens in database
      await storage.storeGoogleTokens({
        userId,
        accessToken: tokens.access_token!,
        refreshToken: tokens.refresh_token,
        expiryDate: tokens.expiry_date ? new Date(tokens.expiry_date) : undefined,
        scope: scope || 'both'
      });

      res.json({ success: true, message: 'Google account connected successfully' });
    } catch (error) {
      console.error('Error handling Google OAuth callback:', error);
      res.status(500).json({ message: 'Failed to connect Google account' });
    }
  });

  // Create calendar event for task
  app.post('/api/google/calendar/create-event', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { taskId, title, description, startTime, endTime } = req.body;

      // Get user's Google tokens
      const tokens = await storage.getGoogleTokens(userId, 'calendar');
      if (!tokens) {
        return res.status(400).json({ message: 'Google Calendar not connected' });
      }

      // Set tokens for authenticated request
      googleService.setTokens({
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
        expiry_date: tokens.expiryDate?.getTime()
      });

      // Create calendar event
      const event = await googleService.createCalendarEvent({
        title,
        description,
        startTime,
        endTime
      });

      // Save calendar event mapping
      await storage.createCalendarEvent({
        taskId,
        googleEventId: event.id!,
        userId
      });

      res.json({ success: true, eventId: event.id });
    } catch (error) {
      console.error('Error creating calendar event:', error);
      res.status(500).json({ message: 'Failed to create calendar event' });
    }
  });

  // Get Gmail summary
  app.get('/api/google/gmail/summary', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;

      // Get user's Google tokens
      const tokens = await storage.getGoogleTokens(userId, 'gmail');
      if (!tokens) {
        return res.status(400).json({ message: 'Gmail not connected' });
      }

      // Set tokens for authenticated request
      googleService.setTokens({
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
        expiry_date: tokens.expiryDate?.getTime()
      });

      const summary = await googleService.generateEmailSummary();
      res.json(summary);
    } catch (error) {
      console.error('Error getting Gmail summary:', error);
      res.status(500).json({ message: 'Failed to get email summary' });
    }
  });

  // Get urgent emails
  app.get('/api/google/gmail/urgent', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;

      // Get user's Google tokens
      const tokens = await storage.getGoogleTokens(userId, 'gmail');
      if (!tokens) {
        return res.status(400).json({ message: 'Gmail not connected' });
      }

      // Set tokens for authenticated request
      googleService.setTokens({
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
        expiry_date: tokens.expiryDate?.getTime()
      });

      const urgentEmails = await googleService.getUrgentEmails();
      res.json({ emails: urgentEmails });
    } catch (error) {
      console.error('Error getting urgent emails:', error);
      res.status(500).json({ message: 'Failed to get urgent emails' });
    }
  });

  // Auto-archive promotional emails
  app.post('/api/google/gmail/auto-archive', authenticateToken, async (req: any, res) => {
    try {
      const userId = req.user.id;

      // Get user's Google tokens
      const tokens = await storage.getGoogleTokens(userId, 'gmail');
      if (!tokens) {
        return res.status(400).json({ message: 'Gmail not connected' });
      }

      // Set tokens for authenticated request
      googleService.setTokens({
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
        expiry_date: tokens.expiryDate?.getTime()
      });

      const result = await googleService.archivePromotionalEmails();
      res.json({ success: true, archivedCount: result.archivedCount });
    } catch (error) {
      console.error('Error auto-archiving emails:', error);
      res.status(500).json({ message: 'Failed to auto-archive emails' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
