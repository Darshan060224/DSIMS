const { prisma } = require('../../config/database');

const createIncident = async (data) => {
  return prisma.incident.create({
    data,
    include: {
      reportedBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });
};

const findIncidentById = async (id) => {
  return prisma.incident.findFirst({
    where: { id, isDeleted: false },
    include: {
      reportedBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
      auditLogs: {
        orderBy: { timestamp: 'desc' },
        include: { user: { select: { id: true, name: true } } },
      },
      comments: {
        orderBy: { createdAt: 'asc' },
        include: { user: { select: { id: true, name: true } } },
      },
    },
  });
};

const updateIncident = async (id, data) => {
  return prisma.incident.update({
    where: { id },
    data,
    include: {
      reportedBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });
};

const listIncidents = async ({ skip, take, where }) => {
  const [total, data] = await prisma.$transaction([
    prisma.incident.count({ where }),
    prisma.incident.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        incidentNumber: true,
        title: true,
        severity: true,
        status: true,
        category: true,
        source: true,
        needsReview: true,
        createdAt: true,
        reportedBy: { select: { id: true, name: true } },
        assignedTo: { select: { id: true, name: true } },
      },
    }),
  ]);
  return { total, data };
};

const softDeleteIncident = async (id) => {
  return prisma.incident.update({
    where: { id },
    data: { isDeleted: true },
  });
};

const createComment = async ({ incidentId, userId, content }) => {
  return prisma.comment.create({
    data: { incidentId, userId, content },
    include: { user: { select: { id: true, name: true } } }
  });
};

module.exports = {
  createIncident,
  findIncidentById,
  updateIncident,
  listIncidents,
  softDeleteIncident,
  createComment,
};
