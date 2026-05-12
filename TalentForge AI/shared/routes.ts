import { z } from 'zod';
import { insertResumeSchema, insertInterviewSchema, insertInterviewMessageSchema, resumes, interviews, interviewMessages } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  resumes: {
    create: {
      method: 'POST' as const,
      path: '/api/resumes' as const,
      // Input is multipart/form-data, but we validate the metadata here
      input: z.object({
        title: z.string(),
        content: z.string(), // We'll extract text on client for now or server
      }), 
      responses: {
        201: z.custom<typeof resumes.$inferSelect>(),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/resumes' as const,
      responses: {
        200: z.array(z.custom<typeof resumes.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/resumes/:id' as const,
      responses: {
        200: z.custom<typeof resumes.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/resumes/:id' as const,
      responses: {
        200: z.object({ success: z.boolean() }),
        404: errorSchemas.notFound,
        403: errorSchemas.unauthorized,
      },
    },
    analyze: { // Trigger re-analysis if needed
        method: 'POST' as const,
        path: '/api/resumes/:id/analyze' as const,
        responses: {
            200: z.custom<typeof resumes.$inferSelect>(),
        }
    }
  },
  interviews: {
    create: {
      method: 'POST' as const,
      path: '/api/interviews' as const,
      input: z.object({
        jobRole: z.string().min(1),
        jobDescription: z.string().optional().default(""),
      }),
      responses: {
        201: z.custom<typeof interviews.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/interviews' as const,
      responses: {
        200: z.array(z.custom<typeof interviews.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/interviews/:id' as const,
      responses: {
        200: z.object({
            interview: z.custom<typeof interviews.$inferSelect>(),
            messages: z.array(z.custom<typeof interviewMessages.$inferSelect>())
        }),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/interviews/:id' as const,
      responses: {
        200: z.object({ success: z.boolean() }),
        404: errorSchemas.notFound,
        403: errorSchemas.unauthorized,
      },
    },
    addMessage: {
      method: 'POST' as const,
      path: '/api/interviews/:id/messages' as const,
      input: z.object({
        content: z.string(),
      }),
      responses: {
        201: z.custom<typeof interviewMessages.$inferSelect>(), // Returns the AI response
      },
    },
    end: {
      method: 'PATCH' as const,
      path: '/api/interviews/:id/end' as const,
      responses: {
        200: z.custom<typeof interviews.$inferSelect>(),
        404: errorSchemas.notFound,
        403: errorSchemas.unauthorized,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
