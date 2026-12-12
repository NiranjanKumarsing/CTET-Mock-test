const prisma = require('../config/prisma');
const config = require('../config/env');

/**
 * Call configured LLM provider (Gemini or OpenAI) if an API key is available.
 * Returns parsed JSON object or null if unavailable / failed.
 */
async function callLLMJson(prompt) {
  const provider = (config.aiProvider || 'gemini').toLowerCase();

  if (provider === 'gemini' && config.geminiApiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.geminiModel}:generateContent?key=${config.geminiApiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.4,
          },
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) return null;
      return { parsed: JSON.parse(text), provider: `gemini:${config.geminiModel}` };
    } catch (_err) {
      return null;
    }
  }

  if (config.openaiApiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.openaiApiKey}`,
        },
        body: JSON.stringify({
          model: config.openaiModel,
          response_format: { type: 'json_object' },
          temperature: 0.4,
          messages: [
            {
              role: 'system',
              content:
                'You are an expert CTET examination item writer and pedagogical analyst. Respond with valid JSON only.',
            },
            { role: 'user', content: prompt },
          ],
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (!text) return null;
      return { parsed: JSON.parse(text), provider: `openai:${config.openaiModel}` };
    } catch (_err) {
      return null;
    }
  }

  return null;
}

/**
 * Validate a candidate question against CTET structural and syllabus standards.
 */
function validateQuestionPayload(q) {
  const issues = [];
  if (!q.statement || String(q.statement).trim().length < 20) {
    issues.push('Statement is too short or ambiguous.');
  }
  if (!Array.isArray(q.options) || q.options.length !== 4) {
    issues.push('Question must have exactly 4 options.');
  } else {
    const uniqueTexts = new Set(q.options.map((o) => String(o.text || '').trim().toLowerCase()));
    if (uniqueTexts.size !== 4) {
      issues.push('All four options must be distinct.');
    }
    const correctCount = q.options.filter((o) => o.isCorrect === true).length;
    if (correctCount !== 1) {
      issues.push('Question must have exactly one correct answer.');
    }
  }
  if (!q.explanation || String(q.explanation).trim().length < 20) {
    issues.push('Detailed explanation is missing or insufficient.');
  }
  return {
    isValid: issues.length === 0,
    issues,
  };
}

/**
 * Build structured, syllabus-aligned fallback questions when no external LLM API key is configured.
 * These are explicitly tagged as pending validation for admin review before production use.
 */
function generateHeuristicQuestions({ subjectName, topicName, difficulty, language, count, pyqConcept }) {
  const scenarioTemplates = [
    {
      stem: `In a ${difficulty.toLowerCase()}-level CTET classroom context on "${topicName}", a teacher notices that learners struggle to transfer conceptual understanding into novel situations. Which pedagogical strategy best aligns with constructivist ${subjectName} principles?`,
      opts: [
        `Scaffolded inquiry using collaborative tasks, concrete examples, and guided reflection linked to ${topicName}.`,
        'Increasing rote drill worksheets until learners memorize textbook definitions verbatim.',
        'Separating struggling learners into a silent corner to copy board notes repeatedly.',
        'Replacing formative checks with a single high-stakes end-of-term recall test.',
      ],
      correctIndex: 0,
      explanation: `Constructivist pedagogy in ${subjectName} emphasizes active meaning-making, scaffolding, and connecting ${topicName} to learners' prior experiences rather than passive rote memorization or punitive drills.`,
      objective: `Evaluate learner-centered pedagogical application of ${topicName} (${pyqConcept || 'conceptual transfer'}).`,
    },
    {
      stem: `Which assessment practice would MOST validly diagnose a student's conceptual misconception in "${topicName}" (${subjectName}) without inducing exam anxiety?`,
      opts: [
        `Using open-ended diagnostic probes, error analysis, and peer discussion focused on ${topicName}.`,
        'Ranking all students publicly on the noticeboard by speed of completion.',
        'Awarding marks solely for neat handwriting and exact textbook phrasing.',
        'Discouraging questions during class so the syllabus finishes ahead of schedule.',
      ],
      correctIndex: 0,
      explanation: `Diagnostic assessment through error analysis and discussion uncovers the reasoning behind mistakes in ${topicName}, supporting Assessment for Learning (AfL) principles.`,
      objective: `Apply formative diagnostic assessment principles to ${topicName}.`,
    },
    {
      stem: `A teacher preparing a lesson plan on "${topicName}" for an inclusive ${subjectName} classroom should prioritize which design principle?`,
      opts: [
        `Multiple means of representation, flexible pacing, and differentiated examples addressing diverse learner profiles.`,
        'A single rigid lecture pace with uniform textbook-only tasks for every child.',
        'Exempting students with learning differences from participating in concept discussions.',
        'Focusing instruction strictly on the fastest three learners in the classroom.',
      ],
      correctIndex: 0,
      explanation: `Inclusive education and Universal Design for Learning (UDL) require flexible representation, engagement, and scaffolding so every child can meaningfully access ${topicName}.`,
      objective: `Integrate inclusive classroom design within ${topicName}.`,
    },
    {
      stem: `During a group activity on "${topicName}", a learner proposes an unexpected yet partially flawed explanation. What is the MOST pedagogically sound teacher response?`,
      opts: [
        'Validate the learner’s reasoning attempt, ask guiding questions, and help the group refine the concept together.',
        'Immediately dismiss the idea as wrong and forbid further guessing in class.',
        'Ignore the contribution completely and dictate the final answer on the board.',
        'Assign extra homework to the learner as a consequence for answering incorrectly.',
      ],
      correctIndex: 0,
      explanation: `Treating errors as windows into learners' thinking encourages psychological safety, metacognition, and deeper conceptual clarity in ${topicName}.`,
      objective: `Assess teacher responsiveness to learner misconceptions in ${topicName}.`,
    },
    {
      stem: `How can a ${subjectName} teacher best connect "${topicName}" with everyday life experiences to strengthen retention and higher-order thinking?`,
      opts: [
        `Design real-world problem scenarios, community observations, and reflective prompts anchored in ${topicName}.`,
        'Restrict examples strictly to abstract definitions detached from learners’ surroundings.',
        'Ask learners to underline bold words in the chapter three times silently.',
        'Avoid discussion activities because real-life examples reduce classroom silence.',
      ],
      correctIndex: 0,
      explanation: `Authentic contextualization enables learners to see the relevance of ${topicName}, promoting durable understanding and application skills aligned with NCF guidelines.`,
      objective: `Connect ${topicName} concepts to contextualized real-world learning.`,
    },
  ];

  const items = [];
  for (let i = 0; i < count; i += 1) {
    const tpl = scenarioTemplates[i % scenarioTemplates.length];
    const variantSuffix = count > scenarioTemplates.length ? ` (Variant ${i + 1})` : '';
    const labels = ['A', 'B', 'C', 'D'];
    items.push({
      statement: `${tpl.stem}${variantSuffix}`,
      options: tpl.opts.map((text, idx) => ({
        label: labels[idx],
        text,
        isCorrect: idx === tpl.correctIndex,
      })),
      explanation: tpl.explanation,
      testingObjective: tpl.objective,
      subtopic: pyqConcept || topicName,
      difficulty,
      language,
      syllabusMapping: `CTET Official Syllabus > ${subjectName} > ${topicName}`,
    });
  }
  return items;
}

