const incidentRepo = require('./incident.repository');
const auditService = require('../audit/audit.service');
const logger = require('../../utils/logger');

// ─── Defaults for Smart Incident Recovery ───────────────────────────────────
const DEFAULTS = {
  title: 'Untitled Incident',
  description: 'Not Provided',
  severity: 'MEDIUM',
  source: 'UNKNOWN',
  status: 'OPEN',
};

/**
 * Apply defaults to any missing fields.
 * Returns { data, missingFields } where missingFields lists what was auto-filled.
 */
const applyDefaults = (input) => {
  const missingFields = [];
  const data = { ...input };

  for (const [key, defaultValue] of Object.entries(DEFAULTS)) {
    if (!data[key]) {
      data[key] = defaultValue;
      missingFields.push(key);
    }
  }

  return { data, missingFields };
};

// ─── Create Incident ─────────────────────────────────────────────────────────
const createIncident = async (input, userId) => {
  const { data, missingFields } = applyDefaults(input);

  const needsReview = missingFields.length > 0;
  if (needsReview) {
    logger.warn(`Incident created with missing fields: ${missingFields.join(', ')}`);
  }

  const incident = await incidentRepo.createIncident({
    incidentNumber: data.incidentNumber || `INC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    title: data.title,
    description: data.description,
    severity: data.severity,
    status: data.status,
    category: data.category || 'GENERAL',
    source: data.source,
    needsReview,
    reportedById: userId,
    assignedToId: input.assignedToId || null,
  });

  // Audit log
  const noteLines = [`Incident created.`];
  if (missingFields.length > 0) {
    noteLines.push(`Auto-filled missing fields: ${missingFields.join(', ')}.`);
    noteLines.push(`Marked for review.`);
  }

  await auditService.log({
    incidentId: incident.id,
    userId,
    action: needsReview ? 'SYSTEM_AUTO_FILLED' : 'INCIDENT_CREATED',
    note: noteLines.join(' '),
  });

  return incident;
};

// ─── Update Status ────────────────────────────────────────────────────────────
const updateIncidentStatus = async (incidentId, newStatus, userId) => {
  const existing = await incidentRepo.findIncidentById(incidentId);
  if (!existing) {
    const err = new Error('Incident not found');
    err.statusCode = 404;
    throw err;
  }

  const oldStatus = existing.status;

  const updated = await incidentRepo.updateIncident(incidentId, {
    status: newStatus,
  });

  await auditService.log({
    incidentId,
    userId,
    action: 'STATUS_CHANGED',
    oldValue: oldStatus,
    newValue: newStatus,
  });

  return updated;
};

// ─── Get Incident Details ─────────────────────────────────────────────────────
const getIncidentById = async (incidentId) => {
  const incident = await incidentRepo.findIncidentById(incidentId);
  if (!incident) {
    const err = new Error('Incident not found');
    err.statusCode = 404;
    throw err;
  }
  return incident;
};

// ─── List Incidents ───────────────────────────────────────────────────────────
const listIncidents = async ({ page = 1, limit = 10, status, severity, needsReview }) => {
  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const where = { isDeleted: false };
  if (status) where.status = status;
  if (severity) where.severity = severity;
  if (needsReview !== undefined) where.needsReview = needsReview === 'true' || needsReview === true;

  return incidentRepo.listIncidents({ skip, take, where });
};

const deleteIncident = async (incidentId, userId) => {
  const existing = await incidentRepo.findIncidentById(incidentId);
  if (!existing) {
    const err = new Error('Incident not found');
    err.statusCode = 404;
    throw err;
  }

  await incidentRepo.softDeleteIncident(incidentId);

  await auditService.log({
    incidentId,
    userId,
    action: 'INCIDENT_DELETED',
    note: `Incident soft-deleted by user ${userId}`,
  });
};

const addComment = async (incidentId, userId, content) => {
  const existing = await incidentRepo.findIncidentById(incidentId);
  if (!existing) {
    const err = new Error('Incident not found');
    err.statusCode = 404;
    throw err;
  }

  const comment = await incidentRepo.createComment({ incidentId, userId, content });

  await auditService.log({
    incidentId,
    userId,
    action: 'COMMENT_ADDED',
    note: 'User added a comment',
  });

  return comment;
};

module.exports = {
  createIncident,
  updateIncidentStatus,
  getIncidentById,
  listIncidents,
  deleteIncident,
  addComment,
};
