const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middleware/auth');
const { prisma } = require('../../config/database');

// GET /api/v1/users — list all users (all authenticated users can read)
router.get('/', authenticate, async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
