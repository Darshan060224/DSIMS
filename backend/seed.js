const { prisma, connectDB } = require('./src/config/database');
const bcrypt = require("bcryptjs");

const roles = ["ADMIN", "MANAGER", "ANALYST", "VIEWER"];

// ─── Named Realistic Incidents ──────────────────────────────────────────────
const namedIncidents = [
  {
    title: "Multiple Failed Login Attempts",
    severity: "HIGH",
    category: "UNAUTHORIZED_ACCESS",
    status: "OPEN",
    source: "Firewall",
    description: "More than 100 failed login attempts detected against admin accounts within 10 minutes. Source IP: 185.23.45.67. Brute force activity suspected.",
  },
  {
    title: "Suspicious PowerShell Execution",
    severity: "CRITICAL",
    category: "MALWARE",
    status: "IN_PROGRESS",
    source: "EDR",
    description: "Encoded PowerShell command executed on a workstation, potentially indicating malware activity. Source: 10.0.1.25. Base64-encoded payload detected.",
  },
  {
    title: "Unauthorized USB Device Connected",
    severity: "MEDIUM",
    category: "INSIDER_THREAT",
    status: "OPEN",
    source: "Endpoint",
    description: "An unapproved USB storage device was connected to a corporate laptop at 10.0.2.15. Device not in the approved hardware inventory.",
  },
  {
    title: "Possible Data Exfiltration",
    severity: "CRITICAL",
    category: "DATA_BREACH",
    status: "OPEN",
    source: "SIEM",
    description: "Large volume of sensitive files uploaded to an external cloud storage service. Source: 10.0.3.45. Over 15GB transferred in 2 hours.",
  },
  {
    title: "Malware Detected on Endpoint",
    severity: "HIGH",
    category: "MALWARE",
    status: "CONTAINED",
    source: "EDR",
    description: "Endpoint protection detected and quarantined a Trojan executable on 10.0.4.12. File hash matches known C2 malware family. Endpoint isolated.",
  },
  {
    title: "Privilege Escalation Attempt",
    severity: "CRITICAL",
    category: "PRIVILEGE_ESCALATION",
    status: "IN_PROGRESS",
    source: "SIEM",
    description: "A standard user account attempted to gain administrator privileges on 10.0.5.21. Credential dumping technique detected via Windows Event Logs.",
  },
  {
    title: "Suspicious Geographic Login",
    severity: "MEDIUM",
    category: "SUSPICIOUS_LOGIN",
    status: "OPEN",
    source: "WAF",
    description: "Successful login detected from an unusual country (IP: 103.52.88.19) not previously associated with this user account. MFA bypass suspected.",
  },
  {
    title: "Ransomware Activity Detected",
    severity: "CRITICAL",
    category: "RANSOMWARE",
    status: "TRIAGED",
    source: "EDR",
    description: "Rapid file encryption behavior detected across multiple directories from 10.0.6.78. Shadow copies deleted. Incident declared P1. Immediate containment initiated.",
  },
  {
    title: "Phishing Email Campaign Detected",
    severity: "HIGH",
    category: "PHISHING",
    status: "OPEN",
    source: "Email Gateway",
    description: "Mass phishing campaign targeting employees with credential harvesting links. 47 emails bypassed spam filter. Campaign linked to APT group.",
  },
  {
    title: "SQL Injection Attack on Web App",
    severity: "HIGH",
    category: "API_ABUSE",
    status: "TRIAGED",
    source: "WAF",
    description: "WAF detected and blocked SQL injection attempts against the customer portal API. 1,200 requests in 5 minutes from 91.202.4.11. Potential database enumeration.",
  },
  {
    title: "Insider Data Theft Suspected",
    severity: "HIGH",
    category: "INSIDER_THREAT",
    status: "IN_PROGRESS",
    source: "SIEM",
    description: "Employee accessed and downloaded classified HR records outside of normal business hours. 3,000+ documents accessed in a single session from 10.0.8.45.",
  },
  {
    title: "DDoS Attack on Public API",
    severity: "HIGH",
    category: "DOS_ATTACK",
    status: "CONTAINED",
    source: "Firewall",
    description: "Distributed denial-of-service attack targeting public API gateway. 850K requests/min from 40+ source IPs. CDN mitigation activated. Service degraded for 12 minutes.",
  },
  {
    title: "Unauthorized Cloud Storage Access",
    severity: "MEDIUM",
    category: "UNAUTHORIZED_ACCESS",
    status: "OPEN",
    source: "SIEM",
    description: "API key used to access S3 bucket from unrecognized IP range. Key was rotated immediately. Audit of accessed objects initiated. Possible credential leak.",
  },
  {
    title: "Lateral Movement via Pass-the-Hash",
    severity: "CRITICAL",
    category: "PRIVILEGE_ESCALATION",
    status: "IN_PROGRESS",
    source: "EDR",
    description: "NTLM hash capture and reuse detected across multiple hosts in the domain. Attacker appears to be moving laterally. Domain controller access attempted.",
  },
  {
    title: "Zero-Day Exploit Attempt",
    severity: "CRITICAL",
    category: "MALWARE",
    status: "TRIAGED",
    source: "WAF",
    description: "Attempt to exploit an unpatched vulnerability (CVE-2026-1337) in the Apache server. Payload blocked by WAF. Emergency patching initiated.",
  },
];

