# Backend API Implementation Report
## WATI Platform - Complete Backend Architecture

---

## 📋 Table of Contents
1. [Executive Summary](#executive-summary)
2. [Technology Stack](#technology-stack)
3. [Database Schema](#database-schema)
4. [API Architecture](#api-architecture)
5. [WhatsApp Cloud API Integration](#whatsapp-cloud-api-integration)
6. [Feature-by-Feature Implementation](#feature-by-feature-implementation)
7. [Security & Authentication](#security--authentication)
8. [Deployment Architecture](#deployment-architecture)
9. [Development Timeline](#development-timeline)
10. [Cost Estimation](#cost-estimation)

---

## 1. Executive Summary

### Current State
- **Frontend**: Fully functional React application with 9 modules
- **Backend**: None (all data is mocked)
- **Database**: None
- **API Integration**: None

### Required Implementation
To make the WATI platform fully functional, we need to build:

1. **Backend Server** (Node.js + Express)
2. **Database** (MongoDB/PostgreSQL)
3. **WhatsApp Cloud API Integration**
4. **Real-time Communication** (WebSockets)
5. **File Storage** (AWS S3/Cloudinary)
6. **Authentication System** (JWT-based)
7. **Webhook Handler** (for incoming WhatsApp messages)
8. **Background Job Processor** (for scheduled campaigns)

---

## 2. Technology Stack

### Backend Framework
```
Node.js v18+ with Express.js
```
**Why?**
- JavaScript consistency with frontend
- Large ecosystem and community
- Excellent performance for I/O operations
- Easy integration with WhatsApp API

### Database Options

#### Option A: MongoDB (Recommended)
```javascript
// Pros:
✅ Flexible schema (good for evolving requirements)
✅ JSON-like documents (matches JavaScript objects)
✅ Easy to scale horizontally
✅ Great for storing conversation histories
✅ Fast for read-heavy operations

// Cons:
❌ Less strict data integrity
❌ No built-in ACID transactions (before v4.0)
```

#### Option B: PostgreSQL
```javascript
// Pros:
✅ Strong ACID compliance
✅ Better for complex queries and reporting
✅ Excellent for financial/transactional data
✅ Built-in JSON support

// Cons:
❌ More rigid schema
❌ Harder to scale horizontally
```

**Recommendation**: MongoDB for faster development and flexibility

### Additional Technologies

| Purpose | Technology | Why? |
|---------|-----------|------|
| **Authentication** | JWT + bcrypt | Stateless, secure, scalable |
| **File Upload** | Multer + AWS S3 | Reliable storage for media files |
| **Real-time** | Socket.io | WebSocket support for live updates |
| **Job Queue** | Bull + Redis | Scheduled campaigns, retry logic |
| **Email** | Nodemailer | Notifications, password reset |
| **Validation** | Joi / Zod | Request validation |
| **API Documentation** | Swagger/OpenAPI | Auto-generated docs |
| **Testing** | Jest + Supertest | Unit and integration tests |
| **Logging** | Winston | Production-grade logging |

---

## 3. Database Schema

### 3.1 Users Collection/Table
```javascript
{
  _id: ObjectId,
  name: String,              // "John Doe"
  email: String,             // "john@company.com" (unique, indexed)
  password: String,          // Hashed with bcrypt
  role: String,              // "SUPER_ADMIN", "MARKETING_ADMIN", etc.
  status: String,            // "active", "disabled", "pending"
  phone: String,             // Optional
  department: String,        // "Marketing", "HR"
  profilePicture: String,    // URL to S3/Cloudinary
  lastLogin: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  createdAt: Date,
  updatedAt: Date,
  createdBy: ObjectId        // Reference to User
}

// Indexes:
- email: unique
- role: non-unique
- status: non-unique
```

### 3.2 Contacts Collection/Table
```javascript
{
  _id: ObjectId,
  name: String,              // "Alice Johnson"
  phone: String,             // "+919876543210" (unique, indexed)
  email: String,             // Optional
  whatsappId: String,        // WhatsApp Cloud API ID
  optInStatus: String,       // "opted-in", "opted-out", "pending"
  optInDate: Date,
  optOutDate: Date,
  tags: [String],            // ["VIP", "Premium Customer"]
  customFields: Object,      // Flexible key-value pairs
  lastMessageDate: Date,
  totalMessagesSent: Number,
  totalMessagesReceived: Number,
  source: String,            // "manual", "excel", "api", "web-form"
  notes: String,
  assignedTo: ObjectId,      // Reference to User (for conversation ownership)
  createdAt: Date,
  updatedAt: Date,
  createdBy: ObjectId
}

// Indexes:
- phone: unique
- email: non-unique
- tags: array index
- optInStatus: non-unique
```

### 3.3 Templates Collection/Table
```javascript
{
  _id: ObjectId,
  name: String,              // "welcome_message" (unique)
  displayName: String,       // "Welcome Message"
  category: String,          // "MARKETING", "UTILITY", "AUTHENTICATION"
  language: String,          // "en", "hi", "es"
  content: String,           // "Hi {{1}}, welcome to {{2}}!"
  headerType: String,        // "TEXT", "IMAGE", "VIDEO", "DOCUMENT", null
  headerContent: String,     // URL or text
  footerText: String,        // Optional footer
  buttons: [{
    type: String,            // "QUICK_REPLY", "CALL_TO_ACTION", "URL"
    text: String,
    url: String,             // For URL buttons
    phoneNumber: String      // For call buttons
  }],
  variables: [String],       // ["var1", "var2"]
  variableCount: Number,     // 2
  status: String,            // "DRAFT", "SUBMITTED", "APPROVED", "REJECTED"
  whatsappTemplateId: String,// WhatsApp Cloud API template ID
  whatsappStatus: String,    // "PENDING", "APPROVED", "REJECTED"
  rejectionReason: String,   // From WhatsApp
  submittedAt: Date,
  approvedAt: Date,
  rejectedAt: Date,
  approvedBy: ObjectId,      // Reference to User
  usageCount: Number,
  createdAt: Date,
  updatedAt: Date,
  createdBy: ObjectId
}

// Indexes:
- name: unique
- status: non-unique
- category: non-unique
```

### 3.4 Campaigns Collection/Table
```javascript
{
  _id: ObjectId,
  name: String,              // "Summer Sale 2024"
  description: String,
  templateId: ObjectId,      // Reference to Template
  status: String,            // "DRAFT", "PENDING_APPROVAL", "APPROVED", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "FAILED", "CANCELLED"

  // Audience Configuration
  audienceType: String,      // "all", "segment", "upload", "custom"
  targetCount: Number,       // Total contacts to send to

  // Filters (for segment type)
  filters: {
    tags: [String],
    optInStatus: String,
    customFieldFilters: Object
  },

  // Uploaded contacts (for upload type)
  uploadedContactIds: [ObjectId],

  // Selected contacts (for custom type)
  selectedContactIds: [ObjectId],

  // Scheduling
  scheduledAt: Date,         // null = send immediately
  startedAt: Date,
  completedAt: Date,

  // Template Variables Mapping
  variableMapping: Object,   // { "var1": "fieldName", "var2": "static value" }

  // Statistics
  stats: {
    total: Number,           // Total messages to send
    sent: Number,
    delivered: Number,
    read: Number,
    failed: Number,
    pending: Number
  },

  // Approval Workflow
  requiresApproval: Boolean,
  submittedForApprovalAt: Date,
  approvedAt: Date,
  approvedBy: ObjectId,
  rejectedAt: Date,
  rejectedBy: ObjectId,
  rejectionReason: String,

  // Metadata
  createdAt: Date,
  updatedAt: Date,
  createdBy: ObjectId
}

// Indexes:
- status: non-unique
- templateId: non-unique
- scheduledAt: non-unique
- createdBy: non-unique
```

### 3.5 Messages Collection/Table
```javascript
{
  _id: ObjectId,
  campaignId: ObjectId,      // Reference to Campaign (null for session messages)
  contactId: ObjectId,       // Reference to Contact
  templateId: ObjectId,      // Reference to Template (null for session messages)

  // Message Content
  type: String,              // "template", "text", "image", "video", "document", "audio"
  content: String,           // Message text or caption
  mediaUrl: String,          // For media messages

  // WhatsApp IDs
  whatsappMessageId: String, // From WhatsApp Cloud API
  whatsappStatus: String,    // "queued", "sent", "delivered", "read", "failed"

  // Direction
  direction: String,         // "outbound", "inbound"

  // Status & Timestamps
  status: String,            // "pending", "sent", "delivered", "read", "failed"
  sentAt: Date,
  deliveredAt: Date,
  readAt: Date,
  failedAt: Date,
  errorCode: String,
  errorMessage: String,

  // Session Info
  sessionActive: Boolean,    // True if within 24-hour window
  sessionExpiresAt: Date,

  // Metadata
  createdAt: Date,
  updatedAt: Date
}

// Indexes:
- campaignId: non-unique
- contactId: non-unique
- whatsappMessageId: unique
- status: non-unique
- direction: non-unique
- createdAt: descending (for sorting)
```

### 3.6 Conversations Collection/Table
```javascript
{
  _id: ObjectId,
  contactId: ObjectId,       // Reference to Contact
  assignedTo: ObjectId,      // Reference to User (agent)

  // Status
  status: String,            // "open", "pending", "resolved", "closed"
  priority: String,          // "low", "medium", "high"

  // Session Info
  lastMessageAt: Date,
  sessionActive: Boolean,
  sessionExpiresAt: Date,

  // Statistics
  messageCount: Number,
  unreadCount: Number,

  // Tags & Notes
  tags: [String],
  notes: String,

  // Metadata
  createdAt: Date,
  updatedAt: Date,
  closedAt: Date
}

// Indexes:
- contactId: unique
- assignedTo: non-unique
- status: non-unique
- lastMessageAt: descending
```

### 3.7 Approvals Collection/Table
```javascript
{
  _id: ObjectId,
  itemType: String,          // "campaign", "template"
  itemId: ObjectId,          // Reference to Campaign or Template
  status: String,            // "pending", "approved", "rejected"

  // Submitted Info
  submittedBy: ObjectId,     // Reference to User
  submittedAt: Date,

  // Review Info
  reviewedBy: ObjectId,      // Reference to User
  reviewedAt: Date,
  comments: String,

  // Metadata
  createdAt: Date,
  updatedAt: Date
}

// Indexes:
- itemType + itemId: composite unique
- status: non-unique
- submittedAt: descending
```

### 3.8 Notifications Collection/Table
```javascript
{
  _id: ObjectId,
  userId: ObjectId,          // Reference to User (recipient)
  type: String,              // "success", "warning", "error", "info"
  title: String,
  message: String,
  read: Boolean,
  readAt: Date,

  // Related Item
  relatedType: String,       // "campaign", "template", "message"
  relatedId: ObjectId,

  // Metadata
  createdAt: Date
}

// Indexes:
- userId + read: composite
- createdAt: descending
```

### 3.9 Settings Collection/Table
```javascript
{
  _id: ObjectId,
  userId: ObjectId,          // Reference to User (null for system settings)
  type: String,              // "user", "system"

  // General Settings
  companyName: String,
  timezone: String,
  language: String,
  dateFormat: String,

  // Notification Preferences
  emailNotifications: Boolean,
  campaignUpdates: Boolean,
  templateApprovals: Boolean,
  systemAlerts: Boolean,
  weeklyReports: Boolean,

  // Appearance
  theme: String,             // "light", "dark"
  compactMode: Boolean,

  // API Configuration (system only)
  whatsapp: {
    phoneNumberId: String,
    businessAccountId: String,
    accessToken: String,     // Encrypted
    webhookVerifyToken: String
  },

  // Metadata
  createdAt: Date,
  updatedAt: Date
}

// Indexes:
- userId: unique (for user settings)
- type: non-unique
```

### 3.10 AuditLogs Collection/Table
```javascript
{
  _id: ObjectId,
  userId: ObjectId,          // Who performed the action
  action: String,            // "CREATE", "UPDATE", "DELETE", "SEND", "APPROVE"
  resourceType: String,      // "campaign", "template", "user", "contact"
  resourceId: ObjectId,
  changes: Object,           // Before/after values
  ipAddress: String,
  userAgent: String,
  createdAt: Date
}

// Indexes:
- userId: non-unique
- resourceType + resourceId: composite
- createdAt: descending
```

---

## 4. API Architecture

### 4.1 RESTful API Structure

```
Base URL: https://api.yourcompany.com/api/v1
```

### 4.2 API Endpoints Overview

#### Authentication & Users
```
POST   /auth/register           - Register new user (Super Admin only)
POST   /auth/login              - Login user
POST   /auth/logout             - Logout user
POST   /auth/refresh-token      - Refresh JWT token
POST   /auth/forgot-password    - Request password reset
POST   /auth/reset-password     - Reset password with token

GET    /users                   - List all users (paginated)
GET    /users/:id               - Get user details
POST   /users                   - Create new user
PUT    /users/:id               - Update user
DELETE /users/:id               - Delete user
PATCH  /users/:id/status        - Activate/deactivate user
GET    /users/:id/permissions   - Get user permissions
```

#### Contacts
```
GET    /contacts                - List all contacts (paginated, filterable)
GET    /contacts/:id            - Get contact details
POST   /contacts                - Create new contact
PUT    /contacts/:id            - Update contact
DELETE /contacts/:id            - Delete contact
POST   /contacts/import         - Import contacts from Excel
POST   /contacts/bulk           - Bulk create/update contacts
PATCH  /contacts/:id/opt-in     - Update opt-in status
GET    /contacts/:id/messages   - Get message history
```

#### Templates
```
GET    /templates               - List all templates (paginated)
GET    /templates/:id           - Get template details
POST   /templates               - Create new template
PUT    /templates/:id           - Update template
DELETE /templates/:id           - Delete template
POST   /templates/:id/submit    - Submit for WhatsApp approval
GET    /templates/:id/status    - Check WhatsApp approval status
POST   /templates/ai-suggest    - Get AI template suggestions
```

#### Campaigns
```
GET    /campaigns               - List all campaigns (paginated)
GET    /campaigns/:id           - Get campaign details
POST   /campaigns               - Create new campaign
PUT    /campaigns/:id           - Update campaign
DELETE /campaigns/:id           - Delete campaign
POST   /campaigns/:id/submit    - Submit for approval
POST   /campaigns/:id/approve   - Approve campaign
POST   /campaigns/:id/reject    - Reject campaign
POST   /campaigns/:id/send      - Send campaign (immediate)
POST   /campaigns/:id/schedule  - Schedule campaign
PATCH  /campaigns/:id/cancel    - Cancel campaign
GET    /campaigns/:id/stats     - Get campaign statistics
GET    /campaigns/:id/messages  - Get campaign messages
```

#### Messages
```
GET    /messages                - List all messages (paginated, filterable)
GET    /messages/:id            - Get message details
POST   /messages/send           - Send individual message (session)
GET    /messages/conversations  - List all conversations
GET    /messages/conversations/:contactId - Get conversation with contact
POST   /messages/mark-read      - Mark messages as read
```

#### Approvals
```
GET    /approvals               - List pending approvals (paginated)
GET    /approvals/:id           - Get approval details
POST   /approvals/:id/approve   - Approve item
POST   /approvals/:id/reject    - Reject item
```

#### Reports
```
GET    /reports/overview        - Dashboard overview stats
GET    /reports/campaigns       - Campaign performance report
GET    /reports/templates       - Template usage report
GET    /reports/contacts        - Contact growth report
GET    /reports/messages        - Message delivery report
GET    /reports/export          - Export report to Excel/PDF
```

#### Notifications
```
GET    /notifications           - List user notifications (paginated)
GET    /notifications/unread    - Get unread count
PATCH  /notifications/:id/read  - Mark notification as read
PATCH  /notifications/read-all  - Mark all as read
DELETE /notifications/:id       - Delete notification
DELETE /notifications/clear-all - Clear all notifications
```

#### Settings
```
GET    /settings/general        - Get general settings
PUT    /settings/general        - Update general settings
GET    /settings/notifications  - Get notification preferences
PUT    /settings/notifications  - Update notification preferences
GET    /settings/api            - Get API settings
PUT    /settings/api            - Update API settings
POST   /settings/api/regenerate-key - Regenerate API key
```

#### Profile
```
GET    /profile                 - Get current user profile
PUT    /profile                 - Update profile
PUT    /profile/password        - Change password
POST   /profile/avatar          - Upload profile picture
```

#### Webhooks (WhatsApp)
```
GET    /webhooks/whatsapp       - Webhook verification
POST   /webhooks/whatsapp       - Receive WhatsApp events
```

#### AI Assistant
```
POST   /ai/chat                 - Send message to AI assistant
GET    /ai/suggestions/template - Get template suggestions
GET    /ai/suggestions/campaign - Get campaign optimization
```

---

## 5. WhatsApp Cloud API Integration

### 5.1 Setup Process

#### Step 1: Create Meta Business App
1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create an app → Select "Business" type
3. Add WhatsApp product

#### Step 2: Get Credentials
```javascript
// Required credentials:
{
  phoneNumberId: "1234567890",           // Your WhatsApp number ID
  businessAccountId: "9876543210",       // Business account ID
  accessToken: "EAAxxxxxxxxxxxxxxxx",    // Permanent access token
  webhookVerifyToken: "your_random_token" // For webhook verification
}
```

#### Step 3: Configure Webhook
```
Webhook URL: https://api.yourcompany.com/api/v1/webhooks/whatsapp
Verify Token: your_random_token
Subscribe to: messages, message_status
```

### 5.2 WhatsApp API Integration Code

#### 5.2.1 Send Template Message
```javascript
// services/whatsapp.service.js

const axios = require('axios');

class WhatsAppService {
  constructor() {
    this.baseURL = 'https://graph.facebook.com/v18.0';
    this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    this.accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  }

  /**
   * Send a template message to a contact
   */
  async sendTemplateMessage(to, templateName, languageCode, components = []) {
    try {
      const response = await axios.post(
        `${this.baseURL}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: to,
          type: 'template',
          template: {
            name: templateName,
            language: { code: languageCode },
            components: components // For variables, buttons, etc.
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        messageId: response.data.messages[0].id,
        status: 'sent'
      };
    } catch (error) {
      console.error('WhatsApp API Error:', error.response?.data);
      throw new Error(error.response?.data?.error?.message || 'Failed to send message');
    }
  }

  /**
   * Send a text message (only in 24-hour session window)
   */
  async sendTextMessage(to, text) {
    try {
      const response = await axios.post(
        `${this.baseURL}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: to,
          type: 'text',
          text: { body: text }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        messageId: response.data.messages[0].id,
        status: 'sent'
      };
    } catch (error) {
      throw new Error(error.response?.data?.error?.message || 'Failed to send text message');
    }
  }

  /**
   * Send media message (image, video, document)
   */
  async sendMediaMessage(to, mediaType, mediaUrl, caption = '') {
    try {
      const response = await axios.post(
        `${this.baseURL}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: to,
          type: mediaType, // 'image', 'video', 'document', 'audio'
          [mediaType]: {
            link: mediaUrl,
            caption: caption
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        messageId: response.data.messages[0].id,
        status: 'sent'
      };
    } catch (error) {
      throw new Error(error.response?.data?.error?.message || 'Failed to send media');
    }
  }

  /**
   * Send interactive button message
   */
  async sendButtonMessage(to, bodyText, buttons) {
    try {
      const response = await axios.post(
        `${this.baseURL}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: to,
          type: 'interactive',
          interactive: {
            type: 'button',
            body: { text: bodyText },
            action: {
              buttons: buttons.map((btn, index) => ({
                type: 'reply',
                reply: {
                  id: `btn_${index}`,
                  title: btn.text
                }
              }))
            }
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        messageId: response.data.messages[0].id,
        status: 'sent'
      };
    } catch (error) {
      throw new Error(error.response?.data?.error?.message || 'Failed to send button message');
    }
  }

  /**
   * Create/submit a template for WhatsApp approval
   */
  async createTemplate(name, category, language, components) {
    try {
      const response = await axios.post(
        `${this.baseURL}/${process.env.WHATSAPP_BUSINESS_ACCOUNT_ID}/message_templates`,
        {
          name: name,
          category: category, // MARKETING, UTILITY, AUTHENTICATION
          language: language,
          components: components
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return {
        success: true,
        templateId: response.data.id,
        status: response.data.status // PENDING, APPROVED, REJECTED
      };
    } catch (error) {
      throw new Error(error.response?.data?.error?.message || 'Failed to create template');
    }
  }

  /**
   * Get template status from WhatsApp
   */
  async getTemplateStatus(templateId) {
    try {
      const response = await axios.get(
        `${this.baseURL}/${templateId}`,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`
          }
        }
      );

      return {
        status: response.data.status,
        rejectionReason: response.data.rejected_reason || null
      };
    } catch (error) {
      throw new Error('Failed to get template status');
    }
  }

  /**
   * Mark message as read
   */
  async markAsRead(messageId) {
    try {
      await axios.post(
        `${this.baseURL}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          status: 'read',
          message_id: messageId
        },
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return { success: true };
    } catch (error) {
      throw new Error('Failed to mark message as read');
    }
  }
}

module.exports = new WhatsAppService();
```

#### 5.2.2 Webhook Handler
```javascript
// controllers/webhook.controller.js

const Message = require('../models/Message');
const Contact = require('../models/Contact');
const Conversation = require('../models/Conversation');
const whatsappService = require('../services/whatsapp.service');

class WebhookController {
  /**
   * Verify webhook (GET request from WhatsApp)
   */
  verify(req, res) {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === process.env.WEBHOOK_VERIFY_TOKEN) {
      console.log('Webhook verified successfully');
      return res.status(200).send(challenge);
    } else {
      return res.sendStatus(403);
    }
  }

  /**
   * Handle incoming webhook events (POST request from WhatsApp)
   */
  async handleWebhook(req, res) {
    try {
      const { entry } = req.body;

      // Respond immediately to WhatsApp
      res.sendStatus(200);

      // Process webhook asynchronously
      for (const item of entry) {
        const changes = item.changes;

        for (const change of changes) {
          if (change.field === 'messages') {
            await this.handleMessageEvent(change.value);
          }
        }
      }
    } catch (error) {
      console.error('Webhook processing error:', error);
      res.sendStatus(500);
    }
  }

  /**
   * Handle message events (incoming messages, status updates)
   */
  async handleMessageEvent(value) {
    // Handle incoming messages
    if (value.messages) {
      for (const message of value.messages) {
        await this.processIncomingMessage(message, value.metadata);
      }
    }

    // Handle message status updates
    if (value.statuses) {
      for (const status of value.statuses) {
        await this.processStatusUpdate(status);
      }
    }
  }

  /**
   * Process incoming message from customer
   */
  async processIncomingMessage(message, metadata) {
    const { from, id: whatsappMessageId, type, timestamp } = message;

    // Find or create contact
    let contact = await Contact.findOne({ phone: from });
    if (!contact) {
      contact = await Contact.create({
        phone: from,
        whatsappId: from,
        optInStatus: 'opted-in',
        source: 'whatsapp'
      });
    }

    // Extract message content based on type
    let content = '';
    let mediaUrl = null;

    switch (type) {
      case 'text':
        content = message.text.body;
        break;
      case 'image':
        content = message.image.caption || '';
        mediaUrl = message.image.id; // Media ID from WhatsApp
        break;
      case 'video':
        content = message.video.caption || '';
        mediaUrl = message.video.id;
        break;
      case 'document':
        content = message.document.filename || '';
        mediaUrl = message.document.id;
        break;
      case 'audio':
        mediaUrl = message.audio.id;
        break;
      case 'button':
        content = message.button.text;
        break;
      case 'interactive':
        if (message.interactive.type === 'button_reply') {
          content = message.interactive.button_reply.title;
        } else if (message.interactive.type === 'list_reply') {
          content = message.interactive.list_reply.title;
        }
        break;
    }

    // Save message to database
    const newMessage = await Message.create({
      contactId: contact._id,
      whatsappMessageId,
      type,
      content,
      mediaUrl,
      direction: 'inbound',
      status: 'received',
      sessionActive: true,
      sessionExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      createdAt: new Date(parseInt(timestamp) * 1000)
    });

    // Update or create conversation
    await Conversation.findOneAndUpdate(
      { contactId: contact._id },
      {
        lastMessageAt: newMessage.createdAt,
        sessionActive: true,
        sessionExpiresAt: newMessage.sessionExpiresAt,
        $inc: { messageCount: 1, unreadCount: 1 },
        status: 'open'
      },
      { upsert: true }
    );

    // Mark message as read on WhatsApp
    await whatsappService.markAsRead(whatsappMessageId);

    // Emit real-time event via Socket.io
    req.app.io.emit('new-message', {
      contactId: contact._id,
      message: newMessage
    });

    console.log(`Incoming message from ${from}: ${content}`);
  }

  /**
   * Process message status update (sent, delivered, read, failed)
   */
  async processStatusUpdate(status) {
    const { id: whatsappMessageId, status: messageStatus, timestamp } = status;

    const updateData = {
      whatsappStatus: messageStatus
    };

    switch (messageStatus) {
      case 'sent':
        updateData.status = 'sent';
        updateData.sentAt = new Date(parseInt(timestamp) * 1000);
        break;
      case 'delivered':
        updateData.status = 'delivered';
        updateData.deliveredAt = new Date(parseInt(timestamp) * 1000);
        break;
      case 'read':
        updateData.status = 'read';
        updateData.readAt = new Date(parseInt(timestamp) * 1000);
        break;
      case 'failed':
        updateData.status = 'failed';
        updateData.failedAt = new Date(parseInt(timestamp) * 1000);
        updateData.errorCode = status.errors?.[0]?.code;
        updateData.errorMessage = status.errors?.[0]?.title;
        break;
    }

    // Update message in database
    const message = await Message.findOneAndUpdate(
      { whatsappMessageId },
      updateData,
      { new: true }
    );

    // Update campaign statistics if this is a campaign message
    if (message?.campaignId) {
      await this.updateCampaignStats(message.campaignId, messageStatus);
    }

    // Emit real-time event
    req.app.io.emit('message-status', {
      messageId: message?._id,
      status: messageStatus
    });

    console.log(`Message ${whatsappMessageId} status: ${messageStatus}`);
  }

  /**
   * Update campaign statistics
   */
  async updateCampaignStats(campaignId, status) {
    const Campaign = require('../models/Campaign');

    const updateField = `stats.${status}`;
    await Campaign.findByIdAndUpdate(campaignId, {
      $inc: { [updateField]: 1 }
    });
  }
}

module.exports = new WebhookController();
```

---

## 6. Feature-by-Feature Implementation

### 6.1 Authentication System

#### Implementation Files:
```
backend/
├── controllers/
│   └── auth.controller.js
├── middleware/
│   └── auth.middleware.js
├── models/
│   └── User.js
└── routes/
    └── auth.routes.js
```

#### auth.controller.js
```javascript
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { ROLE_PERMISSIONS } = require('../constants/permissions');

class AuthController {
  /**
   * Register new user
   */
  async register(req, res) {
    try {
      const { name, email, password, role } = req.body;

      // Check if user exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: 'Email already registered' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role,
        status: 'active',
        createdBy: req.user._id // From auth middleware
      });

      res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Login user
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Check if user is active
      if (user.status !== 'active') {
        return res.status(403).json({ error: 'Account is disabled' });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          userId: user._id,
          email: user.email,
          role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Generate refresh token
      const refreshToken = jwt.sign(
        { userId: user._id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
      );

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      res.json({
        message: 'Login successful',
        token,
        refreshToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          permissions: ROLE_PERMISSIONS[user.role] || []
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      // Verify refresh token
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

      // Find user
      const user = await User.findById(decoded.userId);
      if (!user || user.status !== 'active') {
        return res.status(401).json({ error: 'Invalid refresh token' });
      }

      // Generate new access token
      const newToken = jwt.sign(
        {
          userId: user._id,
          email: user.email,
          role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        token: newToken
      });
    } catch (error) {
      res.status(401).json({ error: 'Invalid refresh token' });
    }
  }

  /**
   * Forgot password - send reset link
   */
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;

      const user = await User.findOne({ email });
      if (!user) {
        // Don't reveal if email exists
        return res.json({ message: 'If email exists, reset link will be sent' });
      }

      // Generate reset token
      const resetToken = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );

      user.passwordResetToken = resetToken;
      user.passwordResetExpires = new Date(Date.now() + 3600000); // 1 hour
      await user.save();

      // Send email (implement email service)
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
      // await emailService.sendPasswordReset(user.email, resetUrl);

      res.json({ message: 'Password reset link sent to email' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Reset password with token
   */
  async resetPassword(req, res) {
    try {
      const { token, newPassword } = req.body;

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find user
      const user = await User.findOne({
        _id: decoded.userId,
        passwordResetToken: token,
        passwordResetExpires: { $gt: Date.now() }
      });

      if (!user) {
        return res.status(400).json({ error: 'Invalid or expired reset token' });
      }

      // Hash new password
      user.password = await bcrypt.hash(newPassword, 10);
      user.passwordResetToken = null;
      user.passwordResetExpires = null;
      await user.save();

      res.json({ message: 'Password reset successful' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new AuthController();
```

#### auth.middleware.js
```javascript
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ROLE_PERMISSIONS } = require('../constants/permissions');

/**
 * Verify JWT token and attach user to request
 */
const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId);
    if (!user || user.status !== 'active') {
      return res.status(401).json({ error: 'Invalid authentication' });
    }

    req.user = user;
    req.permissions = ROLE_PERMISSIONS[user.role] || [];
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

/**
 * Check if user has required permission
 */
const authorize = (...requiredPermissions) => {
  return (req, res, next) => {
    const hasPermission = requiredPermissions.some(permission =>
      req.permissions.includes(permission)
    );

    if (!hasPermission) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize
};
```

### 6.2 Campaign Management

#### campaign.controller.js
```javascript
const Campaign = require('../models/Campaign');
const Message = require('../models/Message');
const Contact = require('../models/Contact');
const Template = require('../models/Template');
const whatsappService = require('../services/whatsapp.service');
const campaignQueue = require('../queues/campaign.queue');

class CampaignController {
  /**
   * Create new campaign
   */
  async create(req, res) {
    try {
      const {
        name,
        description,
        templateId,
        audienceType,
        filters,
        selectedContactIds,
        uploadedContactIds,
        scheduledAt,
        variableMapping
      } = req.body;

      // Verify template exists and is approved
      const template = await Template.findById(templateId);
      if (!template || template.status !== 'APPROVED') {
        return res.status(400).json({ error: 'Template not found or not approved' });
      }

      // Calculate target audience
      let targetCount = 0;
      if (audienceType === 'all') {
        targetCount = await Contact.countDocuments({ optInStatus: 'opted-in' });
      } else if (audienceType === 'upload') {
        targetCount = uploadedContactIds.length;
      } else if (audienceType === 'custom') {
        targetCount = selectedContactIds.length;
      } else if (audienceType === 'segment') {
        targetCount = await Contact.countDocuments({
          optInStatus: 'opted-in',
          ...filters
        });
      }

      // Check if requires approval
      const requiresApproval = !req.permissions.includes('campaign.send');

      // Create campaign
      const campaign = await Campaign.create({
        name,
        description,
        templateId,
        audienceType,
        targetCount,
        filters,
        selectedContactIds,
        uploadedContactIds,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        variableMapping,
        status: requiresApproval ? 'PENDING_APPROVAL' : (scheduledAt ? 'SCHEDULED' : 'DRAFT'),
        requiresApproval,
        stats: {
          total: targetCount,
          sent: 0,
          delivered: 0,
          read: 0,
          failed: 0,
          pending: targetCount
        },
        createdBy: req.user._id
      });

      // If doesn't require approval and is scheduled, add to queue
      if (!requiresApproval && scheduledAt) {
        await campaignQueue.add(
          { campaignId: campaign._id },
          { delay: new Date(scheduledAt) - Date.now() }
        );
      }

      res.status(201).json({
        message: 'Campaign created successfully',
        campaign
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Send campaign immediately
   */
  async send(req, res) {
    try {
      const { id } = req.params;

      const campaign = await Campaign.findById(id);
      if (!campaign) {
        return res.status(404).json({ error: 'Campaign not found' });
      }

      // Check status
      if (campaign.status === 'IN_PROGRESS' || campaign.status === 'COMPLETED') {
        return res.status(400).json({ error: 'Campaign already sent' });
      }

      // Update status
      campaign.status = 'IN_PROGRESS';
      campaign.startedAt = new Date();
      await campaign.save();

      // Add to queue for processing
      await campaignQueue.add({ campaignId: campaign._id });

      res.json({
        message: 'Campaign sending started',
        campaign
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Get campaign statistics
   */
  async getStats(req, res) {
    try {
      const { id } = req.params;

      const campaign = await Campaign.findById(id)
        .populate('templateId', 'name content')
        .populate('createdBy', 'name email');

      if (!campaign) {
        return res.status(404).json({ error: 'Campaign not found' });
      }

      // Get message breakdown
      const messages = await Message.aggregate([
        { $match: { campaignId: campaign._id } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      const statusBreakdown = {};
      messages.forEach(item => {
        statusBreakdown[item._id] = item.count;
      });

      res.json({
        campaign,
        statusBreakdown,
        deliveryRate: campaign.stats.total > 0
          ? (campaign.stats.delivered / campaign.stats.total * 100).toFixed(2)
          : 0,
        readRate: campaign.stats.delivered > 0
          ? (campaign.stats.read / campaign.stats.delivered * 100).toFixed(2)
          : 0
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Approve campaign
   */
  async approve(req, res) {
    try {
      const { id } = req.params;

      const campaign = await Campaign.findById(id);
      if (!campaign) {
        return res.status(404).json({ error: 'Campaign not found' });
      }

      if (campaign.status !== 'PENDING_APPROVAL') {
        return res.status(400).json({ error: 'Campaign is not pending approval' });
      }

      campaign.status = campaign.scheduledAt ? 'SCHEDULED' : 'APPROVED';
      campaign.approvedAt = new Date();
      campaign.approvedBy = req.user._id;
      await campaign.save();

      // If scheduled, add to queue
      if (campaign.scheduledAt) {
        await campaignQueue.add(
          { campaignId: campaign._id },
          { delay: new Date(campaign.scheduledAt) - Date.now() }
        );
      }

      res.json({
        message: 'Campaign approved successfully',
        campaign
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * Reject campaign
   */
  async reject(req, res) {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const campaign = await Campaign.findById(id);
      if (!campaign) {
        return res.status(404).json({ error: 'Campaign not found' });
      }

      campaign.status = 'REJECTED';
      campaign.rejectedAt = new Date();
      campaign.rejectedBy = req.user._id;
      campaign.rejectionReason = reason;
      await campaign.save();

      res.json({
        message: 'Campaign rejected',
        campaign
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new CampaignController();
```

#### campaign.queue.js (Bull Queue for Background Processing)
```javascript
const Queue = require('bull');
const Campaign = require('../models/Campaign');
const Contact = require('../models/Contact');
const Template = require('../models/Template');
const Message = require('../models/Message');
const whatsappService = require('../services/whatsapp.service');

// Create queue
const campaignQueue = new Queue('campaign-processing', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  }
});

// Process queue jobs
campaignQueue.process(async (job) => {
  const { campaignId } = job.data;

  console.log(`Processing campaign ${campaignId}`);

  const campaign = await Campaign.findById(campaignId)
    .populate('templateId');

  if (!campaign) {
    throw new Error('Campaign not found');
  }

  // Get contacts based on audience type
  let contacts = [];

  if (campaign.audienceType === 'all') {
    contacts = await Contact.find({ optInStatus: 'opted-in' });
  } else if (campaign.audienceType === 'upload') {
    contacts = await Contact.find({ _id: { $in: campaign.uploadedContactIds } });
  } else if (campaign.audienceType === 'custom') {
    contacts = await Contact.find({ _id: { $in: campaign.selectedContactIds } });
  } else if (campaign.audienceType === 'segment') {
    contacts = await Contact.find({
      optInStatus: 'opted-in',
      ...campaign.filters
    });
  }

  // Process each contact
  let sent = 0;
  let failed = 0;

  for (const contact of contacts) {
    try {
      // Prepare template variables
      const components = [];

      if (campaign.templateId.variables.length > 0) {
        const parameters = campaign.templateId.variables.map(varName => {
          // Map variable to contact field or static value
          const mapping = campaign.variableMapping[varName];
          return {
            type: 'text',
            text: contact[mapping] || mapping || ''
          };
        });

        components.push({
          type: 'body',
          parameters
        });
      }

      // Send message via WhatsApp
      const result = await whatsappService.sendTemplateMessage(
        contact.phone,
        campaign.templateId.name,
        campaign.templateId.language,
        components
      );

      // Save message to database
      await Message.create({
        campaignId: campaign._id,
        contactId: contact._id,
        templateId: campaign.templateId._id,
        type: 'template',
        content: campaign.templateId.content,
        whatsappMessageId: result.messageId,
        direction: 'outbound',
        status: 'sent',
        whatsappStatus: 'sent',
        sentAt: new Date()
      });

      sent++;

      // Update contact
      contact.lastMessageDate = new Date();
      contact.totalMessagesSent++;
      await contact.save();

    } catch (error) {
      console.error(`Failed to send to ${contact.phone}:`, error.message);

      // Save failed message
      await Message.create({
        campaignId: campaign._id,
        contactId: contact._id,
        templateId: campaign.templateId._id,
        type: 'template',
        content: campaign.templateId.content,
        direction: 'outbound',
        status: 'failed',
        errorMessage: error.message,
        failedAt: new Date()
      });

      failed++;
    }

    // Add small delay to avoid rate limiting (adjust based on your limits)
    await new Promise(resolve => setTimeout(resolve, 100));

    // Update progress
    job.progress(((sent + failed) / contacts.length) * 100);
  }

  // Update campaign statistics
  campaign.stats.sent = sent;
  campaign.stats.failed = failed;
  campaign.stats.pending = 0;
  campaign.status = 'COMPLETED';
  campaign.completedAt = new Date();
  await campaign.save();

  console.log(`Campaign ${campaignId} completed: ${sent} sent, ${failed} failed`);

  return {
    campaignId,
    sent,
    failed,
    total: contacts.length
  };
});

// Error handling
campaignQueue.on('failed', (job, error) => {
  console.error(`Campaign job ${job.id} failed:`, error);
});

campaignQueue.on('completed', (job, result) => {
  console.log(`Campaign job ${job.id} completed:`, result);
});

module.exports = campaignQueue;
```

### 6.3 Real-time Updates with Socket.io

#### socket.js
```javascript
const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');

function initializeSocket(server) {
  const io = socketIO(server, {
    cors: {
      origin: process.env.FRONTEND_URL,
      credentials: true
    }
  });

  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  // Connection handling
  io.on('connection', (socket) => {
    console.log(`User ${socket.userId} connected`);

    // Join user's personal room
    socket.join(`user:${socket.userId}`);

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User ${socket.userId} disconnected`);
    });
  });

  return io;
}

module.exports = initializeSocket;
```

---

## 7. Security & Authentication

### 7.1 Security Best Practices

#### Environment Variables (.env)
```bash
# Server
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://yourapp.com

# Database
MONGODB_URI=mongodb://localhost:27017/wati-platform
# OR
DATABASE_URL=postgresql://user:password@localhost:5432/wati

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-refresh-token-secret-change-this
JWT_EXPIRES_IN=24h

# WhatsApp Cloud API
WHATSAPP_PHONE_NUMBER_ID=1234567890
WHATSAPP_BUSINESS_ACCOUNT_ID=9876543210
WHATSAPP_ACCESS_TOKEN=EAAxxxxxxxxxxxxxxxxx
WEBHOOK_VERIFY_TOKEN=your-random-webhook-token

# Redis (for queues)
REDIS_HOST=localhost
REDIS_PORT=6379

# AWS S3 (for file storage)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=wati-platform-files

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 7.2 Security Middleware

#### security.middleware.js
```javascript
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const cors = require('cors');

// Helmet - secure HTTP headers
const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
});

// CORS configuration
const corsConfig = cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
  optionsSuccessStatus: 200
});

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later'
});

// API-specific rate limiter
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute
  message: 'API rate limit exceeded'
});

// Login rate limiter (stricter)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 login attempts
  message: 'Too many login attempts, please try again later',
  skipSuccessfulRequests: true
});

// Data sanitization against NoSQL injection
const sanitizeData = mongoSanitize();

// Data sanitization against XSS
const cleanXSS = xss();

module.exports = {
  helmetConfig,
  corsConfig,
  limiter,
  apiLimiter,
  loginLimiter,
  sanitizeData,
  cleanXSS
};
```

### 7.3 Input Validation

#### validation.middleware.js
```javascript
const Joi = require('joi');

// Validation schemas
const schemas = {
  register: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).required()
      .messages({
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      }),
    role: Joi.string().valid('SUPER_ADMIN', 'MARKETING_ADMIN', 'HR_ADMIN', 'HR_EXECUTIVE', 'VIEWER').required()
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  createCampaign: Joi.object({
    name: Joi.string().min(3).max(200).required(),
    description: Joi.string().max(500).allow(''),
    templateId: Joi.string().required(),
    audienceType: Joi.string().valid('all', 'segment', 'upload', 'custom').required(),
    scheduledAt: Joi.date().iso().min('now').allow(null),
    variableMapping: Joi.object().pattern(Joi.string(), Joi.string())
  }),

  createTemplate: Joi.object({
    name: Joi.string().min(3).max(100).pattern(/^[a-z0-9_]+$/).required()
      .messages({
        'string.pattern.base': 'Template name must be lowercase with underscores only'
      }),
    displayName: Joi.string().min(3).max(200).required(),
    category: Joi.string().valid('MARKETING', 'UTILITY', 'AUTHENTICATION').required(),
    language: Joi.string().length(2).required(),
    content: Joi.string().min(1).max(1024).required()
  }),

  createContact: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    phone: Joi.string().pattern(/^\+\d{10,15}$/).required()
      .messages({
        'string.pattern.base': 'Phone must be in format +919876543210'
      }),
    email: Joi.string().email().allow(''),
    tags: Joi.array().items(Joi.string()),
    customFields: Joi.object()
  })
};

// Validation middleware
const validate = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName];

    if (!schema) {
      return res.status(500).json({ error: 'Validation schema not found' });
    }

    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        error: 'Validation failed',
        details: errors
      });
    }

    req.body = value;
    next();
  };
};

module.exports = { validate, schemas };
```

---

## 8. Deployment Architecture

### 8.1 Infrastructure Options

#### Option A: Single Server (Cost-effective, Small-Medium scale)
```
┌─────────────────────────────────────────┐
│         VPS/EC2 Instance                │
│  ┌─────────────────────────────────┐   │
│  │  Node.js Backend (PM2)          │   │
│  │  - Express API Server           │   │
│  │  - Socket.io for real-time      │   │
│  └─────────────────────────────────┘   │
│  ┌─────────────────────────────────┐   │
│  │  MongoDB                        │   │
│  └─────────────────────────────────┘   │
│  ┌─────────────────────────────────┐   │
│  │  Redis (for queues)             │   │
│  └─────────────────────────────────┘   │
│  ┌─────────────────────────────────┐   │
│  │  Nginx (reverse proxy)          │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
        ↓
    Internet
        ↓
┌─────────────────────────────────────────┐
│  Frontend (React) - Vercel/Netlify      │
└─────────────────────────────────────────┘
```

**Estimated Cost**: $20-50/month
- DigitalOcean Droplet/AWS EC2: $20-40/month
- Domain: $10-15/year
- SSL Certificate: Free (Let's Encrypt)

#### Option B: Scalable Cloud (Medium-Large scale)
```
┌──────────────────────────────────────────────────┐
│              Load Balancer (AWS ELB)             │
└──────────────────────────────────────────────────┘
           ↓                    ↓
    ┌─────────────┐      ┌─────────────┐
    │  Backend 1  │      │  Backend 2  │
    │  (Docker)   │      │  (Docker)   │
    └─────────────┘      └─────────────┘
           ↓                    ↓
    ┌──────────────────────────────────┐
    │  MongoDB Atlas (Cloud DB)        │
    └──────────────────────────────────┘
    ┌──────────────────────────────────┐
    │  Redis Cloud (ElastiCache)       │
    └──────────────────────────────────┘
    ┌──────────────────────────────────┐
    │  AWS S3 (File Storage)           │
    └──────────────────────────────────┘
```

**Estimated Cost**: $100-300/month
- AWS EC2 (2 instances): $40-100/month
- MongoDB Atlas: $30-100/month
- Redis Cloud: $20-50/month
- Load Balancer: $20/month
- S3 Storage: $5-20/month

### 8.2 Deployment Process

#### Using PM2 (Process Manager)
```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start server.js --name wati-backend

# Start with cluster mode (utilize all CPU cores)
pm2 start server.js -i max --name wati-backend

# Save PM2 configuration
pm2 save

# Auto-restart on server reboot
pm2 startup
```

#### ecosystem.config.js (PM2 Configuration)
```javascript
module.exports = {
  apps: [{
    name: 'wati-backend',
    script: './server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: './logs/error.log',
    out_file: './logs/output.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss',
    merge_logs: true
  }]
};
```

#### Nginx Configuration
```nginx
server {
    listen 80;
    server_name api.yourcompany.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.yourcompany.com;

    ssl_certificate /etc/letsencrypt/live/api.yourcompany.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourcompany.com/privkey.pem;

    # API routes
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket support
    location /socket.io/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req zone=api burst=20 nodelay;
}
```

#### Docker Setup
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["node", "server.js"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/wati
      - REDIS_HOST=redis
    depends_on:
      - mongo
      - redis
    restart: unless-stopped

  mongo:
    image: mongo:6
    volumes:
      - mongo-data:/data/db
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    restart: unless-stopped

volumes:
  mongo-data:
```

---

## 9. Development Timeline

### Phase 1: Foundation (Week 1-2)
- [ ] Setup backend project structure
- [ ] Configure database (MongoDB)
- [ ] Implement authentication system
- [ ] Setup JWT middleware
- [ ] Create User CRUD operations
- [ ] Implement role-based permissions

### Phase 2: Core Features (Week 3-5)
- [ ] Contact management API
- [ ] Template management API
- [ ] WhatsApp Cloud API integration
- [ ] Template submission to WhatsApp
- [ ] Message sending functionality
- [ ] Webhook handler for incoming messages

### Phase 3: Campaign System (Week 6-7)
- [ ] Campaign CRUD operations
- [ ] Approval workflow API
- [ ] Background job queue (Bull + Redis)
- [ ] Campaign processing logic
- [ ] Bulk message sending
- [ ] Message status tracking

### Phase 4: Real-time & Advanced (Week 8-9)
- [ ] Socket.io integration
- [ ] Real-time notifications
- [ ] Conversation management
- [ ] Session message handling
- [ ] File upload (S3 integration)
- [ ] Media message support

### Phase 5: Reporting & Analytics (Week 10)
- [ ] Dashboard statistics API
- [ ] Campaign performance reports
- [ ] Message delivery reports
- [ ] Contact growth analytics
- [ ] Export functionality (Excel/PDF)

### Phase 6: Testing & Deployment (Week 11-12)
- [ ] Unit testing (Jest)
- [ ] Integration testing
- [ ] API documentation (Swagger)
- [ ] Security audit
- [ ] Performance optimization
- [ ] Production deployment
- [ ] Monitoring setup

---

## 10. Cost Estimation

### Development Costs

#### Option A: In-house Development
```
Lead Backend Developer (3 months):    $15,000 - $25,000
Junior Developer (3 months):          $8,000 - $12,000
DevOps Engineer (1 month):            $4,000 - $6,000
QA Tester (1 month):                  $3,000 - $5,000
───────────────────────────────────────────────────
Total Development:                    $30,000 - $48,000
```

#### Option B: Freelance/Contract
```
Full-stack Developer (3 months):      $12,000 - $20,000
DevOps Setup:                         $2,000 - $3,000
Testing:                              $1,500 - $2,500
───────────────────────────────────────────────────
Total Development:                    $15,500 - $25,500
```

### Operational Costs (Monthly)

#### Small Scale (0-1000 users)
```
Server (DigitalOcean/AWS):            $20 - $40
MongoDB Atlas (Shared):               $0 - $30
Redis Cloud (Free tier):              $0
WhatsApp Cloud API:                   ~$50 (based on usage)
Domain + SSL:                         $2
Backup Storage:                       $5
───────────────────────────────────────────────────
Total Monthly:                        $77 - $127
```

#### Medium Scale (1000-10000 users)
```
Server (AWS EC2):                     $80 - $150
MongoDB Atlas (Dedicated):            $60 - $100
Redis Cloud:                          $30 - $50
WhatsApp Cloud API:                   ~$200 (based on usage)
AWS S3:                               $10 - $20
Load Balancer:                        $20
Monitoring (DataDog/New Relic):       $30
───────────────────────────────────────────────────
Total Monthly:                        $430 - $570
```

#### Large Scale (10000+ users)
```
Servers (Multiple EC2):               $300 - $500
MongoDB Atlas (Cluster):              $150 - $300
Redis Cluster:                        $80 - $150
WhatsApp Cloud API:                   ~$1000+ (based on usage)
AWS S3 + CloudFront:                  $50 - $100
Load Balancer + Auto-scaling:         $100
Monitoring & Logging:                 $100
───────────────────────────────────────────────────
Total Monthly:                        $1,780 - $2,250
```

### WhatsApp API Costs
```
Free Tier:                            1,000 conversations/month
Business-initiated (India):           ₹0.40 - ₹1.20 per conversation
User-initiated (India):               Free (24-hour window)

Example:
- 10,000 messages/month:              ~₹4,000 - ₹12,000 (~$50-$150)
- 50,000 messages/month:              ~₹20,000 - ₹60,000 (~$250-$750)
```

---

## 11. Project Structure

```
wati-backend/
├── src/
│   ├── config/
│   │   ├── database.js
│   │   ├── redis.js
│   │   └── whatsapp.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── contact.controller.js
│   │   ├── template.controller.js
│   │   ├── campaign.controller.js
│   │   ├── message.controller.js
│   │   ├── approval.controller.js
│   │   ├── report.controller.js
│   │   ├── notification.controller.js
│   │   ├── webhook.controller.js
│   │   └── profile.controller.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Contact.js
│   │   ├── Template.js
│   │   ├── Campaign.js
│   │   ├── Message.js
│   │   ├── Conversation.js
│   │   ├── Approval.js
│   │   ├── Notification.js
│   │   ├── Setting.js
│   │   └── AuditLog.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── contact.routes.js
│   │   ├── template.routes.js
│   │   ├── campaign.routes.js
│   │   ├── message.routes.js
│   │   ├── approval.routes.js
│   │   ├── report.routes.js
│   │   ├── notification.routes.js
│   │   ├── webhook.routes.js
│   │   ├── profile.routes.js
│   │   └── index.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── validation.middleware.js
│   │   ├── security.middleware.js
│   │   ├── error.middleware.js
│   │   └── upload.middleware.js
│   ├── services/
│   │   ├── whatsapp.service.js
│   │   ├── email.service.js
│   │   ├── upload.service.js
│   │   ├── notification.service.js
│   │   └── analytics.service.js
│   ├── queues/
│   │   ├── campaign.queue.js
│   │   └── notification.queue.js
│   ├── utils/
│   │   ├── logger.js
│   │   ├── helpers.js
│   │   └── validators.js
│   └── constants/
│       ├── permissions.js
│       └── statuses.js
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── logs/
├── .env
├── .env.example
├── .gitignore
├── package.json
├── ecosystem.config.js
├── Dockerfile
├── docker-compose.yml
└── server.js
```

---

## 12. Next Steps

### Immediate Actions Required:

1. **Choose Database**: MongoDB (recommended) or PostgreSQL
2. **Setup WhatsApp Business Account**: Get credentials from Meta
3. **Decide Deployment Strategy**: Single server or cloud infrastructure
4. **Prepare Development Environment**:
   - Node.js v18+
   - MongoDB/PostgreSQL
   - Redis
   - Git repository

### Development Priority Order:

1. **Authentication System** (Week 1)
   - User login/register
   - JWT tokens
   - Role-based access

2. **WhatsApp Integration** (Week 2)
   - Connect to Cloud API
   - Send test message
   - Webhook setup

3. **Core Features** (Week 3-6)
   - Contacts
   - Templates
   - Campaigns
   - Messages

4. **Advanced Features** (Week 7-10)
   - Real-time updates
   - Background jobs
   - Analytics
   - File uploads

5. **Polish & Deploy** (Week 11-12)
   - Testing
   - Documentation
   - Deployment
   - Monitoring

---

## 13. Conclusion

This comprehensive report provides everything needed to transform your WATI prototype into a fully functional production application. The implementation will require:

**Technical Requirements:**
- Node.js backend with Express
- MongoDB/PostgreSQL database
- WhatsApp Cloud API integration
- Redis for job queues
- Socket.io for real-time features

**Estimated Timeline:**
- 3 months for full development
- Additional 2-4 weeks for testing and deployment

**Estimated Budget:**
- Development: $15,000 - $48,000 (depending on team)
- Monthly Operations: $100 - $2,000+ (based on scale)

The architecture is designed to be scalable, secure, and maintainable, following industry best practices and WhatsApp's official guidelines.

---

**Document Version:** 1.0
**Last Updated:** December 31, 2025
**Author:** Technical Architecture Team
