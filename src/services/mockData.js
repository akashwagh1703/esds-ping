export const ROLES = {
  admin: 'Admin',
  manager: 'Manager',
  agent: 'Agent'
}

export const PERMISSIONS = {
  CAMPAIGN_CREATE: 'campaign.create',
  CAMPAIGN_APPROVE: 'campaign.approve',
  CAMPAIGN_SEND: 'campaign.send',
  TEMPLATE_MANAGE: 'template.manage',
  USER_MANAGE: 'user.manage',
  REPORT_VIEW: 'report.view',
  AI_USE: 'ai.use'
}

export const ROLE_PERMISSIONS = {
  admin: [
    'campaign.create',
    'campaign.approve',
    'campaign.send',
    'template.manage',
    'user.manage',
    'report.view',
    'ai.use'
  ],
  manager: [
    'campaign.create',
    'campaign.approve',
    'template.manage',
    'report.view',
    'ai.use'
  ],
  agent: [
    'campaign.create',
    'report.view'
  ]
}

export const mockUsers = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john@company.com',
    role: 'SUPER_ADMIN',
    status: 'active',
    createdAt: '2024-01-15'
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah@company.com',
    role: 'MARKETING_ADMIN',
    status: 'active',
    createdAt: '2024-01-20'
  },
  {
    id: '3',
    name: 'Mike Smith',
    email: 'mike@company.com',
    role: 'HR_ADMIN',
    status: 'active',
    createdAt: '2024-02-01'
  },
  {
    id: '4',
    name: 'Emma Wilson',
    email: 'emma@company.com',
    role: 'HR_EXECUTIVE',
    status: 'active',
    createdAt: '2024-02-10'
  },
  {
    id: '5',
    name: 'David Brown',
    email: 'david@company.com',
    role: 'VIEWER',
    status: 'disabled',
    createdAt: '2024-02-15'
  }
]

export const mockContacts = [
  // Employees
  {
    id: '1',
    name: 'Rajesh Kumar',
    phone: '+919876543210',
    email: 'rajesh.kumar@company.com',
    optInStatus: 'opted-in',
    consentSource: 'HR Portal',
    tags: ['employee', 'engineering'],
    type: 'employee',
    createdAt: '2024-01-10'
  },
  {
    id: '2',
    name: 'Priya Sharma',
    phone: '+919876543211',
    email: 'priya.sharma@company.com',
    optInStatus: 'opted-in',
    consentSource: 'HR Portal',
    tags: ['employee', 'hr'],
    type: 'employee',
    createdAt: '2024-01-15'
  },
  {
    id: '3',
    name: 'Amit Patel',
    phone: '+919876543212',
    email: 'amit.patel@company.com',
    optInStatus: 'opted-in',
    consentSource: 'HR Portal',
    tags: ['employee', 'sales'],
    type: 'employee',
    createdAt: '2024-02-01'
  },
  // Clients
  {
    id: '4',
    name: 'Tech Solutions Ltd',
    phone: '+919876543213',
    email: 'contact@techsolutions.com',
    optInStatus: 'opted-in',
    consentSource: 'Contract Agreement',
    tags: ['client', 'enterprise'],
    type: 'client',
    createdAt: '2024-02-05'
  },
  {
    id: '5',
    name: 'Digital Innovations',
    phone: '+919876543214',
    email: 'info@digitalinnovations.com',
    optInStatus: 'opted-in',
    consentSource: 'Website Form',
    tags: ['client', 'startup'],
    type: 'client',
    createdAt: '2024-02-10'
  },
  // Candidates
  {
    id: '6',
    name: 'Sneha Reddy',
    phone: '+919876543215',
    email: 'sneha.reddy@gmail.com',
    optInStatus: 'opted-in',
    consentSource: 'Job Application',
    tags: ['candidate', 'developer'],
    type: 'candidate',
    createdAt: '2024-02-15'
  },
  {
    id: '7',
    name: 'Vikram Singh',
    phone: '+919876543216',
    email: 'vikram.singh@gmail.com',
    optInStatus: 'opted-in',
    consentSource: 'Job Application',
    tags: ['candidate', 'designer'],
    type: 'candidate',
    createdAt: '2024-02-20'
  },
  // Prospects
  {
    id: '8',
    name: 'Global Systems Inc',
    phone: '+919876543217',
    email: 'sales@globalsystems.com',
    optInStatus: 'opted-in',
    consentSource: 'Demo Request',
    tags: ['prospect', 'enterprise'],
    type: 'prospect',
    createdAt: '2024-02-25'
  }
]

