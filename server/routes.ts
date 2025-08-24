import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { openaiService } from "./services/openai";
import multer from "multer";
import { 
  insertStudySetSchema,
  insertFlashcardSchema,
  insertQuizSchema,
  insertQuizAttemptSchema,
  insertResumeSchema,
  insertJobDescriptionSchema,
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
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Study Companion routes
  app.post('/api/study/upload', isAuthenticated, upload.single('file'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      // Simulate text extraction from PDF/DOC with realistic content based on filename
      const fileName = file.originalname.toLowerCase();
      let extractedText = `Sample extracted text from ${file.originalname}.`;
      
      if (fileName.includes('html')) {
        extractedText = `HTML (HyperText Markup Language) is the standard markup language for creating web pages. It describes the structure and content of web pages using elements and tags. HTML elements are the building blocks of HTML pages. Common elements include headings (h1-h6), paragraphs (p), links (a), images (img), and div containers. HTML uses a tree structure where elements can contain other elements. Attributes provide additional information about elements. HTML5 is the latest version, introducing semantic elements like header, nav, article, section, aside, and footer. Forms are created using input, textarea, select, and button elements. HTML works together with CSS for styling and JavaScript for interactivity to create complete web applications.`;
      } else if (fileName.includes('css')) {
        extractedText = `CSS (Cascading Style Sheets) is used to style and layout web pages. CSS controls colors, fonts, spacing, positioning, and responsive design. Selectors target HTML elements, classes, and IDs. Properties define styling rules. CSS uses the box model with margins, borders, padding, and content. Flexbox and Grid provide powerful layout systems. Media queries enable responsive design for different screen sizes. CSS preprocessors like Sass and LESS add variables and functions. CSS frameworks like Bootstrap provide pre-built styles and components.`;
      } else if (fileName.includes('javascript') || fileName.includes('js')) {
        extractedText = `JavaScript is a programming language that enables interactive web pages. It handles user events, manipulates the DOM, and communicates with servers. Variables store data using let, const, and var. Functions encapsulate reusable code. Objects and arrays organize complex data. Control flow uses if/else statements and loops. JavaScript is event-driven and asynchronous. Modern JavaScript includes ES6+ features like arrow functions, destructuring, and modules. Popular frameworks include React, Vue, and Angular for building user interfaces.`;
      } else {
        extractedText = `This document contains educational content about ${file.originalname.replace(/\.[^/.]+$/, "")}. The material covers key concepts, definitions, and practical applications. It includes detailed explanations, examples, and important information for learning and understanding the subject matter. The content is structured to facilitate comprehension and retention of the material presented.`;
      }
      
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

  app.post('/api/study/analyze', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { studySetId, text, action } = req.body;

      if (!studySetId || !text || !action) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const studySet = await storage.getStudySet(studySetId);
      if (!studySet || studySet.userId !== userId) {
        return res.status(404).json({ message: 'Study set not found' });
      }

      let result;
      switch (action) {
        case 'summarize':
          result = await openaiService.summarizeDocument(text);
          await storage.updateStudySet(studySetId, {
            summary: result.summary,
            keyIdeas: result.keyIdeas,
          });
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
        case 'quiz':
          const { difficulty = 'medium', questionCount = 5 } = req.body;
          result = await openaiService.generateQuiz(text, difficulty, questionCount);
          const quiz = await storage.createQuiz({
            studySetId,
            questions: result.questions,
            difficulty,
          });
          result = { quiz, questions: result.questions };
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

  app.get('/api/study/sets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const studySets = await storage.getUserStudySets(userId);
      res.json(studySets);
    } catch (error) {
      console.error('Error fetching study sets:', error);
      res.status(500).json({ message: 'Failed to fetch study sets' });
    }
  });

  app.delete('/api/study/sets/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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

  app.post('/api/study/quiz/attempt', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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
  app.post('/api/career/resume/upload', isAuthenticated, upload.single('resume'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ message: 'No resume uploaded' });
      }

      // Simulate text extraction
      const extractedText = `Sample resume content from ${file.originalname}. This would contain the actual resume text in a real implementation.`;
      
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

  app.post('/api/career/resume/analyze', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { resumeId, content } = req.body;

      if (!resumeId || !content) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const resume = await storage.getResume(resumeId);
      if (!resume || resume.userId !== userId) {
        return res.status(404).json({ message: 'Resume not found' });
      }

      const analysis = await openaiService.analyzeResume(content);
      
      await storage.updateResume(resumeId, {
        analysis,
        score: analysis.score,
      });

      res.json(analysis);
    } catch (error) {
      console.error('Error analyzing resume:', error);
      res.status(500).json({ message: 'Failed to analyze resume' });
    }
  });

  app.post('/api/career/ats-check', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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

      const analysis = await openaiService.performATSCheck(resume.content || '', jobDescription);
      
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

  app.post('/api/career/rewrite', isAuthenticated, async (req: any, res) => {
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

  app.post('/api/career/interview-prep', isAuthenticated, async (req: any, res) => {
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

  // Focus Planner routes
  app.post('/api/planner/parse-task', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { text } = req.body;

      if (!text) {
        return res.status(400).json({ message: 'Task text is required' });
      }

      const parsedTasks = await openaiService.parseNaturalLanguageTasks(text);
      
      const createdTasks = [];
      for (const taskData of parsedTasks) {
        const task = await storage.createTask({
          userId,
          title: taskData.title,
          description: taskData.description,
          dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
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

  app.get('/api/planner/tasks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tasks = await storage.getUserTasks(userId);
      res.json(tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      res.status(500).json({ message: 'Failed to fetch tasks' });
    }
  });

  app.patch('/api/planner/tasks/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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

  app.post('/api/planner/focus-session', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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

  app.patch('/api/planner/focus-session/:id', isAuthenticated, async (req: any, res) => {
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
  app.post('/api/chat/conversation', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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

        // Generate AI response using full context
        const aiResponse = await openaiService.generateChatResponse(initialMessage, brainType, []);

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

  app.post('/api/chat/message', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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
      
      // Generate AI response using full context
      const aiResponse = await openaiService.generateChatResponse(content, brainType, messages);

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

  app.get('/api/chat/conversations/:brainType', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { brainType } = req.params;

      const conversations = await storage.getUserConversations(userId, brainType);
      res.json(conversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      res.status(500).json({ message: 'Failed to fetch conversations' });
    }
  });

  app.get('/api/chat/messages/:conversationId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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

  const httpServer = createServer(app);
  return httpServer;
}
