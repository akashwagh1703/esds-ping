# WhatsApp Communication Platform

A production-ready internal enterprise SaaS application for HR, Marketing, and Admin teams to send WhatsApp template-based broadcast messages with role-based access control, approval workflows, and AI assistance.

## Features

### Core Modules

1. **Authentication & User Management**
   - Secure login/logout
   - User list with role assignment
   - Enable/disable users
   - Role-based permissions

2. **Role & Permission (RBAC)**
   - Super Admin
   - Marketing Admin
   - HR Admin
   - HR Executive
   - Viewer
   - Granular permissions for campaigns, templates, users, and reports

3. **Contact & Consent Management**
   - Contact list with opt-in/opt-out status
   - Consent source tracking
   - Excel upload for bulk contact import
   - Automatic phone number validation

4. **Template Management**
   - WhatsApp template creation and management
   - Template categories (Marketing/Utility)
   - Multi-language support
   - AI-assisted template suggestions
   - Template approval workflow

5. **Campaign Management**
   - 5-step campaign creation wizard
   - Template selection
   - Audience selection (all contacts or custom upload)
   - Campaign preview
   - Scheduling options
   - Campaign lifecycle tracking

6. **Excel Upload & Audience Selection**
   - Drag & drop Excel upload
   - Automatic column mapping
   - Phone number validation
   - Duplicate removal
   - Recipient count preview

7. **AI Assistant**
   - Template content suggestions
   - Compliance risk checking
   - Send time recommendations
   - Excel column mapping assistance

8. **Approval Workflow**
   - Multi-level approval system
   - Approval timeline visualization
   - Comments on approval/rejection
   - Full audit trail

9. **Reports & Analytics**
   - Campaign performance metrics
   - Delivery and read rates
   - Interactive charts and graphs
   - CSV export functionality

## Tech Stack

- **Frontend Framework**: React 18
- **Build Tool**: Vite
- **Language**: JavaScript (No TypeScript)
- **Styling**: Tailwind CSS
- **UI Components**: Headless UI
- **Routing**: React Router DOM v6
- **Forms**: React Hook Form
- **HTTP Client**: Axios
- **Charts**: Recharts
- **Icons**: Heroicons
- **Excel**: xlsx

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd esds-wati-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will open at `http://localhost:3000`

### Demo Credentials

For testing purposes, you can use any email and password combination. The mock authentication accepts all credentials.

**Example:**
- Email: admin@company.com
- Password: any password

## Project Structure

```
src/
├── assets/              # Static assets
├── components/          # Reusable UI components
│   ├── Badge.jsx
│   ├── Button.jsx
│   ├── Card.jsx
│   ├── EmptyState.jsx
│   ├── Input.jsx
│   ├── Modal.jsx
│   ├── Select.jsx
│   ├── Skeleton.jsx
│   ├── Stepper.jsx
│   ├── Table.jsx
│   └── Toast.jsx
├── context/             # React Context providers
│   └── AuthContext.jsx
├── layouts/             # Layout components
│   ├── Header.jsx
│   ├── MainLayout.jsx
│   └── Sidebar.jsx
├── pages/               # Page components
│   ├── Approvals.jsx
│   ├── Campaigns.jsx
│   ├── Contacts.jsx
│   ├── CreateCampaign.jsx
│   ├── Dashboard.jsx
│   ├── Login.jsx
│   ├── Reports.jsx
│   ├── Templates.jsx
│   └── Users.jsx
├── routes/              # Route configuration
│   └── index.jsx
├── services/            # API and data services
│   ├── api.js
│   └── mockData.js
├── utils/               # Utility functions
│   └── helpers.js
├── App.jsx              # Main App component
├── index.css            # Global styles
└── main.jsx             # Application entry point
```

## Role-Based Permissions

### Super Admin
- Full access to all features
- User management
- All campaign operations
- Template management
- Approval rights
- Reports access
- AI assistance

### Marketing Admin
- Campaign creation and management
- Campaign approval
- Template management
- Reports access
- AI assistance

### HR Admin
- Campaign creation and management
- Campaign approval
- Template management
- Reports access
- AI assistance

### HR Executive
- Campaign creation
- Reports viewing
- AI assistance

### Viewer
- Reports viewing only

## Building for Production

```bash
npm run build
```

This will create an optimized production build in the `dist` folder.

## Preview Production Build

```bash
npm run preview
```

## Key Features Implementation

### Campaign Creation Workflow

1. **Basic Info**: Enter campaign name and description
2. **Template Selection**: Choose from approved WhatsApp templates
3. **Audience Selection**: Select all contacts or upload custom list
4. **Preview**: Review all campaign details
5. **Schedule**: Choose to send now or schedule for later

### Approval System

- Campaigns created by users without send permission require approval
- Approvers can review, approve, or reject with comments
- Full audit trail with timestamps and approver names

### Contact Management

- Import contacts via Excel upload
- Automatic phone number validation (+91XXXXXXXXXX format)
- Opt-in/opt-out status tracking
- Consent source documentation

### AI Assistance

- Template content suggestions
- Only provides recommendations, never auto-sends
- Clear "Apply suggestion" buttons
- Disclaimer text for user awareness

## Design Principles

- **Clean & Professional**: Enterprise SaaS aesthetic
- **User-Friendly**: Intuitive navigation, clear labels
- **Permission-Based UI**: Actions hidden if user lacks permission
- **Responsive**: Desktop-first design, mobile-compatible
- **Performance**: Optimized bundle, lazy loading, memoization

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Proprietary - Internal Use Only

## Support

For issues or questions, contact the development team.
