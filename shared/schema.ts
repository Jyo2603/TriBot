import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  emailVerified: boolean("email_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Email verification tokens
export const verificationTokens = pgTable("verification_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull(),
  otp: varchar("otp", { length: 6 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Study-related tables
export const studySets = pgTable("study_sets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  fileName: varchar("file_name"),
  fileUrl: varchar("file_url"),
  summary: text("summary"),
  keyIdeas: jsonb("key_ideas"),
  detailedTopics: jsonb("detailed_topics"),
  mindMap: jsonb("mind_map"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const flashcards = pgTable("flashcards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studySetId: varchar("study_set_id").notNull().references(() => studySets.id),
  front: text("front").notNull(),
  back: text("back").notNull(),
  hint: text("hint"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const quizzes = pgTable("quizzes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studySetId: varchar("study_set_id").notNull().references(() => studySets.id),
  questions: jsonb("questions").notNull(),
  difficulty: varchar("difficulty").notNull().default("medium"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const quizAttempts = pgTable("quiz_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quizId: varchar("quiz_id").notNull().references(() => quizzes.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  score: integer("score").notNull(),
  answers: jsonb("answers").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Career-related tables
export const resumes = pgTable("resumes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  fileName: varchar("file_name").notNull(),
  fileUrl: varchar("file_url"),
  content: text("content"),
  analysis: jsonb("analysis"),
  score: integer("score"),
  careerPlan: jsonb("career_plan"),
  salaryAnalysis: jsonb("salary_analysis"),
  companyAnalysis: jsonb("company_analysis"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const jobDescriptions = pgTable("job_descriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  company: varchar("company"),
  content: text("content").notNull(),
  keywords: jsonb("keywords"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const atsAnalyses = pgTable("ats_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  resumeId: varchar("resume_id").notNull().references(() => resumes.id),
  jobDescriptionId: varchar("job_description_id").notNull().references(() => jobDescriptions.id),
  matchScore: integer("match_score").notNull(),
  matchedKeywords: jsonb("matched_keywords"),
  missingKeywords: jsonb("missing_keywords"),
  suggestions: jsonb("suggestions"),
  industryInsights: jsonb("industry_insights"), // Enhanced: Industry-specific analysis
  sectionScores: jsonb("section_scores"), // Enhanced: Detailed scoring by resume section
  improvementAreas: jsonb("improvement_areas"), // Enhanced: Specific areas to improve
  keywordDensity: jsonb("keyword_density"), // Enhanced: Keyword frequency analysis
  createdAt: timestamp("created_at").defaultNow(),
});

// Resume templates for different industries/roles
export const resumeTemplates = pgTable("resume_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  industry: varchar("industry").notNull(),
  role: varchar("role").notNull(),
  description: text("description"),
  structure: jsonb("structure").notNull(), // Template layout and sections
  example: jsonb("example"), // Sample content for each section
  tags: text("tags").array(), // Searchable tags
  difficulty: varchar("difficulty").default("beginner"), // beginner, intermediate, advanced
  popularity: integer("popularity").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Job search integration - external job postings
export const jobPostings = pgTable("job_postings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  company: varchar("company").notNull(),
  location: varchar("location"),
  remote: boolean("remote").default(false),
  salary: varchar("salary"),
  description: text("description").notNull(),
  requirements: jsonb("requirements"), // Parsed requirements
  source: varchar("source").notNull(), // linkedin, indeed, company, etc.
  sourceId: varchar("source_id"), // External ID from job board
  url: varchar("url"),
  datePosted: timestamp("date_posted"),
  applicationDeadline: timestamp("application_deadline"),
  status: varchar("status").default("active"), // active, applied, rejected, interview, closed
  bookmarked: boolean("bookmarked").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Skill gap analysis
export const skillAnalyses = pgTable("skill_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  resumeId: varchar("resume_id").notNull().references(() => resumes.id),
  jobPostingId: varchar("job_posting_id").references(() => jobPostings.id),
  jobDescriptionId: varchar("job_description_id").references(() => jobDescriptions.id),
  userSkills: jsonb("user_skills").notNull(), // Skills found in resume
  requiredSkills: jsonb("required_skills").notNull(), // Skills required for job
  matchedSkills: jsonb("matched_skills"), // Skills user has that match requirements
  missingSkills: jsonb("missing_skills"), // Skills user needs to develop
  skillGaps: jsonb("skill_gaps"), // Detailed gap analysis with recommendations
  learningPaths: jsonb("learning_paths"), // Suggested courses/resources
  overallMatch: integer("overall_match"), // Percentage match
  createdAt: timestamp("created_at").defaultNow(),
});

// Resume builder components - for building resumes from scratch
export const resumeBuilds = pgTable("resume_builds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  templateId: varchar("template_id").references(() => resumeTemplates.id),
  name: varchar("name").notNull(),
  personalInfo: jsonb("personal_info"), // Name, contact, etc.
  summary: text("summary"),
  experience: jsonb("experience"), // Work experience array
  education: jsonb("education"), // Education array
  skills: jsonb("skills"), // Skills array (legacy)
  technicalSkills: jsonb("technical_skills"), // Technical skills array
  softSkills: jsonb("soft_skills"), // Soft skills array
  certifications: jsonb("certifications"), // Certifications array
  projects: jsonb("projects"), // Projects array
  awards: jsonb("awards"), // Awards array
  customSections: jsonb("custom_sections"), // User-defined sections
  styling: jsonb("styling"), // Colors, fonts, layout preferences
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Planning-related tables

// Categories - Broad classifications for organizing tasks
export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  description: text("description"),
  color: varchar("color").notNull().default("#3b82f6"), // Hex color for UI
  icon: varchar("icon").notNull().default("📁"), // Emoji or icon identifier
  isDefault: boolean("is_default").default(false), // System-provided categories
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Projects - Specific initiatives within categories
export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  categoryId: varchar("category_id").notNull().references(() => categories.id),
  name: varchar("name").notNull(),
  description: text("description"),
  color: varchar("color"), // Inherits from category if null
  icon: varchar("icon"), // Inherits from category if null
  status: varchar("status").notNull().default("active"), // active, completed, archived
  targetCompletionDate: timestamp("target_completion_date"),
  progressPercentage: integer("progress_percentage").default(0),
  isArchived: boolean("is_archived").default(false),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  categoryId: varchar("category_id").references(() => categories.id),
  projectId: varchar("project_id").references(() => projects.id),
  title: varchar("title").notNull(),
  description: text("description"),
  dueDate: timestamp("due_date"),
  duration: integer("duration"), // in minutes
  status: varchar("status").notNull().default("pending"), // pending, in_progress, completed
  priority: varchar("priority").default("medium"), // low, medium, high
  calendarEventId: varchar("calendar_event_id"),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const focusSessions = pgTable("focus_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  taskId: varchar("task_id").references(() => tasks.id),
  duration: integer("duration").notNull(), // in minutes
  completed: boolean("completed").default(false),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Chat conversations for each brain
export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  brainType: varchar("brain_type").notNull(), // study, career, planner
  title: varchar("title"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => conversations.id),
  role: varchar("role").notNull(), // user, assistant
  content: text("content").notNull(),
  metadata: jsonb("metadata"), // for storing additional context
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  studySets: many(studySets),
  resumes: many(resumes),
  jobDescriptions: many(jobDescriptions),
  jobPostings: many(jobPostings),
  resumeBuilds: many(resumeBuilds),
  categories: many(categories),
  projects: many(projects),
  tasks: many(tasks),
  focusSessions: many(focusSessions),
  conversations: many(conversations),
  quizAttempts: many(quizAttempts),
}));

export const studySetsRelations = relations(studySets, ({ one, many }) => ({
  user: one(users, {
    fields: [studySets.userId],
    references: [users.id],
  }),
  flashcards: many(flashcards),
  quizzes: many(quizzes),
}));

export const flashcardsRelations = relations(flashcards, ({ one }) => ({
  studySet: one(studySets, {
    fields: [flashcards.studySetId],
    references: [studySets.id],
  }),
}));

export const quizzesRelations = relations(quizzes, ({ one, many }) => ({
  studySet: one(studySets, {
    fields: [quizzes.studySetId],
    references: [studySets.id],
  }),
  attempts: many(quizAttempts),
}));

export const quizAttemptsRelations = relations(quizAttempts, ({ one }) => ({
  quiz: one(quizzes, {
    fields: [quizAttempts.quizId],
    references: [quizzes.id],
  }),
  user: one(users, {
    fields: [quizAttempts.userId],
    references: [users.id],
  }),
}));

export const resumesRelations = relations(resumes, ({ one, many }) => ({
  user: one(users, {
    fields: [resumes.userId],
    references: [users.id],
  }),
  atsAnalyses: many(atsAnalyses),
}));

export const jobDescriptionsRelations = relations(jobDescriptions, ({ one, many }) => ({
  user: one(users, {
    fields: [jobDescriptions.userId],
    references: [users.id],
  }),
  atsAnalyses: many(atsAnalyses),
}));

export const atsAnalysesRelations = relations(atsAnalyses, ({ one }) => ({
  resume: one(resumes, {
    fields: [atsAnalyses.resumeId],
    references: [resumes.id],
  }),
  jobDescription: one(jobDescriptions, {
    fields: [atsAnalyses.jobDescriptionId],
    references: [jobDescriptions.id],
  }),
}));

// Categories Relations
export const categoriesRelations = relations(categories, ({ one, many }) => ({
  user: one(users, {
    fields: [categories.userId],
    references: [users.id],
  }),
  projects: many(projects),
  tasks: many(tasks),
}));

// Projects Relations
export const projectsRelations = relations(projects, ({ one, many }) => ({
  user: one(users, {
    fields: [projects.userId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [projects.categoryId],
    references: [categories.id],
  }),
  tasks: many(tasks),
}));

// Tasks Relations (Updated)
export const tasksRelations = relations(tasks, ({ one, many }) => ({
  user: one(users, {
    fields: [tasks.userId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [tasks.categoryId],
    references: [categories.id],
  }),
  project: one(projects, {
    fields: [tasks.projectId],
    references: [projects.id],
  }),
  focusSessions: many(focusSessions),
}));

export const resumeTemplatesRelations = relations(resumeTemplates, ({ many }) => ({
  resumeBuilds: many(resumeBuilds),
}));

export const jobPostingsRelations = relations(jobPostings, ({ one, many }) => ({
  user: one(users, {
    fields: [jobPostings.userId],
    references: [users.id],
  }),
  skillAnalyses: many(skillAnalyses),
}));

export const skillAnalysesRelations = relations(skillAnalyses, ({ one }) => ({
  resume: one(resumes, {
    fields: [skillAnalyses.resumeId],
    references: [resumes.id],
  }),
  jobPosting: one(jobPostings, {
    fields: [skillAnalyses.jobPostingId],
    references: [jobPostings.id],
  }),
  jobDescription: one(jobDescriptions, {
    fields: [skillAnalyses.jobDescriptionId],
    references: [jobDescriptions.id],
  }),
}));

export const resumeBuildsRelations = relations(resumeBuilds, ({ one }) => ({
  user: one(users, {
    fields: [resumeBuilds.userId],
    references: [users.id],
  }),
  template: one(resumeTemplates, {
    fields: [resumeBuilds.templateId],
    references: [resumeTemplates.id],
  }),
}));


export const focusSessionsRelations = relations(focusSessions, ({ one }) => ({
  user: one(users, {
    fields: [focusSessions.userId],
    references: [users.id],
  }),
  task: one(tasks, {
    fields: [focusSessions.taskId],
    references: [tasks.id],
  }),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  user: one(users, {
    fields: [conversations.userId],
    references: [users.id],
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const registerSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
});

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

export const resendOtpSchema = z.object({
  email: z.string().email(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export const resetPasswordOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

export const resetPasswordSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, "OTP must be 6 digits"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

export const insertVerificationTokenSchema = createInsertSchema(verificationTokens).omit({
  id: true,
  createdAt: true,
});

export const insertStudySetSchema = createInsertSchema(studySets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFlashcardSchema = createInsertSchema(flashcards).omit({
  id: true,
  createdAt: true,
});

export const insertQuizSchema = createInsertSchema(quizzes).omit({
  id: true,
  createdAt: true,
});

export const insertQuizAttemptSchema = createInsertSchema(quizAttempts).omit({
  id: true,
  createdAt: true,
});

export const insertResumeSchema = createInsertSchema(resumes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertJobDescriptionSchema = createInsertSchema(jobDescriptions).omit({
  id: true,
  createdAt: true,
});

export const insertATSAnalysisSchema = createInsertSchema(atsAnalyses).omit({
  id: true,
  createdAt: true,
});

export const insertResumeTemplateSchema = createInsertSchema(resumeTemplates).omit({
  id: true,
  createdAt: true,
});

export const insertJobPostingSchema = createInsertSchema(jobPostings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSkillAnalysisSchema = createInsertSchema(skillAnalyses).omit({
  id: true,
  createdAt: true,
});

export const insertResumeBuildSchema = createInsertSchema(resumeBuilds).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFocusSessionSchema = createInsertSchema(focusSessions).omit({
  id: true,
  startedAt: true,
  completedAt: true,
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type RegisterData = z.infer<typeof registerSchema>;
export type LoginData = z.infer<typeof loginSchema>;
export type VerifyOtpData = z.infer<typeof verifyOtpSchema>;
export type ResendOtpData = z.infer<typeof resendOtpSchema>;
export type InsertVerificationToken = z.infer<typeof insertVerificationTokenSchema>;
export type VerificationToken = typeof verificationTokens.$inferSelect;
export type InsertStudySet = z.infer<typeof insertStudySetSchema>;
export type StudySet = typeof studySets.$inferSelect;
export type InsertFlashcard = z.infer<typeof insertFlashcardSchema>;
export type Flashcard = typeof flashcards.$inferSelect;
export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type Quiz = typeof quizzes.$inferSelect;
export type InsertQuizAttempt = z.infer<typeof insertQuizAttemptSchema>;
export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type InsertResume = z.infer<typeof insertResumeSchema>;
export type Resume = typeof resumes.$inferSelect;
export type InsertJobDescription = z.infer<typeof insertJobDescriptionSchema>;
export type JobDescription = typeof jobDescriptions.$inferSelect;
export type InsertATSAnalysis = z.infer<typeof insertATSAnalysisSchema>;
export type ATSAnalysis = typeof atsAnalyses.$inferSelect;
export type InsertResumeTemplate = z.infer<typeof insertResumeTemplateSchema>;
export type ResumeTemplate = typeof resumeTemplates.$inferSelect;
export type InsertJobPosting = z.infer<typeof insertJobPostingSchema>;
export type JobPosting = typeof jobPostings.$inferSelect;
export type InsertSkillAnalysis = z.infer<typeof insertSkillAnalysisSchema>;
export type SkillAnalysis = typeof skillAnalyses.$inferSelect;
export type InsertResumeBuild = z.infer<typeof insertResumeBuildSchema>;
export type ResumeBuild = typeof resumeBuilds.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categories.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;
export type InsertFocusSession = z.infer<typeof insertFocusSessionSchema>;
export type FocusSession = typeof focusSessions.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Google integration tables
export const googleTokens = pgTable("google_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token"),
  expiryDate: timestamp("expiry_date"),
  scope: varchar("scope").notNull(), // 'calendar', 'gmail', or 'both'
  createdAt: timestamp("created_at").defaultNow(),
});

export const calendarEvents = pgTable("calendar_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").references(() => tasks.id, { onDelete: 'cascade' }),
  googleEventId: varchar("google_event_id").notNull(),
  userId: varchar("user_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for Google integration
export const insertGoogleTokenSchema = createInsertSchema(googleTokens).omit({
  id: true,
  createdAt: true,
});

export const insertCalendarEventSchema = createInsertSchema(calendarEvents).omit({
  id: true,
  createdAt: true,
});

// Types for Google integration
export type InsertGoogleToken = z.infer<typeof insertGoogleTokenSchema>;
export type GoogleToken = typeof googleTokens.$inferSelect;
export type InsertCalendarEvent = z.infer<typeof insertCalendarEventSchema>;
export type CalendarEvent = typeof calendarEvents.$inferSelect;

// Tutors table for expert tutors
export const tutors = pgTable("tutors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  email: varchar("email").unique().notNull(),
  bio: text("bio"),
  profileImage: varchar("profile_image"),
  qualifications: jsonb("qualifications"), // [{degree: "PhD", field: "Computer Science", institution: "MIT"}]
  subjects: jsonb("subjects"), // ["DSA", "Quantum Computing", "Robotics"]
  hourlyRate: integer("hourly_rate").notNull(), // in cents
  rating: integer("rating").default(0), // 0-500 (5.0 stars = 500)
  totalReviews: integer("total_reviews").default(0),
  totalHours: integer("total_hours").default(0),
  yearsExperience: integer("years_experience").default(0),
  languagesSpoken: jsonb("languages_spoken"), // ["English", "Spanish", "French"]
  timezone: varchar("timezone").default("UTC"),
  availability: jsonb("availability"), // {monday: ["09:00", "17:00"], tuesday: ["10:00", "18:00"]}
  isOnline: boolean("is_online").default(false),
  lastActive: timestamp("last_active"),
  specializations: jsonb("specializations"), // ["Technical Interviews", "Research Methods", "Academic Writing"]
  certifications: jsonb("certifications"), // ["AWS Certified", "Google Cloud Professional"]
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Live tutoring sessions
export const tutoringSessions = pgTable("tutoring_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => users.id),
  tutorId: varchar("tutor_id").notNull().references(() => tutors.id),
  subject: varchar("subject").notNull(),
  sessionType: varchar("session_type").default("instant"), // instant, scheduled
  status: varchar("status").default("pending"), // pending, active, completed, cancelled
  scheduledAt: timestamp("scheduled_at"),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  duration: integer("duration"), // in minutes
  pricePerMinute: integer("price_per_minute"), // in cents
  totalAmount: integer("total_amount"), // in cents
  sessionNotes: text("session_notes"),
  studentRating: integer("student_rating"), // 1-5 stars
  studentReview: text("student_review"),
  roomId: varchar("room_id").unique(), // for video chat room
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTutorSchema = createInsertSchema(tutors).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTutoringSessionSchema = createInsertSchema(tutoringSessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Tutor = typeof tutors.$inferSelect;
export type InsertTutor = z.infer<typeof insertTutorSchema>;
export type TutoringSession = typeof tutoringSessions.$inferSelect;
export type InsertTutoringSession = z.infer<typeof insertTutoringSessionSchema>;

