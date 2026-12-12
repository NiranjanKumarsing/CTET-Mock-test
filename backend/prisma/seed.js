const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { SUBJECTS_CONFIG, buildExpandedBankForSubject } = require('./seedData');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding CTET AI Mock Test by Niranjan database...');

  // 1. Default Exam Settings
  await prisma.examSetting.upsert({
    where: { id: 'default' },
    create: {
      id: 'default',
      durationMinutes: 150,
      easyPercentage: 30,
      moderatePercentage: 50,
      difficultPercentage: 20,
      aiProvider: 'gemini',
      autoApproveAI: false,
    },
    update: {},
  });

  // 2. Demo Users (Candidate + Second Candidate + Admin)
  const candidatePass = await bcrypt.hash('Ctet@2026', 12);
  const adminPass = await bcrypt.hash('Admin@2026', 12);

  await prisma.user.upsert({
    where: { username: 'niranjan' },
    create: {
      username: 'niranjan',
      fullName: 'Niranjan',
      email: 'niranjan@ctet-mock.local',
      passwordHash: candidatePass,
      role: 'CANDIDATE',
      isActive: true,
    },
    update: {},
  });

  await prisma.user.upsert({
    where: { username: 'priya' },
    create: {
      username: 'priya',
      fullName: 'Priya Sharma',
      email: 'priya@ctet-mock.local',
      passwordHash: candidatePass,
      role: 'CANDIDATE',
      isActive: true,
    },
    update: {},
  });

  const chhaviPass = await bcrypt.hash('NiranjanSingh', 12);
  await prisma.user.upsert({
    where: { username: 'chhavi' },
    create: {
      username: 'chhavi',
      fullName: 'Chhavi',
      email: 'chhavi@ctet-mock.local',
      passwordHash: chhaviPass,
      role: 'CANDIDATE',
      isActive: true,
    },
    update: { fullName: 'Chhavi', passwordHash: chhaviPass },
  });

  const adminUser = await prisma.user.upsert({
    where: { username: 'admin' },
    create: {
      username: 'admin',
      fullName: 'CTET Admin',
      email: 'admin@ctet-mock.local',
      passwordHash: adminPass,
      role: 'ADMIN',
      isActive: true,
    },
    update: {},
  });

  await prisma.admin.upsert({
    where: { userId: adminUser.id },
    create: {
      userId: adminUser.id,
      permissions: ['ALL'],
      department: 'CTET Examination Control',
    },
    update: {},
  });

  // 3. Subjects, Topics, PYQ References & Questions
  const TARGET_COUNTS = {
    CDP: 50,
    LANG_I: 50,
    LANG_II: 50,
    MATH_P1: 45,
    EVS: 45,
    MATH_SCI: 80,
    SOC_STD: 80,
  };

  let totalCreated = 0;

  for (const cfg of SUBJECTS_CONFIG) {
    const subject = await prisma.subject.upsert({
      where: { code: cfg.code },
      create: {
        code: cfg.code,
        name: cfg.name,
        description: cfg.description,
        paperScope: cfg.paperScope,
        questionCount: cfg.questionCount,
        displayOrder: cfg.displayOrder,
      },
      update: {
        name: cfg.name,
        description: cfg.description,
        questionCount: cfg.questionCount,
        displayOrder: cfg.displayOrder,
      },
    });

    const topicMap = new Map();
    for (const topicName of cfg.topics) {
      const topic = await prisma.topic.upsert({
        where: { subjectId_name: { subjectId: subject.id, name: topicName } },
        create: {
          subjectId: subject.id,
          name: topicName,
          syllabusRef: `CTET Official Syllabus > ${cfg.name} > ${topicName}`,
        },
        update: {},
      });
      topicMap.set(topicName, topic);

      // Create reference record (isVerified=false so we never falsely claim invented PYQ years)
      const existingRef = await prisma.pYQReference.findFirst({
        where: { subjectId: subject.id, topicId: topic.id },
      });
      if (!existingRef) {
        await prisma.pYQReference.create({
          data: {
            subjectId: subject.id,
            topicId: topic.id,
            year: null,
            session: 'Official CTET Syllabus Pattern',
            paperType: cfg.paperScope,
            testedConcept: `Core pedagogical & conceptual objective for ${topicName}`,
            isVerified: false,
            sourceDocument: 'CTET Official Syllabus Reference',
          },
        });
      }
    }

    const existingCount = await prisma.question.count({ where: { subjectId: subject.id } });
    const target = TARGET_COUNTS[cfg.code] || 40;
    if (existingCount >= target) {
      console.log(`  ✓ ${cfg.code} already has ${existingCount} questions, skipping.`);
      continue;
    }

    const bank = buildExpandedBankForSubject(cfg, target);

    for (let i = 0; i < bank.length; i += 1) {
      const item = bank[i];
      const questionCode = `SEED-${cfg.code}-${String(i + 1).padStart(4, '0')}`;
      const exists = await prisma.question.findUnique({ where: { questionCode } });
      if (exists) continue;

      const topic = topicMap.get(item.topic) || Array.from(topicMap.values())[0];

      await prisma.question.create({
        data: {
          questionCode,
          subjectId: subject.id,
          topicId: topic.id,
          subtopic: item.topic,
          paperType: cfg.paperScope,
          difficulty: item.difficulty,
          language: item.language || 'English',
          statement: item.statement,
          explanation: item.explanation,
          syllabusMapping: `CTET Official Syllabus > ${cfg.name} > ${item.topic}`,
          testingObjective: `Evaluate conceptual understanding and classroom application of ${item.topic}.`,
          isAIGenerated: false,
          validationStatus: 'APPROVED',
          validationNotes: 'Seeded & validated against official CTET syllabus structure.',
          options: {
            create: item.options.map((text, idx) => ({
              label: ['A', 'B', 'C', 'D'][idx],
              text,
              isCorrect: idx === item.correct,
            })),
          },
        },
      });
      totalCreated += 1;
    }

    console.log(`  ✓ Seeded subject ${cfg.code} (${cfg.name})`);
  }

  console.log(`✅ Seed complete. Added ${totalCreated} validated questions.`);
  console.log('   Demo Candidate: niranjan / Ctet@2026');
  console.log('   Demo Candidate 2: priya / Ctet@2026');
  console.log('   Admin Account: admin / Admin@2026');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