// ─── Synthetic Incident Templates ──────────────────────────────────────────
const syntheticTemplates = [
  { title: "Brute Force Attack on SSH Port", category: "UNAUTHORIZED_ACCESS", severity: "HIGH", source: "Firewall", desc: "Repeated SSH login failures from {ip}. Threshold exceeded. Account lockout applied." },
  { title: "Malicious Email Attachment Executed", category: "PHISHING", severity: "HIGH", source: "Email Gateway", desc: "User opened a malicious attachment from a spoofed sender. Macro-enabled document executed payload." },
  { title: "DNS Exfiltration Detected", category: "DATA_BREACH", severity: "CRITICAL", source: "SIEM", desc: "Unusual DNS query patterns suggesting data tunneling detected from {ip}." },
  { title: "Cryptomining Malware Found", category: "MALWARE", severity: "MEDIUM", source: "EDR", desc: "CPU usage spike detected. Cryptomining process identified and terminated on {ip}." },
  { title: "API Rate Limit Abuse", category: "API_ABUSE", severity: "LOW", source: "WAF", desc: "Single API key exceeded 10,000 requests/hour. Possible scraping or abuse detected." },
  { title: "Account Takeover via Credential Stuffing", category: "UNAUTHORIZED_ACCESS", severity: "HIGH", source: "WAF", desc: "Automated credential stuffing attack using previously leaked credentials. 15 accounts compromised." },
  { title: "Backdoor Implant Discovered", category: "MALWARE", severity: "CRITICAL", source: "EDR", desc: "Persistent backdoor process detected on {ip}. C2 communication observed over port 443." },
  { title: "Sensitive Data in Email Body", category: "DATA_BREACH", severity: "MEDIUM", source: "Email Gateway", desc: "DLP rule triggered: employee sent PII data in plaintext email to external recipient." },
  { title: "Endpoint Rootkit Detected", category: "MALWARE", severity: "CRITICAL", source: "EDR", desc: "Kernel-level rootkit detected on workstation {ip}. System quarantined pending forensic analysis." },
  { title: "Suspicious Scheduled Task Created", category: "MALWARE", severity: "MEDIUM", source: "SIEM", desc: "New scheduled task created by non-admin account to persist execution on {ip}." },
  { title: "VPN Anomaly — Impossible Travel", category: "SUSPICIOUS_LOGIN", severity: "HIGH", source: "SIEM", desc: "Same account logged in from US and Singapore within 30 minutes. Impossible travel detected." },
  { title: "Web Shell Uploaded to Server", category: "UNAUTHORIZED_ACCESS", severity: "CRITICAL", source: "WAF", desc: "PHP web shell detected in upload directory on web server. Attacker may have gained shell access." },
  { title: "Ransomware Precursor Activity", category: "RANSOMWARE", severity: "HIGH", source: "EDR", desc: "Shadow copy deletion and reconnaissance tools observed. Pre-ransomware behavior pattern detected." },
  { title: "Phishing Link Clicked by Employee", category: "PHISHING", severity: "MEDIUM", source: "Email Gateway", desc: "Employee clicked phishing URL. Redirect to credential harvesting page. Password reset enforced." },
  { title: "Outbound Connection to Tor Node", category: "MALWARE", severity: "HIGH", source: "Firewall", desc: "Workstation {ip} established connection to known Tor exit node. Possible C2 channel." },
  { title: "Excessive Failed MFA Attempts", category: "SUSPICIOUS_LOGIN", severity: "MEDIUM", source: "SIEM", desc: "50+ failed MFA push notifications on single account in 10 minutes. MFA fatigue attack suspected." },
  { title: "Cloud IAM Policy Modification", category: "PRIVILEGE_ESCALATION", severity: "HIGH", source: "SIEM", desc: "IAM policy changed to grant broad S3 access to an external account. Change not authorized." },
  { title: "Network Port Scan Detected", category: "UNAUTHORIZED_ACCESS", severity: "LOW", source: "Firewall", desc: "SYN scan detected from {ip} across 1,024 ports. Internal reconnaissance suspected." },
  { title: "Keylogger Identified on Workstation", category: "MALWARE", severity: "HIGH", source: "EDR", desc: "Keylogging DLL injected into browser process on {ip}. Credentials likely captured." },
  { title: "Unauthorized Admin Account Created", category: "INSIDER_THREAT", severity: "CRITICAL", source: "SIEM", desc: "New admin account created outside of IT change window. Source: domain controller logs. Account disabled." },
];

