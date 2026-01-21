# IT Company Template Library

## Overview
Pre-built WhatsApp templates specifically designed for IT companies to communicate with employees, clients, and candidates.

---

## HR Department Templates

### 1. Employee Onboarding
**Template Name**: `employee_onboarding`
**Category**: UTILITY
**Use Case**: Welcome new employees

```
Welcome to {{company_name}}, {{employee_name}}! 
Your employee ID is {{employee_id}}. 
Your joining date is {{joining_date}}. 
HR will contact you soon with onboarding details.
```

**Variables**:
- {{1}} = company_name
- {{2}} = employee_name
- {{3}} = employee_id
- {{4}} = joining_date

---

### 2. Interview Schedule
**Template Name**: `interview_schedule`
**Category**: UTILITY
**Use Case**: Schedule candidate interviews

```
Hi {{candidate_name}}, 
Your interview for {{position}} position is scheduled on {{date}} at {{time}}. 
Interview mode: {{mode}}. 
Meeting link: {{link}}. 
All the best!
```

**Variables**:
- {{1}} = candidate_name
- {{2}} = position
- {{3}} = date
- {{4}} = time
- {{5}} = mode (Virtual/In-person)
- {{6}} = link

---

### 3. Leave Approval
**Template Name**: `leave_approval`
**Category**: UTILITY
**Use Case**: Notify leave status

```
Dear {{employee_name}}, 
Your leave request from {{start_date}} to {{end_date}} has been {{status}}. 
Reason: {{reason}}. 
Contact HR for queries.
```

**Variables**:
- {{1}} = employee_name
- {{2}} = start_date
- {{3}} = end_date
- {{4}} = status (Approved/Rejected)
- {{5}} = reason

---

### 4. Salary Slip Notification
**Template Name**: `salary_slip_notification`
**Category**: UTILITY
**Use Case**: Notify salary slip availability

```
Hi {{employee_name}}, 
Your salary slip for {{month}} is now available. 
Login to employee portal to download. 
Contact accounts@company.com for queries.
```

**Variables**:
- {{1}} = employee_name
- {{2}} = month (e.g., January 2024)

---

### 5. Training Reminder
**Template Name**: `training_reminder`
**Category**: UTILITY
**Use Case**: Remind employees about training

```
Hello {{employee_name}}, 
Reminder: {{training_topic}} training session on {{date}} at {{time}}. 
Venue: {{venue}}. 
Attendance is mandatory. Bring your laptop.
```

**Variables**:
- {{1}} = employee_name
- {{2}} = training_topic
- {{3}} = date
- {{4}} = time
- {{5}} = venue

---

### 6. Performance Review
**Template Name**: `performance_review`
**Category**: UTILITY
**Use Case**: Schedule performance reviews

```
Dear {{employee_name}}, 
Your performance review is scheduled on {{date}} at {{time}} with {{reviewer_name}}. 
Please prepare your self-assessment. 
Meeting link: {{link}}
```

**Variables**:
- {{1}} = employee_name
- {{2}} = date
- {{3}} = time
- {{4}} = reviewer_name
- {{5}} = link

---

## Marketing Department Templates (Client Communication)

### 7. Project Kickoff
**Template Name**: `project_kickoff`
**Category**: UTILITY
**Use Case**: Start new client projects

```
Hi {{client_name}}, 
Welcome to {{company_name}}! 
Your project {{project_name}} kickoff meeting is on {{date}} at {{time}}. 
Meeting link: {{link}}. 
Looking forward to working with you!
```

**Variables**:
- {{1}} = client_name
- {{2}} = company_name
- {{3}} = project_name
- {{4}} = date
- {{5}} = time
- {{6}} = link

---

### 8. Service Launch
**Template Name**: `service_launch`
**Category**: MARKETING
**Use Case**: Announce new services

```
Hello {{client_name}}! 
We are excited to announce our new {{service_name}} service. 
Special launch offer: {{discount}}% off. 
Valid till {{validity}}. 
Book a demo: {{demo_link}}
```

**Variables**:
- {{1}} = client_name
- {{2}} = service_name
- {{3}} = discount
- {{4}} = validity
- {{5}} = demo_link

---

### 9. Webinar Invitation
**Template Name**: `webinar_invitation`
**Category**: MARKETING
**Use Case**: Invite to webinars/events

```
Hi {{name}}, 
Join our exclusive webinar on {{topic}} - {{description}} on {{date}} at {{time}}. 
Register now: {{registration_link}}. 
Limited seats available!
```

**Variables**:
- {{1}} = name
- {{2}} = topic
- {{3}} = description
- {{4}} = date
- {{5}} = time
- {{6}} = registration_link

---

### 10. Project Milestone
**Template Name**: `project_milestone`
**Category**: UTILITY
**Use Case**: Update project progress

```
Dear {{client_name}}, 
Great news! {{milestone_name}} milestone of your project {{project_name}} is completed. 
Next milestone: {{next_milestone}} by {{date}}. 
View progress: {{link}}
```

