const incidentService = require('./incident.service');

// POST /api/v1/incidents
const createIncident = async (req, res, next) => {
  try {
    const incident = await incidentService.createIncident(req.body, req.user.userId);
    res.status(201).json({
      success: true,
      message: 'Incident created successfully',
      data: incident,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/incidents/:id/status
const updateIncidentStatus = async (req, res, next) => {
  try {
    const updated = await incidentService.updateIncidentStatus(
      req.params.id,
      req.body.status,
      req.user.userId
    );
    res.status(200).json({
      success: true,
      message: 'Incident status updated successfully',
      data: { id: updated.id, status: updated.status, updatedAt: updated.updatedAt },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/incidents/:id
const getIncident = async (req, res, next) => {
  try {
    const incident = await incidentService.getIncidentById(req.params.id);
    res.status(200).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/incidents
const listIncidents = async (req, res, next) => {
  try {
    const { page, limit, status, severity, needsReview } = req.query;
    const result = await incidentService.listIncidents({ page, limit, status, severity, needsReview });
    res.status(200).json({
      success: true,
      total: result.total,
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

const deleteIncident = async (req, res, next) => {
  try {
    await incidentService.deleteIncident(req.params.id, req.user.userId);
    res.status(200).json({
      success: true,
      message: 'Incident deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

const addComment = async (req, res, next) => {
  try {
    const comment = await incidentService.addComment(req.params.id, req.user.userId, req.body.content);
    res.status(201).json({
      success: true,
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};

const getMetrics = async (req, res, next) => {
  try {
    // A simplified metrics calculation: fetching all and reducing.
    // In production, use prisma.groupBy or raw queries for better performance.
    const result = await incidentService.listIncidents({ page: 1, limit: 10000 });
    const total = result.total;
    let open = 0;
    let critical = 0;
    let resolved = 0;
    
    result.data.forEach(inc => {
      if (inc.status === 'OPEN') open++;
      if (inc.severity === 'CRITICAL') critical++;
      if (inc.status === 'RESOLVED') resolved++;
    });

    res.status(200).json({
      success: true,
      data: { total, open, critical, resolved }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createIncident,
  updateIncidentStatus,
  getIncident,
  listIncidents,
  deleteIncident,
  addComment,
  getMetrics,
};
