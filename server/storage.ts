import {
  users,
  studySets,
  flashcards,
  quizzes,
  quizAttempts,
  resumes,
  jobDescriptions,
  atsAnalyses,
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
  createJobDescription(jobDesc: InsertJobDescription): Promise<JobDescription>;
  getJobDescription(id: string): Promise<JobDescription | undefined>;
  getUserJobDescriptions(userId: string): Promise<JobDescription[]>;
  createATSAnalysis(analysis: InsertATSAnalysis): Promise<ATSAnalysis>;
  getATSAnalysis(resumeId: string, jobDescId: string): Promise<ATSAnalysis | undefined>;

  // Planning operations
  createTask(task: InsertTask): Promise<Task>;
  getTask(id: string): Promise<Task | undefined>;
  getUserTasks(userId: string): Promise<Task[]>;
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
    const [verificationToken] = await db.select().from(verificationTokens).where(eq(verificationTokens.token, token));
    return verificationToken;
  }

  async deleteVerificationToken(token: string): Promise<boolean> {
    const result = await db.delete(verificationTokens).where(eq(verificationTokens.token, token));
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
    // Delete related flashcards first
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

  // Planning operations
  async createTask(task: InsertTask): Promise<Task> {
    const [created] = await db.insert(tasks).values(task).returning();
    return created;
  }

  async getTask(id: string): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async getUserTasks(userId: string): Promise<Task[]> {
    return db.select().from(tasks).where(eq(tasks.userId, userId)).orderBy(desc(tasks.createdAt));
  }

  async updateTask(id: string, updates: Partial<InsertTask>): Promise<Task | undefined> {
    const [updated] = await db.update(tasks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return updated;
  }

  async deleteTask(id: string): Promise<boolean> {
    const result = await db.delete(tasks).where(eq(tasks.id, id));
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
}

export const storage = new DatabaseStorage();