const statusDistribution = [
  ...Array(30).fill("OPEN"),
  ...Array(20).fill("TRIAGED"),
  ...Array(20).fill("IN_PROGRESS"),
  ...Array(10).fill("CONTAINED"),
  ...Array(15).fill("RESOLVED"),
  ...Array(5).fill("CLOSED"),
];

const severityDistribution = [
  ...Array(25).fill("CRITICAL"),
  ...Array(25).fill("HIGH"),
  ...Array(25).fill("MEDIUM"),
  ...Array(25).fill("LOW"),
];

const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const randomIP = () => `10.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*254)+1}`;

const AUDIT_ACTIONS = [
  { action: "INCIDENT_CREATED", note: "Incident was ingested and created in the system." },
  { action: "SYSTEM_TRIAGE", note: "Automated triage completed. Assigned severity and category." },
  { action: "SEVERITY_UPDATED", note: "Severity reviewed and confirmed." },
  { action: "ASSIGNMENT_CHANGED", note: "Incident assigned to analyst for investigation." },
  { action: "STATUS_CHANGED", note: "Status updated based on investigation findings." },
];

const COMMENTS = [
  "Initial investigation started. Reviewing relevant logs from the affected endpoint.",
  "Network traffic analysis completed. Identified suspicious outbound connections to known malicious IPs.",
  "Contacted the affected user. Confirmed they did not initiate this activity. Proceeding with containment.",
  "Endpoint isolated from the network. Forensic image being captured for further analysis.",
  "Vendor advisory reviewed. Applying recommended patches and configuration hardening.",
  "SIEM correlation rule triggered correctly. No false positive. Escalating to Tier 2.",
  "Threat intelligence team consulted. Attack pattern matches a known APT group campaign.",
  "Malware sample submitted to sandbox. Results show ransomware dropper. Executing IR playbook.",
  "Affected accounts have been suspended and passwords reset. Monitoring for re-entry.",
  "Root cause identified. Unpatched vulnerability exploited. Remediation plan in progress.",
  "Containment confirmed. No additional lateral movement detected. Monitoring resumed.",
  "Post-incident report drafted. Lessons learned documented for future prevention.",
];

