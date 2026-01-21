# Backend Implementation Roadmap for WhatsApp Integration

## ✅ Current Status

**Frontend**: 100% Complete
- UI/UX: ✅
- Workflows: ✅
- Mock Data: ✅
- AI Features: ✅

**Backend**: 0% Complete ❌
- WhatsApp API: ❌
- Database: ❌
- Webhooks: ❌
- Message Tracking: ❌

---

## 🎯 Required Backend Stack

```
Node.js/Express Backend
    ↓
PostgreSQL Database
    ↓
WhatsApp Cloud API (Meta)
    ↓
Webhook Handler
    ↓
Message Queue (Optional: Bull/Redis)
```

---

## 📋 Implementation Checklist

### Phase 1: Setup & Configuration (Week 1)

#### 1.1 WhatsApp Business Account Setup
- [ ] Create Meta Business Account
- [ ] Verify business
- [ ] Create WhatsApp Business App
- [ ] Get Phone Number ID
- [ ] Get Access Token (Permanent)
- [ ] Configure webhook URL

**Documentation**: https://developers.facebook.com/docs/whatsapp/cloud-api/get-started

---

#### 1.2 Backend Project Setup
```bash
# Create backend project
mkdir esds-wati-backend
cd esds-wati-backend
npm init -y

# Install dependencies
npm install express
npm install pg sequelize
npm install axios
npm install dotenv
npm install bull redis
npm install helmet cors
npm install winston
```

---

#### 1.3 Database Setup
```sql
-- Create database
CREATE DATABASE wati_db;

-- Templates table
CREATE TABLE templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  whatsapp_template_id VARCHAR(255),
  name VARCHAR(255) UNIQUE NOT NULL,
  category VARCHAR(50) NOT NULL,
  language VARCHAR(10) DEFAULT 'en',
  status VARCHAR(50) DEFAULT 'PENDING',
  meta_status VARCHAR(50),
  components JSONB NOT NULL,
  variables TEXT[],
  created_by UUID,
  created_at TIMESTAMP DEFAULT NOW(),
  approved_at TIMESTAMP,
  rejected_at TIMESTAMP,
  rejected_reason TEXT
);

-- Campaigns table
CREATE TABLE campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  template_id UUID REFERENCES templates(id),
  status VARCHAR(50) DEFAULT 'DRAFT',
  recipient_count INTEGER DEFAULT 0,
  sent_count INTEGER DEFAULT 0,
  delivered_count INTEGER DEFAULT 0,
  read_count INTEGER DEFAULT 0,
  failed_count INTEGER DEFAULT 0,
  scheduled_at TIMESTAMP,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_by UUID,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Messages table
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id),
  whatsapp_message_id VARCHAR(255),
  phone VARCHAR(20) NOT NULL,
  template_name VARCHAR(255),
  variables JSONB,
  status VARCHAR(50) DEFAULT 'pending',
  sent_at TIMESTAMP,
  delivered_at TIMESTAMP,
  read_at TIMESTAMP,
  failed_at TIMESTAMP,
  error_code VARCHAR(50),
  error_message TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Webhook logs table
CREATE TABLE webhook_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type VARCHAR(50),
  payload JSONB,
  processed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Contacts table
CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255),
  phone VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(255),
  opt_in_status VARCHAR(50) DEFAULT 'opted-in',
  consent_source VARCHAR(255),
  tags TEXT[],
  type VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_messages_campaign ON messages(campaign_id);
CREATE INDEX idx_messages_status ON messages(status);
CREATE INDEX idx_messages_whatsapp_id ON messages(whatsapp_message_id);
CREATE INDEX idx_templates_status ON templates(status);
CREATE INDEX idx_contacts_phone ON contacts(phone);
```

---

### Phase 2: Core API Implementation (Week 2-3)

#### 2.1 Template Management API

