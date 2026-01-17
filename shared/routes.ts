import { z } from 'zod';
import { insertApkSchema, apks } from './schema';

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
  apks: {
    list: {
      method: 'GET' as const,
      path: '/api/apks',
      input: z.object({
        search: z.string().optional(),
        category: z.string().optional(),
        sortBy: z.enum(['downloads', 'latest']).optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof apks.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/apks/:id',
      responses: {
        200: z.custom<typeof apks.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/apks',
      input: insertApkSchema,
      responses: {
        201: z.custom<typeof apks.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/apks/:id',
      input: insertApkSchema.partial(),
      responses: {
        200: z.custom<typeof apks.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/apks/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    download: {
      method: 'POST' as const,
      path: '/api/apks/:id/download',
      responses: {
        200: z.object({ success: z.boolean() }),
        404: errorSchemas.notFound,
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
