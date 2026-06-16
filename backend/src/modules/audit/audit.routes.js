const express = require('express');
const auditController = require('./audit.controller');
const { authenticate, authorize } = require('../../middleware/auth');

const router = express.Router();

router.use(authenticate);

// All authenticated users can view global audit logs (read-only)
router.get('/', auditController.listAuditLogs);

module.exports = router;
