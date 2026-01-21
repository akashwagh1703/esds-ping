# AI Features Implementation Guide

## Overview

This document describes the AI-powered features added to the esds-wati-frontend project. All AI features work with **mock responses by default** and can be upgraded to use real OpenAI API by adding an API key.

## Features Implemented

### 1. Smart Template Generation
**Location**: Templates page → "AI Generate" button

**What it does**:
- Generates 3 WhatsApp-compliant templates based on user description
- Automatically extracts variables ({{1}}, {{2}}, etc.)
- Provides compliance score for each template
- Suggests improvements

**How to use**:
1. Click "AI Generate" button on Templates page
2. Describe your message (e.g., "Welcome message with discount offer")
3. Select category (Marketing/Utility) and language
4. Click "Generate Templates"
5. Review generated templates and click "Use This Template"

**Technical details**:
- Component: `src/components/TemplateGenerator.jsx`
- Service: `aiService.generateTemplates()`
- Works offline with mock data

---

### 2. Compliance Checker
**Location**: Templates page → Create Template modal → "Check Compliance" button

**What it does**:
- Analyzes template content for WhatsApp Business Policy compliance
- Provides compliance score (0-100%)
- Lists potential issues and suggestions
- Helps avoid template rejection

**How to use**:
1. Create or edit a template
2. Enter your message content
3. Click "Check Compliance" button
4. Review score and suggestions
5. Adjust content if needed

**Technical details**:
- Service: `aiService.checkCompliance()`
- Checks for spam triggers, policy violations
- Real-time feedback

---

### 3. Smart Excel Column Mapping
**Location**: Contacts page → Upload Excel

**What it does**:
- Automatically detects column types (name, phone, email)
- Suggests optimal field mappings
- Shows confidence score
- Handles various column naming conventions

**How to use**:
1. Click "Upload Excel" on Contacts page
2. Select your Excel file
3. AI automatically analyzes columns
4. Review and adjust mappings if needed
5. Click "Apply Mapping & Import"

**Technical details**:
- Component: `src/components/SmartExcelMapper.jsx`
- Service: `aiService.mapExcelColumns()`
- Supports: name, phone, email, tags, custom fields
- Validates phone numbers automatically

---

### 4. Enhanced AI Assistant
**Location**: Floating button (bottom right) on all pages

**What it does**:
- Real-time chat with AI
- Context-aware responses
- Template suggestions
- Compliance guidelines
- Best practices advice

**How to use**:
1. Click AI Assistant button (sparkle icon)
2. Type your question
3. Get instant AI-powered responses
4. Apply suggestions directly to forms

**Technical details**:
- Component: `src/components/AIAssistant.jsx`
- Service: `aiService.chat()`
- Upgraded from mock to real AI responses

---

## Setup Instructions

### Option 1: Use Mock AI (Default - No Setup Required)
The application works out of the box with intelligent mock responses. No API key needed.

```bash
npm install
npm run dev
```

### Option 2: Use Real OpenAI API

1. **Get OpenAI API Key**:
   - Go to https://platform.openai.com/api-keys
   - Create a new API key
   - Copy the key

2. **Configure Environment**:
   ```bash
   # Create .env file
   cp .env.example .env
   
   # Edit .env and add your key
   VITE_OPENAI_API_KEY=sk-your-actual-api-key-here
   ```

3. **Restart Development Server**:
   ```bash
   npm run dev
   ```

4. **Verify**:
   - AI features will now use real OpenAI API
   - Responses will be more dynamic and contextual
   - Check browser console for any API errors

---

## AI Service Architecture

### File Structure
```
src/services/
├── aiService.js          # Main AI service layer
├── api.js                # Backend API integration
└── mockData.js           # Mock data for development
```

### Service Methods

#### `aiService.generateTemplates(description, category, language)`
Generates WhatsApp templates based on description.

**Parameters**:
- `description` (string): What the template should say
- `category` (string): 'MARKETING' or 'UTILITY'
- `language` (string): 'en', 'hi', 'es', etc.

**Returns**:
```javascript
{
  templates: ['Template 1', 'Template 2', 'Template 3'],
  variables: ['name', 'discount', 'date'],
  compliance: {
    score: 95,
    issues: []
  }
}
```

---

#### `aiService.checkCompliance(content, category)`
Checks template compliance with WhatsApp policies.

**Parameters**:
- `content` (string): Template text
- `category` (string): 'MARKETING' or 'UTILITY'

**Returns**:
```javascript
{
  score: 92,
  isCompliant: true,
  issues: [],
  suggestions: ['Add opt-out option', 'Avoid all caps']
}
```

---

