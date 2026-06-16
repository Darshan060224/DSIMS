const { prisma } = require('../../config/database');

const createLog = async ({ incidentId, userId, action, oldValue, newValue, note }) => {
  return prisma.auditLog.create({
    data: {
      incidentId,
      userId: userId || null,
      action,
      oldValue: oldValue ? String(oldValue) : null,
      newValue: newValue ? String(newValue) : null,
      note: note || null,
    },
  });
};

const getLogsByIncident = async (incidentId) => {
  return prisma.auditLog.findMany({
    where: { incidentId },
    orderBy: { timestamp: 'desc' },
    include: { user: { select: { id: true, name: true } }, incident: { select: { title: true } } },
  });
};

const getAllLogs = async ({ skip, take }) => {
  const [total, data] = await prisma.$transaction([
    prisma.auditLog.count(),
    prisma.auditLog.findMany({
      skip,
      take,
      orderBy: { timestamp: 'desc' },
      include: { 
        user: { select: { id: true, name: true } },
        incident: { select: { title: true } }
      },
    }),
  ]);
  return { total, data };
};

module.exports = { createLog, getLogsByIncident, getAllLogs };