```javascript
// routes/templates.js

// Create template in WhatsApp
POST /api/templates/create
{
  "name": "employee_onboarding",
  "category": "UTILITY",
  "language": "en",
  "components": [
    {
      "type": "BODY",
      "text": "Welcome to {{1}}, {{2}}! Your employee ID is {{3}}..."
    }
  ]
}

// Implementation:
const createTemplate = async (req, res) => {
  const { name, category, language, components } = req.body;
  
  // 1. Call WhatsApp API
  const response = await axios.post(
    `https://graph.facebook.com/v18.0/${WABA_ID}/message_templates`,
    {
      name,
      language,
      category,
      components
    },
    {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  // 2. Store in database
  const template = await db.templates.create({
    whatsapp_template_id: response.data.id,
    name,
    category,
    language,
    components,
    status: 'PENDING',
    created_by: req.user.id
  });
  
  res.json({ success: true, template });
};

// Sync template status from Meta
GET /api/templates/sync/:id

const syncTemplateStatus = async (req, res) => {
  const { id } = req.params;
  
  // Get template from DB
  const template = await db.templates.findByPk(id);
  
  // Check status in WhatsApp
  const response = await axios.get(
    `https://graph.facebook.com/v18.0/${template.whatsapp_template_id}`,
    {
      headers: { 'Authorization': `Bearer ${ACCESS_TOKEN}` }
    }
  );
  
  // Update database
  await template.update({
    meta_status: response.data.status,
    status: response.data.status === 'APPROVED' ? 'APPROVED' : 'PENDING'
  });
  
  res.json({ success: true, status: response.data.status });
};
```

---

#### 2.2 Message Sending API

```javascript
// routes/messages.js

POST /api/messages/send-template
{
  "phone": "+919876543210",
  "template_name": "employee_onboarding",
  "language": "en",
  "variables": {
    "1": "TechCorp",
    "2": "Rajesh Kumar",
    "3": "EMP001"
  }
}

