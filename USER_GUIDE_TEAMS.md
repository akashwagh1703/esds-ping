# User Guide: How to Send WhatsApp Messages

## 🎯 Quick Start Guide for Marketing & HR Teams

---

## 📱 Method 1: Send Messages Using Templates (Recommended)

### Step 1: Login to Portal
1. Open browser and go to portal URL
2. Enter your email and password
3. Click **Login**

### Step 2: Create a Campaign

#### For HR Team - Example: Send Interview Invites

**Scenario**: You need to send interview invites to 10 candidates

1. **Navigate**: Click **"Campaigns"** in left sidebar
2. **Create**: Click **"Create Campaign"** button (top right)

**Step-by-Step Wizard**:

**📝 Step 1: Basic Info**
- Campaign Name: `March 2024 Interviews`
- Description: `Interview invites for developer positions`
- Click **Next**

**📋 Step 2: Select Template**
- Choose template: **`interview_schedule`**
- Preview shows: 
  ```
  Hi {{1}}, Your interview for {{2}} position is scheduled 
  on {{3}} at {{4}}. Mode: {{5}}. Link: {{6}}. All the best!
  ```
- Click **Next**

**👥 Step 3: Select Audience**

**Option A: Upload Excel File**
- Click **"Upload from Excel"**
- Prepare Excel with columns:
  ```
  candidate_name | position | date | time | mode | link
  Rajesh Kumar   | Developer| 15-Mar| 10:00| Virtual | https://meet.google.com/abc
  Priya Sharma   | Designer | 15-Mar| 11:00| Virtual | https://meet.google.com/xyz
  ```
- Upload file
- AI automatically maps columns
- Click **Next**

**Option B: Select All Contacts**
- Choose **"All Opted-In Contacts"**
- Filter by tag: `candidate`
- Click **Next**

**👁️ Step 4: Preview**
- Review campaign details
- Check recipient count
- Verify template content
- Click **Next**

