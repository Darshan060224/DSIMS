const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const {
  createIncidentSchema,
  updateStatusSchema,
  listIncidentsQuerySchema,
} = require('./incident.schema');
const {
  createIncident,
  updateIncidentStatus,
  getIncident,
  listIncidents,
  deleteIncident,
  addComment,
  getMetrics,
} = require('./incident.controller');

/**
 * @route  POST /api/v1/incidents
 * @desc   Create a new incident (accepts incomplete data - Smart Recovery)
 * @access Private (all roles)
 */
router.post('/', authenticate, validate(createIncidentSchema), createIncident);

/**
 * @route  GET /api/v1/incidents/metrics
 * @desc   Get aggregated metrics for Dashboard
 * @access Private (all roles)
 */
router.get('/metrics', authenticate, getMetrics);

/**
 * @route  PATCH /api/v1/incidents/:id/status
 * @desc   Update incident status
 * @access Private (ADMIN, MANAGER, ANALYST)
 */
router.patch('/:id/status', authenticate, validate(updateStatusSchema), updateIncidentStatus);

/**
 * @route  POST /api/v1/incidents/:id/comments
 * @desc   Add a comment to an incident
 * @access Private (all roles)
 */
router.post('/:id/comments', authenticate, addComment);

/**
 * @route  GET /api/v1/incidents/:id
 * @desc   Get a single incident by ID with full details, timeline, and comments
 * @access Private (all roles)
 */
router.get('/:id', authenticate, getIncident);

/**
 * @route  GET /api/v1/incidents
 * @desc   List incidents with pagination and filters
 * @access Private (all roles)
 */
router.get('/', authenticate, validate(listIncidentsQuerySchema, 'query'), listIncidents);

/**
 * @route  DELETE /api/v1/incidents/:id
 * @desc   Soft-delete an incident (Admin/Manager only)
 * @access Private (ADMIN, MANAGER)
 */
router.delete('/:id', authenticate, authorize('ADMIN', 'MANAGER'), deleteIncident);

module.exports = router;