// Implementation:
const sendTemplateMessage = async (req, res) => {
  const { phone, template_name, language, variables } = req.body;
  
  // 1. Get template from DB
  const template = await db.templates.findOne({
    where: { name: template_name, status: 'APPROVED' }
  });
  
  if (!template) {
    return res.status(404).json({ error: 'Template not found or not approved' });
  }
  
  // 2. Format variables for WhatsApp API
  const parameters = Object.values(variables).map(value => ({
    type: 'text',
    text: value
  }));
  
  // 3. Call WhatsApp API
  const response = await axios.post(
    `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: 'whatsapp',
      to: phone.replace('+', ''),
      type: 'template',
      template: {
        name: template_name,
        language: { code: language },
        components: [
          {
            type: 'body',
            parameters
          }
        ]
      }
    },
    {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  // 4. Store message in database
  const message = await db.messages.create({
    whatsapp_message_id: response.data.messages[0].id,
    phone,
    template_name,
    variables,
    status: 'sent',
    sent_at: new Date()
  });
  
  res.json({ 
    success: true, 
    message_id: message.id,
    whatsapp_id: response.data.messages[0].id
  });
};

// Bulk send for campaigns
POST /api/campaigns/:id/send

const sendCampaign = async (req, res) => {
  const { id } = req.params;
  
  // Get campaign
  const campaign = await db.campaigns.findByPk(id, {
    include: [{ model: db.templates }]
  });
  
  // Get recipients
  const recipients = await getRecipients(campaign);
  
  // Add to message queue
  for (const recipient of recipients) {
    await messageQueue.add('send-message', {
      campaign_id: campaign.id,
      phone: recipient.phone,
      template_name: campaign.template.name,
      variables: mapVariables(recipient, campaign.template)
    });
  }
  
  res.json({ success: true, queued: recipients.length });
};
```

---

#### 2.3 Webhook Handler

```javascript
// routes/webhooks.js

// Verify webhook (Meta requirement)
GET /api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=...&hub.challenge=...

const verifyWebhook = (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  
  if (mode === 'subscribe' && token === WEBHOOK_VERIFY_TOKEN) {
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
};

// Receive webhook events
POST /api/webhooks/whatsapp

const handleWebhook = async (req, res) => {
  // Log webhook
  await db.webhook_logs.create({
    event_type: 'whatsapp',
    payload: req.body
  });
  
  // Process webhook
  const entry = req.body.entry?.[0];
  const changes = entry?.changes?.[0];
  const value = changes?.value;
  
  // Handle status updates
  if (value?.statuses) {
    for (const status of value.statuses) {
      await updateMessageStatus(status);
    }
  }
  
  // Handle incoming messages (button responses)
  if (value?.messages) {
    for (const message of value.messages) {
      await handleIncomingMessage(message);
    }
  }
  
  res.sendStatus(200);
};

// Update message status
const updateMessageStatus = async (status) => {
  const message = await db.messages.findOne({
    where: { whatsapp_message_id: status.id }
  });
  
  if (!message) return;
  
  const updates = {
    status: status.status
  };
  
  if (status.status === 'delivered') {
    updates.delivered_at = new Date(status.timestamp * 1000);
  } else if (status.status === 'read') {
    updates.read_at = new Date(status.timestamp * 1000);
  } else if (status.status === 'failed') {
    updates.failed_at = new Date(status.timestamp * 1000);
    updates.error_code = status.errors?.[0]?.code;
    updates.error_message = status.errors?.[0]?.title;
  }
  
  await message.update(updates);
  
  // Update campaign stats
  await updateCampaignStats(message.campaign_id);
};
```

---

### Phase 3: Advanced Features (Week 4)

#### 3.1 Authentication Templates (OTP)

```javascript
// Create OTP template
POST /api/templates/create-otp
{
  "name": "login_otp",
  "components": [
    {
      "type": "BODY",
      "text": "Your OTP is {{1}}. Valid for 5 minutes.",
      "add_security_recommendation": true
    },
    {
      "type": "BUTTON",
      "sub_type": "OTP",
      "otp_type": "COPY_CODE",
      "text": "Copy Code"
    }
  ]
}

// Send OTP
POST /api/auth/send-otp
{
  "phone": "+919876543210",
  "otp": "123456"
}
```

---

#### 3.2 Interactive Templates

```javascript
// Create interactive template
POST /api/templates/create-interactive
{
  "name": "meeting_confirmation",
  "components": [
    {
      "type": "BODY",
      "text": "Meeting on {{1}} at {{2}}. Confirm?"
    },
    {
      "type": "BUTTONS",
      "buttons": [
        { "type": "QUICK_REPLY", "text": "✅ Confirm" },
        { "type": "QUICK_REPLY", "text": "❌ Reschedule" }
      ]
    }
  ]
}

// Handle button response (webhook)
const handleIncomingMessage = async (message) => {
  if (message.type === 'button') {
    const buttonText = message.button.text;
    const phone = message.from;
    
    // Process response
    if (buttonText === '✅ Confirm') {
      await confirmMeeting(phone);
    } else if (buttonText === '❌ Reschedule') {
      await requestReschedule(phone);
    }
  }
};
```

---

#### 3.3 Media Messages

```javascript
// Upload media
POST /api/media/upload
(multipart/form-data)

const uploadMedia = async (req, res) => {
  const file = req.file;
  
  // Upload to WhatsApp
  const formData = new FormData();
  formData.append('file', file.buffer, file.originalname);
  formData.append('messaging_product', 'whatsapp');
  
  const response = await axios.post(
    `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/media`,
    formData,
    {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        ...formData.getHeaders()
      }
    }
  );
  
  res.json({ media_id: response.data.id });
};

// Send media message
POST /api/messages/send-media
{
  "phone": "+919876543210",
  "type": "image",
  "media_id": "123456",
  "caption": "Project milestone completed!"
}
```

---

### Phase 4: Optimization (Week 5-6)

#### 4.1 Message Queue (Bull + Redis)

```javascript
// queue/messageQueue.js
const Queue = require('bull');

const messageQueue = new Queue('whatsapp-messages', {
  redis: {
    host: 'localhost',
    port: 6379
  }
});

// Process messages
messageQueue.process('send-message', async (job) => {
  const { phone, template_name, variables } = job.data;
  
  try {
    await sendTemplateMessage({ phone, template_name, variables });
    return { success: true };
  } catch (error) {
    throw error; // Will retry automatically
  }
});

// Rate limiting (WhatsApp limits: 80 msg/sec)
messageQueue.process('send-message', 80, async (job) => {
  // Process with concurrency limit
});
```

---

#### 4.2 Caching (Redis)

```javascript
// Cache template data
const getTemplate = async (name) => {
  // Check cache
  const cached = await redis.get(`template:${name}`);
  if (cached) return JSON.parse(cached);
  
  // Get from DB
  const template = await db.templates.findOne({ where: { name } });
  
  // Cache for 1 hour
  await redis.setex(`template:${name}`, 3600, JSON.stringify(template));
  
  return template;
};
```

---

## 📊 Testing Checklist

### Unit Tests
- [ ] Template creation
- [ ] Message sending
- [ ] Webhook processing
- [ ] Status updates

### Integration Tests
- [ ] WhatsApp API calls
- [ ] Database operations
- [ ] Queue processing
- [ ] Error handling

### End-to-End Tests
- [ ] Create template → Approve → Send
- [ ] Campaign creation → Send → Track
- [ ] Webhook → Status update → Dashboard

---

## 🚀 Deployment

### Environment Variables
```bash
# .env
NODE_ENV=production
PORT=5000

# Database
DATABASE_URL=postgresql://user:pass@host:5432/wati_db

# WhatsApp
WHATSAPP_ACCESS_TOKEN=your_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_id
WHATSAPP_BUSINESS_ACCOUNT_ID=your_waba_id
WHATSAPP_WEBHOOK_VERIFY_TOKEN=your_secret

# Redis
REDIS_URL=redis://localhost:6379

# Frontend
FRONTEND_URL=https://yourdomain.com
```

### Docker Setup
```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

### Docker Compose
```yaml
version: '3.8'
services:
  backend:
    build: .
    ports:
      - "5000:5000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/wati_db
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis
  
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: wati_db
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
  
  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

---

## 📈 Timeline Summary

| Phase | Duration | Deliverables |
|-------|----------|--------------|
| Phase 1: Setup | 1 week | WhatsApp account, DB, project structure |
| Phase 2: Core API | 2 weeks | Templates, messages, webhooks |
| Phase 3: Advanced | 1 week | OTP, interactive, media |
| Phase 4: Optimization | 2 weeks | Queue, caching, testing |
| **Total** | **6 weeks** | **Production-ready backend** |

---

## 💰 Cost Estimate

### Development
- Backend Developer: $5,000 - $10,000 (6 weeks)
- DevOps Setup: $1,000 - $2,000

### Monthly Operations
- Server (AWS/DigitalOcean): $50-100
- Database: $20-50
- Redis: $10-20
- WhatsApp API: Free (conversation-based)
- **Total**: $80-170/month

---

## ✅ Success Criteria

- [ ] Templates sync with Meta
- [ ] Messages send successfully
- [ ] Webhooks update status in real-time
- [ ] 99%+ delivery rate
- [ ] <2 second response time
- [ ] Handle 1000+ messages/minute
- [ ] Zero data loss
- [ ] Full audit trail

---

## 🎯 Conclusion

**Frontend**: Ready ✅
**Backend**: Needs 6 weeks development ❌

**Options**:
1. Build backend (6 weeks, full control)
2. Use WhatsApp BSP (Twilio, MessageBird) - faster but ongoing costs
3. Hire WhatsApp API integration service

**Recommendation**: Build backend for full control and lower long-term costs.