**⏰ Step 5: Schedule**
- Choose **"Send Now"** or **"Schedule for Later"**
- If scheduling: Select date and time (e.g., Tomorrow 9:00 AM)
- Click **"Submit for Approval"** (if you're HR Executive)
- OR Click **"Submit Campaign"** (if you're HR Admin)

**✅ Done!**
- Campaign created
- If approved: Messages sent automatically
- Track status in Campaigns page

---

#### For Marketing Team - Example: Send Project Updates

**Scenario**: Update 5 clients about project milestones

1. **Navigate**: Campaigns → Create Campaign

**Step 1: Basic Info**
- Name: `Q1 Project Updates`
- Description: `Milestone completion notifications`

**Step 2: Select Template**
- Choose: **`project_milestone`**
- Template shows:
  ```
  Dear {{1}}, Great news! {{2}} milestone of your 
  project {{3}} is completed. Next: {{4}} by {{5}}. 
  View progress: {{6}}
  ```

**Step 3: Upload Client Data**
- Excel format:
  ```
  client_name | milestone | project_name | next_milestone | date | link
  Tech Solutions | Phase 1 | ERP System | Phase 2 | 30-Mar | https://portal.com/project1
  Digital Inc | Design | Website | Development | 15-Apr | https://portal.com/project2
  ```
- Upload → AI maps columns → Verify

**Step 4: Preview & Schedule**
- Review all details
- Schedule for 10:00 AM tomorrow
- Submit

**✅ Messages sent automatically at scheduled time!**

---

## 📊 Method 2: Quick Campaign Creation (Fast Track)

### For Urgent Messages

**Example: HR - Send Salary Slip Notification**

1. **Campaigns** → **Create Campaign**
2. **Quick Fill**:
   - Name: `January Salary Slips`
   - Template: `salary_slip_notification`
   - Audience: All employees (tag: `employee`)
   - Schedule: Send Now
3. **Submit** → Done in 2 minutes!

---

## 🎨 Method 3: Using AI to Create Templates

### When You Need a New Template

**Example: Marketing needs a new webinar template**

1. **Navigate**: **Templates** page
2. **Click**: **"AI Generate"** button

**AI Template Generator**:
- **Description**: Type what you need
  ```
  "Webinar invitation for cloud computing workshop with registration link"
  ```
- **Category**: Select `Marketing`
- **Language**: Select `English`
- **Click**: **"Generate Templates"**

**AI Creates 3 Options**:
```
Option 1: Hi {{1}}, Join our webinar: {{2}} on {{3}} at {{4}}. 
Register: {{5}}. Limited seats!

Option 2: Dear {{1}}, Exclusive event: {{2}} - {{3}} on {{4}}. 
Speaker: {{5}}. RSVP: {{6}}

Option 3: Hello {{1}}, Don't miss {{2}} webinar on {{3}} at {{4}}. 
Topics: {{5}}. Register now: {{6}}
```

3. **Choose**: Click **"Use This Template"** on your favorite
4. **Submit**: Template goes for approval
5. **Use**: Once approved, use in campaigns

---

## 📋 Method 4: Using Interactive Templates

### For Better Engagement (2x Response Rate)

**Example: Marketing - Get Client Feedback**

1. **Navigate**: **Interactive Templates** page
2. **View**: Pre-built interactive templates
3. **Select**: `feedback_request` template
4. **Preview**: See buttons (⭐ Rate Now, 💬 Give Feedback)
5. **Use in Campaign**:
   - Go to Campaigns → Create
   - Select `feedback_request` template
   - Upload client list
   - Send

**Clients receive message with clickable buttons!**

---

## 📤 Complete Workflow Examples

### HR Team Workflow

#### Scenario 1: Monthly Salary Slips (100 employees)

**Time Required**: 3 minutes

```
1. Login → Campaigns → Create Campaign
2. Name: "January 2024 Salary Slips"
3. Template: salary_slip_notification
4. Audience: All employees (100 contacts)
5. Variables auto-filled from employee database
6. Schedule: Send Now
7. Submit → Done!
```

**Result**: 100 messages sent in 5 minutes

---

#### Scenario 2: Training Reminder (50 employees)

**Time Required**: 4 minutes

```
1. Campaigns → Create Campaign
2. Name: "AWS Training Reminder"
3. Template: training_reminder
4. Upload Excel:
   employee_name | training_topic | date | time | venue
   Rajesh Kumar  | AWS Basics     | 20-Mar| 10:00| Conference Room A
   [49 more rows...]
5. AI maps columns automatically
6. Preview → Schedule for tomorrow 9 AM
7. Submit
```

**Result**: Automated reminder sent to 50 employees

---

### Marketing Team Workflow

#### Scenario 1: New Service Launch (500 clients)

**Time Required**: 5 minutes

```
1. Campaigns → Create Campaign
2. Name: "AI Service Launch"
3. Template: service_launch
4. Audience: All clients (tag: client)
5. Variables:
   - service_name: "AI Consulting"
   - discount: "20"
   - validity: "31-Mar-2024"
   - demo_link: "https://company.com/demo"
6. Schedule: Tomorrow 10 AM
7. Submit for approval
8. HR Admin approves
9. Messages sent automatically
```

**Result**: 500 clients notified about new service

---

#### Scenario 2: Project Kickoff (1 client)

**Time Required**: 2 minutes

```
1. Campaigns → Create Campaign
2. Name: "TechCorp Project Kickoff"
3. Template: project_kickoff
4. Upload Excel (1 row):
   client_name | company_name | project_name | date | time | link
   John Smith  | TechCorp     | ERP System   | 18-Mar| 2:00 PM| https://meet.google.com/abc
5. Preview → Send Now
6. Submit
```

**Result**: Client receives kickoff meeting invite instantly

---

## 🎯 Tips for Success

### For HR Team

**✅ DO**:
- Use `employee` tag for all staff
- Use `candidate` tag for job applicants
- Schedule messages for 9 AM - 6 PM
- Use templates: onboarding, interview, leave, salary, training
- Keep Excel files updated with employee data

**❌ DON'T**:
- Send messages after 7 PM
- Use marketing templates for employees
- Forget to verify phone numbers (+91XXXXXXXXXX format)

---

### For Marketing Team

**✅ DO**:
- Use `client` tag for existing clients
- Use `prospect` tag for potential clients
- Use interactive templates for feedback
- Schedule messages for 10 AM - 7 PM
- Track campaign performance in Reports

**❌ DON'T**:
- Send promotional messages to opted-out contacts
- Use utility templates for marketing campaigns
- Exceed 1 message per client per day

---

## 📊 Tracking & Reports

### View Campaign Performance

1. **Navigate**: **Reports** page
2. **Select**: Your campaign
3. **View Metrics**:
   - Total Sent: 500
   - Delivered: 495 (99%)
   - Read: 380 (76%)
   - Failed: 5 (1%)
4. **Export**: Click "Export CSV" for detailed report

---

## 🆘 Common Scenarios

### Scenario: Need to send urgent message to all employees

**Solution**: Quick Campaign
```
1. Campaigns → Create
2. Template: Choose appropriate HR template
3. Audience: All employees
4. Send Now
5. Done in 2 minutes!
```

---

### Scenario: Client wants project update

**Solution**: Single Message Campaign
```
1. Campaigns → Create
2. Template: project_milestone
3. Upload 1-row Excel with client details
4. Send Now
5. Client receives update instantly
```

---

### Scenario: Need custom template

**Solution**: AI Generate
```
1. Templates → AI Generate
2. Describe what you need
3. AI creates 3 options
4. Choose and submit for approval
5. Use once approved (24-48 hours)
```

---

## 📱 Mobile Access

### Using Portal on Phone

1. Open browser on phone
2. Login to portal
3. All features work on mobile
4. Create campaigns on-the-go
5. Track performance anywhere

---

## ⚡ Quick Reference

### HR Team - Most Used Templates

| Template | Use Case | Time |
|----------|----------|------|
| employee_onboarding | New joiners | 2 min |
| interview_schedule | Candidate interviews | 3 min |
| leave_approval | Leave notifications | 2 min |
| salary_slip_notification | Monthly salary slips | 2 min |
| training_reminder | Training sessions | 3 min |

### Marketing Team - Most Used Templates

| Template | Use Case | Time |
|----------|----------|------|
| project_kickoff | New projects | 3 min |
| service_launch | New services | 4 min |
| webinar_invitation | Events | 3 min |
| project_milestone | Progress updates | 3 min |
| payment_reminder | Invoice reminders | 2 min |

---

## 🎓 Training Checklist

### For New Users

- [ ] Login to portal
- [ ] Explore Templates page
- [ ] Try AI Generate feature
- [ ] Create test campaign (5 contacts)
- [ ] Upload sample Excel file
- [ ] Preview campaign
- [ ] Schedule test message
- [ ] Check Reports page
- [ ] Export campaign data

**Time Required**: 30 minutes

---

## 📞 Support

### Need Help?

**Portal Issues**:
- Email: it-support@company.com
- Phone: +91-XXXXXXXXXX
- Portal: Help → Submit Ticket

**Template Requests**:
- Templates → Request New Template
- Describe your requirement
- Approval within 24 hours

**Training**:
- Monthly training sessions
- Video tutorials in Help section
- One-on-one support available

---

## ✅ Success Metrics

### What Good Looks Like

**HR Team**:
- 100% employees receive salary notifications
- 95%+ interview attendance rate
- 90%+ training attendance
- <5 minutes per campaign

**Marketing Team**:
- 98%+ message delivery rate
- 70%+ read rate
- 30%+ response rate (interactive templates)
- 5+ campaigns per week

---

## 🎉 Summary

### The Easy Way to Send WhatsApp Messages

1. **Login** → Portal
2. **Choose** → Template (or create with AI)
3. **Upload** → Contact list (Excel)
4. **Schedule** → Send now or later
5. **Track** → View reports

**That's it! No technical knowledge required.**

**Average Time**: 2-5 minutes per campaign
**Success Rate**: 98%+ delivery
**User Satisfaction**: ⭐⭐⭐⭐⭐

---

**Start sending professional WhatsApp messages today!** 🚀
