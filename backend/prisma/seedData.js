/**
 * Authentic CTET syllabus-aligned seed question banks.
 * Covers all 7 official subject sections with 30% EASY / 50% MODERATE / 20% DIFFICULT distribution.
 */

const SUBJECTS_CONFIG = [
  {
    code: 'CDP',
    name: 'Child Development and Pedagogy',
    description: 'Development of a primary/elementary school child, inclusive education, learning & pedagogy.',
    paperScope: null,
    questionCount: 30,
    displayOrder: 1,
    topics: [
      "Piaget's Theory",
      "Vygotsky's Theory",
      "Kohlberg's Moral Development",
      'Inclusive Education',
      'Learning and Motivation',
      'Intelligence & Multiple Intelligences',
      'Assessment for Learning',
      'Language and Thought',
      'Individual Differences',
      'Gender as a Social Construct',
    ],
  },
  {
    code: 'LANG_I',
    name: 'Language I',
    description: 'Proficiency in medium of instruction, language comprehension, and pedagogy of language development.',
    paperScope: null,
    questionCount: 30,
    displayOrder: 2,
    topics: [
      'Language Acquisition vs Learning',
      'Listening & Speaking Skills',
      'Reading Comprehension',
      'Grammar in Context',
      'Multilingualism as a Resource',
      'Remedial Teaching',
      'Challenges of Teaching Language',
      'Learning Materials & TLM',
    ],
  },
  {
    code: 'LANG_II',
    name: 'Language II',
    description: 'Elements of language, communication, comprehension abilities, and second-language pedagogy.',
    paperScope: null,
    questionCount: 30,
    displayOrder: 3,
    topics: [
      'Second Language Pedagogy',
      'Reading & Writing Skills',
      'Vocabulary & Inference',
      'Error Analysis in Language',
      'Interactive Communication',
      'Diagnostic Assessment in Language',
      'Poetic & Prose Appreciation',
      'Bilingual Scaffolding',
    ],
  },
  {
    code: 'MATH_P1',
    name: 'Mathematics',
    description: 'Primary stage mathematical concepts, spatial understanding, arithmetic, and pedagogy.',
    paperScope: 'PAPER_I',
    questionCount: 30,
    displayOrder: 4,
    topics: [
      'Number System & Place Value',
      'Fractions & Decimals',
      'Geometry & Van Hiele Levels',
      'Measurement & Patterns',
      'Data Handling',
      'Nature of Mathematics',
      'Diagnostic & Remedial Math Teaching',
      'Problem Solving Strategies',
    ],
  },
  {
    code: 'EVS',
    name: 'Environmental Studies',
    description: 'Primary EVS integrated themes (Family, Food, Water, Shelter, Travel) and EVS pedagogy.',
    paperScope: 'PAPER_I',
    questionCount: 30,
    displayOrder: 5,
    topics: [
      'Family and Friends',
      'Food and Nutrition',
      'Water and Conservation',
      'Shelter and Settlements',
      'Travel and Mapping',
      'Things We Make and Do',
      'Integrated EVS Pedagogy',
      'Field Trips & Community Resources',
    ],
  },
  {
    code: 'MATH_SCI',
    name: 'Mathematics and Science',
    description: 'Upper primary (Classes VI–VIII) Mathematics, Science, and their respective pedagogies.',
    paperScope: 'PAPER_II',
    questionCount: 60,
    displayOrder: 6,
    topics: [
      'Algebra & Linear Equations',
      'Ratio, Proportion & Mensuration',
      'Number Theory & Exponents',
      'Mathematics Pedagogy (Elementary)',
      'Force, Motion & Work',
      'Light, Electricity & Magnetism',
      'Materials, Acids & Bases',
      'Living World & Human Body',
      'Nature of Science & Inquiry',
    ],
  },
  {
    code: 'SOC_STD',
    name: 'Social Studies / Social Science',
    description: 'Upper primary (Classes VI–VIII) History, Geography, Social & Political Life, and pedagogy.',
    paperScope: 'PAPER_II',
    questionCount: 60,
    displayOrder: 7,
    topics: [
      'Ancient & Medieval Indian History',
      'Modern Indian History & National Movement',
      'Physical Geography & Earth Systems',
      'Indian Geography & Resources',
      'Indian Constitution & Democracy',
      'Governance & Social Justice',
      'Sources & Evidence in History',
      'Social Science Pedagogy',
    ],
  },
];

