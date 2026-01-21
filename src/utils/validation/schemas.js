import * as yup from 'yup'

// Common validation patterns
const phoneRegex = /^\+?[1-9]\d{1,14}$/
const urlRegex = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/

// Auth Schemas
export const loginSchema = yup.object({
  email: yup
    .string()
    .email('Invalid email address')
    .required('Email is required'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
})

export const registerSchema = yup.object({
  name: yup
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must not exceed 50 characters')
    .required('Name is required'),
  email: yup
    .string()
    .email('Invalid email address')
    .required('Email is required'),
  password: yup
    .string()
    .min(8, 'Password must be at least 8 characters')
    .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
    .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .matches(/[0-9]/, 'Password must contain at least one number')
    .required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
  role: yup
    .string()
    .oneOf(['Super Admin', 'Marketing Admin', 'HR Admin', 'HR Executive', 'Viewer'])
    .required('Role is required'),
})

export const forgotPasswordSchema = yup.object({
  email: yup
    .string()
    .email('Invalid email address')
    .required('Email is required'),
})

export const resetPasswordSchema = yup.object({
  password: yup
    .string()
    .min(8, 'Password must be at least 8 characters')
    .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
    .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .matches(/[0-9]/, 'Password must contain at least one number')
    .required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
})

// Contact Schemas
export const contactSchema = yup.object({
  name: yup
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters')
    .required('Name is required'),
  phone: yup
    .string()
    .matches(phoneRegex, 'Invalid phone number format (use international format, e.g., +919876543210)')
    .required('Phone number is required'),
  email: yup
    .string()
    .email('Invalid email address')
    .nullable(),
  tags: yup
    .array()
    .of(yup.string())
    .nullable(),
  customFields: yup
    .object()
    .nullable(),
})

// Template Schemas
export const templateSchema = yup.object({
  name: yup
    .string()
    .min(3, 'Name must be at least 3 characters')
    .max(100, 'Name must not exceed 100 characters')
    .required('Template name is required'),
  category: yup
    .string()
    .oneOf(['MARKETING', 'UTILITY', 'AUTHENTICATION'])
    .required('Category is required'),
  language: yup
    .string()
    .default('en')
    .required('Language is required'),
  header: yup
    .string()
    .max(60, 'Header must not exceed 60 characters')
    .nullable(),
  body: yup
    .string()
    .min(1, 'Body is required')
    .max(1024, 'Body must not exceed 1024 characters')
    .required('Template body is required'),
  footer: yup
    .string()
    .max(60, 'Footer must not exceed 60 characters')
    .nullable(),
  buttons: yup
    .array()
    .of(
      yup.object({
        type: yup.string().oneOf(['QUICK_REPLY', 'URL', 'PHONE_NUMBER']).required(),
        text: yup.string().max(20, 'Button text must not exceed 20 characters').required(),
        url: yup.string().when('type', {
          is: 'URL',
          then: (schema) => schema.matches(urlRegex, 'Invalid URL format').required('URL is required'),
        }),
        phoneNumber: yup.string().when('type', {
          is: 'PHONE_NUMBER',
          then: (schema) => schema.matches(phoneRegex, 'Invalid phone number').required('Phone number is required'),
        }),
      })
    )
    .max(3, 'Maximum 3 buttons allowed')
    .nullable(),
})

// Campaign Schemas
export const campaignSchema = yup.object({
  name: yup
    .string()
    .min(3, 'Name must be at least 3 characters')
    .max(100, 'Name must not exceed 100 characters')
    .required('Campaign name is required'),
  templateId: yup
    .string()
    .required('Template is required'),
  targetAudience: yup
    .string()
    .oneOf(['all', 'custom', 'excel'])
    .required('Target audience is required'),
  contactIds: yup
    .array()
    .of(yup.string())
    .when('targetAudience', {
      is: 'custom',
      then: (schema) => schema.min(1, 'Select at least one contact').required(),
    }),
  scheduleType: yup
    .string()
    .oneOf(['now', 'scheduled'])
    .required('Schedule type is required'),
  scheduledDate: yup
    .date()
    .when('scheduleType', {
      is: 'scheduled',
      then: (schema) => schema.min(new Date(), 'Schedule date must be in the future').required('Schedule date is required'),
    })
    .nullable(),
})

// Message Schemas
export const sendMessageSchema = yup.object({
  recipients: yup
    .array()
    .of(yup.string().matches(phoneRegex, 'Invalid phone number format'))
    .min(1, 'At least one recipient is required')
    .required('Recipients are required'),
  message: yup
    .string()
    .min(1, 'Message is required')
    .max(4096, 'Message must not exceed 4096 characters')
    .required('Message is required'),
})

export const sendMediaSchema = yup.object({
  recipients: yup
    .array()
    .of(yup.string().matches(phoneRegex, 'Invalid phone number format'))
    .min(1, 'At least one recipient is required')
    .required('Recipients are required'),
  caption: yup
    .string()
    .max(1024, 'Caption must not exceed 1024 characters')
    .nullable(),
  mediaUrl: yup
    .string()
    .matches(urlRegex, 'Invalid URL format')
    .nullable(),
})

// Profile Schemas
export const profileUpdateSchema = yup.object({
  name: yup
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must not exceed 50 characters')
    .required('Name is required'),
  email: yup
    .string()
    .email('Invalid email address')
    .required('Email is required'),
  phone: yup
    .string()
    .matches(phoneRegex, 'Invalid phone number format')
    .nullable(),
  department: yup
    .string()
    .max(50, 'Department must not exceed 50 characters')
    .nullable(),
})

export const changePasswordSchema = yup.object({
  currentPassword: yup
    .string()
    .required('Current password is required'),
  newPassword: yup
    .string()
    .min(8, 'Password must be at least 8 characters')
    .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
    .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .matches(/[0-9]/, 'Password must contain at least one number'
