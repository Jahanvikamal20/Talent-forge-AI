import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Import Auth & Chat models
export * from "./models/auth";
export * from "./models/chat";

import { users } from "./models/auth";

// === RESUMES ===
export const resumes = pgTable("resumes", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // References auth.users.id
  title: text("title").notNull(),
  content: text("content").notNull(), // Extracted text
  status: text("status").default("pending"), // pending, processing, completed, failed
  atsScore: integer("ats_score"),
  analysis: jsonb("analysis"), // JSON structure for feedback
  jobMatchAnalysis: jsonb("job_match_analysis"), // Resume vs Job Description result
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertResumeSchema = createInsertSchema(resumes).omit({ 
  id: true, 
  createdAt: true,
  status: true,
  atsScore: true,
  analysis: true 
});

// === INTERVIEWS ===
export const interviews = pgTable("interviews", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // References auth.users.id
  jobRole: text("job_role").notNull(),
  jobDescription: text("job_description"),
  status: text("status").default("pending"), // pending, active, completed
  feedback: jsonb("feedback"), // Final feedback
  score: integer("score"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertInterviewSchema = createInsertSchema(interviews).omit({
  id: true,
  createdAt: true,
  status: true,
  feedback: true,
  score: true
});

// === INTERVIEW MESSAGES ===
// specific for interviews, distinct from generic chat
export const interviewMessages = pgTable("interview_messages", {
  id: serial("id").primaryKey(),
  interviewId: integer("interview_id").notNull().references(() => interviews.id),
  role: text("role").notNull(), // user, assistant, system
  content: text("content").notNull(),
  feedback: jsonb("feedback"), // Real-time feedback on this specific answer
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertInterviewMessageSchema = createInsertSchema(interviewMessages).omit({
  id: true,
  createdAt: true
});

// === RELATIONS ===
export const resumesRelations = relations(resumes, ({ one }) => ({
  user: one(users, {
    fields: [resumes.userId],
    references: [users.id],
  }),
}));

export const interviewsRelations = relations(interviews, ({ one, many }) => ({
  user: one(users, {
    fields: [interviews.userId],
    references: [users.id],
  }),
  messages: many(interviewMessages),
}));

export const interviewMessagesRelations = relations(interviewMessages, ({ one }) => ({
  interview: one(interviews, {
    fields: [interviewMessages.interviewId],
    references: [interviews.id],
  }),
}));


// === TYPES ===
export type Resume = typeof resumes.$inferSelect;
export type InsertResume = z.infer<typeof insertResumeSchema>;

export type Interview = typeof interviews.$inferSelect;
export type InsertInterview = z.infer<typeof insertInterviewSchema>;

export type InterviewMessage = typeof interviewMessages.$inferSelect;
export type InsertInterviewMessage = z.infer<typeof insertInterviewMessageSchema>;

export type AnalysisResult = {
  atsScore: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  missingKeywords: string[];
};

export type JobMatchResult = {
  matchScore: number;
  missingSkills: string[];
  suggestions: string[];
};
