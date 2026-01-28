# AI Integration Guide

## Overview
Your foster care data tracking application includes AI-powered insights using GPT-4o-mini from OpenAI. The system uses a secure backend API to protect your API credentials.

## Architecture

### Secure Backend Design
The application uses a **client-server architecture** for AI features:
- **Frontend**: React app running on port 5174
- **Backend**: Express server running on port 3001
- **Security**: API key is stored securely on the backend, never exposed to the browser

```
┌─────────────┐      HTTP Request      ┌─────────────┐      OpenAI API      ┌─────────────┐
│   Browser   │ ───────────────────> │   Backend   │ ──────────────────> │   OpenAI    │
│  (Frontend) │ <─────────────────── │   Server    │ <────────────────── │     API     │
└─────────────┘      AI Insights      └─────────────┘      Response        └─────────────┘
```

## Features

### AI-Generated Report Insights
The AI analyzes your monthly metrics and provides:
- **Executive Summary**: A brief overview of the month's data (2-3 sentences)
- **Key Findings**: 3-5 notable patterns or significant observations
- **Recommendations**: 2-4 practical suggestions for the organization
- **Trends & Concerns**: Analysis of trends or areas that need attention

## Getting Started

### 1. Start the Backend Server

```bash
cd server
npm run dev
```

The server will start on `http://localhost:3001`

### 2. Start the Frontend Application

```bash
npm run dev
```

The app will start on `http://localhost:5174`

### 3. Use AI Insights

1. Navigate to the **Reports** tab
2. Select a report month
3. Click **"AI Insights"** button (sparkles icon)
4. Wait 2-5 seconds for analysis
5. Review insights in the blue card above your report

## Technical Details

### Backend Server

**Location**: `/server/`

**Key Files**:
- `server.js` - Express server with AI endpoint
- `package.json` - Server dependencies
- `.env` - Secure API key storage

**API Endpoint**:
```
POST http://localhost:3001/api/generate-insights

Body:
{
  "metrics": { /* FosterCareMetrics object */ },
  "month": 1-12,
  "year": 2024
}

Response:
{
  "summary": "...",
  "keyFindings": ["...", "..."],
  "recommendations": ["...", "..."],
  "trends": "..."
}
```

### Frontend Integration

The frontend calls the backend API instead of directly contacting Claude:

```typescript
// src/lib/ai.ts
const response = await fetch(`${API_URL}/api/generate-insights`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ metrics, month, year })
});
```

### Environment Variables

**Frontend** (`.env`):
```bash
VITE_SUPABASE_URL=https://...
VITE_SUPABASE_ANON_KEY=...
VITE_API_URL=http://localhost:3001  # Backend server URL
```

**Backend** (`server/.env`):
```bash
OPENAI_API_KEY=sk-proj-...  # Your OpenAI API key (SECURE)
PORT=3001
```

### Model Configuration

- **Model**: GPT-4o-mini
- **Model ID**: `gpt-4o-mini`
- **Speed**: 2-5 seconds per analysis
- **Cost**: ~$0.001-0.002 per report (cheaper than Claude)
- **Max Tokens**: 1024 output tokens
- **Temperature**: 0.7 (balanced creativity)
- **JSON Mode**: Enabled for structured responses

### Organizational Context (Built-in)

The AI prompt includes Epworth Family Resources' organizational context to ensure insights align with your mission:

**Mission Focus:**
- Child safety, stability, long-term well-being
- Trauma-informed care
- Family-centered practice

**Permanency Approach:**
- Priority: Family reunification when appropriate
- Alternative: Permanent placements promoting stability

**Core Values:**
- Ethical practice & accountability
- Respect for child history
- Strength-based care
- Placement stability

**Output Tone:**
- Professional and neutral
- Suitable for public audiences, grant reviewers, internal stakeholders
- No confidential data, guarantees, or marketing hype
- Focus on data-driven, actionable insights

## Security Features

✅ **API Key Protection**
- API key stored only on backend server
- Never exposed in browser or frontend code
- Not included in client-side bundles

