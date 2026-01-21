# WATI Design System

## Overview
This application now uses WATI's signature design language with a professional green color scheme, dark sidebar, and clean interface.

## Color Palette

### Primary Colors (Green)
```css
--wati-green: #00a86b          /* Main brand color */
--wati-green-dark: #008755      /* Darker shade for hover */
--wati-green-light: #26b584     /* Lighter shade for highlights */
```

### Tailwind Primary Scale
```css
primary-50: #e6f7f0
primary-100: #b3e6d4
primary-200: #80d4b8
primary-300: #4dc29c
primary-400: #26b584
primary-500: #00a86b  (Main)
primary-600: #009962
primary-700: #008755
primary-800: #007549
primary-900: #005533
```

### UI Colors
```css
--wati-sidebar: #1a1d29          /* Dark sidebar background */
--wati-sidebar-hover: #252935     /* Sidebar hover state */
--wati-background: #f5f7fa        /* Main background */
--wati-border: #e4e7eb            /* Border color */
--wati-text: #1f2937              /* Primary text */
--wati-text-light: #6b7280        /* Secondary text */
```

## Layout Components

### Sidebar (Dark Theme)
- **Background**: `bg-wati-sidebar` (#1a1d29)
- **Width**: 256px (w-64)
- **Logo**: Green rounded square with white icon
- **Navigation Items**:
  - Inactive: `text-gray-300`
  - Hover: `bg-wati-sidebar-hover text-white`
  - Active: `bg-wati-green text-white shadow-md`
- **User Profile**: Gradient green avatar

### Header
- **Background**: White
- **Border**: `border-wati-border`
- **Height**: 64px (h-16)
- **Shadow**: Subtle shadow-sm
- **Welcome Text**: Includes wave emoji 👋
- **User Button**: Shows avatar, name, and role

### Main Content Area
- **Background**: `bg-wati-background` (#f5f7fa)
- **Padding**: 32px (p-8)

## Component Styling

### Cards
- **Border Radius**: rounded-xl (12px)
- **Border**: `border-wati-border`
- **Shadow**: shadow-sm → shadow-md on hover
- **Transition**: All transitions 200ms
- **Title Color**: `text-wati-text`
- **Subtitle Color**: `text-wati-text-light`

### Buttons
- **Primary**: Green background with white text
  ```css
  bg-primary-600 hover:bg-primary-700
  ```
- **Border Radius**: rounded-lg (8px)
- **Shadow**: Subtle on primary buttons

### Badges
- **Success**: Green background (`bg-green-100 text-green-800`)
- **Warning**: Yellow background (`bg-yellow-100 text-yellow-800`)
- **Error**: Red background (`bg-red-100 text-red-800`)
- **Info**: Blue background (`bg-blue-100 text-blue-800`)
- **Shape**: Fully rounded (`rounded-full`)

### Inputs
- **Border**: `border-gray-300`
- **Focus**: Ring with primary-500 color
- **Border Radius**: rounded-lg (8px)

## Typography

### Font Family
- **Primary**: Inter (Google Fonts)
- **Fallback**: system-ui, sans-serif
- **Rendering**: Antialiased

### Font Weights
- **Regular**: 400
- **Medium**: 500
- **Semibold**: 600
- **Bold**: 700

### Text Sizes
- **Heading 1**: text-3xl (30px)
- **Heading 2**: text-2xl (24px)
- **Heading 3**: text-xl (20px)
- **Body**: text-sm (14px)
- **Small**: text-xs (12px)

## Spacing

### Consistent Padding
- **Cards**: p-6 (24px)
- **Page Content**: p-8 (32px)
- **Sidebar Items**: px-4 py-3 (16px/12px)

### Gaps
- **Navigation Items**: space-y-1 (4px)
- **Form Fields**: space-y-6 (24px)
- **Button Groups**: gap-3 (12px)

## Shadows

### Elevation Levels
```css
shadow-sm: Subtle (default cards)
shadow-md: Medium (hover states, active elements)
shadow-lg: Large (modals, dropdowns)
shadow-xl: Extra large (login card, sidebar)
```

## Border Radius

### Standard Sizes
```css
rounded-lg: 8px (buttons, inputs)
rounded-xl: 12px (cards)
rounded-2xl: 16px (login container, logo)
rounded-full: Full circle (badges, avatars)
```

## Transitions

### Duration
- **Default**: 200ms
- **Smooth**: transition-all duration-200

### Properties
- Colors: `transition-colors`
- All: `transition-all`
- Shadow: `transition-shadow`

## Icons

### Heroicons
- **Style**: Outline (24/outline)
- **Size**:
  - Navigation: h-5 w-5 (20px)
  - Header: h-6 w-6 (24px)
  - Logo: h-9 w-9 (36px)

## Accessibility

### Focus States
- All interactive elements have visible focus rings
- Ring color: `ring-primary-500`
- Ring width: `ring-2`

### Color Contrast
- All text meets WCAG AA standards
- Dark sidebar uses light text for contrast
- Green brand color is vibrant enough on white

## Responsive Design

### Breakpoints
```css
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
```

### Sidebar
- Fixed width on desktop
- Collapsible on mobile (future)

### Header
- Shows full user info on md+
- Shows only avatar on mobile

## Animation Guidelines

### Hover Effects
- Subtle color changes
- Smooth shadow transitions
- No movement or transforms

### Active States
- Background color change
- Shadow elevation
- No scale transforms

## Custom CSS Classes

### Utility Classes
```css
.scrollbar-hide  /* Hide scrollbar but keep functionality */
```

### Component Classes
```css
.wati-card              /* Card with WATI styling */
.wati-badge-success     /* Success badge */
.wati-badge-warning     /* Warning badge */
.wati-badge-error       /* Error badge */
.wati-badge-info        /* Info badge */
```

## Design Principles

### 1. Consistency
- Use predefined colors from palette
- Maintain consistent spacing
- Follow established patterns

### 2. Simplicity
- Clean, uncluttered interfaces
- Clear visual hierarchy
- Minimal decoration

### 3. Professional
- Enterprise-grade aesthetics
- Trustworthy green branding
- Polished interactions

### 4. Accessibility
- High contrast ratios
- Clear focus indicators
- Keyboard navigation support

## Usage Examples

### Creating a Card
```jsx
<Card title="Campaign Stats" subtitle="Last 7 days">
  <div className="space-y-4">
    {/* Card content */}
  </div>
</Card>
```

### Navigation Link (Active State)
```jsx
<NavLink
  to="/campaigns"
  className={({ isActive }) =>
    clsx(
      'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all',
      isActive
        ? 'bg-wati-green text-white shadow-md'
        : 'text-gray-300 hover:bg-wati-sidebar-hover'
    )
  }
>
  <MegaphoneIcon className="mr-3 h-5 w-5" />
  Campaigns
</NavLink>
```

### Status Badge
```jsx
<Badge variant={status}>
  {status}
</Badge>
```

## Brand Identity

### Logo Usage
- Icon: ChatBubbleLeftRightIcon
- Background: Gradient from wati-green to wati-green-dark
- Shape: Rounded square (rounded-lg or rounded-2xl)
- Size: Varies by context (h-9 w-9 for sidebar, h-16 w-16 for login)

### Name
- Full: "WATI Platform"
- Tagline: "WhatsApp Communication Hub"

---

**Status**: ✅ Complete WATI Design System Implementation
**Version**: 2.0.0
**Updated**: December 2024
