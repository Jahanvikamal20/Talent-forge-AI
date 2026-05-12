import { db } from "./db";
import { 
  resumes, interviews, interviewMessages,
  type InsertResume, type Resume,
  type InsertInterview, type Interview,
  type InsertInterviewMessage, type InterviewMessage
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createResume(resume: InsertResume): Promise<Resume>;
  getResume(id: number): Promise<Resume | undefined>;
  getResumesByUser(userId: string): Promise<Resume[]>;
  updateResumeStatus(id: number, status: string): Promise<Resume>;
  updateResumeAnalysis(id: number, analysis: any, score: number): Promise<Resume>;
  updateJobMatch(id: number, jobMatchAnalysis: any): Promise<Resume>;
  deleteResume(id: number): Promise<void>;

  createInterview(interview: InsertInterview): Promise<Interview>;
  getInterview(id: number): Promise<Interview | undefined>;
  getInterviewsByUser(userId: string): Promise<Interview[]>;
  updateInterviewStatus(id: number, status: string, score?: number, feedback?: any): Promise<Interview>;
  deleteInterview(id: number): Promise<void>;

  createInterviewMessage(message: InsertInterviewMessage): Promise<InterviewMessage>;
  getInterviewMessages(interviewId: number): Promise<InterviewMessage[]>;
}

export class DatabaseStorage implements IStorage {
  async createResume(resume: InsertResume): Promise<Resume> {
    const [newItem] = await db.insert(resumes).values(resume).returning();
    return newItem;
  }

  async getResume(id: number): Promise<Resume | undefined> {
    const [item] = await db.select().from(resumes).where(eq(resumes.id, id));
    return item;
  }

  async getResumesByUser(userId: string): Promise<Resume[]> {
    return db.select().from(resumes)
      .where(eq(resumes.userId, userId))
      .orderBy(desc(resumes.createdAt));
  }

  async updateResumeAnalysis(id: number, analysis: any, score: number): Promise<Resume> {
    const [updated] = await db.update(resumes)
      .set({ analysis, atsScore: score, status: "completed" })
      .where(eq(resumes.id, id))
      .returning();
    return updated;
  }

  async updateResumeStatus(id: number, status: string): Promise<Resume> {
    const [updated] = await db.update(resumes)
      .set({ status })
      .where(eq(resumes.id, id))
      .returning();
    return updated;
  }

  async updateJobMatch(id: number, jobMatchAnalysis: any): Promise<Resume> {
    const [updated] = await db.update(resumes)
      .set({ jobMatchAnalysis })
      .where(eq(resumes.id, id))
      .returning();
    return updated;
  }

  async deleteResume(id: number): Promise<void> {
    await db.delete(resumes).where(eq(resumes.id, id));
  }

  async createInterview(interview: InsertInterview): Promise<Interview> {
    const [newItem] = await db.insert(interviews).values(interview).returning();
    return newItem;
  }

  async getInterview(id: number): Promise<Interview | undefined> {
    const [item] = await db.select().from(interviews).where(eq(interviews.id, id));
    return item;
  }

  async getInterviewsByUser(userId: string): Promise<Interview[]> {
    return db.select().from(interviews)
      .where(eq(interviews.userId, userId))
      .orderBy(desc(interviews.createdAt));
  }

  async updateInterviewStatus(id: number, status: string, score?: number, feedback?: any): Promise<Interview> {
    const [updated] = await db.update(interviews)
      .set({ status, score, feedback })
      .where(eq(interviews.id, id))
      .returning();
    return updated;
  }

  async deleteInterview(id: number): Promise<void> {
    await db.delete(interviewMessages).where(eq(interviewMessages.interviewId, id));
    await db.delete(interviews).where(eq(interviews.id, id));
  }

  async createInterviewMessage(message: InsertInterviewMessage): Promise<InterviewMessage> {
    const [newItem] = await db.insert(interviewMessages).values(message).returning();
    return newItem;
  }

  async getInterviewMessages(interviewId: number): Promise<InterviewMessage[]> {
    return db.select().from(interviewMessages)
      .where(eq(interviewMessages.interviewId, interviewId))
      .orderBy(interviewMessages.createdAt);
  }
}

export const storage = new DatabaseStorage();
