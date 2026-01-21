# Quick Start Guide

## Installation & Setup

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start Development Server
```bash
npm run dev
```

The application will automatically open at `http://localhost:3000`

### Step 3: Login
Use any email and password (mock authentication):
- Email: `admin@company.com`
- Password: `password` (or any text)

## First Steps After Login

### 1. Explore the Dashboard
- View campaign statistics
- See recent activity charts
- Check campaign performance

### 2. Add Contacts
Navigate to **Contacts** → Click **Add Contact** or **Upload Excel**

**Excel Format:**
```
name,phone,email
John Doe,+919876543210,john@example.com
Jane Smith,+919876543211,jane@example.com
```

### 3. Create a Template
Navigate to **Templates** → Click **Create Template**

- Choose category (Marketing/Utility)
- Write message with variables: `{{1}}`, `{{2}}`, etc.
- Use **AI Suggest** button for ideas
- Submit for approval

### 4. Create a Campaign
Navigate to **Campaigns** → Click **Create Campaign**

**5-Step Process:**
1. Basic Info - Enter campaign name
2. Template - Select approved template
3. Audience - Choose contacts or upload Excel
4. Preview - Review all details
5. Schedule - Send now or schedule for later

### 5. Manage Approvals
Navigate to **Approvals** (requires permission)

- Review pending campaigns
- Approve or reject with comments
- Track approval history

### 6. View Reports
Navigate to **Reports**

- Filter by campaign and date range
- View interactive charts
- Export data to CSV

## Role-Based Access

### Testing Different Roles

To test different roles, you can modify the mock user in the login function. The roles are:

1. **Super Admin** - Full access
2. **Marketing Admin** - Marketing campaigns + approval
3. **HR Admin** - HR campaigns + approval
4. **HR Executive** - Campaign creation only
5. **Viewer** - Reports viewing only

## AI Assistant

Click the **AI Assistant** button (bottom right) to:
- Get template suggestions
- Check compliance guidelines
- Find best send times
- Get Excel upload help

**Important:** AI only suggests, it never auto-sends messages.

## Key Features

### Campaign Lifecycle
```
DRAFT → REVIEW → APPROVED → SCHEDULED → SENT → COMPLETED
```

### Permission System
- Actions are hidden if you lack permission
- Tooltips explain why buttons are disabled
- Role determines accessible features

### Compliance & Safety
- Only opted-in contacts receive messages
- Templates must be approved
- No free-text messaging allowed
- Approval workflow prevents unauthorized sends

## Common Tasks

### Upload Contacts from Excel
1. Prepare Excel with columns: name, phone, email
2. Click **Upload Excel** on Contacts page
3. Preview imported data
4. Click **Import** to add contacts

### Schedule a Campaign
1. Create campaign through 5-step wizard
2. Select "Schedule for Later" in Step 5
3. Choose date and time
4. Submit for approval

### Approve a Campaign
1. Go to **Approvals** page
2. Click **Review** on pending campaign
3. Add comment (optional)
4. Click **Approve** or **Reject**

## Development Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure Overview

```
src/
├── components/    # Reusable UI components
├── pages/        # Page components
├── layouts/      # Layout components
├── context/      # React Context (Auth, etc.)
├── services/     # API & mock data
├── utils/        # Helper functions
└── routes/       # Route configuration
```

## Need Help?

1. Check the README.md for detailed documentation
2. Review the mock data in `src/services/mockData.js`
3. Inspect component props in `src/components/`

## Production Deployment

1. Build the project: `npm run build`
2. Deploy the `dist` folder to your hosting service
3. Configure environment variables
4. Set up backend API endpoints

## Next Steps

- Integrate with real WhatsApp Cloud API
- Connect to backend database
- Set up user authentication system
- Configure real-time notifications
- Add webhook handlers for message status

---

**Happy Building!** 🚀
