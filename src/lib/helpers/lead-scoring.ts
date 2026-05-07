interface LeadForScoring {
  email?: string | null;
  phone?: string | null;
  budget_min?: number | null;
  budget_max?: number | null;
  preferred_location?: string | null;
  property_interest?: string | null;
  stage?: string | null;
  source?: string | null;
  created_at?: string | null;
}

export function calculateLeadScore(lead: LeadForScoring): number {
  let score = 0;

  // Completeness (40 points max)
  if (lead.email) score += 8;
  if (lead.phone) score += 8;
  if (lead.budget_min || lead.budget_max) score += 8;
  if (lead.preferred_location) score += 8;
  if (lead.property_interest) score += 8;

  // Engagement / Stage progression (35 points max)
  const stageScores: Record<string, number> = {
    new: 5,
    contacted: 10,
    qualified: 15,
    proposal: 22,
    negotiation: 28,
    converted: 35,
    lost: 0,
  };
  score += stageScores[lead.stage ?? "new"] ?? 5;

  // Recency (15 points max)
  if (lead.created_at) {
    const daysSinceCreation = Math.floor(
      (Date.now() - new Date(lead.created_at).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceCreation <= 7) score += 15;
    else if (daysSinceCreation <= 14) score += 10;
    else if (daysSinceCreation <= 30) score += 5;
  }

  // Source quality (10 points max)
  const sourceScores: Record<string, number> = {
    referral: 10,
    "walk-in": 8,
    website: 6,
    social_media: 5,
    "property-portal": 7,
    newspaper: 4,
    other: 3,
  };
  score += sourceScores[lead.source ?? "other"] ?? 3;

  return Math.min(100, Math.max(0, score));
}

export function getScoreLabel(score: number): { label: string; variant: "hot" | "warm" | "cold" } {
  if (score >= 80) return { label: "Hot", variant: "hot" };
  if (score >= 50) return { label: "Warm", variant: "warm" };
  return { label: "Cold", variant: "cold" };
}