async function seed() {
  await connectDB();

  console.log("Cleaning database...");
  await prisma.comment.deleteMany({});
  await prisma.auditLog.deleteMany({});
  await prisma.incident.deleteMany({});
  await prisma.user.deleteMany({});

  console.log("Creating Users (Password for all: password123)...");
  const passwordHash = await bcrypt.hash("password123", 10);
  const users = [];

  const explicitUsers = [
    { name: "Admin", email: "admin@dsims.local", role: "ADMIN" },
    { name: "Darshan", email: "darshan060224@gmail.com", role: "ANALYST" },
    { name: "Abinaya", email: "abinaya@dsims.local", role: "ANALYST" },
    { name: "SOC Manager", email: "manager@dsims.local", role: "MANAGER" },
    { name: "Viewer", email: "viewer@dsims.local", role: "VIEWER" },
  ];

  for (const u of explicitUsers) {
    const user = await prisma.user.create({ data: { name: u.name, email: u.email, role: u.role, passwordHash } });
    users.push(user);
  }

  // Additional mock analysts
  const mockNames = ["Alex Chen", "Priya Sharma", "Marcus Williams", "Sara Okonkwo", "Liam O'Brien"];
  for (let i = 0; i < mockNames.length; i++) {
    const user = await prisma.user.create({
      data: { name: mockNames[i], email: `analyst${i+1}@dsims.local`, role: "ANALYST", passwordHash }
    });
    users.push(user);
  }

  const analysts = users.filter(u => u.role === "ANALYST" || u.role === "MANAGER");
  const anyUser = () => users[Math.floor(Math.random() * users.length)];
  const anyAnalyst = () => analysts[Math.floor(Math.random() * analysts.length)];

  // ─── Build the full 100+ incident list ────────────────────────────────────
  const statusPool = shuffle([...statusDistribution]);
  const severityPool = shuffle([...severityDistribution]);

  const allIncidents = [];

  // First: the named realistic ones
  namedIncidents.forEach((inc, i) => {
    allIncidents.push({
      ...inc,
      status: statusPool[i] || inc.status,
      severity: inc.severity, // keep their assigned severity
    });
  });

  // Then: synthetic ones to reach 100
  const syntheticCount = 100 - namedIncidents.length;
  for (let i = 0; i < syntheticCount; i++) {
    const tpl = syntheticTemplates[i % syntheticTemplates.length];
    allIncidents.push({
      title: tpl.title,
      severity: severityPool[namedIncidents.length + i] || "MEDIUM",
      category: tpl.category,
      status: statusPool[namedIncidents.length + i] || "OPEN",
      source: tpl.source,
      description: tpl.desc.replace('{ip}', randomIP()),
    });
  }

  console.log(`Creating ${allIncidents.length} Incidents...`);
  const createdIncidents = [];

  for (let i = 0; i < allIncidents.length; i++) {
    const inc = allIncidents[i];
    const incNum = `INC-2026-${String(i + 1).padStart(4, "0")}`;
    const reporter = anyUser();
    const assignee = Math.random() > 0.25 ? anyAnalyst() : null;

    // Stagger creation times over the last 30 days for realistic charts
    const daysAgo = Math.floor(Math.random() * 30);
    const hoursAgo = Math.floor(Math.random() * 24);
    const createdAt = new Date(Date.now() - (daysAgo * 86400000) - (hoursAgo * 3600000));

    const created = await prisma.incident.create({
      data: {
        incidentNumber: incNum,
        title: inc.title,
        description: inc.description,
        severity: inc.severity,
        status: inc.status,
        category: inc.category,
        source: inc.source,
        needsReview: Math.random() > 0.85,
        reportedById: reporter.id,
        assignedToId: assignee ? assignee.id : null,
        createdAt,
      }
    });
    createdIncidents.push(created);

    // 5 audit logs per incident, staggered after creation
    for (let j = 0; j < 5; j++) {
      const timeOffset = j * 15 * 60 * 1000; // 15 min apart
      await prisma.auditLog.create({
        data: {
          incidentId: created.id,
          userId: j % 2 === 0 ? reporter.id : (assignee ? assignee.id : anyUser().id),
          action: AUDIT_ACTIONS[j].action,
          note: AUDIT_ACTIONS[j].note,
          oldValue: j === 4 ? "OPEN" : null,
          newValue: j === 4 ? inc.status : null,
          timestamp: new Date(createdAt.getTime() + timeOffset),
        }
      });
    }
  }

  console.log("Creating 200 Comments...");
  for (let i = 0; i < 200; i++) {
    const inc = createdIncidents[Math.floor(Math.random() * createdIncidents.length)];
    const usr = anyAnalyst();
    await prisma.comment.create({
      data: {
        incidentId: inc.id,
        userId: usr.id,
        content: COMMENTS[Math.floor(Math.random() * COMMENTS.length)],
      }
    });
  }

  console.log(`\n✅ Seeding complete!`);
  console.log(`   👤 ${users.length} Users`);
  console.log(`   🚨 ${createdIncidents.length} Incidents (${namedIncidents.length} named + ${syntheticCount} synthetic)`);
  console.log(`   📋 ${createdIncidents.length * 5} Audit Logs`);
  console.log(`   💬 200 Comments\n`);
}

seed().catch(console.error).finally(() => prisma.$disconnect());
