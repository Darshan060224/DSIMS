const { z } = require('zod');

const severityEnum = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
const statusEnum = z.enum(['OPEN', 'TRIAGED', 'IN_PROGRESS', 'CONTAINED', 'RESOLVED', 'CLOSED']);

/**
 * Create Incident - accepts incomplete payloads (Smart Recovery)
 * All fields are optional; defaults are applied in the service layer.
 */
const createIncidentSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  severity: severityEnum.optional(),
  category: z.string().optional(),
  source: z.string().optional(),
  assignedToId: z.string().uuid('Invalid user UUID').optional(),
});

const updateStatusSchema = z.object({
  status: statusEnum,
});

const listIncidentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(1000).optional().default(10),
  status: statusEnum.optional(),
  severity: severityEnum.optional(),
  needsReview: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
});

module.exports = { createIncidentSchema, updateStatusSchema, listIncidentsQuerySchema };