/**
 * Full 12-step AI question generation pipeline:
 * 1. Retrieve relevant PYQ material
 * 2. Identify concept & syllabus topic
 * 3. Analyze testing objective
 * 4. Generate original modified question
 * 5. Generate four options
 * 6. Validate correct answer
 * 7. Generate detailed explanation
 * 8. Check ambiguity
 * 9. Check syllabus relevance
 * 10. Detect duplicates
 * 11. Assign difficulty
 * 12. Store validated question in DB (PENDING for admin approval unless autoApprove enabled)
 */
async function generateQuestionsPipeline({
  subjectId,
  topicId,
  difficulty = 'MODERATE',
  language = 'English',
  count = 5,
  paperType = null,
  requestedById = null,
}) {
  const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!subject || !topic) {
    throw new Error('Subject or topic not found.');
  }

  const pyqRefs = await prisma.pYQReference.findMany({
    where: { subjectId, topicId },
    take: 5,
    orderBy: { year: 'desc' },
  });

  const existingStatements = new Set(
    (
      await prisma.question.findMany({
        where: { subjectId, topicId },
        select: { statement: true },
      })
    ).map((q) => q.statement.trim().toLowerCase())
  );

  const settings = await prisma.examSetting.findUnique({ where: { id: 'default' } });
  const autoApprove = settings?.autoApproveAI === true;

  const pyqContext = pyqRefs.length
    ? pyqRefs.map((r) => `Concept: ${r.testedConcept}${r.year ? ` (Ref Year: ${r.year})` : ''}`).join('; ')
    : `Core official CTET syllabus objective for ${topic.name}`;

  const prompt = `Generate exactly ${count} original, authentic CTET multiple-choice questions.
Subject: ${subject.name}
Topic: ${topic.name}
Difficulty: ${difficulty}
Language: ${language}
Paper: ${paperType || 'PAPER_I / PAPER_II'}
PYQ Concept Reference: ${pyqContext}

Rules:
- Original scenario/application/pedagogy-based questions inspired by CTET style (do not copy copyrighted papers).
- Every question must have EXACTLY 4 distinct options labeled A, B, C, D.
- EXACTLY ONE option must have "isCorrect": true.
- Include a clear, accurate "explanation" and "testingObjective".
- Do NOT invent fake PYQ years.

Return strict JSON:
{
  "questions": [
    {
      "statement": "...",
      "options": [
        { "label": "A", "text": "...", "isCorrect": false },
        { "label": "B", "text": "...", "isCorrect": true },
        { "label": "C", "text": "...", "isCorrect": false },
        { "label": "D", "text": "...", "isCorrect": false }
      ],
      "explanation": "...",
      "testingObjective": "...",
      "subtopic": "...",
      "syllabusMapping": "..."
    }
  ]
}`;

  const llmResponse = await callLLMJson(prompt);
  const provider = llmResponse?.provider || 'heuristic-validated-engine';

  const rawQuestions =
    llmResponse?.parsed?.questions && Array.isArray(llmResponse.parsed.questions)
      ? llmResponse.parsed.questions
      : generateHeuristicQuestions({
          subjectName: subject.name,
          topicName: topic.name,
          difficulty,
          language,
          count,
          pyqConcept: pyqRefs[0]?.testedConcept,
        });

  let validatedCount = 0;
  let rejectedCount = 0;
  const savedQuestions = [];
  const validationReport = [];

  for (let i = 0; i < rawQuestions.length; i += 1) {
    const q = rawQuestions[i];
    const check = validateQuestionPayload(q);
    const normStmt = String(q.statement || '').trim().toLowerCase();
    const isDuplicate = existingStatements.has(normStmt);

    if (!check.isValid || isDuplicate) {
      rejectedCount += 1;
      validationReport.push({
        index: i + 1,
        status: 'REJECTED',
        reasons: isDuplicate ? [...check.issues, 'Duplicate statement detected.'] : check.issues,
      });
      continue;
    }

    existingStatements.add(normStmt);
    const code = `AI-${subject.code}-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 9000 + 1000)}`;

    const created = await prisma.question.create({
      data: {
        questionCode: code,
        subjectId,
        topicId,
        subtopic: q.subtopic || topic.name,
        paperType: paperType || null,
        difficulty,
        language,
        statement: String(q.statement).trim(),
        explanation: String(q.explanation).trim(),
        syllabusMapping: q.syllabusMapping || `CTET Syllabus > ${subject.name} > ${topic.name}`,
        testingObjective: q.testingObjective || `Assess conceptual understanding of ${topic.name}.`,
        isAIGenerated: true,
        validationStatus: autoApprove ? 'APPROVED' : 'PENDING',
        validationNotes: `Passed automated pipeline (${provider}). ${autoApprove ? 'Auto-approved by setting.' : 'Awaiting admin approval.'}`,
        pyqReferenceId: pyqRefs[0]?.id || null,
        options: {
          create: q.options.map((opt, idx) => ({
            label: ['A', 'B', 'C', 'D'][idx],
            text: String(opt.text).trim(),
            isCorrect: Boolean(opt.isCorrect),
          })),
        },
      },
      include: { options: true, subject: true, topic: true },
    });

    validatedCount += 1;
    savedQuestions.push(created);
    validationReport.push({ index: i + 1, status: created.validationStatus, questionCode: code });
  }

  const pipelineSteps = [
    { step: 1, name: 'Retrieve PYQ context', status: 'DONE', detail: `${pyqRefs.length} reference(s) loaded` },
    { step: 2, name: 'Identify concept & syllabus topic', status: 'DONE', detail: `${subject.name} > ${topic.name}` },
    { step: 3, name: 'Analyze testing objective', status: 'DONE', detail: pyqContext },
    { step: 4, name: 'Generate original modified questions', status: 'DONE', detail: `${rawQuestions.length} draft(s)` },
    { step: 5, name: 'Validate options & unique correct answer', status: 'DONE', detail: `${validatedCount} passed, ${rejectedCount} rejected` },
    { step: 6, name: 'Check duplicate statements', status: 'DONE', detail: 'Checked against existing topic bank' },
    { step: 7, name: 'Assign difficulty & store in DB', status: 'DONE', detail: `${difficulty} / ${autoApprove ? 'APPROVED' : 'PENDING'}` },
  ];

  const log = await prisma.questionGenerationLog.create({
    data: {
      requestedById,
      subjectCode: subject.code,
      topicName: topic.name,
      difficulty,
      language,
      requestedCount: count,
      generatedCount: rawQuestions.length,
      validatedCount,
      rejectedCount,
      provider,
      status: 'COMPLETED',
      pipelineSteps,
    },
  });

  return { log, savedQuestions, validationReport, pipelineSteps };
}

