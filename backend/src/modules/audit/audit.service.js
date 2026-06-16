const auditRepo = require('../audit/audit.repository');

const log = ({ incidentId, userId, action, oldValue, newValue, note }) => {
  // Fire and forget – audit logging should not block the main request
  return auditRepo.createLog({ incidentId, userId, action, oldValue, newValue, note });
};

const getLogs = async ({ page = 1, limit = 50 }) => {
  const skip = (page - 1) * limit;
  return auditRepo.getAllLogs({ skip, take: limit });
};

module.exports = { log, getLogs };