export const mockTemplates = [
  // HR Templates
  {
    id: '1',
    name: 'employee_onboarding',
    category: 'UTILITY',
    language: 'en',
    status: 'APPROVED',
    content: 'Welcome to {{1}}, {{2}}! Your employee ID is {{3}}. Your joining date is {{4}}. HR will contact you soon with onboarding details.',
    variables: ['company_name', 'employee_name', 'employee_id', 'joining_date'],
    department: 'HR',
    createdAt: '2024-01-05',
    approvedAt: '2024-01-06'
  },
  {
    id: '2',
    name: 'interview_schedule',
    category: 'UTILITY',
    language: 'en',
    status: 'APPROVED',
    content: 'Hi {{1}}, Your interview for {{2}} position is scheduled on {{3}} at {{4}}. Interview mode: {{5}}. Meeting link: {{6}}. All the best!',
    variables: ['candidate_name', 'position', 'date', 'time', 'mode', 'link'],
    department: 'HR',
    createdAt: '2024-01-10',
    approvedAt: '2024-01-12'
  },
  {
    id: '3',
    name: 'leave_approval',
    category: 'UTILITY',
    language: 'en',
    status: 'APPROVED',
    content: 'Dear {{1}}, Your leave request from {{2}} to {{3}} has been {{4}}. Reason: {{5}}. Contact HR for queries.',
    variables: ['employee_name', 'start_date', 'end_date', 'status', 'reason'],
    department: 'HR',
    createdAt: '2024-02-01',
    approvedAt: '2024-02-02'
  },
  {
    id: '4',
    name: 'salary_slip_notification',
    category: 'UTILITY',
    language: 'en',
    status: 'APPROVED',
    content: 'Hi {{1}}, Your salary slip for {{2}} is now available. Login to employee portal to download. Contact accounts@company.com for queries.',
    variables: ['employee_name', 'month'],
    department: 'HR',
    createdAt: '2024-02-05',
    approvedAt: '2024-02-06'
  },
  {
    id: '5',
    name: 'training_reminder',
    category: 'UTILITY',
    language: 'en',
    status: 'APPROVED',
    content: 'Hello {{1}}, Reminder: {{2}} training session on {{3}} at {{4}}. Venue: {{5}}. Attendance is mandatory. Bring your laptop.',
    variables: ['employee_name', 'training_topic', 'date', 'time', 'venue'],
    department: 'HR',
    createdAt: '2024-02-10',
    approvedAt: '2024-02-11'
  },
  {
    id: '6',
    name: 'performance_review',
    category: 'UTILITY',
    language: 'en',
    status: 'APPROVED',
    content: 'Dear {{1}}, Your performance review is scheduled on {{2}} at {{3}} with {{4}}. Please prepare your self-assessment. Meeting link: {{5}}',
    variables: ['employee_name', 'date', 'time', 'reviewer_name', 'link'],
    department: 'HR',
    createdAt: '2024-02-15',
    approvedAt: '2024-02-16'
  },
  // Marketing Templates - Client Communication
  {
    id: '7',
    name: 'project_kickoff',
    category: 'UTILITY',
    language: 'en',
    status: 'APPROVED',
    content: 'Hi {{1}}, Welcome to {{2}}! Your project {{3}} kickoff meeting is on {{4}} at {{5}}. Meeting link: {{6}}. Looking forward to working with you!',
    variables: ['client_name', 'company_name', 'project_name', 'date', 'time', 'link'],
    department: 'Marketing',
    createdAt: '2024-02-20',
    approvedAt: '2024-02-21'
  },
  {
    id: '8',
    name: 'service_launch',
    category: 'MARKETING',
    language: 'en',
    status: 'APPROVED',
    content: 'Hello {{1}}! We are excited to announce our new {{2}} service. Special launch offer: {{3}}% off. Valid till {{4}}. Book a demo: {{5}}',
    variables: ['client_name', 'service_name', 'discount', 'validity', 'demo_link'],
    department: 'Marketing',
    createdAt: '2024-02-25',
    approvedAt: '2024-02-26'
  },
  {
    id: '9',
    name: 'webinar_invitation',
    category: 'MARKETING',
    language: 'en',
    status: 'APPROVED',
    content: 'Hi {{1}}, Join our exclusive webinar on {{2}} - {{3}} on {{4}} at {{5}}. Register now: {{6}}. Limited seats available!',
    variables: ['name', 'topic', 'description', 'date', 'time', 'registration_link'],
    department: 'Marketing',
    createdAt: '2024-03-01',
    approvedAt: '2024-03-02'
  },
  {
    id: '10',
    name: 'project_milestone',
    category: 'UTILITY',
    language: 'en',
    status: 'APPROVED',
    content: 'Dear {{1}}, Great news! {{2}} milestone of your project {{3}} is completed. Next milestone: {{4}} by {{5}}. View progress: {{6}}',
    variables: ['client_name', 'milestone_name', 'project_name', 'next_milestone', 'date', 'link'],
    department: 'Marketing',
    createdAt: '2024-03-05',
    approvedAt: '2024-03-06'
  },
  {
    id: '11',
    name: 'payment_reminder',
    category: 'UTILITY',
    language: 'en',
    status: 'APPROVED',
    content: 'Hi {{1}}, This is a reminder for invoice {{2}} of amount {{3}} due on {{4}}. Pay now: {{5}}. Contact accounts@company.com for queries.',
    variables: ['client_name', 'invoice_number', 'amount', 'due_date', 'payment_link'],
    department: 'Marketing',
    createdAt: '2024-03-10',
    approvedAt: '2024-03-11'
  },
  {
    id: '12',
    name: 'tech_support_ticket',
    category: 'UTILITY',
    language: 'en',
    status: 'APPROVED',
    content: 'Hello {{1}}, Your support ticket {{2}} has been {{3}}. Issue: {{4}}. Our team will contact you within {{5}} hours. Track: {{6}}',
    variables: ['client_name', 'ticket_id', 'status', 'issue', 'response_time', 'tracking_link'],
    department: 'Marketing',
    createdAt: '2024-03-15',
    approvedAt: '2024-03-16'
  },
  // Interactive Templates
  {
    id: '13',
    name: 'feedback_request',
    category: 'MARKETING',
    language: 'en',
    status: 'APPROVED',
    content: 'Hi {{1}}, How was your experience with {{2}}? Please rate us and share feedback: {{3}}. Your input helps us improve!',
    variables: ['name', 'service', 'feedback_link'],
    department: 'Marketing',
    isInteractive: true,
    buttons: ['⭐ Rate Now', '💬 Give Feedback'],
    createdAt: '2024-03-20',
    approvedAt: '2024-03-21'
  },
  {
    id: '14',
    name: 'meeting_confirmation',
    category: 'UTILITY',
    language: 'en',
    status: 'APPROVED',
    content: 'Hi {{1}}, Meeting scheduled for {{2}} at {{3}}. Topic: {{4}}. Please confirm your availability.',
    variables: ['name', 'date', 'time', 'topic'],
    department: 'HR',
    isInteractive: true,
    buttons: ['✅ Confirm', '❌ Reschedule'],
    createdAt: '2024-03-25',
    approvedAt: '2024-03-26'
  },
  {
    id: '15',
    name: 'demo_booking',
    category: 'MARKETING',
    language: 'en',
    status: 'SUBMITTED',
    content: 'Hello {{1}}! Interested in {{2}}? Book a free demo with our experts. Choose your preferred time slot.',
    variables: ['name', 'product'],
    department: 'Marketing',
    isInteractive: true,
    buttons: ['📅 Book Demo', '📞 Call Me', '📧 Email Info'],
    createdAt: '2024-03-28',
    approvedAt: null
  }
]