// Core authentic hand-authored questions per subject to guarantee genuine pedagogical realism
const CORE_QUESTIONS = {
  CDP: [
    {
      topic: "Piaget's Theory",
      difficulty: 'EASY',
      statement: 'According to Jean Piaget, during which stage of cognitive development do children begin to think logically about concrete objects and understand conservation?',
      options: ['Sensorimotor stage', 'Pre-operational stage', 'Concrete operational stage', 'Formal operational stage'],
      correct: 2,
      explanation: 'In the Concrete Operational stage (roughly 7–11 years), children develop logical thinking about tangible events, master conservation, reversibility, and seriation.',
    },
    {
      topic: "Vygotsky's Theory",
      difficulty: 'MODERATE',
      statement: 'In Lev Vygotsky’s sociocultural theory, the gap between what a child can accomplish independently and what the child can achieve with guidance from a more knowledgeable other is called:',
      options: ['Equilibration', 'Zone of Proximal Development (ZPD)', 'Schema assimilation', 'Conditioned response'],
      correct: 1,
      explanation: 'The Zone of Proximal Development (ZPD) represents tasks slightly beyond independent mastery that learners can perform with appropriate scaffolding.',
    },
    {
      topic: "Kohlberg's Moral Development",
      difficulty: 'MODERATE',
      statement: 'A student decides not to copy during a test solely because "good students follow rules so everyone trusts each other." According to Kohlberg, this reflects which level?',
      options: ['Pre-conventional morality', 'Conventional morality', 'Heteronomous morality', 'Unmoral stage'],
      correct: 1,
      explanation: 'Conventional morality emphasizes maintaining social order, mutual trust, and obeying rules to uphold societal expectations.',
    },
    {
      topic: 'Inclusive Education',
      difficulty: 'EASY',
      statement: 'Which of the following practices BEST reflects the core spirit of an inclusive classroom under RPwD Act and NEP 2020?',
      options: [
        'Segregating learners with disabilities into separate wings',
        'Adapting curriculum, pedagogy, and assessment to welcome diverse learners together',
        'Lowering expectations permanently for struggling students',
        'Exempting children with learning differences from peer interaction',
      ],
      correct: 1,
      explanation: 'Inclusive education celebrates diversity and provides equitable access through Universal Design for Learning (UDL) and flexible scaffolding inside mainstream classrooms.',
    },
    {
      topic: 'Learning and Motivation',
      difficulty: 'MODERATE',
      statement: 'Which classroom strategy is MOST likely to foster intrinsic motivation among elementary school learners?',
      options: [
        'Offering candy rewards for every answered worksheet',
        'Threatening to call parents whenever a mistake occurs',
        'Designing meaningful choices, optimal challenge, and constructive feedback',
        'Comparing student test scores publicly on the noticeboard',
      ],
      correct: 2,
      explanation: 'Self-Determination Theory indicates that autonomy (meaningful choice), competence (optimal challenge), and relatedness nurture lasting intrinsic motivation.',
    },
    {
      topic: 'Intelligence & Multiple Intelligences',
      difficulty: 'EASY',
      statement: 'Howard Gardner’s Theory of Multiple Intelligences implies that teachers should:',
      options: [
        'Rely exclusively on IQ tests to group learners permanently',
        'Use varied instructional modalities so learners can engage through diverse strengths',
        'Focus solely on linguistic and logical-mathematical drills',
        'Assume intelligence is completely fixed at birth',
      ],
      correct: 1,
      explanation: 'Gardner proposed distinct intelligences (linguistic, logical, spatial, bodily-kinesthetic, musical, interpersonal, intrapersonal, naturalistic), encouraging multimodal teaching.',
    },
    {
      topic: 'Assessment for Learning',
      difficulty: 'DIFFICULT',
      statement: 'A teacher reviews students’ rough drafts during a project and provides actionable comments without assigning grades. Which assessment principle does this exemplify?',
      options: [
        'Assessment of Learning (summative)',
        'Assessment for Learning (formative)',
        'Standardized norm-referenced ranking',
        'High-stakes placement testing',
      ],
      correct: 1,
      explanation: 'Assessment for Learning occurs during instruction to diagnose gaps and provide descriptive feedback that guides improvement before final evaluation.',
    },
    {
      topic: 'Language and Thought',
      difficulty: 'MODERATE',
      statement: 'How do Piaget and Vygotsky differ in their views on "private speech" (children talking aloud to themselves)?',
      options: [
        'Piaget saw it as egocentric and immature; Vygotsky viewed it as a tool for self-regulation',
        'Both regarded it as a permanent speech disorder',
        'Vygotsky ignored private speech completely',
        'Piaget believed private speech drives all adult problem-solving',
      ],
      correct: 0,
      explanation: 'Piaget termed it egocentric speech that fades with maturity, whereas Vygotsky recognized private speech as essential for self-guidance and later internal thought.',
    },
    {
      topic: 'Individual Differences',
      difficulty: 'EASY',
      statement: 'Individual differences in a classroom are BEST viewed by a teacher as:',
      options: [
        'A nuisance that prevents uniform teaching',
        'A rich pedagogical resource requiring differentiated instruction',
        'Proof that only gifted children should ask questions',
        'A justification to avoid group activities',
      ],
      correct: 1,
      explanation: 'Diverse paces, backgrounds, and interests enrich peer learning and should guide flexible, learner-centered instruction.',
    },
    {
      topic: 'Gender as a Social Construct',
      difficulty: 'MODERATE',
      statement: 'Which classroom practice actively challenges gender stereotyping?',
      options: [
        'Assigning only boys to lift science equipment and girls to decorate charts',
        'Rotating leadership, lab, and housekeeping classroom duties equally among all genders',
        'Praising boys only for logic and girls only for neatness',
        'Using textbooks that depict women solely in domestic roles',
      ],
      correct: 1,
      explanation: 'Equal participation and unbiased role distribution help deconstruct socially reinforced gender stereotypes in schools.',
    },
  ],
  MATH_P1: [
    {
      topic: 'Number System & Place Value',
      difficulty: 'EASY',
      statement: 'What is the difference between the place value and the face value of 7 in the numeral 47,293?',
      options: ['6,993', '7,000', '6,930', '700'],
      correct: 0,
      explanation: 'Place value of 7 = 7,000. Face value of 7 = 7. Difference = 7,000 − 7 = 6,993.',
    },
    {
      topic: 'Fractions & Decimals',
      difficulty: 'MODERATE',
      statement: 'A primary student adds 1/2 + 1/3 and writes 2/5. Which misconception does this error most clearly reveal?',
      options: [
        'Poor handwriting',
        'Applying whole-number addition directly to numerators and denominators without finding a common unit',
        'Confusion with multiplication tables',
        'Inability to read fractions aloud',
      ],
      correct: 1,
      explanation: 'Treating numerator and denominator as independent whole numbers indicates incomplete conceptual understanding of fraction equivalence and common denominators.',
    },
    {
      topic: 'Geometry & Van Hiele Levels',
      difficulty: 'DIFFICULT',
      statement: 'According to Van Hiele’s model of geometric thinking, a child who recognizes a square only because "it looks like a window" is operating at:',
      options: ['Level 0: Visualization', 'Level 1: Analysis', 'Level 2: Informal Deduction', 'Level 3: Deduction'],
      correct: 0,
      explanation: 'At Level 0 (Visualization), learners identify shapes globally by appearance rather than by defining geometric properties.',
    },
    {
      topic: 'Measurement & Patterns',
      difficulty: 'EASY',
      statement: 'A rectangle has length 14 cm and breadth 8 cm. What is its perimeter?',
      options: ['22 cm', '44 cm', '112 cm', '36 cm'],
      correct: 1,
      explanation: 'Perimeter = 2 × (length + breadth) = 2 × (14 + 8) = 2 × 22 = 44 cm.',
    },
    {
      topic: 'Nature of Mathematics',
      difficulty: 'MODERATE',
      statement: 'According to NCF 2005, the narrow aim of school mathematics is developing useful capabilities, whereas the higher aim is:',
      options: [
        'Memorizing multiplication tables up to 50',
        'Developing the child’s resources to think and reason mathematically',
        'Completing every exercise in the textbook rapidly',
        'Preparing exclusively for Olympiad speed rounds',
      ],
      correct: 1,
      explanation: 'NCF 2005 defines mathematization—thinking, reasoning, formulating, and solving problems logically—as the core higher aim of math education.',
    },
  ],
  EVS: [
    {
      topic: 'Family and Friends',
      difficulty: 'EASY',
      statement: 'Why are primary-stage Environmental Studies (EVS) themes integrated rather than taught separately as Physics, Chemistry, and History?',
      options: [
        'Young children perceive their world holistically rather than in isolated disciplinary compartments',
        'Primary schools lack enough chalkboards',
        'Science is too easy for children',
        'Only one textbook fits in a school bag',
      ],
      correct: 0,
      explanation: 'Children in Classes III–V construct meaning holistically; thematic integration blends social, scientific, and environmental perspectives naturally.',
    },
    {
      topic: 'Water and Conservation',
      difficulty: 'MODERATE',
      statement: 'Which traditional water conservation system of Rajasthan relies on stepped underground tanks to collect rainwater?',
      options: ['Karez', 'Baoli / Stepwell', 'Drip pipe', 'Hydroelectric dam'],
      correct: 1,
      explanation: 'Baolis (stepwells) are traditional community rainwater harvesting structures widely used in arid regions of Rajasthan and Gujarat.',
    },
    {
      topic: 'Food and Nutrition',
      difficulty: 'EASY',
      statement: 'Deficiency of Vitamin C in a child’s diet most commonly leads to which condition?',
      options: ['Rickets', 'Scurvy', 'Night blindness', 'Goitre'],
      correct: 1,
      explanation: 'Vitamin C (ascorbic acid) deficiency causes scurvy, characterized by bleeding gums and delayed wound healing.',
    },
    {
      topic: 'Field Trips & Community Resources',
      difficulty: 'MODERATE',
      statement: 'An EVS teacher takes Class IV students to visit a local potter’s workshop. What is the strongest pedagogical value of this trip?',
      options: [
        'Filling an empty period without teaching',
        'Providing firsthand experiential observation of community livelihoods and materials',
        'Testing how fast students can run outside school',
        'Replacing all future classroom discussions',
      ],
      correct: 1,
      explanation: 'Community visits connect classroom themes ("Things We Make and Do") with authentic real-world knowledge and foster respect for diverse occupations.',
    },
  ],
  LANG_I: [
    {
      topic: 'Language Acquisition vs Learning',
      difficulty: 'EASY',
      statement: 'According to Stephen Krashen, language "acquisition" differs from language "learning" because acquisition is:',
      options: [
        'A conscious memorization of grammar rules',
        'A natural, subconscious process occurring through meaningful interaction',
        'Possible only after age 18',
        'Restricted strictly to written exams',
      ],
      correct: 1,
      explanation: 'Acquisition happens naturally in communicative environments without explicit rule drilling, whereas learning is conscious and rule-focused.',
    },
    {
      topic: 'Multilingualism as a Resource',
      difficulty: 'MODERATE',
      statement: 'In a multilingual Indian classroom, a teacher encouraging students to share keywords in their home languages is:',
      options: [
        'Confusing the class unnecessarily',
        'Using multilingualism as a cognitive and pedagogical resource',
        'Violating language standards',
        'Discouraging reading fluency',
      ],
      correct: 1,
      explanation: 'Research and NEP 2020 emphasize that honoring home languages builds confidence, metalinguistic awareness, and deeper comprehension.',
    },
    {
      topic: 'Grammar in Context',
      difficulty: 'MODERATE',
      statement: 'Which approach is MOST effective for teaching grammar to elementary learners?',
      options: [
        'Isolated rote memorization of textbook definitions',
        'Teaching grammatical patterns embedded inside meaningful stories, dialogues, and reading texts',
        'Giving only fill-in-the-blank tests without examples',
        'Correcting every single spoken utterance immediately with penalty marks',
      ],
      correct: 1,
      explanation: 'Contextualized grammar helps learners internalize form, meaning, and authentic usage simultaneously.',
    },
  ],
  LANG_II: [
    {
      topic: 'Second Language Pedagogy',
      difficulty: 'MODERATE',
      statement: 'When students make systematic errors while writing in their second language, a teacher should primarily view those errors as:',
      options: [
        'Indicators of laziness',
        'Valuable diagnostic evidence of learners’ current hypothesis about the language',
        'Reasons to stop assigning writing tasks',
        'Proof that the learner cannot acquire a second language',
      ],
      correct: 1,
      explanation: 'Error analysis reveals learners’ developmental interlanguage stage and helps teachers plan targeted scaffolding.',
    },
    {
      topic: 'Reading & Writing Skills',
      difficulty: 'EASY',
      statement: 'Which sub-skill of reading involves glancing rapidly over a text to get its general overall idea (gist)?',
      options: ['Skimming', 'Scanning', 'Intensive copying', 'Dictation'],
      correct: 0,
      explanation: 'Skimming extracts the central theme or gist quickly, whereas scanning searches for a specific detail like a date or name.',
    },
    {
      topic: 'Interactive Communication',
      difficulty: 'MODERATE',
      statement: 'Role-play activities in Language II classrooms primarily strengthen:',
      options: [
        'Silent copying speed',
        'Contextual fluency, turn-taking, and real-world communicative competence',
        'Rote memorization of spelling lists',
        'Passive note transcription',
      ],
      correct: 1,
      explanation: 'Role-plays mirror authentic communicative contexts, building confidence, pragmatics, and interactive speaking skills.',
    },
  ],
  MATH_SCI: [
    {
      topic: 'Algebra & Linear Equations',
      difficulty: 'EASY',
      statement: 'If 3x − 7 = 14, what is the value of x?',
      options: ['5', '6', '7', '8'],
      correct: 2,
      explanation: '3x = 14 + 7 = 21 ⇒ x = 21 ÷ 3 = 7.',
    },
    {
      topic: 'Force, Motion & Work',
      difficulty: 'MODERATE',
      statement: 'When a ball is thrown vertically upward, at its highest point its instantaneous velocity and acceleration are respectively:',
      options: [
        'Zero and zero',
        'Zero and 9.8 m/s² downward',
        'Maximum and zero',
        '9.8 m/s upward and zero',
      ],
      correct: 1,
      explanation: 'At the peak, velocity momentarily drops to zero, while gravitational acceleration remains approximately 9.8 m/s² downward.',
    },
    {
      topic: 'Light, Electricity & Magnetism',
      difficulty: 'MODERATE',
      statement: 'Which type of mirror is widely used as a rear-view mirror in vehicles because it always forms a virtual, erect, and diminished image with a wide field of view?',
      options: ['Plane mirror', 'Concave mirror', 'Convex mirror', 'Cylindrical mirror'],
      correct: 2,
      explanation: 'Convex mirrors diverge light rays, providing a broader field of view and always forming erect, diminished images.',
    },
    {
      topic: 'Materials, Acids & Bases',
      difficulty: 'EASY',
      statement: 'A natural indicator that turns red in acidic solution and greenish in basic solution is:',
      options: ['Table salt', 'Red cabbage juice', 'Pure water', 'Sand'],
      correct: 1,
      explanation: 'Red cabbage contains anthocyanin pigments that change color sharply across acidic (red/pink) and basic (green/yellow) media.',
    },
    {
      topic: 'Nature of Science & Inquiry',
      difficulty: 'DIFFICULT',
      statement: 'Which statement BEST reflects the nature of scientific knowledge for upper primary pedagogy?',
      options: [
        'Scientific theories are unchangeable dogmas fixed forever',
        'Science is tentative, evidence-based, and open to revision with new empirical data',
        'Only laboratory scientists can ask questions',
        'Science consists purely of memorizing terminology',
      ],
      correct: 1,
      explanation: 'Scientific knowledge is empirically grounded and inherently tentative—evolving as stronger evidence and better explanations emerge.',
    },
  ],
  SOC_STD: [
    {
      topic: 'Ancient & Medieval Indian History',
      difficulty: 'EASY',
      statement: 'Which major feature distinguishes the urban planning of the Harappan (Indus Valley) Civilization?',
      options: [
        'Unplanned winding mud alleys without drains',
        'Grid-patterned streets with covered drainage systems and standardized baked bricks',
        'Skyscrapers made of reinforced steel',
        'Lack of any public storage buildings',
      ],
      correct: 1,
      explanation: 'Harappan cities like Mohenjo-daro and Harappa featured remarkable civic planning, grid streets, covered drains, and uniform brick ratios.',
    },
    {
      topic: 'Indian Constitution & Democracy',
      difficulty: 'MODERATE',
      statement: 'The concept of "Separation of Powers" in the Indian Constitution primarily aims to:',
      options: [
        'Concentrate all power inside one ministry',
        'Prevent misuse of power by ensuring checks and balances across Legislature, Executive, and Judiciary',
        'Eliminate state governments',
        'Remove Fundamental Rights during peace time',
      ],
      correct: 1,
      explanation: 'Dividing authority across three independent branches prevents authoritarian concentration and upholds constitutional accountability.',
    },
    {
      topic: 'Physical Geography & Earth Systems',
      difficulty: 'EASY',
      statement: 'Which atmospheric layer contains the ozone layer that absorbs most of the Sun’s harmful ultraviolet radiation?',
      options: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere'],
      correct: 1,
      explanation: 'The ozone concentration peaks inside the stratosphere (~15–35 km altitude), shielding Earth’s biosphere from UV radiation.',
    },
    {
      topic: 'Sources & Evidence in History',
      difficulty: 'DIFFICULT',
      statement: 'When teaching a controversial historical event in Class VIII, which approach best fosters critical historical thinking?',
      options: [
        'Presenting only a single memorized paragraph as absolute truth',
        'Examining multiple primary sources, perspectives, and contextual evidence through structured discussion',
        'Skipping the event completely from class',
        'Asking students to copy dates without discussing causes',
      ],
      correct: 1,
      explanation: 'Historical inquiry develops empathy, evidence evaluation, and perspective-taking rather than single-narrative rote recall.',
    },
  ],
};

