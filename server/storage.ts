import {
  users,
  studySets,
  flashcards,
  quizzes,
  quizAttempts,
  resumes,
  jobDescriptions,
  atsAnalyses,
  resumeTemplates,
  jobPostings,
  skillAnalyses,
  resumeBuilds,
  categories,
  projects,
  tasks,
  focusSessions,
  conversations,
  messages,
  googleTokens,
  calendarEvents,
  verificationTokens,
  type User,
  type InsertUser,
  type StudySet,
  type InsertStudySet,
  type Flashcard,
  type InsertFlashcard,
  type Quiz,
  type InsertQuiz,
  type QuizAttempt,
  type InsertQuizAttempt,
  type Resume,
  type InsertResume,
  type JobDescription,
  type InsertJobDescription,
  type ATSAnalysis,
  type InsertATSAnalysis,
  type ResumeTemplate,
  type InsertResumeTemplate,
  type JobPosting,
  type InsertJobPosting,
  type SkillAnalysis,
  type InsertSkillAnalysis,
  type ResumeBuild,
  type InsertResumeBuild,
  type Category,
  type InsertCategory,
  type Project,
  type InsertProject,
  type Task,
  type InsertTask,
  type FocusSession,
  type InsertFocusSession,
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type GoogleToken,
  type InsertGoogleToken,
  type CalendarEvent,
  type InsertCalendarEvent,
  type VerificationToken,
  type InsertVerificationToken,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;

  // Email verification operations
  createVerificationToken(token: InsertVerificationToken): Promise<VerificationToken>;
  getVerificationToken(token: string): Promise<VerificationToken | undefined>;
  deleteVerificationToken(token: string): Promise<boolean>;

  // Study operations
  createStudySet(studySet: InsertStudySet): Promise<StudySet>;
  getStudySet(id: string): Promise<StudySet | undefined>;
  getUserStudySets(userId: string): Promise<StudySet[]>;
  updateStudySet(id: string, updates: Partial<InsertStudySet>): Promise<StudySet | undefined>;
  deleteStudySet(id: string): Promise<boolean>;
  createFlashcards(flashcards: InsertFlashcard[]): Promise<Flashcard[]>;
  getFlashcardsByStudySet(studySetId: string): Promise<Flashcard[]>;
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  getQuiz(id: string): Promise<Quiz | undefined>;
  createQuizAttempt(attempt: InsertQuizAttempt): Promise<QuizAttempt>;
  getQuizAttempts(quizId: string, userId: string): Promise<QuizAttempt[]>;

  // Career operations
  createResume(resume: InsertResume): Promise<Resume>;
  getResume(id: string): Promise<Resume | undefined>;
  getUserResumes(userId: string): Promise<Resume[]>;
  updateResume(id: string, updates: Partial<InsertResume>): Promise<Resume | undefined>;
  deleteResume(id: string): Promise<boolean>;
  createJobDescription(jobDesc: InsertJobDescription): Promise<JobDescription>;
  getJobDescription(id: string): Promise<JobDescription | undefined>;
  getUserJobDescriptions(userId: string): Promise<JobDescription[]>;
  createATSAnalysis(analysis: InsertATSAnalysis): Promise<ATSAnalysis>;
  getATSAnalysis(resumeId: string, jobDescId: string): Promise<ATSAnalysis | undefined>;
  
  // Enhanced Career Coach operations
  createResumeTemplate(template: InsertResumeTemplate): Promise<ResumeTemplate>;
  getResumeTemplate(id: string): Promise<ResumeTemplate | undefined>;
  getResumeTemplates(filters?: { industry?: string; role?: string; difficulty?: string }): Promise<ResumeTemplate[]>;
  
  createJobPosting(jobPosting: InsertJobPosting): Promise<JobPosting>;
  getJobPosting(id: string): Promise<JobPosting | undefined>;
  getUserJobPostings(userId: string, filters?: { status?: string; bookmarked?: boolean }): Promise<JobPosting[]>;
  updateJobPosting(id: string, updates: Partial<InsertJobPosting>): Promise<JobPosting | undefined>;
  
  createSkillAnalysis(analysis: InsertSkillAnalysis): Promise<SkillAnalysis>;
  getSkillAnalysis(resumeId: string): Promise<SkillAnalysis | undefined>;
  
  createResumeBuild(resumeBuild: InsertResumeBuild): Promise<ResumeBuild>;
  getResumeBuild(id: string): Promise<ResumeBuild | undefined>;
  getUserResumeBuilds(userId: string): Promise<ResumeBuild[]>;
  updateResumeBuild(id: string, updates: Partial<InsertResumeBuild>): Promise<ResumeBuild | undefined>;
  deleteResumeBuild(id: string): Promise<boolean>;

  // Category operations
  createCategory(category: InsertCategory): Promise<Category>;
  getCategory(id: string): Promise<Category | undefined>;
  getUserCategories(userId: string): Promise<Category[]>;
  updateCategory(id: string, updates: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;
  initializeDefaultCategories(userId: string): Promise<Category[]>;

  // Project operations
  createProject(project: InsertProject): Promise<Project>;
  getProject(id: string): Promise<Project | undefined>;
  getUserProjects(userId: string): Promise<Project[]>;
  getCategoryProjects(userId: string, categoryId: string): Promise<Project[]>;
  updateProject(id: string, updates: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: string): Promise<boolean>;
  updateProjectProgress(projectId: string): Promise<void>;

  // Planning operations
  createTask(task: InsertTask): Promise<Task>;
  getTask(id: string): Promise<Task | undefined>;
  getUserTasks(userId: string): Promise<Task[]>;
  getTasksWithDetails(userId: string): Promise<(Task & { category?: Category; project?: Project })[]>;
  updateTask(id: string, updates: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
  createFocusSession(session: InsertFocusSession): Promise<FocusSession>;
  getUserFocusSessions(userId: string): Promise<FocusSession[]>;
  updateFocusSession(id: string, updates: Partial<FocusSession>): Promise<FocusSession | undefined>;

  // Chat operations
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  getConversation(id: string): Promise<Conversation | undefined>;
  getUserConversations(userId: string, brainType?: string): Promise<Conversation[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  getConversationMessages(conversationId: string): Promise<Message[]>;

  // Google integration operations
  storeGoogleTokens(token: InsertGoogleToken): Promise<GoogleToken>;
  getGoogleTokens(userId: string, scope: string): Promise<GoogleToken | undefined>;
  updateGoogleTokens(userId: string, scope: string, updates: Partial<InsertGoogleToken>): Promise<GoogleToken | undefined>;
  createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent>;
  getCalendarEventByTask(taskId: string): Promise<CalendarEvent | undefined>;
  deleteCalendarEvent(taskId: string): Promise<boolean>;

  // Account deletion operation
  deleteAllUserData(userId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [updated] = await db.update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updated;
  }

  // Email verification operations
  async createVerificationToken(token: InsertVerificationToken): Promise<VerificationToken> {
    const [created] = await db.insert(verificationTokens).values(token).returning();
    return created;
  }

  async getVerificationToken(token: string): Promise<VerificationToken | undefined> {
    const [verificationToken] = await db.select().from(verificationTokens).where(eq(verificationTokens.otp, token));
    return verificationToken;
  }

  async deleteVerificationToken(token: string): Promise<boolean> {
    const result = await db.delete(verificationTokens).where(eq(verificationTokens.otp, token));
    return (result.rowCount ?? 0) > 0;
  }

  // Study operations
  async createStudySet(studySet: InsertStudySet): Promise<StudySet> {
    const [created] = await db.insert(studySets).values(studySet).returning();
    return created;
  }

  async getStudySet(id: string): Promise<StudySet | undefined> {
    const [studySet] = await db.select().from(studySets).where(eq(studySets.id, id));
    return studySet;
  }

  async getUserStudySets(userId: string): Promise<StudySet[]> {
    return db.select().from(studySets).where(eq(studySets.userId, userId)).orderBy(desc(studySets.createdAt));
  }

  async updateStudySet(id: string, updates: Partial<InsertStudySet>): Promise<StudySet | undefined> {
    const [updated] = await db.update(studySets)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(studySets.id, id))
      .returning();
    return updated;
  }

  async deleteStudySet(id: string): Promise<boolean> {
    // Delete related records first to avoid foreign key constraint violations
    await db.delete(quizzes).where(eq(quizzes.studySetId, id));
    await db.delete(flashcards).where(eq(flashcards.studySetId, id));
    
    // Delete the study set
    const result = await db.delete(studySets).where(eq(studySets.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async createFlashcards(flashcardData: InsertFlashcard[]): Promise<Flashcard[]> {
    return db.insert(flashcards).values(flashcardData).returning();
  }

  async getFlashcardsByStudySet(studySetId: string): Promise<Flashcard[]> {
    return db.select().from(flashcards).where(eq(flashcards.studySetId, studySetId));
  }

  async createQuiz(quiz: InsertQuiz): Promise<Quiz> {
    const [created] = await db.insert(quizzes).values(quiz).returning();
    return created;
  }

  async getQuiz(id: string): Promise<Quiz | undefined> {
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id));
    return quiz;
  }

  async createQuizAttempt(attempt: InsertQuizAttempt): Promise<QuizAttempt> {
    const [created] = await db.insert(quizAttempts).values(attempt).returning();
    return created;
  }

  async getQuizAttempts(quizId: string, userId: string): Promise<QuizAttempt[]> {
    return db.select().from(quizAttempts)
      .where(and(eq(quizAttempts.quizId, quizId), eq(quizAttempts.userId, userId)))
      .orderBy(desc(quizAttempts.createdAt));
  }

  // Career operations
  async createResume(resume: InsertResume): Promise<Resume> {
    const [created] = await db.insert(resumes).values(resume).returning();
    return created;
  }

  async getResume(id: string): Promise<Resume | undefined> {
    const [resume] = await db.select().from(resumes).where(eq(resumes.id, id));
    return resume;
  }

  async getUserResumes(userId: string): Promise<Resume[]> {
    return db.select().from(resumes).where(eq(resumes.userId, userId)).orderBy(desc(resumes.createdAt));
  }

  async updateResume(id: string, updates: Partial<InsertResume>): Promise<Resume | undefined> {
    const [updated] = await db.update(resumes)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(resumes.id, id))
      .returning();
    return updated;
  }

  async deleteResume(id: string): Promise<boolean> {
    // Delete related records first to avoid foreign key constraint violations
    await db.delete(skillAnalyses).where(eq(skillAnalyses.resumeId, id));
    await db.delete(atsAnalyses).where(eq(atsAnalyses.resumeId, id));
    
    // Delete the resume
    const result = await db.delete(resumes).where(eq(resumes.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async createJobDescription(jobDesc: InsertJobDescription): Promise<JobDescription> {
    const [created] = await db.insert(jobDescriptions).values(jobDesc).returning();
    return created;
  }

  async getJobDescription(id: string): Promise<JobDescription | undefined> {
    const [jobDesc] = await db.select().from(jobDescriptions).where(eq(jobDescriptions.id, id));
    return jobDesc;
  }

  async getUserJobDescriptions(userId: string): Promise<JobDescription[]> {
    return db.select().from(jobDescriptions).where(eq(jobDescriptions.userId, userId)).orderBy(desc(jobDescriptions.createdAt));
  }

  async createATSAnalysis(analysis: InsertATSAnalysis): Promise<ATSAnalysis> {
    const [created] = await db.insert(atsAnalyses).values(analysis).returning();
    return created;
  }

  async getATSAnalysis(resumeId: string, jobDescId: string): Promise<ATSAnalysis | undefined> {
    const [analysis] = await db.select().from(atsAnalyses)
      .where(and(eq(atsAnalyses.resumeId, resumeId), eq(atsAnalyses.jobDescriptionId, jobDescId)));
    return analysis;
  }

  // Category operations
  async createCategory(category: InsertCategory): Promise<Category> {
    const [created] = await db.insert(categories).values(category).returning();
    return created;
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category;
  }

  async getUserCategories(userId: string): Promise<Category[]> {
    return db.select().from(categories).where(eq(categories.userId, userId)).orderBy(categories.sortOrder, categories.name);
  }

  async updateCategory(id: string, updates: Partial<InsertCategory>): Promise<Category | undefined> {
    const [updated] = await db.update(categories)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(categories.id, id))
      .returning();
    return updated;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async initializeDefaultCategories(userId: string): Promise<Category[]> {
    const defaultCategories = [
      { name: 'Work', description: 'Professional tasks and projects', color: '#3b82f6', icon: '💼', isDefault: true },
      { name: 'Personal', description: 'Personal tasks and activities', color: '#10b981', icon: '🏠', isDefault: true },
      { name: 'Health', description: 'Health and wellness activities', color: '#ef4444', icon: '💪', isDefault: true },
      { name: 'Learning', description: 'Education and skill development', color: '#f59e0b', icon: '📚', isDefault: true },
    ];

    const createdCategories = [];
    for (let i = 0; i < defaultCategories.length; i++) {
      const category = await this.createCategory({
        ...defaultCategories[i],
        userId,
        sortOrder: i
      });
      createdCategories.push(category);
    }
    return createdCategories;
  }

  // Project operations
  async createProject(project: InsertProject): Promise<Project> {
    const [created] = await db.insert(projects).values(project).returning();
    return created;
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async getUserProjects(userId: string): Promise<Project[]> {
    return db.select().from(projects).where(eq(projects.userId, userId)).orderBy(projects.sortOrder, projects.name);
  }

  async getCategoryProjects(userId: string, categoryId: string): Promise<Project[]> {
    return db.select().from(projects)
      .where(and(eq(projects.userId, userId), eq(projects.categoryId, categoryId)))
      .orderBy(projects.sortOrder, projects.name);
  }

  async updateProject(id: string, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const [updated] = await db.update(projects)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return updated;
  }

  async deleteProject(id: string): Promise<boolean> {
    // First, set projectId to null for all tasks in this project
    await db.update(tasks).set({ projectId: null }).where(eq(tasks.projectId, id));
    
    // Then delete the project
    const result = await db.delete(projects).where(eq(projects.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async updateProjectProgress(projectId: string): Promise<void> {
    // Calculate progress based on completed tasks
    const allTasks = await db.select().from(tasks).where(eq(tasks.projectId, projectId));
    const completedTasks = allTasks.filter(task => task.status === 'completed');
    const progressPercentage = allTasks.length > 0 ? Math.round((completedTasks.length / allTasks.length) * 100) : 0;
    
    await db.update(projects)
      .set({ progressPercentage, updatedAt: new Date() })
      .where(eq(projects.id, projectId));
  }

  // Planning operations
  async createTask(task: InsertTask): Promise<Task> {
    const [created] = await db.insert(tasks).values(task).returning();
    // Update project progress if task belongs to a project
    if (task.projectId) {
      await this.updateProjectProgress(task.projectId);
    }
    return created;
  }

  async getTask(id: string): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async getUserTasks(userId: string): Promise<Task[]> {
    return db.select().from(tasks).where(eq(tasks.userId, userId)).orderBy(desc(tasks.createdAt));
  }

  async getTasksWithDetails(userId: string): Promise<(Task & { category?: Category; project?: Project })[]> {
    const results = await db.select({
      task: tasks,
      category: categories,
      project: projects,
    })
    .from(tasks)
    .leftJoin(categories, eq(tasks.categoryId, categories.id))
    .leftJoin(projects, eq(tasks.projectId, projects.id))
    .where(eq(tasks.userId, userId))
    .orderBy(desc(tasks.createdAt));

    return results.map(result => ({
      ...result.task,
      category: result.category || undefined,
      project: result.project || undefined,
    }));
  }

  async updateTask(id: string, updates: Partial<InsertTask>): Promise<Task | undefined> {
    const [updated] = await db.update(tasks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    
    // Update project progress if task belongs to a project
    if (updated?.projectId) {
      await this.updateProjectProgress(updated.projectId);
    }
    return updated;
  }

  async deleteTask(id: string): Promise<boolean> {
    // Get task info before deleting to update project progress
    const task = await this.getTask(id);
    const result = await db.delete(tasks).where(eq(tasks.id, id));
    
    // Update project progress after deletion
    if (task?.projectId && (result.rowCount ?? 0) > 0) {
      await this.updateProjectProgress(task.projectId);
    }
    
    return (result.rowCount ?? 0) > 0;
  }

  async createFocusSession(session: InsertFocusSession): Promise<FocusSession> {
    const [created] = await db.insert(focusSessions).values(session).returning();
    return created;
  }

  async getUserFocusSessions(userId: string): Promise<FocusSession[]> {
    return db.select().from(focusSessions).where(eq(focusSessions.userId, userId)).orderBy(desc(focusSessions.startedAt));
  }

  async updateFocusSession(id: string, updates: Partial<FocusSession>): Promise<FocusSession | undefined> {
    const [updated] = await db.update(focusSessions)
      .set(updates)
      .where(eq(focusSessions.id, id))
      .returning();
    return updated;
  }

  // Chat operations
  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const [created] = await db.insert(conversations).values(conversation).returning();
    return created;
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conversation;
  }

  async getUserConversations(userId: string, brainType?: string): Promise<Conversation[]> {
    const conditions = [eq(conversations.userId, userId)];
    if (brainType) {
      conditions.push(eq(conversations.brainType, brainType));
    }
    return db.select().from(conversations)
      .where(and(...conditions))
      .orderBy(desc(conversations.updatedAt));
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [created] = await db.insert(messages).values(message).returning();
    return created;
  }

  async getConversationMessages(conversationId: string): Promise<Message[]> {
    return db.select().from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  // Google integration operations
  async storeGoogleTokens(token: InsertGoogleToken): Promise<GoogleToken> {
    const [created] = await db
      .insert(googleTokens)
      .values(token)
      .onConflictDoUpdate({
        target: [googleTokens.userId, googleTokens.scope],
        set: {
          accessToken: token.accessToken,
          refreshToken: token.refreshToken,
          expiryDate: token.expiryDate,
        },
      })
      .returning();
    return created;
  }

  async getGoogleTokens(userId: string, scope: string): Promise<GoogleToken | undefined> {
    const [token] = await db
      .select()
      .from(googleTokens)
      .where(and(eq(googleTokens.userId, userId), eq(googleTokens.scope, scope)));
    return token;
  }

  async updateGoogleTokens(userId: string, scope: string, updates: Partial<InsertGoogleToken>): Promise<GoogleToken | undefined> {
    const [updated] = await db
      .update(googleTokens)
      .set(updates)
      .where(and(eq(googleTokens.userId, userId), eq(googleTokens.scope, scope)))
      .returning();
    return updated;
  }

  async createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent> {
    const [created] = await db.insert(calendarEvents).values(event).returning();
    return created;
  }

  async getCalendarEventByTask(taskId: string): Promise<CalendarEvent | undefined> {
    const [event] = await db
      .select()
      .from(calendarEvents)
      .where(eq(calendarEvents.taskId, taskId));
    return event;
  }

  async deleteCalendarEvent(taskId: string): Promise<boolean> {
    const result = await db
      .delete(calendarEvents)
      .where(eq(calendarEvents.taskId, taskId));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  // Enhanced Career Coach operations implementations
  async createResumeTemplate(template: InsertResumeTemplate): Promise<ResumeTemplate> {
    const [created] = await db.insert(resumeTemplates).values(template).returning();
    return created;
  }

  async getResumeTemplate(id: string): Promise<ResumeTemplate | undefined> {
    const [template] = await db.select().from(resumeTemplates).where(eq(resumeTemplates.id, id));
    return template;
  }

  async getResumeTemplates(filters?: { industry?: string; role?: string; difficulty?: string }): Promise<ResumeTemplate[]> {
    const conditions = [];
    if (filters?.industry) {
      conditions.push(eq(resumeTemplates.industry, filters.industry));
    }
    if (filters?.role) {
      conditions.push(eq(resumeTemplates.role, filters.role));
    }
    if (filters?.difficulty) {
      conditions.push(eq(resumeTemplates.difficulty, filters.difficulty));
    }

    if (conditions.length === 0) {
      return db.select().from(resumeTemplates).orderBy(desc(resumeTemplates.popularity), desc(resumeTemplates.createdAt));
    }
    
    return db.select().from(resumeTemplates)
      .where(and(...conditions))
      .orderBy(desc(resumeTemplates.popularity), desc(resumeTemplates.createdAt));
  }

  async createJobPosting(jobPosting: InsertJobPosting): Promise<JobPosting> {
    const [created] = await db.insert(jobPostings).values(jobPosting).returning();
    return created;
  }

  async getJobPosting(id: string): Promise<JobPosting | undefined> {
    const [job] = await db.select().from(jobPostings).where(eq(jobPostings.id, id));
    return job;
  }

  async getUserJobPostings(userId: string, filters?: { status?: string; bookmarked?: boolean }): Promise<JobPosting[]> {
    const conditions = [eq(jobPostings.userId, userId)];
    if (filters?.status) {
      conditions.push(eq(jobPostings.status, filters.status));
    }
    if (filters?.bookmarked !== undefined) {
      conditions.push(eq(jobPostings.bookmarked, filters.bookmarked));
    }

    return db.select().from(jobPostings)
      .where(and(...conditions))
      .orderBy(desc(jobPostings.datePosted));
  }

  async updateJobPosting(id: string, updates: Partial<InsertJobPosting>): Promise<JobPosting | undefined> {
    const [updated] = await db.update(jobPostings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(jobPostings.id, id))
      .returning();
    return updated;
  }

  async createSkillAnalysis(analysis: InsertSkillAnalysis): Promise<SkillAnalysis> {
    const [created] = await db.insert(skillAnalyses).values(analysis).returning();
    return created;
  }

  async getSkillAnalysis(resumeId: string): Promise<SkillAnalysis | undefined> {
    const [analysis] = await db.select().from(skillAnalyses)
      .where(eq(skillAnalyses.resumeId, resumeId))
      .orderBy(desc(skillAnalyses.createdAt));
    return analysis;
  }

  async createResumeBuild(resumeBuild: InsertResumeBuild): Promise<ResumeBuild> {
    const [created] = await db.insert(resumeBuilds).values(resumeBuild).returning();
    return created;
  }

  async getResumeBuild(id: string): Promise<ResumeBuild | undefined> {
    const [resumeBuild] = await db.select().from(resumeBuilds).where(eq(resumeBuilds.id, id));
    return resumeBuild;
  }

  async getUserResumeBuilds(userId: string): Promise<ResumeBuild[]> {
    return db.select().from(resumeBuilds)
      .where(eq(resumeBuilds.userId, userId))
      .orderBy(desc(resumeBuilds.updatedAt));
  }

  async updateResumeBuild(id: string, updates: Partial<InsertResumeBuild>): Promise<ResumeBuild | undefined> {
    const [updated] = await db.update(resumeBuilds)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(resumeBuilds.id, id))
      .returning();
    return updated;
  }

  async deleteResumeBuild(id: string): Promise<boolean> {
    const result = await db.delete(resumeBuilds).where(eq(resumeBuilds.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Account deletion operation - hard delete all user data
  async deleteAllUserData(userId: string): Promise<void> {
    try {
      // Delete in order to respect foreign key constraints
      // Start with child tables that reference other tables
      
      // Delete flashcards (reference studySets)
      const userStudySets = await db.select({ id: studySets.id }).from(studySets).where(eq(studySets.userId, userId));
      for (const studySet of userStudySets) {
        await db.delete(flashcards).where(eq(flashcards.studySetId, studySet.id));
      }

      // Delete quiz attempts (reference quizzes)
      const userQuizzes = await db.select({ id: quizzes.id }).from(quizzes)
        .innerJoin(studySets, eq(quizzes.studySetId, studySets.id))
        .where(eq(studySets.userId, userId));
      for (const quiz of userQuizzes) {
        await db.delete(quizAttempts).where(eq(quizAttempts.quizId, quiz.id));
      }

      // Delete quizzes (reference studySets)
      for (const studySet of userStudySets) {
        await db.delete(quizzes).where(eq(quizzes.studySetId, studySet.id));
      }

      // Delete ATS analyses (reference resumes and job descriptions)
      const userResumesForATS = await db.select({ id: resumes.id }).from(resumes).where(eq(resumes.userId, userId));
      for (const resume of userResumesForATS) {
        await db.delete(atsAnalyses).where(eq(atsAnalyses.resumeId, resume.id));
      }
      const userJobDescs = await db.select({ id: jobDescriptions.id }).from(jobDescriptions).where(eq(jobDescriptions.userId, userId));
      for (const jobDesc of userJobDescs) {
        await db.delete(atsAnalyses).where(eq(atsAnalyses.jobDescriptionId, jobDesc.id));
      }

      // Delete skill analyses (reference resumes)
      const userResumes = await db.select({ id: resumes.id }).from(resumes).where(eq(resumes.userId, userId));
      for (const resume of userResumes) {
        await db.delete(skillAnalyses).where(eq(skillAnalyses.resumeId, resume.id));
      }

      // Delete messages (reference conversations)
      const userConversations = await db.select({ id: conversations.id }).from(conversations).where(eq(conversations.userId, userId));
      for (const conversation of userConversations) {
        await db.delete(messages).where(eq(messages.conversationId, conversation.id));
      }

      // Delete calendar events (reference tasks)
      const userTasks = await db.select({ id: tasks.id }).from(tasks).where(eq(tasks.userId, userId));
      for (const task of userTasks) {
        await db.delete(calendarEvents).where(eq(calendarEvents.taskId, task.id));
      }

      // Now delete the main tables in correct order (children first, parents last)
      await db.delete(studySets).where(eq(studySets.userId, userId));
      await db.delete(resumes).where(eq(resumes.userId, userId));
      await db.delete(resumeBuilds).where(eq(resumeBuilds.userId, userId));
      await db.delete(jobDescriptions).where(eq(jobDescriptions.userId, userId));
      await db.delete(jobPostings).where(eq(jobPostings.userId, userId));
      await db.delete(tasks).where(eq(tasks.userId, userId)); // Delete tasks before projects
      await db.delete(projects).where(eq(projects.userId, userId)); // Delete projects before categories
      await db.delete(categories).where(eq(categories.userId, userId)); // Delete categories last
      await db.delete(focusSessions).where(eq(focusSessions.userId, userId));
      await db.delete(conversations).where(eq(conversations.userId, userId));
      await db.delete(googleTokens).where(eq(googleTokens.userId, userId));

      // Delete verification tokens by email
      const user = await this.getUser(userId);
      if (user?.email) {
        await db.delete(verificationTokens).where(eq(verificationTokens.email, user.email));
      }

      // Finally delete the user record
      await db.delete(users).where(eq(users.id, userId));

      console.log(`Successfully deleted all data for user ${userId}`);
    } catch (error) {
      console.error('Error during user data deletion:', error);
      throw error;
    }
  }
}

export const storage = new DatabaseStorage();