export const mockCampaigns = [
  {
    id: '1',
    name: 'Q1 Welcome Campaign',
    templateId: '1',
    templateName: 'welcome_message',
    status: 'COMPLETED',
    recipientCount: 1500,
    sent: 1500,
    delivered: 1485,
    read: 1120,
    failed: 15,
    scheduledAt: '2024-01-20T10:00:00',
    completedAt: '2024-01-20T11:30:00',
    createdBy: 'John Doe',
    approvedBy: 'Sarah Johnson',
    createdAt: '2024-01-18'
  },
  {
    id: '2',
    name: 'February Flash Sale',
    templateId: '2',
    templateName: 'offer_announcement',
    status: 'SENT',
    recipientCount: 3200,
    sent: 3200,
    delivered: 3150,
    read: 2100,
    failed: 50,
    scheduledAt: '2024-02-05T09:00:00',
    completedAt: null,
    createdBy: 'Sarah Johnson',
    approvedBy: 'John Doe',
    createdAt: '2024-02-03'
  },
  {
    id: '3',
    name: 'Interview Schedule Batch 1',
    templateId: '3',
    templateName: 'interview_reminder',
    status: 'APPROVED',
    recipientCount: 50,
    sent: 0,
    delivered: 0,
    read: 0,
    failed: 0,
    scheduledAt: '2024-03-01T08:00:00',
    completedAt: null,
    createdBy: 'Mike Smith',
    approvedBy: 'John Doe',
    createdAt: '2024-02-25'
  },
  {
    id: '4',
    name: 'New Product Teaser',
    templateId: '4',
    templateName: 'product_launch',
    status: 'REVIEW',
    recipientCount: 5000,
    sent: 0,
    delivered: 0,
    read: 0,
    failed: 0,
    scheduledAt: '2024-03-15T10:00:00',
    completedAt: null,
    createdBy: 'Sarah Johnson',
    approvedBy: null,
    createdAt: '2024-02-28'
  },
  {
    id: '5',
    name: 'HR Policy Update',
    templateId: '1',
    templateName: 'welcome_message',
    status: 'DRAFT',
    recipientCount: 0,
    sent: 0,
    delivered: 0,
    read: 0,
    failed: 0,
    scheduledAt: null,
    completedAt: null,
    createdBy: 'Emma Wilson',
    approvedBy: null,
    createdAt: '2024-03-01'
  }
]

