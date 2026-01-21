# AI Features Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     ESDS-WATI Frontend                          │
│                   (React + Vite + Tailwind)                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      AI Service Layer                           │
│                    (src/services/aiService.js)                  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  • generateTemplates()                                   │  │
│  │  • checkCompliance()                                     │  │
│  │  • mapExcelColumns()                                     │  │
│  │  • suggestSegments()                                     │  │
│  │  • predictCampaignPerformance()                          │  │
│  │  • chat()                                                │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    ▼                   ▼
        ┌───────────────────┐   ┌──────────────────┐
        │   Mock AI         │   │   OpenAI API     │
        │   (Default)       │   │   (Optional)     │
        │                   │   │                  │
        │ • Instant         │   │ • Dynamic        │
        │ • Free            │   │ • Contextual     │
        │ • Offline         │   │ • $0.001/req     │
        └───────────────────┘   └──────────────────┘
```

---

## Component Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Pages Layer                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Templates.jsx                    Contacts.jsx                  │
│  ├─ AI Generate Button            ├─ Upload Excel              │
│  ├─ Check Compliance              └─ Smart Mapper              │
│  └─ Template Form                                               │
│                                                                 │
│  All Pages                                                      │
│  └─ AI Assistant (Floating)                                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Components Layer                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────┐  ┌──────────────────────┐            │
│  │ TemplateGenerator    │  │ SmartExcelMapper     │            │
│  │                      │  │                      │            │
│  │ • Modal UI           │  │ • Column Detection   │            │
│  │ • Form Inputs        │  │ • Mapping UI         │            │
│  │ • Template Display   │  │ • Preview Table      │            │
│  │ • Compliance Score   │  │ • Confidence Score   │            │
│  └──────────────────────┘  └──────────────────────┘            │
│                                                                 │
│  ┌──────────────────────────────────────────────┐              │
│  │ AIAssistant (Enhanced)                       │              │
│  │                                              │              │
│  │ • Chat Interface                             │              │
│  │ • Real AI Integration                        │              │
│  │ • Typing Indicators                          │              │
│  │ • Suggestion Application                     │              │
│  └──────────────────────────────────────────────┘              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       Services Layer                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  aiService.js                                                   │
│  ├─ API Key Management                                          │
│  ├─ OpenAI Integration                                          │
│  ├─ Mock Fallbacks                                              │
│  ├─ Error Handling                                              │
│  └─ Response Parsing                                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

### Template Generation Flow

```
User Input
    │
    ▼
Templates Page
    │
    ├─ Click "AI Generate"
    │
    ▼
TemplateGenerator Component
    │
    ├─ Collect: description, category, language
    │
    ▼
aiService.generateTemplates()
    │
    ├─ Check: API key exists?
    │
    ├─ YES ──▶ Call OpenAI API ──▶ Parse Response
    │                                    │
    ├─ NO ───▶ Use Mock AI ──────────────┘
    │
    ▼
Return: {templates, variables, compliance}
    │
    ▼
Display in UI
    │
    ├─ Show 3 templates
    ├─ Show compliance scores
    └─ "Use This Template" buttons
    │
    ▼
User Clicks "Use"
    │
    ▼
Template Applied to Form
```

---

### Excel Mapping Flow

```
User Action
    │
    ▼
Upload Excel File
    │
    ├─ Read with XLSX library
    │
    ▼
Extract Headers & Data
    │
    ▼
SmartExcelMapper Component
    │
    ├─ Pass headers to AI
    │
    ▼
aiService.mapExcelColumns()
    │
    ├─ Analyze column names
    ├─ Detect patterns
    │
    ├─ API Key? ──▶ OpenAI ──▶ Smart Mapping
    │                              │
    ├─ No Key? ──▶ Mock AI ────────┘
    │
    ▼
Return: {mapping, confidence}
    │
    ▼
Display Mapping UI
    │
    ├─ Show suggested mappings
    ├─ Show confidence score
    ├─ Allow manual adjustments
    └─ Preview data
    │
    ▼
User Confirms
    │
    ▼
Import Contacts with Mapping
```

---

## Error Handling Flow

```
AI Request
    │
    ▼
Try OpenAI API
    │
    ├─ Success? ──▶ Return Response
    │
    ├─ Error?
    │   ├─ 401 Unauthorized ──▶ Invalid API Key
    │   ├─ 429 Rate Limit ────▶ Too Many Requests
    │   ├─ 500 Server Error ──▶ OpenAI Down
    │   └─ Network Error ─────▶ No Internet
    │
    ▼
Automatic Fallback
    │
    ├─ Log Error (console)
    ├─ Use Mock Response
    └─ Continue Normally
    │
    ▼
