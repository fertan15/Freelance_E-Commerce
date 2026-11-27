import { env } from '../config/env.js';
import { getGeminiClient } from '../config/gemini.js';
import { gigRepository } from '../repositories/gig.repository.js';
import { jobRepository } from '../repositories/job.repository.js';
import { reviewRepository } from '../repositories/review.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { AppError } from '../utils/AppError.js';

/**
 * Invokes Gemini and parses a JSON response reliably.
 * @param {string} prompt
 * @returns {Promise<any>}
 */
const generateJsonFromGemini = async (prompt) => {
  const ai = getGeminiClient();

  try {
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.4,
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new AppError('Gemini returned an empty response.', 502);
    }

    // Strip accidental markdown code fences if returned
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    return JSON.parse(cleaned);
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(`Gemini AI request failed: ${err.message}`, 502);
  }
};

export const aiService = {
  /**
   * Helps a Freelancer turn short skill bullet points into a structured Gig listing draft.
   * @param {{ skills: string[]|string, targetAudience?: string, notes?: string }} input
   * @returns {Promise<Object>}
   */
  async generateGig({ skills, targetAudience, notes }) {
    const skillText = Array.isArray(skills) ? skills.join(', ') : skills;

    const prompt = `You are a freelance marketplace copywriter and pricing strategist.
Convert the following freelancer skills into a structured freelance Gig listing in valid JSON.

Skills: ${skillText}
Target audience: ${targetAudience || 'Startups and SMBs'}
Additional notes: ${notes || 'None'}

Return ONLY a JSON object with this exact schema:
{
  "title": "I will ... (concise, compelling gig title under 100 chars)",
  "description": "Clear multi-sentence service description covering deliverables and tech quality.",
  "category": "One broad marketplace category (e.g., Backend Development, Frontend Development, Cloud & DevOps, AI & Machine Learning, UI/UX Design)",
  "tags": ["lowercase-tag-1", "lowercase-tag-2", "lowercase-tag-3", "lowercase-tag-4"],
  "suggestedPricing": {
    "basic": 150,
    "standard": 350,
    "premium": 700
  }
}
Ensure basic <= standard <= premium as positive numbers in USD.`;

    return generateJsonFromGemini(prompt);
  },

  /**
   * Helps a Client turn a rough project idea into a structured JobRequest brief.
   * @param {{ idea: string, budgetHint?: string, timelineHint?: string }} input
   * @returns {Promise<Object>}
   */
  async generateJobBrief({ idea, budgetHint, timelineHint }) {
    const prompt = `You are a senior technical project scoping assistant on a freelance marketplace.
Turn this rough client idea into a structured JobRequest brief in valid JSON.

Project idea: ${idea}
Budget hint: ${budgetHint || 'Not specified'}
Timeline hint: ${timelineHint || 'Not specified'}

Return ONLY a JSON object with this exact schema:
{
  "title": "Clear project title under 100 chars",
  "description": "Detailed scope of work, key deliverables, and acceptance expectations.",
  "category": "One broad marketplace category (e.g., Backend Development, Frontend Development, Cloud & DevOps, AI & Machine Learning, UI/UX Design)",
  "requiredSkills": ["Skill1", "Skill2", "Skill3"],
  "suggestedBudgetMin": 300,
  "suggestedBudgetMax": 750,
  "suggestedDeadlineDays": 7
}
Ensure suggestedBudgetMax >= suggestedBudgetMin and suggestedDeadlineDays is a positive integer.`;

    return generateJsonFromGemini(prompt);
  },

  /**
   * Uses Gemini reasoning over database records to recommend top matching Gigs for a JobRequest
   * OR top matching OPEN JobRequests for a Freelancer.
   * @param {{ jobRequestId?: string, freelancerId?: string, limit?: number }} input
   * @returns {Promise<Object>}
   */
  async matchRecommendations({ jobRequestId, freelancerId, limit = 5 }) {
    if (jobRequestId) {
      const job = await jobRepository.findById(jobRequestId);
      if (!job) {
        throw new AppError('Job request not found.', 404);
      }

      const candidateGigs = await gigRepository.findActiveForMatching(25);
      if (candidateGigs.length === 0) {
        return { mode: 'job_to_gigs', target: job, recommendations: [] };
      }

      const condensedGigs = candidateGigs.map((g) => ({
        id: g.id,
        title: g.title,
        category: g.category,
        tags: g.tags,
        priceBasic: g.priceBasic,
        priceStandard: g.priceStandard,
        deliveryDays: g.deliveryDays,
        freelancerName: g.freelancer.name,
        freelancerRating: g.freelancer.ratingAvg,
        freelancerSkills: g.freelancer.skills,
      }));

      const prompt = `You are a two-sided freelance marketplace matching engine.
Rank the top ${limit} active Gigs that best match this Client Job Request.

Job Request:
${JSON.stringify({
  id: job.id,
  title: job.title,
  description: job.description,
  category: job.category,
  requiredSkills: job.requiredSkills,
  budgetMin: job.budgetMin,
  budgetMax: job.budgetMax,
  deadlineDays: job.deadlineDays,
})}

Candidate Active Gigs:
${JSON.stringify(condensedGigs)}

Return ONLY a JSON object with this schema:
{
  "matches": [
    {
      "id": "<exact gig id from candidates>",
      "matchScore": 92,
      "reason": "Concise 1-2 sentence explanation of skill, budget, and timeline fit."
    }
  ]
}`;

      const result = await generateJsonFromGemini(prompt);
      const gigById = new Map(candidateGigs.map((g) => [g.id, g]));
      const recommendations = (result.matches || [])
        .filter((m) => gigById.has(m.id))
        .slice(0, limit)
        .map((m) => ({
          matchScore: m.matchScore,
          reason: m.reason,
          gig: gigById.get(m.id),
        }));

      return {
        mode: 'job_to_gigs',
        target: job,
        recommendations,
      };
    }

    // Freelancer -> OPEN JobRequests
    const freelancer = await userRepository.findById(freelancerId);
    if (!freelancer || freelancer.role !== 'FREELANCER') {
      throw new AppError('Freelancer not found.', 404);
    }

    const openJobs = await jobRepository.findOpenForMatching(25);
    if (openJobs.length === 0) {
      return { mode: 'freelancer_to_jobs', target: freelancer, recommendations: [] };
    }

    const condensedJobs = openJobs.map((j) => ({
      id: j.id,
      title: j.title,
      category: j.category,
      requiredSkills: j.requiredSkills,
      budgetMin: j.budgetMin,
      budgetMax: j.budgetMax,
      deadlineDays: j.deadlineDays,
    }));

    const prompt = `You are a two-sided freelance marketplace matching engine.
Rank the top ${limit} OPEN Job Requests that best fit this Freelancer profile.

Freelancer:
${JSON.stringify({
  id: freelancer.id,
  name: freelancer.name,
  bio: freelancer.bio,
  skills: freelancer.skills,
  ratingAvg: freelancer.ratingAvg,
})}

Candidate Open Job Requests:
${JSON.stringify(condensedJobs)}

Return ONLY a JSON object with this schema:
{
  "matches": [
    {
      "id": "<exact job id from candidates>",
      "matchScore": 90,
      "reason": "Concise 1-2 sentence explanation of why this job fits the freelancer."
    }
  ]
}`;

    const result = await generateJsonFromGemini(prompt);
    const jobById = new Map(openJobs.map((j) => [j.id, j]));
    const recommendations = (result.matches || [])
      .filter((m) => jobById.has(m.id))
      .slice(0, limit)
      .map((m) => ({
        matchScore: m.matchScore,
        reason: m.reason,
        job: jobById.get(m.id),
      }));

    return {
      mode: 'freelancer_to_jobs',
      target: freelancer,
      recommendations,
    };
  },

  /**
   * Summarizes a freelancer's reviews into 3 concise bullet points using Gemini
   * and caches the summary in `User.aiReviewSummary`.
   * @param {string} freelancerId
   * @returns {Promise<{ freelancerId: string, reviewCount: number, aiReviewSummary: string }>}
   */
  async summarizeReviews(freelancerId) {
    const freelancer = await userRepository.findById(freelancerId);
    if (!freelancer || freelancer.role !== 'FREELANCER') {
      throw new AppError('Freelancer not found.', 404);
    }

    const reviews = await reviewRepository.findAllForFreelancer(freelancerId, 50);
    if (reviews.length === 0) {
      throw new AppError('Cannot summarize reviews because this freelancer has no reviews yet.', 400);
    }

    const prompt = `Summarize the following client reviews for freelancer "${freelancer.name}" (average rating: ${freelancer.ratingAvg}/5) into exactly 3 concise bullet points highlighting strengths, work style, and reliability.

Reviews:
${JSON.stringify(reviews)}

Return ONLY a JSON object with this exact schema:
{
  "bullets": [
    "First concise bullet point.",
    "Second concise bullet point.",
    "Third concise bullet point."
  ]
}`;

    const parsed = await generateJsonFromGemini(prompt);
    const bullets = Array.isArray(parsed.bullets) ? parsed.bullets.slice(0, 3) : [];
    const summaryText = bullets.map((b) => `• ${String(b).replace(/^[•\-*]\s*/, '')}`).join('\n');

    await userRepository.updateById(freelancerId, {
      aiReviewSummary: summaryText,
    });

    return {
      freelancerId,
      reviewCount: reviews.length,
      aiReviewSummary: summaryText,
    };
  },
};