export const mockApprovals = [
  {
    id: '1',
    campaignId: '2',
    approver: 'John Doe',
    action: 'APPROVED',
    comment: 'Looks good, approved for sending',
    timestamp: '2024-02-04T15:30:00'
  },
  {
    id: '2',
    campaignId: '3',
    approver: 'John Doe',
    action: 'APPROVED',
    comment: 'Approved for scheduled send',
    timestamp: '2024-02-26T10:00:00'
  },
  {
    id: '3',
    campaignId: '4',
    approver: null,
    action: 'PENDING',
    comment: null,
    timestamp: null
  }
]

export const mockAnalytics = {
  totalCampaigns: 25,
  activeCampaigns: 3,
  totalMessagesSent: 45000,
  deliveryRate: 98.2,
  readRate: 72.5,
  recentActivity: [
    { date: '2024-02-25', sent: 3200, delivered: 3150, read: 2100 },
    { date: '2024-02-24', sent: 1500, delivered: 1480, read: 1050 },
    { date: '2024-02-23', sent: 2100, delivered: 2080, read: 1500 },
    { date: '2024-02-22', sent: 1800, delivered: 1770, read: 1250 },
    { date: '2024-02-21', sent: 2500, delivered: 2450, read: 1800 },
    { date: '2024-02-20', sent: 1900, delivered: 1870, read: 1350 },
    { date: '2024-02-19', sent: 2200, delivered: 2160, read: 1600 }
  ]
}
