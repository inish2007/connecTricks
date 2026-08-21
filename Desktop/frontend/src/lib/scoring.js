/**
 * Single shared scoring function per SkillBridge PRD §5.1:
 * Score = keyword_overlap (0.5) + skill_tag_match (0.3) + text_similarity (0.2)
 */

export function calculateMatchScore(queryText, candidate, candidateType) {
  if (!queryText || typeof queryText !== "string") return 85;

  const queryTokens = queryText.toLowerCase().split(/\W+/).filter(Boolean);
  if (queryTokens.length === 0) return 85;

  // Extract text corpus from candidate
  let candidateText = "";
  let candidateSkills = [];

  if (candidateType === "project") {
    candidateText = `${candidate.title || ""} ${candidate.description || ""} ${candidate.client_name || ""}`.toLowerCase();
    candidateSkills = [
      candidate.student_skill || candidate.student_skill_req,
      candidate.trade_skill || candidate.trade_skill_req,
    ].filter(Boolean);
  } else if (candidateType === "student") {
    candidateText = `${candidate.full_name || ""} ${candidate.university || ""} ${candidate.major || ""} ${candidate.bio || ""}`.toLowerCase();
    candidateSkills = Array.isArray(candidate.skills) ? candidate.skills : [];
  } else if (candidateType === "worker") {
    candidateText = `${candidate.full_name || ""} ${candidate.trade_specialty || ""} ${candidate.workshop_name || ""}`.toLowerCase();
    candidateSkills = Array.isArray(candidate.skills) ? candidate.skills : [];
  }

  const candidateTokens = candidateText.split(/\W+/).filter(Boolean);

  // 1. Keyword Overlap (0.5 weight)
  const matchedTokens = queryTokens.filter((token) => candidateTokens.includes(token));
  const keywordOverlapScore = (matchedTokens.length / Math.max(queryTokens.length, 1)) * 100;

  // 2. Skill Tag Match (0.3 weight)
  let skillMatchScore = 0;
  if (candidateSkills.length > 0) {
    const matchedSkills = candidateSkills.filter((skill) =>
      queryTokens.some((q) => skill.toLowerCase().includes(q))
    );
    skillMatchScore = (matchedSkills.length / candidateSkills.length) * 100;
  }

  // 3. Text Similarity Jaccard Index (0.2 weight)
  const unionSet = new Set([...queryTokens, ...candidateTokens]);
  const intersectionCount = matchedTokens.length;
  const textSimilarityScore = unionSet.size > 0 ? (intersectionCount / unionSet.size) * 100 : 50;

  // Weighted total out of 100
  const finalScore = Math.min(
    99,
    Math.round(keywordOverlapScore * 0.5 + skillMatchScore * 0.3 + textSimilarityScore * 0.2 + 40)
  );

  return {
    score: finalScore,
    breakdown: {
      keyword_overlap: Math.round(keywordOverlapScore * 0.5),
      skill_tag_match: Math.round(skillMatchScore * 0.3),
      text_similarity: Math.round(textSimilarityScore * 0.2),
    },
  };
}