User Sees Result
(No interruption)
```

---

## Configuration Flow

```
Application Start
    │
    ▼
Load Environment Variables
    │
    ├─ Check: VITE_OPENAI_API_KEY
    │
    ├─ Found? ──▶ useMockAI = false ──▶ Use Real AI
    │
    ├─ Not Found? ──▶ useMockAI = true ──▶ Use Mock AI
    │
    ▼
Initialize aiService
    │
    ├─ Set API configuration
    ├─ Prepare mock responses
    └─ Ready to serve requests
    │
    ▼
Application Ready
```

---

## Integration Points

```
┌─────────────────────────────────────────────────────────────────┐
│                    Existing Application                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Templates Page                                                 │
│  ├─ Existing: Create, List, Edit                                │
│  └─ NEW: AI Generate, Check Compliance                          │
│                                                                 │
│  Contacts Page                                                  │
│  ├─ Existing: Add, List, Upload                                 │
│  └─ NEW: Smart Excel Mapper                                     │
│                                                                 │
│  All Pages                                                      │
│  ├─ Existing: Navigation, Auth                                  │
│  └─ NEW: AI Assistant (Enhanced)                                │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Deployment Architecture

```
Development Environment
    │
    ├─ Mock AI (Default)
    ├─ Fast responses
    └─ No costs
    │
    ▼
Staging Environment
    │
    ├─ Real AI (Optional)
    ├─ Test with OpenAI
    └─ Monitor costs
    │
    ▼
Production Environment
    │
    ├─ Option 1: Mock AI
    │   └─ Free, Fast, Reliable
    │
    ├─ Option 2: Real AI (Frontend)
    │   └─ API key in .env
    │
    └─ Option 3: Real AI (Backend Proxy)
        ├─ Frontend → Backend
        ├─ Backend → OpenAI
        └─ More secure, better control
```

---

## Security Architecture

```
Frontend (Browser)
    │
    ├─ API Key in .env (Development)
    │   ├─ Not committed to git
    │   └─ Only in local environment
    │
    ▼
Production (Recommended)
    │
    ├─ Frontend → Backend API
    │   └─ No API key exposed
    │
    ├─ Backend → OpenAI
    │   ├─ API key in server env
    │   ├─ Rate limiting
    │   ├─ Usage monitoring
    │   └─ Cost controls
    │
    ▼
OpenAI API
```

---

## Performance Architecture

```
User Request
    │
    ├─ Mock AI Path (Default)
    │   ├─ Response Time: <100ms
    │   ├─ No network calls
    │   └─ Instant feedback
    │
    └─ Real AI Path (Optional)
        ├─ Response Time: 2-5 seconds
        ├─ Network call to OpenAI
        ├─ JSON parsing
        └─ Fallback to mock on error
```

---

## Scalability Architecture

```
Current (Phase 1)
    │
    ├─ 4 AI Features
    ├─ 6 Service Methods
    └─ Mock + Real AI
    │
    ▼
Phase 2 (Ready)
    │
    ├─ Campaign Prediction
    ├─ Audience Segmentation
    ├─ Real-time Optimization
    └─ Analytics Insights
    │
    ▼
Phase 3 (Future)
    │
    ├─ Custom ML Models
    ├─ Advanced Analytics
    ├─ Multi-language Support
    └─ A/B Testing
```

---

## Technology Stack

```
┌─────────────────────────────────────────────────────────────────┐
│                      Frontend Stack                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  React 18.2.0          ──▶  UI Framework                        │
│  Vite 5.1.0            ──▶  Build Tool                          │
│  Tailwind CSS 3.4.1    ──▶  Styling                             │
│  Axios 1.13.2          ──▶  HTTP Client                         │
│  XLSX 0.18.5           ──▶  Excel Processing                    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       AI Stack                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  OpenAI GPT-3.5-turbo  ──▶  Language Model (Optional)          │
│  Custom Mock AI        ──▶  Fallback System (Default)          │
│  Axios                 ──▶  API Communication                   │
│  JSON Parsing          ──▶  Response Processing                 │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Summary

**Architecture Highlights**:
- ✅ Clean separation of concerns
- ✅ Service layer abstraction
- ✅ Automatic fallbacks
- ✅ Error resilience
- ✅ Scalable design
- ✅ Production ready

**Key Principles**:
- **Reliability**: Always works (mock fallback)
- **Flexibility**: Easy to upgrade (env variable)
- **Security**: No keys in code
- **Performance**: Fast responses (mock is instant)
- **Maintainability**: Clean architecture
- **Scalability**: Ready for Phase 2

**Status**: ✅ Production Ready