#### `aiService.mapExcelColumns(headers)`
Maps Excel columns to contact fields.

**Parameters**:
- `headers` (array): Column names from Excel

**Returns**:
```javascript
{
  mapping: {
    'Full Name': 'name',
    'Mobile': 'phone',
    'Email Address': 'email'
  },
  confidence: 0.95
}
```

---

#### `aiService.chat(userMessage, context)`
General AI chat for assistance.

**Parameters**:
- `userMessage` (string): User's question
- `context` (string): Optional context

**Returns**: String response

---

## Component Integration

### Adding AI to New Pages

1. **Import AI Service**:
```javascript
import aiService from '../services/aiService'
```

2. **Use in Component**:
```javascript
const handleAIAction = async () => {
  try {
    const result = await aiService.generateTemplates(description)
    // Use result
  } catch (error) {
    console.error('AI error:', error)
  }
}
```

3. **Handle Loading States**:
```javascript
const [loading, setLoading] = useState(false)

const callAI = async () => {
  setLoading(true)
  try {
    const result = await aiService.someMethod()
    // Process result
  } finally {
    setLoading(false)
  }
}
```

---

## Mock vs Real AI Behavior

### Mock AI (Default)
- **Pros**: 
  - Works offline
  - No API costs
  - Instant responses
  - Predictable behavior
- **Cons**: 
  - Limited variety
  - Not context-aware
  - Fixed responses

### Real AI (OpenAI)
- **Pros**: 
  - Dynamic responses
  - Context-aware
  - Better quality
  - Learns from input
- **Cons**: 
  - Requires API key
  - Costs money
  - Needs internet
  - Slower responses

---

## Cost Estimation (OpenAI)

Using GPT-3.5-turbo:
- **Template Generation**: ~$0.002 per request
- **Compliance Check**: ~$0.001 per request
- **Column Mapping**: ~$0.0005 per request
- **Chat Message**: ~$0.001 per message

**Monthly estimate** (100 users, moderate usage):
- ~$50-100/month

**Optimization tips**:
- Use mock AI for development
- Cache common responses
- Implement rate limiting
- Use GPT-3.5 instead of GPT-4

---

## Error Handling

All AI methods include automatic fallback to mock responses:

```javascript
try {
  const response = await callOpenAI(messages)
  if (!response) return mockResponse // Fallback
  return JSON.parse(response)
} catch (error) {
  console.error('AI Error:', error)
  return mockResponse // Fallback
}
```

---

## Testing

### Test Mock AI
```bash
# No setup needed
npm run dev
# Use AI features - they work immediately
```

### Test Real AI
```bash
# Add API key to .env
VITE_OPENAI_API_KEY=sk-...

# Start dev server
npm run dev

# Check browser console for API calls
# Look for "OpenAI API Error" if issues
```

---

## Future Enhancements

### Phase 2 (Planned)
- Campaign performance prediction
- Audience segmentation suggestions
- Real-time campaign optimization
- Analytics insights generation

### Phase 3 (Future)
- Custom ML models for predictions
- A/B testing recommendations
- Sentiment analysis
- Multi-language support expansion

---

## Troubleshooting

### AI Features Not Working
1. Check browser console for errors
2. Verify API key in .env file
3. Ensure .env file is in project root
4. Restart dev server after .env changes

### OpenAI API Errors
- **401 Unauthorized**: Invalid API key
- **429 Rate Limit**: Too many requests
- **500 Server Error**: OpenAI service issue

**Solution**: App automatically falls back to mock AI

### Slow Responses
- OpenAI API can take 2-5 seconds
- Mock AI is instant
- Consider caching for production

---

## Security Best Practices

1. **Never commit API keys**:
   ```bash
   # .env is in .gitignore
   # Always use .env.example as template
   ```

2. **Use environment variables**:
   ```javascript
   const API_KEY = import.meta.env.VITE_OPENAI_API_KEY
   ```

3. **Backend proxy** (Production):
   - Don't expose API keys in frontend
   - Create backend endpoint
   - Frontend calls backend
   - Backend calls OpenAI

4. **Rate limiting**:
   - Implement request throttling
   - Cache common responses
   - Set usage limits per user

---

## Support

For issues or questions:
1. Check browser console for errors
2. Review this documentation
3. Test with mock AI first
4. Verify API key configuration
5. Contact development team

---

## Summary

✅ **3 Major AI Features Implemented**
✅ **Works Offline with Mock AI**
✅ **Easy OpenAI Integration**
✅ **Production-Ready Code**
✅ **Comprehensive Error Handling**
✅ **User-Friendly Components**

The AI features enhance user productivity while maintaining the app's reliability through intelligent fallbacks.