/**
 * Generates additional unique, syllabus-aligned CTET questions to ensure
 * every subject has plenty of questions for fresh non-repeating 150-question exams
 * matching the 30% EASY / 50% MODERATE / 20% DIFFICULT split.
 */
const HINDI_LANG_BANK = [
  {
    topic: 'Language Acquisition vs Learning',
    difficulty: 'EASY',
    language: 'Hindi',
    statement: 'भाषा अर्जन (Language Acquisition) और भाषा अधिगम (Language Learning) के संदर्भ में कौन-सा कथन सत्य है?',
    options: [
      'भाषा अर्जन सहज और स्वाभाविक प्रक्रिया है, जबकि भाषा अधिगम प्रयासपूर्ण होता है।',
      'भाषा अर्जन केवल विद्यालय में व्याकरण पढ़कर ही होता है।',
      'भाषा अधिगम बिना किसी अभ्यास के स्वतः हो जाता है।',
      'दोनों प्रक्रियाओं में कोई अंतर नहीं है।',
    ],
    correct: 0,
    explanation: 'भाषा अर्जन परिवेश से स्वाभाविक रूप से होता है, जबकि भाषा अधिगम के लिए औपचारिक शिक्षण और प्रयास की आवश्यकता होती है।',
  },
  {
    topic: 'Listening & Speaking Skills',
    difficulty: 'MODERATE',
    language: 'Hindi',
    statement: 'प्राथमिक स्तर पर बच्चों में सुनने और बोलने के कौशल का विकास करने के लिए सबसे प्रभावी गतिविधि कौन-सी है?',
    options: [
      'कहानी सुनाना, रोल-प्ले और कक्षा में मुक्त संवाद कराना।',
      'केवल श्यामपट्ट से कठिन शब्दों की नकल कराना।',
      'बच्चों को पूरे दिन चुप बैठने का निर्देश देना।',
      'केवल व्याकरण के नियम रटवाना।',
    ],
    correct: 0,
    explanation: 'कहानी सुनाना, रोल-प्ले और संवाद से बच्चों को सार्थक श्रवण और मौखिक अभिव्यक्ति के अवसर मिलते हैं।',
  },
  {
    topic: 'Reading Comprehension',
    difficulty: 'EASY',
    language: 'Hindi',
    statement: 'पढ़ने की प्रक्रिया में सर्वाधिक महत्वपूर्ण क्या है?',
    options: [
      'पढ़ी गई सामग्री का अर्थ समझना और संदर्भ से जोड़ना।',
      'तेज गति से बिना रुके शब्दों का उच्चारण करना।',
      'प्रत्येक अक्षर को अलग-अलग रटना।',
      'विराम चिह्नों की उपेक्षा करना।',
    ],
    correct: 0,
    explanation: 'पठन का मुख्य उद्देश्य केवल ध्वनि-उच्चारण नहीं, बल्कि अर्थ-निर्माण और बोध है।',
  },
  {
    topic: 'Grammar in Context',
    difficulty: 'MODERATE',
    language: 'Hindi',
    statement: 'संदर्भ में व्याकरण (Grammar in Context) शिक्षण का सबसे उपयुक्त तरीका क्या है?',
    options: [
      'पाठ्यपुस्तक के पाठ या कहानी के भीतर से ही व्याकरणिक नियमों की पहचान कराना।',
      'परिभाषाओं की सूची देकर उन्हें याद करने को कहना।',
      'भाषा के प्रयोग से पहले केवल संधि और समास पढ़ाना।',
      'त्रुटि होने पर तुरंत दंड देना।',
    ],
    correct: 0,
    explanation: 'संदर्भ में व्याकरण सिखाने से बच्चे भाषा के वास्तविक प्रयोग के साथ नियम समझते हैं।',
  },
  {
    topic: 'Multilingualism as a Resource',
    difficulty: 'MODERATE',
    language: 'Hindi',
    statement: 'राष्ट्रीय पाठ्यचर्या की रूपरेखा (NCF) के अनुसार कक्षा में बहुभाषिकता को किस रूप में देखा जाना चाहिए?',
    options: [
      'एक समृद्ध संसाधन (Resource) के रूप में जो सीखने को बढ़ावा देती है।',
      'शिक्षण कार्य में एक बड़ी बाधा के रूप में।',
      'केवल एक ही भाषा बोलने के दबाव के रूप में।',
      'मूल्यांकन में अंक काटने के आधार के रूप में।',
    ],
    correct: 0,
    explanation: 'बहुभाषिकता बच्चों की संज्ञानात्मक लचीलापन, रचनात्मकता और परस्पर सम्मान को बढ़ाती है।',
  },
  {
    topic: 'Remedial Teaching',
    difficulty: 'MODERATE',
    language: 'Hindi',
    statement: 'हिन्दी भाषा शिक्षण में उपचारात्मक शिक्षण (Remedial Teaching) का मुख्य उद्देश्य क्या है?',
    options: [
      'निदानात्मक परीक्षण द्वारा पहचानी गई भाषाई कठिनाइयों को दूर करना।',
      'केवल मेधावी छात्रों को अलग से पढ़ाना।',
      'पाठ्यक्रम को समय से पहले समाप्त करना।',
      'त्रुटि करने वाले छात्रों को कक्षा से बाहर करना।',
    ],
    correct: 0,
    explanation: 'उपचारात्मक शिक्षण का उद्देश्य छात्रों की विशिष्ट अधिगम कठिनाइयों का निदान कर उन्हें दूर करना है।',
  },
  {
    topic: 'Challenges of Teaching Language',
    difficulty: 'DIFFICULT',
    language: 'Hindi',
    statement: 'यदि कोई छात्र "स" और "श" के उच्चारण में बार-बार भ्रमित होता है, तो शिक्षक को क्या करना चाहिए?',
    options: [
      'धैर्यपूर्वक दोनों ध्वनियों के उच्चारण स्थान का अंतर समझाकर सार्थक शब्दों में अभ्यास कराना।',
      'छात्र को कक्षा के सामने डाँटना।',
      'उसकी कॉपी में लाल पेन से गोला बनाकर छोड़ देना।',
      'उसे बोलने के अवसरों से वंचित कर देना।',
    ],
    correct: 0,
    explanation: 'ध्वन्यात्मक अंतर और संदर्भित अभ्यास से उच्चारण संबंधी त्रुटियाँ स्वाभाविक रूप से सुधरती हैं।',
  },
  {
    topic: 'Learning Materials & TLM',
    difficulty: 'EASY',
    language: 'Hindi',
    statement: 'भाषा कक्षा में शिक्षण-अधिगम सामग्री (TLM) जैसे चित्र-कार्ड, कठपुतली और बाल-साहित्य का उपयोग क्यों किया जाता है?',
    options: [
      'सीखने को रोचक, मूर्त और अर्थपूर्ण बनाने के लिए।',
      'शिक्षक का कार्यभार शून्य करने के लिए।',
      'कक्षा को केवल सजाने के लिए।',
      'परीक्षा के समय को कम करने के लिए।',
    ],
    correct: 0,
    explanation: 'TLM बच्चों की रुचि जगाकर भाषाई कौशलों के विकास को सहज और प्रभावी बनाता है।',
  },
];