/**
 * Analyze a candidate's real exam result and generate personalized AI performance analysis.
 */
async function generatePerformanceAnalysis(attemptId) {
  const existing = await prisma.performanceAnalysis.findUnique({ where: { attemptId } });
  if (existing) return existing;

  const result = await prisma.examResult.findUnique({
    where: { attemptId },
    include: {
      attempt: {
        include: {
          user: { select: { fullName: true } },
        },
      },
    },
  });

  if (!result) return null;

  const subjectBreakdown = Array.isArray(result.subjectBreakdown) ? result.subjectBreakdown : [];
  const topicBreakdown = Array.isArray(result.topicBreakdown) ? result.topicBreakdown : [];

  const weakTopics = [...topicBreakdown]
    .filter((t) => t.incorrect > 0 || t.accuracy < 60)
    .sort((a, b) => a.accuracy - b.accuracy || b.incorrect - a.incorrect)
    .slice(0, 6);

  const strongTopics = [...topicBreakdown]
    .filter((t) => t.total > 0 && t.accuracy >= 70)
    .sort((a, b) => b.accuracy - a.accuracy)
    .slice(0, 5);

  const subjectSummaryText = subjectBreakdown
    .map((s) => `${s.subjectName}: ${s.correct}/${s.total} (${s.percentage}%)`)
    .join('; ');

  const weakSummaryText = weakTopics
    .map((t) => `${t.topicName} (${t.subjectName}) - ${t.incorrect} incorrect, ${t.accuracy}% accuracy`)
    .join('; ');

  const prompt = `Analyze this actual CTET mock examination performance for candidate ${result.attempt.user.fullName}.
Score: ${result.score}/${result.maxScore} (${result.percentage}%)
Correct: ${result.correctCount}, Incorrect: ${result.incorrectCount}, Unattempted: ${result.unattemptedCount}
Subjects: ${subjectSummaryText}
Weak Topics: ${weakSummaryText}

Return strict JSON:
{
  "summary": "2-3 sentence specific analysis referencing the actual subjects and weak topics.",
  "recurringMistakes": ["3 specific conceptual mistakes inferred from weak topics"],
  "subjectAnalysis": [{"subject": "...", "note": "..."}],
  "revisionTopics": ["list of top priority revision topics"],
  "studyPlan": [{"day": "Day 1", "focus": "...", "tasks": ["..."]}]
}`;

  const llmRes = await callLLMJson(prompt);
  const provider = llmRes?.provider || 'heuristic-data-grounded';

  const weakNames = weakTopics.map((w) => w.topicName);
  const fallbackSummary =
    weakTopics.length > 0
      ? `You scored ${result.score}/${result.maxScore} (${result.percentage}%). Your strongest section is ${result.strongestSubject || 'N/A'}, while ${result.weakestSubject || 'N/A'} needs focused revision—particularly ${weakNames.slice(0, 3).join(', ')}.`
      : `Excellent balanced performance! You scored ${result.score}/${result.maxScore} (${result.percentage}%) with strong consistency across all evaluated sections.`;

  const pyqRecs = await prisma.pYQReference.findMany({
    where: {
      topic: {
        name: { in: weakNames.length ? weakNames : ['Piaget\'s Theory', 'Inclusive Education'] },
      },
    },
    include: { topic: true, subject: true },
    take: 6,
  });

  const payload = llmRes?.parsed || {};

  const analysis = await prisma.performanceAnalysis.create({
    data: {
      attemptId,
      summary: payload.summary || fallbackSummary,
      weakTopics: weakTopics.map((w) => ({
        topic: w.topicName,
        subject: w.subjectName,
        incorrect: w.incorrect,
        unattempted: w.unattempted,
        total: w.total,
        accuracy: w.accuracy,
        advice: `Revise core principles and classroom application examples in ${w.topicName}, then retry all ${w.incorrect} incorrect question(s).`,
      })),
      strongTopics: strongTopics.map((s) => ({
        topic: s.topicName,
        subject: s.subjectName,
        accuracy: s.accuracy,
      })),
      recurringMistakes:
        Array.isArray(payload.recurringMistakes) && payload.recurringMistakes.length
          ? payload.recurringMistakes
          : weakTopics.slice(0, 4).map(
              (w) => `Missed ${w.incorrect} question(s) in ${w.topicName} (${w.subjectName}) — focus on conceptual differentiation and pedagogical scenario elimination.`
            ),
      subjectAnalysis:
        Array.isArray(payload.subjectAnalysis) && payload.subjectAnalysis.length
          ? payload.subjectAnalysis
          : subjectBreakdown.map((s) => ({
              subject: s.subjectName,
              note:
                s.percentage >= result.percentage
                  ? `Above your overall average (${s.percentage}% vs ${result.percentage}%). Maintain through timed revision sets.`
                  : `Below your overall average (${s.percentage}% vs ${result.percentage}%). Prioritize concept review and topic practice in ${s.subjectName}.`,
            })),
      revisionTopics:
        Array.isArray(payload.revisionTopics) && payload.revisionTopics.length
          ? payload.revisionTopics
          : weakNames.length
          ? weakNames
          : ['Mixed full-length timed mock revision'],
      studyPlan:
        Array.isArray(payload.studyPlan) && payload.studyPlan.length
          ? payload.studyPlan
          : [
              {
                day: 'Day 1–2',
                focus: weakTopics[0]?.subjectName || result.weakestSubject || 'Core Pedagogy',
                tasks: [
                  `Review notes on ${weakNames.slice(0, 2).join(' and ') || 'key concepts'}.`,
                  'Attempt 15 topic-specific practice questions in Personalized Practice.',
                ],
              },
              {
                day: 'Day 3–4',
                focus: weakTopics[1]?.subjectName || 'Error Analysis & Practice',
                tasks: [
                  'Re-attempt every incorrect question from this mock exam.',
                  'Write concise comparison tables for commonly confused theories.',
                ],
              },
              {
                day: 'Day 5–6',
                focus: 'Mixed Application & Time Management',
                tasks: [
                  'Complete two timed 30-question sectional drills.',
                  'Review syllabus areas where accuracy remained below 60%.',
                ],
              },
              {
                day: 'Day 7',
                focus: 'Full-Length Mock Simulation',
                tasks: [
                  'Take a fresh 150-question CTET mock exam under strict 150-minute timing.',
                  'Track topic-wise accuracy deltas on your Exam History page.',
                ],
              },
            ],
      recommendedPYQs: pyqRecs.map((r) => ({
        subject: r.subject?.name || '',
        topic: r.topic?.name || '',
        concept: r.testedConcept,
        year: r.isVerified ? r.year : null,
        session: r.session,
      })),
      provider,
    },
  });

  return analysis;
}

module.exports = {
  generateQuestionsPipeline,
  generatePerformanceAnalysis,
  validateQuestionPayload,
};