✅ **CORS Configuration**
- Backend configured with CORS middleware
- Restricts requests to authorized origins

✅ **Environment Separation**
- Separate `.env` files for frontend/backend
- Backend `.env` in `.gitignore`

✅ **No Client-Side SDK**
- Anthropic SDK only installed on backend
- Lighter frontend bundle

## Cost Estimation

GPT-4o-mini pricing:
- **Input**: $0.15 per million tokens
- **Output**: $0.60 per million tokens

Estimated costs:
- **Per Analysis**: $0.001-0.002 (about 50% cheaper than Claude)
- **100 Reports**: $0.10-0.20
- **1,000 Reports**: $1.00-2.00

## Privacy & Data

Your foster care data:
- Sent to backend server only when you click "AI Insights"
- Backend forwards to OpenAI API via secure HTTPS
- Data is not stored by OpenAI for training (Enterprise API policy)
- Not used for model training
- Processed only for your specific request

## Deployment

### Development
Both servers run locally:
- Frontend: `npm run dev` (port 5174)
- Backend: `cd server && npm run dev` (port 3001)

### Production

**Option 1: Single Server**
Deploy backend and serve frontend as static files from same server.

**Option 2: Separate Hosting**
- Frontend: Deploy to Vercel/Netlify/GitHub Pages
- Backend: Deploy to Heroku/Railway/DigitalOcean
- Update `VITE_API_URL` to production backend URL

**Important**: Update CORS settings in production to only allow your frontend domain.

## Troubleshooting

### Backend Server Won't Start

**Error**: "EADDRINUSE: address already in use"
```bash
# Kill the process using port 3001
lsof -ti:3001 | xargs kill -9
# Restart server
cd server && npm run dev
```

### Frontend Can't Connect to Backend

**Error**: "Failed to fetch" or "Network error"
- ✅ Ensure backend server is running (`http://localhost:3001`)
- ✅ Check `VITE_API_URL` in `.env`
- ✅ Restart frontend dev server after changing `.env`

### AI Insights Not Generating

**Error**: "Failed to generate AI insights"
- ✅ Verify OpenAI API key in `server/.env`
- ✅ Check OpenAI account has available credits
- ✅ Review backend server logs for errors

### CORS Errors

**Error**: "blocked by CORS policy"
- ✅ Backend has `cors` middleware installed
- ✅ Check backend console for request logs
- ✅ Verify frontend is calling correct backend URL

## Future Enhancements

Potential improvements:
1. **Rate Limiting**: Add request throttling to backend
2. **Caching**: Cache insights for same month/metrics
3. **Authentication**: Protect backend endpoint with auth
4. **Historical Analysis**: Compare multiple months
5. **Custom Questions**: Allow users to ask specific questions
6. **Insight History**: Store insights in database
7. **Export Integration**: Include insights in PDF/Excel
8. **WebSocket Updates**: Real-time streaming responses

## Support

**Backend Issues**:
- Check `server/` logs for error details
- Verify `.env` configuration

**API Issues**:
- OpenAI Documentation: https://platform.openai.com/docs
- API Status: https://status.openai.com
- Rate Limits: https://platform.openai.com/docs/guides/rate-limits

**Application Issues**:
- Browser console (Frontend errors)
- Terminal output (Backend errors)
- Network tab (API request/response)

## Why GPT-4o-mini?

**Best choice for this application because:**
- ✅ **Cost-effective**: 50% cheaper than Claude Haiku (~$0.001-0.002 per report)
- ✅ **Fast**: 2-5 second response times
- ✅ **Accurate**: Excellent at structured analysis and JSON formatting
- ✅ **JSON Mode**: Native support for guaranteed valid JSON responses
- ✅ **Reliable**: Consistent performance for data analysis tasks

**Alternative models** (if needed):
- **GPT-4o**: Better reasoning, but ~15x more expensive ($0.015-0.030 per report)
- **GPT-3.5-turbo**: Cheaper but less capable, may produce inconsistent results
