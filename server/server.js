import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// AI insights endpoint
app.post('/api/generate-insights', async (req, res) => {
  try {
    const { metrics, month, year } = req.body;

    if (!metrics || month === undefined || !year) {
      return res.status(400).json({
        error: 'Missing required fields: metrics, month, and year are required',
      });
    }

    const isYearly = month === 0;
    const periodLabel = isYearly
      ? `${year}`
      : new Date(year, month - 1).toLocaleString('default', { month: 'long' }) + ' ' + year;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an expert data analyst for Epworth Family Resources, specializing in foster care programs.

ORGANIZATIONAL CONTEXT:
- Organization: Epworth Family Resources
- Program: Foster Care with licensed foster homes
- Mission Focus: Child safety, stability, long-term well-being, trauma-informed care, family-centered practice
- Permanency Priority: Family reunification when appropriate, with alternative permanent placements promoting stability
- Core Values: Ethical practice, accountability, respect for child history, strength-based care, placement stability

ADMINISTRATIVE PROCEDURES:
- Documentation must be completed in a timely manner (not after two weeks)
- Timesheets/invoices due every Saturday or latest Sunday for PayCheck Flex processing
- Staff documentation is critical for completing accurate monthly reports
- Delays in documentation impact the entire reporting and compliance process

OUTPUT REQUIREMENTS:
- Tone: Professional and neutral (for public, grant reviewers, internal stakeholders)
- No confidential data, no guarantees or outcome promises, no marketing hype
- Focus on patterns, trends, and data-driven recommendations
- Emphasize trauma-informed and strength-based approaches
- Consider documentation completeness when noting data quality or gaps

Provide insights in valid JSON format only, with no additional text.`,
        },
        {
          role: 'user',
          content: `Analyze this foster care data for Epworth Family Resources for ${isYearly ? 'the year' : ''} ${periodLabel}.

${isYearly ? 'This is an ANNUAL REPORT covering January through December.' : 'This is a MONTHLY REPORT.'}

METRICS:
- Female children 5 & under: ${metrics.femaleChildren5Under}
- Male children 5 & under: ${metrics.maleChildren5Under}
- Female children 6-12: ${metrics.femaleChildren6to12}
- Male children 6-12: ${metrics.maleChildren6to12}
- Female children 13-19: ${metrics.femaleChildren13to19}
- Male children 13-19: ${metrics.maleChildren13to19}
- Total children: ${metrics.totalChildren}
- Foster mothers with young children: ${metrics.fosterMothersWithYoungChildren}
- Women 19+: ${metrics.women19Plus}
- Single mother head of household: ${metrics.singleMotherHeadOfHousehold}
- Single father head of household: ${metrics.singleFatherHeadOfHousehold}
- People below poverty level: ${metrics.peopleBelowPovertyLevel}
- Total adults: ${metrics.totalAdults}
- Relative homes supported: ${metrics.relativeHomesSupported}
- Kinship homes supported: ${metrics.kinshipHomesSupported}
- Foster homes supported: ${metrics.fosterHomesSupported}
- Total foster families: ${metrics.totalFosterFamilies}
- Adoptions: ${metrics.adoptions}
- Guardianships: ${metrics.guardianships}
- Reunifications: ${metrics.reunifications}

Provide professional analysis with:
1. Executive summary (${isYearly ? '3-4' : '2-3'} sentences highlighting key outcomes aligned with mission)
2. ${isYearly ? '5-7' : '3-5'} key findings (focus on child safety, stability, permanency progress${isYearly ? ', year-over-year trends' : ''})
3. ${isYearly ? '4-6' : '2-4'} actionable recommendations (trauma-informed, strength-based, ethical)
4. Trends or areas for continued focus (emphasize stability and well-being${isYearly ? ', annual patterns, and strategic planning for next year' : ''})

Respond ONLY with valid JSON in this exact format:
{
  "summary": "string",
  "keyFindings": ["string", "string", "string"],
  "recommendations": ["string", "string"],
  "trends": "string"
}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 1024,
      response_format: { type: 'json_object' },
    });

    const responseText = completion.choices[0].message.content;
    if (responseText) {
      const insights = JSON.parse(responseText);
      return res.json(insights);
    }

    // Fallback if parsing fails
    return res.json({
      summary: 'Unable to generate insights at this time.',
      keyFindings: [],
      recommendations: [],
      trends: '',
    });
  } catch (error) {
    console.error('Error generating AI insights:', error);
    res.status(500).json({
      error: 'Failed to generate AI insights',
      message: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 AI insights endpoint: POST http://localhost:${PORT}/api/generate-insights`);
});
