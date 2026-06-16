const auditService = require('./audit.service');

const listAuditLogs = async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const result = await auditService.getLogs({
      page: Number(page) || 1,
      limit: Number(limit) || 50,
    });
    
    res.status(200).json({
      success: true,
      total: result.total,
      page: Number(page) || 1,
      limit: Number(limit) || 50,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { listAuditLogs };