**Variables**:
- {{1}} = client_name
- {{2}} = milestone_name
- {{3}} = project_name
- {{4}} = next_milestone
- {{5}} = date
- {{6}} = link

---

### 11. Payment Reminder
**Template Name**: `payment_reminder`
**Category**: UTILITY
**Use Case**: Send payment reminders

```
Hi {{client_name}}, 
This is a reminder for invoice {{invoice_number}} of amount {{amount}} due on {{due_date}}. 
Pay now: {{payment_link}}. 
Contact accounts@company.com for queries.
```

**Variables**:
- {{1}} = client_name
- {{2}} = invoice_number
- {{3}} = amount
- {{4}} = due_date
- {{5}} = payment_link

---

### 12. Tech Support Ticket
**Template Name**: `tech_support_ticket`
**Category**: UTILITY
**Use Case**: Support ticket updates

```
Hello {{client_name}}, 
Your support ticket {{ticket_id}} has been {{status}}. 
Issue: {{issue}}. 
Our team will contact you within {{response_time}} hours. 
Track: {{tracking_link}}
```

**Variables**:
- {{1}} = client_name
- {{2}} = ticket_id
- {{3}} = status
- {{4}} = issue
- {{5}} = response_time
- {{6}} = tracking_link

---

## Interactive Templates

### 13. Feedback Request (Interactive)
**Template Name**: `feedback_request`
**Category**: MARKETING
**Type**: Interactive with buttons

```
Hi {{name}}, 
How was your experience with {{service}}? 
Please rate us and share feedback: {{feedback_link}}. 
Your input helps us improve!
```

**Buttons**:
- ⭐ Rate Now
- 💬 Give Feedback

**Variables**:
- {{1}} = name
- {{2}} = service
- {{3}} = feedback_link

---

### 14. Meeting Confirmation (Interactive)
**Template Name**: `meeting_confirmation`
**Category**: UTILITY
**Type**: Interactive with buttons

```
Hi {{name}}, 
Meeting scheduled for {{date}} at {{time}}. 
Topic: {{topic}}. 
Please confirm your availability.
```

**Buttons**:
- ✅ Confirm
- ❌ Reschedule

**Variables**:
- {{1}} = name
- {{2}} = date
- {{3}} = time
- {{4}} = topic

---

### 15. Demo Booking (Interactive)
**Template Name**: `demo_booking`
**Category**: MARKETING
**Type**: Interactive with buttons

```
Hello {{name}}! 
Interested in {{product}}? 
Book a free demo with our experts. 
Choose your preferred time slot.
```

**Buttons**:
- 📅 Book Demo
- 📞 Call Me
- 📧 Email Info

**Variables**:
- {{1}} = name
- {{2}} = product

---

## Usage Guidelines

### For HR Team
1. **Employee Communication**: Use templates 1-6
2. **Candidate Communication**: Use template 2
3. **Internal Announcements**: Use templates 4, 5, 6

### For Marketing Team
1. **Client Onboarding**: Use template 7
2. **Service Promotion**: Use templates 8, 9
3. **Project Updates**: Use templates 10, 12
4. **Payment Follow-ups**: Use template 11
5. **Feedback Collection**: Use template 13

### Best Practices

1. **Personalization**: Always fill all variables
2. **Timing**: 
   - HR messages: 9 AM - 6 PM
   - Client messages: 10 AM - 7 PM
   - Avoid weekends for non-urgent messages
3. **Compliance**: All templates are pre-approved for WhatsApp Business Policy
4. **Interactive Templates**: Use for better engagement (2x response rate)

---

## Template Categories

### UTILITY Templates
- Employee onboarding
- Interview schedules
- Leave approvals
- Salary notifications
- Training reminders
- Performance reviews
- Project kickoffs
- Project milestones
- Payment reminders
- Support tickets
- Meeting confirmations

### MARKETING Templates
- Service launches
- Webinar invitations
- Feedback requests
- Demo bookings

---

## Contact Types

### Employees
- Use HR templates (1-6)
- Tag: `employee`
- Consent: HR Portal

### Clients
- Use Marketing templates (7-12)
- Tag: `client`
- Consent: Contract Agreement

### Candidates
- Use template 2
- Tag: `candidate`
- Consent: Job Application

### Prospects
- Use Marketing templates (8, 9, 15)
- Tag: `prospect`
- Consent: Demo Request/Website Form

---

## Quick Start

1. **Select Template**: Choose from library based on use case
2. **Fill Variables**: Replace {{1}}, {{2}}, etc. with actual data
3. **Select Audience**: Choose employees, clients, or candidates
4. **Schedule**: Send now or schedule for optimal time
5. **Track**: Monitor delivery and read rates

---

## Support

For template customization or new template requests:
- Contact: IT Admin Team
- Email: it-support@company.com
- Portal: Employee Portal > WhatsApp Templates
