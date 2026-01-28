import type { FosterCareMetrics } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002';

export interface AIInsights {
  summary: string;
  keyFindings: string[];
  recommendations: string[];
  trends: string;
}

export async function generateReportInsights(
  metrics: FosterCareMetrics,
  month: number,
  year: number
): Promise<AIInsights> {
  try {
    const response = await fetch(`${API_URL}/api/generate-insights`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        metrics,
        month,
        year,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to generate insights');
    }

    const insights = await response.json();
    return insights;
  } catch (error) {
    console.error('Error generating AI insights:', error);
    throw new Error(
      error instanceof Error
        ? error.message
        : 'Failed to generate AI insights. Please ensure the backend server is running.'
    );
  }
}