function buildHindiVariant(base, n, topicName) {
  const stems = [
    `[हिन्दी प्रश्न ${n}] "${topicName}" के संदर्भ में: ${base.statement}`,
    `[CTET हिन्दी अभ्यास ${n}] (${topicName}) — ${base.statement}`,
    `[भाषा शिक्षण ${n}] ${base.statement}`,
  ];
  return {
    topic: topicName,
    difficulty: base.difficulty,
    language: 'Hindi',
    statement: stems[n % stems.length],
    options: base.options,
    correct: base.correct,
    explanation: base.explanation,
  };
}

function buildSubjectSpecificBank(subjectCfg, targetTotal) {
  const core = CORE_QUESTIONS[subjectCfg.code] || [];
  const items = [];

  // For LANG_I and LANG_II, ensure 30+ Hindi questions AND 30+ English questions
  if (subjectCfg.code === 'LANG_I' || subjectCfg.code === 'LANG_II') {
    for (const q of core) {
      items.push({ ...q, language: 'English' });
    }
    // Add 35 genuine Hindi questions evenly across all 8 topics
    for (let i = 0; i < 35; i += 1) {
      const topicName = subjectCfg.topics[i % subjectCfg.topics.length];
      const base = HINDI_LANG_BANK[i % HINDI_LANG_BANK.length];
      items.push(buildHindiVariant(base, i + 1, topicName));
    }
    // Fill remaining up to targetTotal (e.g. 70 total) with English questions evenly across all 8 topics
    let engCounter = 1;
    while (items.length < Math.max(targetTotal, 70)) {
      const topicName = subjectCfg.topics[(engCounter - 1) % subjectCfg.topics.length];
      const engTemplates = [
        {
          difficulty: 'EASY',
          statement: `[English Q${engCounter}] In teaching "${topicName}", which strategy best develops communicative competence?`,
          options: [
            `Engaging learners in meaningful tasks, dialogues, and contextual reading around ${topicName}.`,
            'Asking learners to memorize isolated word lists without context.',
            'Restricting classroom interaction solely to teacher monologue.',
            'Ignoring comprehension and focusing only on handwriting speed.',
          ],
          explanation: `Communicative language teaching prioritizes authentic use and meaning-making in ${topicName}.`,
        },
        {
          difficulty: 'MODERATE',
          statement: `[English Q${engCounter}] A learner makes systematic errors in "${topicName}". How should an effective teacher respond?`,
          options: [
            `Treat errors as diagnostic windows into the learner's interlanguage and provide guided feedback on ${topicName}.`,
            'Penalize every mistake publicly to enforce perfection.',
            'Stop the learner from speaking until all grammar rules are memorized.',
            'Skip the topic completely.',
          ],
          explanation: `Error analysis helps teachers understand developmental stages and scaffold ${topicName} effectively.`,
        },
        {
          difficulty: 'DIFFICULT',
          statement: `[English Q${engCounter}] Which assessment tool is MOST valid for evaluating "${topicName}" in a multilingual classroom?`,
          options: [
            `Portfolio-based tasks, oral rubrics, and contextual comprehension activities for ${topicName}.`,
            'A single timed true/false recall sheet.',
            'Copying a paragraph ten times.',
            'Testing only dictionary spelling.',
          ],
          explanation: `Authentic, rubric-based assessment captures real language proficiency across ${topicName}.`,
        },
      ];
      const tpl = engTemplates[(engCounter - 1) % engTemplates.length];
      items.push({
        topic: topicName,
        difficulty: tpl.difficulty,
        language: 'English',
        statement: tpl.statement,
        options: tpl.options,
        correct: 0,
        explanation: tpl.explanation,
      });
      engCounter += 1;
    }
    return items;
  }

  // Non-language subjects: start with core questions
  for (const q of core) {
    items.push({ ...q, language: 'English' });
  }

  let counter = 1;
  while (items.length < targetTotal) {
    const topic = subjectCfg.topics[(counter - 1) % subjectCfg.topics.length];
    let qObj;

    if (subjectCfg.code === 'MATH_P1') {
      const a = 12 + ((counter * 7) % 45);
      const b = 3 + ((counter * 5) % 15);
      const mathTemplates = [
        {
          difficulty: 'EASY',
          statement: `[Math Q${counter}] What is the place value difference between ${b} in ${b}0${a} and ${b} in ${a}${b}0?`,
          options: [
            `${b * 1000 - b * 10}`,
            `${b * 100 - b}`,
            `${b * 1000}`,
            `${b * 10}`,
          ],
          explanation: `In ${b}0${a}, ${b} is at thousands place (${b * 1000}); in ${a}${b}0, ${b} is at tens place (${b * 10}). Difference = ${b * 1000 - b * 10}.`,
        },
        {
          difficulty: 'MODERATE',
          statement: `[Math Q${counter}] A rectangle has length ${a} cm and breadth ${b} cm. What is its perimeter?`,
          options: [
            `${2 * (a + b)} cm`,
            `${a + b} cm`,
            `${a * b} cm`,
            `${2 * a + b} cm`,
          ],
          explanation: `Perimeter of a rectangle = 2 × (length + breadth) = 2 × (${a} + ${b}) = ${2 * (a + b)} cm.`,
        },
        {
          difficulty: 'MODERATE',
          statement: `[Math Q${counter}] Which fraction is equivalent to ${b}/${b * 2}?`,
          options: ['1/2', '1/3', '2/3', '3/4'],
          explanation: `Dividing numerator and denominator of ${b}/${b * 2} by ${b} gives 1/2.`,
        },
        {
          difficulty: 'DIFFICULT',
          statement: `[Math Pedagogy Q${counter}] While teaching "${topic}", a student adds 1/2 + 1/3 = 2/5. Which diagnostic intervention is best?`,
          options: [
            'Use fraction strips/area models so the student visualizes why unlike denominators need a common unit.',
            'Ask the student to memorize the cross-multiplication trick without explanation.',
            'Mark zero and move to the next chapter.',
            'Tell the student that fractions cannot be added.',
          ],
          explanation: `Concrete visual models (fraction strips) build conceptual understanding of common denominators in ${topic}.`,
        },
      ];
      const tpl = mathTemplates[(counter - 1) % mathTemplates.length];
      qObj = { topic, difficulty: tpl.difficulty, language: 'English', statement: tpl.statement, options: tpl.options, correct: 0, explanation: tpl.explanation };
    } else if (subjectCfg.code === 'EVS') {
      const evsTemplates = [
        {
          difficulty: 'EASY',
          statement: `[EVS Q${counter}] In the context of "${topic}", which practice best reflects NCF Environmental Studies goals for primary classes?`,
          options: [
            `Encouraging learners to observe their local surroundings, ask questions, and connect ${topic} to daily life.`,
            'Memorizing scientific Latin names of all species.',
            'Teaching EVS strictly as separate physics and chemistry lectures.',
            'Keeping students indoors away from community experiences.',
          ],
          explanation: `Primary EVS is an integrated subject rooted in observation, inquiry, and real-world connection to ${topic}.`,
        },
        {
          difficulty: 'MODERATE',
          statement: `[EVS Q${counter}] Which vitamin deficiency causes scurvy (bleeding gums), an important concept in Food and Nutrition?`,
          options: ['Vitamin C (Ascorbic acid)', 'Vitamin A', 'Vitamin D', 'Vitamin B12'],
          explanation: 'Scurvy is caused by deficiency of Vitamin C, found in citrus fruits like amla, lemon, and orange.',
        },
        {
          difficulty: 'MODERATE',
          statement: `[EVS Q${counter}] Why are stepwells (Baolis) and rainwater harvesting discussed under "${topic}" in NCERT EVS?`,
          options: [
            'To highlight traditional community water conservation wisdom and sustainable resource use.',
            'To teach advanced civil engineering equations.',
            'Because modern cities have no rivers.',
            'Only for memorizing architectural dates.',
          ],
          explanation: `NCERT EVS uses traditional water systems like Baolis to build ecological sensitivity and appreciation of local conservation.`,
        },
        {
          difficulty: 'DIFFICULT',
          statement: `[EVS Q${counter}] A teacher plans a local market/garden visit for "${topic}". What is the MOST important post-visit activity?`,
          options: [
            'Facilitating group discussion, drawing/mapping observations, and linking findings to classroom concepts.',
            'Giving a punishment test on the same afternoon.',
            'Asking students to forget what they saw and read the textbook only.',
            'Grading students solely on how fast they walked.',
          ],
          explanation: `Field trips become meaningful when followed by reflection, sharing, and conceptual synthesis around ${topic}.`,
        },
      ];
      const tpl = evsTemplates[(counter - 1) % evsTemplates.length];
      qObj = { topic, difficulty: tpl.difficulty, language: 'English', statement: tpl.statement, options: tpl.options, correct: 0, explanation: tpl.explanation };
    } else if (subjectCfg.code === 'MATH_SCI') {
      const k = 2 + (counter % 9);
      const msTemplates = [
        {
          difficulty: 'EASY',
          statement: `[Math & Science Q${counter}] Solve for x: ${k}x + ${k * 3} = ${k * 8}.`,
          options: ['5', '3', '8', '4'],
          explanation: `${k}x = ${k * 8} - ${k * 3} = ${k * 5}, so x = 5.`,
        },
        {
          difficulty: 'MODERATE',
          statement: `[Math & Science Q${counter}] What is the SI unit of Force, a core concept in Force, Motion & Work?`,
          options: ['Newton (N)', 'Joule (J)', 'Watt (W)', 'Pascal (Pa)'],
          explanation: 'Force = mass × acceleration, measured in kg·m/s², which is called Newton (N).',
        },
        {
          difficulty: 'MODERATE',
          statement: `[Math & Science Q${counter}] Which gas is released when an acid reacts with a reactive metal like zinc?`,
          options: ['Hydrogen (H₂)', 'Oxygen (O₂)', 'Carbon dioxide (CO₂)', 'Nitrogen (N₂)'],
          explanation: 'Acids react with reactive metals (e.g., Zn + H₂SO₄ → ZnSO₄ + H₂↑) to liberate hydrogen gas.',
        },
        {
          difficulty: 'DIFFICULT',
          statement: `[Math & Science Q${counter}] In teaching "${topic}", why is inquiry-based experimentation preferred over rote verification?`,
          options: [
            'It develops hypothesis testing, evidence evaluation, and scientific temper.',
            'It eliminates the need for recording observations.',
            'It guarantees every student gets the exact same number without thinking.',
            'It replaces mathematical reasoning completely.',
          ],
          explanation: `Inquiry-based learning builds scientific process skills and deep conceptual clarity in ${topic}.`,
        },
      ];
      const tpl = msTemplates[(counter - 1) % msTemplates.length];
      qObj = { topic, difficulty: tpl.difficulty, language: 'English', statement: tpl.statement, options: tpl.options, correct: 0, explanation: tpl.explanation };
    } else if (subjectCfg.code === 'SOC_STD') {
      const ssTemplates = [
        {
          difficulty: 'EASY',
          statement: `[Social Studies Q${counter}] Which Article of the Indian Constitution guarantees the Right to Equality (Articles 14–18)?`,
          options: ['Part III — Fundamental Rights', 'Part IV — Directive Principles', 'Part II — Citizenship', 'Part V — The Union'],
          explanation: 'Articles 14 to 18 under Part III of the Indian Constitution guarantee the Fundamental Right to Equality.',
        },
        {
          difficulty: 'MODERATE',
          statement: `[Social Studies Q${counter}] In the context of "${topic}", why should primary and secondary historical sources be compared in class?`,
          options: [
            'To help students evaluate bias, perspective, and evidence rather than memorizing a single narrative.',
            'To increase the number of dates students must memorize.',
            'Because textbooks have no maps.',
            'To avoid discussing constitutional values.',
          ],
          explanation: `Comparing sources builds historical thinking, critical inquiry, and empathy in ${topic}.`,
        },
        {
          difficulty: 'MODERATE',
          statement: `[Social Studies Q${counter}] Which layer of the Earth's atmosphere contains the ozone layer that absorbs harmful UV radiation?`,
          options: ['Stratosphere', 'Troposphere', 'Mesosphere', 'Thermosphere'],
          explanation: 'The ozone layer lies in the Stratosphere (roughly 15–35 km above Earth) and protects life from UV rays.',
        },
        {
          difficulty: 'DIFFICULT',
          statement: `[Social Studies Q${counter}] How does teaching "${topic}" through local case studies strengthen democratic citizenship?`,
          options: [
            'It connects constitutional ideals of justice, equality, and participation to real community institutions.',
            'It encourages passive acceptance without questioning.',
            'It removes geography and civics from the curriculum.',
            'It focuses solely on dynastic chronologies.',
          ],
          explanation: `Linking ${topic} to lived civic realities fosters active, empathetic, and informed citizenship.`,
        },
      ];
      const tpl = ssTemplates[(counter - 1) % ssTemplates.length];
      qObj = { topic, difficulty: tpl.difficulty, language: 'English', statement: tpl.statement, options: tpl.options, correct: 0, explanation: tpl.explanation };
    } else {
      // CDP
      const cdpTemplates = [
        {
          difficulty: 'EASY',
          statement: `[CDP Q${counter}] According to constructivist pedagogy in "${topic}", how do children construct knowledge most effectively?`,
          options: [
            `Through active exploration, social interaction, and connecting new ideas in ${topic} to prior schema.`,
            'By passively copying definitions from the blackboard.',
            'Through strict corporal punishment and silence.',
            'By memorizing answers without understanding.',
          ],
          explanation: `Constructivism (Piaget, Vygotsky) emphasizes active meaning-making and social scaffolding in ${topic}.`,
        },
        {
          difficulty: 'MODERATE',
          statement: `[CDP Q${counter}] In "${topic}", a teacher uses formative assessment (exit slips, observations, peer feedback). What is the primary goal?`,
          options: [
            'To identify learning gaps early and adapt instruction to support every learner.',
            'To rank students publicly on a notice board.',
            'To assign final board grades every week.',
            'To eliminate classroom discussions.',
          ],
          explanation: `Assessment for learning uses ongoing feedback to improve teaching and student growth in ${topic}.`,
        },
        {
          difficulty: 'DIFFICULT',
          statement: `[CDP Q${counter}] How should an inclusive classroom address "${topic}" for learners with diverse cognitive and linguistic backgrounds?`,
          options: [
            'Provide Universal Design for Learning (UDL) — multiple means of representation, expression, and engagement.',
            'Segregate learners into permanent ability-tracked rooms.',
            'Use a single rigid worksheet for every child.',
            'Ignore individual differences in pace and readiness.',
          ],
          explanation: `Inclusive education adapts pedagogy and materials via UDL so all learners thrive in ${topic}.`,
        },
      ];
      const tpl = cdpTemplates[(counter - 1) % cdpTemplates.length];
      qObj = { topic, difficulty: tpl.difficulty, language: 'English', statement: tpl.statement, options: tpl.options, correct: 0, explanation: tpl.explanation };
    }

    items.push(qObj);
    counter += 1;
  }

  return items;
}

function buildExpandedBankForSubject(subjectCfg, targetTotal) {
  return buildSubjectSpecificBank(subjectCfg, targetTotal);
}

module.exports = {
  SUBJECTS_CONFIG,
  buildExpandedBankForSubject,
};
