/**
 * BoardPulse — Verified 2027 Board Examination Catalog
 * Official datesheets & practical schedules sourced from:
 *  - CBSE (cbse.gov.in): Class X & XII Date Sheet 2027 (Circular dated Nov 6, 2026)
 *  - CISCE (cisce.org): ICSE Class 10 & ISC Class 12 Timetable 2027 (Released Nov 10, 2026)
 */

import {
  MS_PER_DAY,
  autoScheduleChapters,
  generateRevisionsForExams,
  sortExamsChronologically,
  toDateKey,
} from './logic.js';

export const BOARD_SOURCES = {
  cbse: {
    id: 'cbse',
    name: 'Central Board of Secondary Education (CBSE)',
    shortName: 'CBSE',
    season: '2027 Board Examinations',
    circularDate: 'November 6, 2026',
    url: 'https://www.cbse.gov.in',
    hostLabel: 'cbse.gov.in',
    timingNote: 'Theory papers begin at 10:30 AM IST (15-min reading time from 10:15 AM).',
  },
  icse: {
    id: 'icse',
    name: 'Council for the Indian School Certificate Examinations (ICSE)',
    shortName: 'ICSE (CISCE)',
    season: '2027 Board Examinations',
    circularDate: 'November 10, 2026',
    url: 'https://www.cisce.org',
    hostLabel: 'cisce.org',
    timingNote: 'ICSE theory papers begin at 10:15 AM IST (15-min reading time from 10:00 AM).',
  },
  isc: {
    id: 'isc',
    name: 'Council for the Indian School Certificate Examinations (ISC)',
    shortName: 'ISC (CISCE)',
    season: '2027 Board Examinations',
    circularDate: 'November 10, 2026',
    url: 'https://www.cisce.org',
    hostLabel: 'cisce.org',
    timingNote: 'ISC theory papers begin at 2:00 PM IST (15-min reading time from 1:45 PM).',
  },
  other: {
    id: 'other',
    name: 'Custom / State Board (Manual Setup)',
    shortName: 'Manual Board',
    season: '2027 Board Examinations',
    circularDate: 'User Entered',
    url: '',
    hostLabel: 'Manual entry',
    timingNote: 'Add your official board datesheet and syllabus chapters directly.',
  },
};

/**
 * Verified 2027 Subject Library (Date, Start Time, Subject Code, and Official 2026-27 Chapters)
 */
export const SUBJECT_CATALOG = {
  'cbse-12': {
    'eng-core': {
      id: 'eng-core',
      subject: 'English Core',
      code: '301',
      date: '2027-03-05',
      time: '10:30',
      chapters: [
        { title: 'Flamingo Prose: The Last Lesson, Lost Spring & Deep Water', estMinutes: 50 },
        { title: 'Flamingo Prose: The Rattrap, Indigo & Poets and Pancakes', estMinutes: 55 },
        { title: 'Flamingo Prose: The Interview & Going Places', estMinutes: 45 },
        { title: 'Flamingo Poetry: My Mother at Sixty-Six to Aunt Jennifer’s Tigers', estMinutes: 55 },
        { title: 'Vistas: The Third Level, The Tiger King & Journey to the End of the Earth', estMinutes: 55 },
        { title: 'Vistas: The Enemy, On the Face of It & Memories of Childhood', estMinutes: 55 },
        { title: 'Creative Writing: Notices, Invitations, Letters, Articles & Reports', estMinutes: 65 },
        { title: 'Unseen Passages & CBSE 2027 Sample Paper Practice', estMinutes: 75 },
      ],
    },
    physics: {
      id: 'physics',
      subject: 'Physics',
      code: '042',
      date: '2027-02-16',
      time: '10:30',
      chapters: [
        { title: 'Electric Charges, Fields & Gauss’s Law', estMinutes: 65 },
        { title: 'Electrostatic Potential & Capacitance', estMinutes: 65 },
        { title: 'Current Electricity & Kirchhoff’s Laws', estMinutes: 65 },
        { title: 'Moving Charges, Magnetism & Matter', estMinutes: 70 },
        { title: 'Electromagnetic Induction & Alternating Current', estMinutes: 70 },
        { title: 'Electromagnetic Waves & Ray Optics', estMinutes: 75 },
        { title: 'Wave Optics & Dual Nature of Radiation and Matter', estMinutes: 70 },
        { title: 'Atoms & Nuclei', estMinutes: 60 },
        { title: 'Semiconductor Electronics: Materials & Simple Circuits', estMinutes: 65 },
        { title: 'Key Derivations & NCERT Exemplar Numericals', estMinutes: 85 },
      ],
    },
    chemistry: {
      id: 'chemistry',
      subject: 'Chemistry',
      code: '043',
      date: '2027-02-27',
      time: '10:30',
      chapters: [
        { title: 'Solutions & Colligative Properties', estMinutes: 60 },
        { title: 'Electrochemistry & Nernst Equation', estMinutes: 65 },
        { title: 'Chemical Kinetics & Rate Laws', estMinutes: 60 },
        { title: 'The d- and f-Block Elements', estMinutes: 60 },
        { title: 'Coordination Compounds & Crystal Field Theory', estMinutes: 65 },
        { title: 'Haloalkanes and Haloarenes', estMinutes: 65 },
        { title: 'Alcohols, Phenols and Ethers', estMinutes: 70 },
        { title: 'Aldehydes, Ketones and Carboxylic Acids', estMinutes: 75 },
        { title: 'Amines & Biomolecules', estMinutes: 65 },
        { title: 'Organic Name Reactions, Conversions & Tests', estMinutes: 80 },
      ],
    },
    mathematics: {
      id: 'mathematics',
      subject: 'Mathematics',
      code: '041',
      date: '2027-03-09',
      time: '10:30',
      chapters: [
        { title: 'Relations, Functions & Inverse Trigonometric Functions', estMinutes: 65 },
        { title: 'Matrices & Determinants', estMinutes: 65 },
        { title: 'Continuity, Differentiability & Applications of Derivatives', estMinutes: 80 },
        { title: 'Indefinite & Definite Integrals', estMinutes: 85 },
        { title: 'Application of Integrals & Differential Equations', estMinutes: 75 },
        { title: 'Vector Algebra', estMinutes: 60 },
        { title: 'Three-Dimensional Geometry', estMinutes: 70 },
        { title: 'Linear Programming Problems (LPP)', estMinutes: 50 },
        { title: 'Probability & Bayes’ Theorem', estMinutes: 65 },
        { title: 'CBSE 2027 Case-Study & Timed Mock Paper', estMinutes: 90 },
      ],
    },
    biology: {
      id: 'biology',
      subject: 'Biology',
      code: '044',
      date: '2027-03-25',
      time: '10:30',
      chapters: [
        { title: 'Sexual Reproduction in Flowering Plants', estMinutes: 60 },
        { title: 'Human Reproduction & Reproductive Health', estMinutes: 65 },
        { title: 'Principles of Inheritance and Variation', estMinutes: 75 },
        { title: 'Molecular Basis of Inheritance', estMinutes: 80 },
        { title: 'Evolution', estMinutes: 55 },
        { title: 'Human Health and Disease & Microbes in Human Welfare', estMinutes: 65 },
        { title: 'Biotechnology: Principles, Processes & Applications', estMinutes: 70 },
        { title: 'Organisms and Populations, Ecosystem & Biodiversity', estMinutes: 65 },
      ],
    },
    accountancy: {
      id: 'accountancy',
      subject: 'Accountancy',
      code: '055',
      date: '2027-02-23',
      time: '10:30',
      chapters: [
        { title: 'Accounting for Partnership Firms — Fundamentals', estMinutes: 65 },
        { title: 'Goodwill: Nature and Valuation & Change in PSR', estMinutes: 65 },
        { title: 'Admission of a Partner', estMinutes: 75 },
        { title: 'Retirement, Death & Dissolution of Partnership Firm', estMinutes: 80 },
        { title: 'Accounting for Share Capital', estMinutes: 75 },
        { title: 'Issue of Debentures', estMinutes: 60 },
        { title: 'Financial Statements of a Company & Accounting Ratios', estMinutes: 70 },
        { title: 'Cash Flow Statement Full Practice Problems', estMinutes: 75 },
      ],
    },
    'business-studies': {
      id: 'business-studies',
      subject: 'Business Studies',
      code: '054',
      date: '2027-04-01',
      time: '10:30',
      chapters: [
        { title: 'Nature and Significance & Principles of Management', estMinutes: 55 },
        { title: 'Business Environment & Planning', estMinutes: 55 },
        { title: 'Organising & Staffing', estMinutes: 60 },
        { title: 'Directing & Controlling', estMinutes: 60 },
        { title: 'Financial Management', estMinutes: 65 },
        { title: 'Financial Markets & SEBI', estMinutes: 60 },
        { title: 'Marketing Management & Consumer Protection', estMinutes: 65 },
      ],
    },
    economics: {
      id: 'economics',
      subject: 'Economics',
      code: '030',
      date: '2027-03-16',
      time: '10:30',
      chapters: [
        { title: 'National Income and Related Aggregates', estMinutes: 70 },
        { title: 'Money and Banking', estMinutes: 55 },
        { title: 'Determination of Income and Employment', estMinutes: 70 },
        { title: 'Government Budget & Balance of Payments', estMinutes: 60 },
        { title: 'Indian Economy on the Eve of Independence & 1950–1990', estMinutes: 60 },
        { title: 'Economic Reforms since 1991 & Human Capital Formation', estMinutes: 60 },
        { title: 'Rural Development, Employment, Environment & Comparative Dev.', estMinutes: 65 },
      ],
    },
    history: {
      id: 'history',
      subject: 'History',
      code: '027',
      date: '2027-03-27',
      time: '10:30',
      chapters: [
        { title: 'Bricks, Beads and Bones & Kings, Farmers and Towns', estMinutes: 65 },
        { title: 'Kinship, Caste and Class & Thinkers, Beliefs and Buildings', estMinutes: 65 },
        { title: 'Through the Eyes of Travellers & Bhakti-Sufi Traditions', estMinutes: 65 },
        { title: 'An Imperial Capital: Vijayanagara & Peasants, Zamindars and the State', estMinutes: 65 },
        { title: 'Colonialism and the Countryside & Rebels and the Raj', estMinutes: 65 },
        { title: 'Mahatma Gandhi & Framing the Constitution + Map Work', estMinutes: 70 },
      ],
    },
    'political-science': {
      id: 'political-science',
      subject: 'Political Science',
      code: '028',
      date: '2027-03-19',
      time: '10:30',
      chapters: [
        { title: 'The End of Bipolarity & Contemporary Centres of Power', estMinutes: 60 },
        { title: 'Contemporary South Asia & International Organisations', estMinutes: 60 },
        { title: 'Security, Environment & Globalisation', estMinutes: 60 },
        { title: 'Challenges of Nation Building & Era of One-Party Dominance', estMinutes: 60 },
        { title: 'Planned Development, External Relations & Democratic Resurgence', estMinutes: 65 },
        { title: 'Regional Aspirations & Recent Developments in Indian Politics', estMinutes: 60 },
      ],
    },
    geography: {
      id: 'geography',
      subject: 'Geography',
      code: '029',
      date: '2027-02-25',
      time: '10:30',
      chapters: [
        { title: 'Human Geography: Nature, Population & Human Development', estMinutes: 60 },
        { title: 'Primary, Secondary, Tertiary & Quaternary Activities', estMinutes: 65 },
        { title: 'Transport, Communication & International Trade', estMinutes: 60 },
        { title: 'India: Population, Human Settlements & Land Resources', estMinutes: 60 },
        { title: 'Water, Mineral, Energy Resources & Planning in India', estMinutes: 65 },
        { title: 'Transport, Geographical Perspective & India/World Map Work', estMinutes: 65 },
      ],
    },
    'computer-science': {
      id: 'computer-science',
      subject: 'Computer Science',
      code: '083',
      date: '2027-03-31',
      time: '10:30',
      chapters: [
        { title: 'Python Revision Tour, Functions & Exception Handling', estMinutes: 60 },
        { title: 'File Handling: Text, Binary & CSV Files', estMinutes: 65 },
        { title: 'Data Structures: Stack Operations in Python', estMinutes: 50 },
        { title: 'Computer Networks, Topologies & Network Protocols', estMinutes: 60 },
        { title: 'Relational Databases & SQL Queries (Joins, Group By)', estMinutes: 65 },
        { title: 'Interface of Python with MySQL & Sample Paper', estMinutes: 65 },
      ],
    },
    'informatics-practices': {
      id: 'informatics-practices',
      subject: 'Informatics Practices',
      code: '065',
      date: '2027-03-31',
      time: '10:30',
      chapters: [
        { title: 'Data Handling using Pandas (Series & DataFrames)', estMinutes: 65 },
        { title: 'Data Visualization with Matplotlib', estMinutes: 55 },
        { title: 'Database Query using SQL (Math, Text, Date & Aggregate)', estMinutes: 65 },
        { title: 'Introduction to Computer Networks & Internet', estMinutes: 55 },
        { title: 'Societal Impacts: Digital Footprints, IPR & Cyber Safety', estMinutes: 50 },
      ],
    },
    'physical-education': {
      id: 'physical-education',
      subject: 'Physical Education',
      code: '048',
      date: '2027-02-18',
      time: '10:30',
      chapters: [
        { title: 'Management of Sporting Events & Fixtures', estMinutes: 50 },
        { title: 'Children & Women in Sports and Yoga Preventive Measures', estMinutes: 55 },
        { title: 'Physical Education for CWSN & Sports Nutrition', estMinutes: 55 },
        { title: 'Test & Measurement, Physiology & Injuries in Sports', estMinutes: 60 },
        { title: 'Biomechanics, Psychology & Training in Sports', estMinutes: 60 },
      ],
    },
    psychology: {
      id: 'psychology',
      subject: 'Psychology',
      code: '037',
      date: '2027-03-02',
      time: '10:30',
      chapters: [
        { title: 'Variations in Psychological Attributes', estMinutes: 60 },
        { title: 'Self and Personality', estMinutes: 60 },
        { title: 'Meeting Life Challenges', estMinutes: 55 },
        { title: 'Psychological Disorders & Therapeutic Approaches', estMinutes: 65 },
        { title: 'Attitude, Social Cognition & Social Influence', estMinutes: 60 },
      ],
    },
    sociology: {
      id: 'sociology',
      subject: 'Sociology',
      code: '039',
      date: '2027-03-30',
      time: '10:30',
      chapters: [
        { title: 'Demographic Structure & Social Institutions in India', estMinutes: 60 },
        { title: 'Social Inequality, Exclusion & Cultural Diversity', estMinutes: 60 },
        { title: 'Structural & Cultural Change in India', estMinutes: 60 },
        { title: 'Change and Development in Rural & Industrial Society', estMinutes: 60 },
        { title: 'Social Movements & Globalisation', estMinutes: 55 },
      ],
    },
    'hindi-core': {
      id: 'hindi-core',
      subject: 'Hindi Core',
      code: '302',
      date: '2027-03-13',
      time: '10:30',
      chapters: [
        { title: 'Aaroh Bhag-2: Kavya Khand Complete Revision', estMinutes: 60 },
        { title: 'Aaroh Bhag-2: Gadya Khand Complete Revision', estMinutes: 60 },
        { title: 'Vitan Bhag-2: Silver Wedding, Joojh & Ateet Mein Dabe Paon', estMinutes: 55 },
        { title: 'Abhivyakti aur Madhyam & Rachnatmak Lekhan', estMinutes: 60 },
      ],
    },
  },

  'isc-12': {
    'eng-p1': {
      id: 'eng-p1',
      subject: 'English Paper 1 (Language)',
      code: '801-1',
      date: '2027-02-10',
      time: '14:00',
      chapters: [
        { title: 'Composition Essays (Narrative, Argumentative & Reflective)', estMinutes: 60 },
        { title: 'Directed Writing: Article, Book Review, Speech & Statement of Purpose', estMinutes: 60 },
        { title: 'Proposal Writing Format & Marking Scheme Practice', estMinutes: 45 },
        { title: 'Functional Grammar Transformations & Phrasal Verbs', estMinutes: 60 },
        { title: 'Comprehension & 100-Word Grid Precis Writing', estMinutes: 60 },
      ],
    },
    'eng-p2': {
      id: 'eng-p2',
      subject: 'English Paper 2 (Literature)',
      code: '801-2',
      date: '2027-02-15',
      time: '14:00',
      chapters: [
        { title: 'Macbeth: Acts III, IV & V Key Soliloquies and Themes', estMinutes: 70 },
        { title: 'Prism Short Stories: Atithi, The Cookie Lady & There Will Come Soft Rains', estMinutes: 65 },
        { title: 'Prism Short Stories: Indigo & The Medicine Bag', estMinutes: 55 },
        { title: 'Rhapsody Poetry: Telephone Conversation, Tithonus & Beethoven', estMinutes: 60 },
        { title: 'Rhapsody Poetry: Small Towns and the River & Death Be Not Proud', estMinutes: 55 },
      ],
    },
    physics: {
      id: 'physics',
      subject: 'Physics (Paper 1 Theory)',
      code: '861',
      date: '2027-03-08',
      time: '14:00',
      chapters: [
        { title: 'Electrostatics & Gauss’s Theorem', estMinutes: 65 },
        { title: 'Current Electricity & Potentiometer Circuits', estMinutes: 65 },
        { title: 'Magnetic Effects of Current, Magnetism & EMI', estMinutes: 75 },
        { title: 'Alternating Current & Electromagnetic Waves', estMinutes: 65 },
        { title: 'Ray & Wave Optics (Interference & Diffraction)', estMinutes: 75 },
        { title: 'Dual Nature, Atoms, Nuclei & Semiconductors', estMinutes: 70 },
        { title: 'ISC Specimen Paper & Derivations Drill', estMinutes: 80 },
      ],
    },
    chemistry: {
      id: 'chemistry',
      subject: 'Chemistry (Paper 1 Theory)',
      code: '862',
      date: '2027-02-24',
      time: '14:00',
      chapters: [
        { title: 'Solutions, Electrochemistry & Chemical Kinetics', estMinutes: 75 },
        { title: 'd- and f-Block Elements & Coordination Compounds', estMinutes: 70 },
        { title: 'Haloalkanes, Haloarenes, Alcohols, Phenols & Ethers', estMinutes: 75 },
        { title: 'Aldehydes, Ketones, Carboxylic Acids & Organic Nitrogen', estMinutes: 80 },
        { title: 'Biomolecules & Named Organic Conversions', estMinutes: 65 },
      ],
    },
    mathematics: {
      id: 'mathematics',
      subject: 'Mathematics (Sections A, B & C)',
      code: '860',
      date: '2027-03-01',
      time: '14:00',
      chapters: [
        { title: 'Relations, Functions & Inverse Trigonometric Functions', estMinutes: 65 },
        { title: 'Matrices & Determinants (Martin’s Rule)', estMinutes: 65 },
        { title: 'Differentiation, Applications & Indefinite/Definite Integrals', estMinutes: 85 },
        { title: 'Differential Equations & Probability (Bayes’ Theorem)', estMinutes: 75 },
        { title: 'Section B: Vectors & 3D Geometry (Lines and Planes)', estMinutes: 75 },
        { title: 'Section C (if opted): Linear Regression & Linear Programming', estMinutes: 65 },
      ],
    },
    biology: {
      id: 'biology',
      subject: 'Biology (Paper 1 Theory)',
      code: '863',
      date: '2027-03-15',
      time: '14:00',
      chapters: [
        { title: 'Reproduction in Flowering Plants & Humans', estMinutes: 65 },
        { title: 'Genetics, Inheritance & Molecular Basis', estMinutes: 80 },
        { title: 'Evolution & Human Health and Diseases', estMinutes: 65 },
        { title: 'Biotechnology Principles, Processes & Applications', estMinutes: 70 },
        { title: 'Ecology, Ecosystem & Biodiversity Conservation', estMinutes: 65 },
      ],
    },
    accounts: {
      id: 'accounts',
      subject: 'Accountancy',
      code: '858',
      date: '2027-02-26',
      time: '14:00',
      chapters: [
        { title: 'Partnership Fundamentals, Goodwill & Admission', estMinutes: 75 },
        { title: 'Retirement, Death & Dissolution of Partnership', estMinutes: 75 },
        { title: 'Joint Stock Company: Issue of Shares & Debentures', estMinutes: 75 },
        { title: 'Final Accounts of Companies (Schedule III)', estMinutes: 65 },
        { title: 'Ratio Analysis & Cash Flow Statement', estMinutes: 75 },
      ],
    },
    commerce: {
      id: 'commerce',
      subject: 'Commerce',
      code: '857',
      date: '2027-03-29',
      time: '14:00',
      chapters: [
        { title: 'Business Environment & Financing (Capital & Sources)', estMinutes: 65 },
        { title: 'Banking — Latest Trends & Digital Payments', estMinutes: 55 },
        { title: 'Management: Principles, Planning, Organising & Staffing', estMinutes: 65 },
        { title: 'Directing, Controlling & Coordination', estMinutes: 60 },
        { title: 'Marketing Concepts, Mix & Consumer Protection Act', estMinutes: 65 },
      ],
    },
    economics: {
      id: 'economics',
      subject: 'Economics',
      code: '856',
      date: '2027-02-18',
      time: '14:00',
      chapters: [
        { title: 'Microeconomics: Demand, Elasticity & Consumer Equilibrium', estMinutes: 65 },
        { title: 'Production, Cost, Revenue & Forms of Market', estMinutes: 70 },
        { title: 'Theory of Income and Employment', estMinutes: 65 },
        { title: 'Money, Banking, Balance of Payments & Fiscal Policy', estMinutes: 65 },
        { title: 'National Income Accounting & Numericals', estMinutes: 70 },
      ],
    },
    history: {
      id: 'history',
      subject: 'History',
      code: '851',
      date: '2027-03-19',
      time: '14:00',
      chapters: [
        { title: 'Towards Independence & Partition (1939–1947)', estMinutes: 65 },
        { title: 'Establishment of Indian Democracy & Emergency (1947–1977)', estMinutes: 65 },
        { title: 'World War II & Decolonisation in Asia and Africa', estMinutes: 65 },
        { title: 'Cold War, Protest Movements & Middle East Conflict', estMinutes: 65 },
      ],
    },
    'political-science': {
      id: 'political-science',
      subject: 'Political Science',
      code: '852',
      date: '2027-04-02',
      time: '14:00',
      chapters: [
        { title: 'Forms of Government & Constitutions (UK, USA, India)', estMinutes: 65 },
        { title: 'Franchise, Representation & Organs of Government', estMinutes: 65 },
        { title: 'Indian Constitution: Fundamental Rights, DPSP & Federalism', estMinutes: 65 },
        { title: 'Local Self-Government & Challenges to Indian Democracy', estMinutes: 60 },
      ],
    },
    geography: {
      id: 'geography',
      subject: 'Geography',
      code: '853',
      date: '2027-03-12',
      time: '14:00',
      chapters: [
        { title: 'Physical Setting of India: Geological Evolution & Drainage', estMinutes: 65 },
        { title: 'Climate, Natural Vegetation & Population of India', estMinutes: 60 },
        { title: 'Resources, Agriculture, Industries & Transport', estMinutes: 65 },
        { title: 'Regional Economic Development & India Map Work', estMinutes: 65 },
      ],
    },
    'computer-science': {
      id: 'computer-science',
      subject: 'Computer Science (Paper 1 Theory)',
      code: '868',
      date: '2027-03-17',
      time: '14:00',
      chapters: [
        { title: 'Boolean Algebra, Karnaugh Maps & Logic Gates', estMinutes: 65 },
        { title: 'Java OOP, Recursion & Computational Complexity', estMinutes: 70 },
        { title: 'Data Structures: Stacks, Queues, Linked Lists & Binary Trees', estMinutes: 75 },
        { title: 'Inheritance, Interfaces & ISC Java Coding Practice', estMinutes: 65 },
      ],
    },
    'physical-education': {
      id: 'physical-education',
      subject: 'Physical Education',
      code: '875',
      date: '2027-03-03',
      time: '14:00',
      chapters: [
        { title: 'Sociological Aspects & Training Methods in Sports', estMinutes: 55 },
        { title: 'Career Aspects, Competitions & Health Education', estMinutes: 55 },
        { title: 'Sports Injuries, First Aid & Chosen Two Games Rules', estMinutes: 60 },
      ],
    },
    psychology: {
      id: 'psychology',
      subject: 'Psychology',
      code: '855',
      date: '2027-03-31',
      time: '14:00',
      chapters: [
        { title: 'Intelligence, Ability & Personality Theories', estMinutes: 60 },
        { title: 'Lifespan Development & Stress Management', estMinutes: 60 },
        { title: 'Psychological Disorders, Psychotherapy & Social Thought', estMinutes: 65 },
      ],
    },
    hindi: {
      id: 'hindi',
      subject: 'Hindi',
      code: '805',
      date: '2027-02-22',
      time: '14:00',
      chapters: [
        { title: 'Nibandh, Apathit Gadyansh & Vyakaran', estMinutes: 55 },
        { title: 'Gadya Sankalan & Kavya Manjari Chapters', estMinutes: 65 },
        { title: 'Sara Akash / Aashadh Ka Ek Din Full Revision', estMinutes: 65 },
      ],
    },
  },

  'cbse-10': {
    'math-std': {
      id: 'math-std',
      subject: 'Mathematics (Standard)',
      code: '041',
      date: '2027-02-17',
      time: '10:30',
      chapters: [
        { title: 'Real Numbers, Polynomials & Pair of Linear Equations', estMinutes: 65 },
        { title: 'Quadratic Equations & Arithmetic Progressions', estMinutes: 65 },
        { title: 'Triangles & Coordinate Geometry', estMinutes: 70 },
        { title: 'Introduction to Trigonometry & Applications', estMinutes: 70 },
        { title: 'Circles & Areas Related to Circles', estMinutes: 65 },
        { title: 'Surface Areas, Volumes, Statistics & Probability', estMinutes: 70 },
        { title: 'CBSE 2027 Standard Sample Paper Drill', estMinutes: 80 },
      ],
    },
    'math-basic': {
      id: 'math-basic',
      subject: 'Mathematics (Basic)',
      code: '241',
      date: '2027-02-17',
      time: '10:30',
      chapters: [
        { title: 'Real Numbers, Polynomials & Linear Equations (NCERT)', estMinutes: 55 },
        { title: 'Quadratic Equations & Arithmetic Progressions', estMinutes: 55 },
        { title: 'Triangles, Coordinate Geometry & Basic Trigonometry', estMinutes: 65 },
        { title: 'Circles, Mensuration, Statistics & Probability', estMinutes: 65 },
      ],
    },
    science: {
      id: 'science',
      subject: 'Science',
      code: '086',
      date: '2027-02-22',
      time: '10:30',
      chapters: [
        { title: 'Chemical Reactions, Acids, Bases, Salts & Metals/Non-Metals', estMinutes: 65 },
        { title: 'Carbon and its Compounds', estMinutes: 65 },
        { title: 'Life Processes & Control and Coordination', estMinutes: 65 },
        { title: 'How do Organisms Reproduce & Heredity', estMinutes: 60 },
        { title: 'Light — Reflection, Refraction & The Human Eye', estMinutes: 70 },
        { title: 'Electricity, Magnetic Effects & Our Environment', estMinutes: 70 },
      ],
    },
    english: {
      id: 'english',
      subject: 'English Language & Literature',
      code: '184',
      date: '2027-02-26',
      time: '10:30',
      chapters: [
        { title: 'First Flight: Prose Chapters (A Letter to God to The Proposal)', estMinutes: 60 },
        { title: 'First Flight: Complete Poetry Anthology & Poetic Devices', estMinutes: 55 },
        { title: 'Footprints Without Feet: Supplementary Reader Stories', estMinutes: 55 },
        { title: 'Grammar, Formal Letters, Analytical Paragraph & Unseen Passages', estMinutes: 65 },
      ],
    },
    'hindi-a': {
      id: 'hindi-a',
      subject: 'Hindi Course-A',
      code: '002',
      date: '2027-03-03',
      time: '10:30',
      chapters: [
        { title: 'Kshitij Bhag-2: Kavya Khand & Gadya Khand', estMinutes: 65 },
        { title: 'Kritika Bhag-2: Supplementary Stories', estMinutes: 50 },
        { title: 'Vyakaran (Rachna, Vachya, Pad Parichay, Alankar) & Lekhan', estMinutes: 60 },
      ],
    },
    'social-science': {
      id: 'social-science',
      subject: 'Social Science',
      code: '087',
      date: '2027-03-08',
      time: '10:30',
      chapters: [
        { title: 'History: Nationalism in Europe, India & Print Culture', estMinutes: 65 },
        { title: 'Geography: Resources, Agriculture, Minerals & Manufacturing', estMinutes: 65 },
        { title: 'Civics: Power Sharing, Federalism, Parties & Democracy', estMinutes: 60 },
        { title: 'Economics: Development, Sectors, Money & Globalisation', estMinutes: 60 },
        { title: 'CBSE Class 10 Complete Map Work Practice', estMinutes: 50 },
      ],
    },
    'it-402': {
      id: 'it-402',
      subject: 'Information Technology',
      code: '402',
      date: '2027-02-24',
      time: '10:30',
      chapters: [
        { title: 'Employability Skills: Communication, Self-Mgmt & ICT', estMinutes: 45 },
        { title: 'Digital Documentation & Electronic Spreadsheet (Advanced)', estMinutes: 55 },
        { title: 'Database Management System (SQL & Forms/Reports)', estMinutes: 55 },
        { title: 'Maintain Healthy, Safe and Secure Working Environment', estMinutes: 45 },
      ],
    },
    'ca-165': {
      id: 'ca-165',
      subject: 'Computer Applications',
      code: '165',
      date: '2027-02-24',
      time: '10:30',
      chapters: [
        { title: 'Networking, Internet Protocols & Web Services', estMinutes: 50 },
        { title: 'HTML5 Forms, Tables, Audio/Video & CSS Styling', estMinutes: 55 },
        { title: 'Cyber Ethics, Netiquettes & Open Source Licenses', estMinutes: 45 },
      ],
    },
    sanskrit: {
      id: 'sanskrit',
      subject: 'Sanskrit',
      code: '122',
      date: '2027-03-01',
      time: '10:30',
      chapters: [
        { title: 'Shemushi Bhag-2: Complete Prose & Shloka Chapters', estMinutes: 60 },
        { title: 'Vyakaran: Sandhi, Samas, Pratyaya & Vachya Parivartan', estMinutes: 55 },
        { title: 'Rachnatmak Karya: Patra Lekhan & Chitra Varnan', estMinutes: 50 },
      ],
    },
    'hindi-b': {
      id: 'hindi-b',
      subject: 'Hindi Course-B',
      code: '085',
      date: '2027-03-03',
      time: '10:30',
      chapters: [
        { title: 'Sparsh Bhag-2: Padya & Gadya Chapters', estMinutes: 60 },
        { title: 'Sanchayan Bhag-2: Harihar Kaka, Sapnon Ke Se Din & Topi Shukla', estMinutes: 55 },
        { title: 'Vyakaran & Rachnatmak Lekhan Practice', estMinutes: 55 },
      ],
    },
  },

  'icse-10': {
    'eng-p1': {
      id: 'eng-p1',
      subject: 'English Language (Paper 1)',
      code: '01-1',
      date: '2027-02-15',
      time: '10:15',
      chapters: [
        { title: 'Composition Essays & Picture Composition', estMinutes: 55 },
        { title: 'Formal & Informal Letters, Notice and Email Writing', estMinutes: 55 },
        { title: 'Unseen Comprehension & 50-Word Grid Summary', estMinutes: 50 },
        { title: 'Functional Grammar: Prepositions, Tenses & Synthesis', estMinutes: 55 },
      ],
    },
    'eng-p2': {
      id: 'eng-p2',
      subject: 'Literature in English (Paper 2)',
      code: '01-2',
      date: '2027-02-18',
      time: '10:15',
      chapters: [
        { title: 'Julius Caesar: Acts III, IV & V Scene Analysis', estMinutes: 70 },
        { title: 'Treasure Chest Short Stories (With the Photographer to The Last Lesson)', estMinutes: 65 },
        { title: 'Treasure Chest Poems (Haunted Houses to A Considerable Speck)', estMinutes: 60 },
      ],
    },
    mathematics: {
      id: 'mathematics',
      subject: 'Mathematics',
      code: '51',
      date: '2027-02-22',
      time: '10:15',
      chapters: [
        { title: 'Commercial Maths: GST, Banking & Shares and Dividends', estMinutes: 60 },
        { title: 'Algebra: Linear Inequations, Quadratics, Matrices & AP/GP', estMinutes: 75 },
        { title: 'Coordinate Geometry: Reflection, Section & Equation of a Line', estMinutes: 65 },
        { title: 'Geometry: Similarity, Loci, Circles & Tangents', estMinutes: 75 },
        { title: 'Mensuration, Trigonometry, Statistics & Probability', estMinutes: 75 },
      ],
    },
    'history-civics': {
      id: 'history-civics',
      subject: 'History & Civics (H.C.G. Paper 1)',
      code: '50-1',
      date: '2027-02-26',
      time: '10:15',
      chapters: [
        { title: 'Civics: Union Parliament, President, PM & Supreme Court', estMinutes: 60 },
        { title: 'Indian National Movement (1857–1917 & Gandhian Era)', estMinutes: 70 },
        { title: 'Independence, Partition & Contemporary World Wars / UN', estMinutes: 65 },
      ],
    },
    geography: {
      id: 'geography',
      subject: 'Geography (H.C.G. Paper 2)',
      code: '50-2',
      date: '2027-03-01',
      time: '10:15',
      chapters: [
        { title: 'Topographical Map Interpretation & India Map Marking', estMinutes: 65 },
        { title: 'Climate, Soil Resources, Natural Vegetation & Water', estMinutes: 65 },
        { title: 'Minerals, Agriculture, Industries, Transport & Waste Mgmt', estMinutes: 65 },
      ],
    },
    hindi: {
      id: 'hindi',
      subject: 'Hindi (Second Language)',
      code: '05',
      date: '2027-03-04',
      time: '10:15',
      chapters: [
        { title: 'Nibandh, Patra, Apathit Gadyansh & Vyakaran', estMinutes: 55 },
        { title: 'Sahitya Sagar: Prose & Poetry Chapters', estMinutes: 65 },
        { title: 'Ekanki Sanchay / Naya Raasta Complete Revision', estMinutes: 60 },
      ],
    },
    physics: {
      id: 'physics',
      subject: 'Physics (Science Paper 1)',
      code: '52-1',
      date: '2027-03-08',
      time: '10:15',
      chapters: [
        { title: 'Force, Work, Energy, Power & Machines', estMinutes: 65 },
        { title: 'Refraction of Light, Lenses & Electromagnetic Spectrum', estMinutes: 70 },
        { title: 'Sound, Current Electricity & Household Circuits', estMinutes: 70 },
        { title: 'Electromagnetism, Calorimetry & Radioactivity', estMinutes: 70 },
      ],
    },
    chemistry: {
      id: 'chemistry',
      subject: 'Chemistry (Science Paper 2)',
      code: '52-2',
      date: '2027-03-12',
      time: '10:15',
      chapters: [
        { title: 'Periodic Properties, Chemical Bonding & Acids/Bases/Salts', estMinutes: 65 },
        { title: 'Analytical Chemistry, Mole Concept & Electrolysis', estMinutes: 70 },
        { title: 'Metallurgy & Study of Compounds (HCl, NH3, HNO3, H2SO4)', estMinutes: 75 },
        { title: 'Organic Chemistry: Alkanes, Alkenes, Alkynes, Alcohols & Acids', estMinutes: 70 },
      ],
    },
    biology: {
      id: 'biology',
      subject: 'Biology (Science Paper 3)',
      code: '52-3',
      date: '2027-03-15',
      time: '10:15',
      chapters: [
        { title: 'Cell Division, Genetics & Plant Physiology (Photosynthesis/Transpiration)', estMinutes: 70 },
        { title: 'Human Circulatory, Excretory, Nervous & Endocrine Systems', estMinutes: 75 },
        { title: 'Reproductive System, Population, Human Evolution & Pollution', estMinutes: 65 },
      ],
    },
    'computer-applications': {
      id: 'computer-applications',
      subject: 'Computer Applications (Group III)',
      code: '86',
      date: '2027-03-17',
      time: '10:15',
      chapters: [
        { title: 'Java OOP, Class as Basis of Computation & Constructors', estMinutes: 60 },
        { title: 'User-Defined Methods, Library Classes & Encapsulation', estMinutes: 60 },
        { title: 'Arrays (Sorting, Binary Search) & String Handling Programs', estMinutes: 70 },
      ],
    },
    'commercial-applications': {
      id: 'commercial-applications',
      subject: 'Commercial Applications (Group III)',
      code: '88',
      date: '2027-03-17',
      time: '10:15',
      chapters: [
        { title: 'Markets, Marketing Mix, Advertising & Brand Promotion', estMinutes: 55 },
        { title: 'GAAP, Financial Accounting & Banking Operations', estMinutes: 60 },
        { title: 'Human Resource Management & Public Relations', estMinutes: 55 },
      ],
    },
    'economic-applications': {
      id: 'economic-applications',
      subject: 'Economic Applications (Group III)',
      code: '87',
      date: '2027-03-17',
      time: '10:15',
      chapters: [
        { title: 'Demand, Supply, Elasticity & Factors of Production', estMinutes: 60 },
        { title: 'Alternative Market Structures & Role of State', estMinutes: 55 },
        { title: 'Money, Inflation & Commercial/Central Banking', estMinutes: 60 },
      ],
    },
  },
};

/**
 * Stream definitions for Class 12 (Pure Science, Bio Science, Commerce, Arts)
 * and unified core structure for Class 10.
 */
export const STREAMS_BY_BOARD = {
  'cbse-12': [
    {
      id: 'pure-science',
      name: 'Pure Science (PCM)',
      subtitle: 'English Core, Physics, Chemistry & Mathematics',
      coreIds: ['eng-core', 'physics', 'chemistry', 'mathematics'],
      optionalIds: ['computer-science', 'informatics-practices', 'physical-education', 'economics', 'psychology', 'hindi-core'],
    },
    {
      id: 'bio-science',
      name: 'Bio Science (PCB)',
      subtitle: 'English Core, Physics, Chemistry & Biology',
      coreIds: ['eng-core', 'physics', 'chemistry', 'biology'],
      optionalIds: ['mathematics', 'psychology', 'physical-education', 'computer-science', 'informatics-practices', 'hindi-core'],
    },
    {
      id: 'commerce',
      name: 'Commerce',
      subtitle: 'English Core, Accountancy, Business Studies & Economics',
      coreIds: ['eng-core', 'accountancy', 'business-studies', 'economics'],
      optionalIds: ['mathematics', 'informatics-practices', 'physical-education', 'computer-science', 'psychology', 'hindi-core'],
    },
    {
      id: 'arts',
      name: 'Arts / Humanities',
      subtitle: 'English Core, History, Political Science & Geography',
      coreIds: ['eng-core', 'history', 'political-science', 'geography'],
      optionalIds: ['economics', 'psychology', 'sociology', 'physical-education', 'hindi-core', 'mathematics'],
    },
  ],
  'isc-12': [
    {
      id: 'pure-science',
      name: 'Pure Science (PCM)',
      subtitle: 'English Paper 1 & 2, Physics, Chemistry & Mathematics',
      coreIds: ['eng-p1', 'eng-p2', 'physics', 'chemistry', 'mathematics'],
      optionalIds: ['computer-science', 'physical-education', 'economics', 'psychology', 'hindi'],
    },
    {
      id: 'bio-science',
      name: 'Bio Science (PCB)',
      subtitle: 'English Paper 1 & 2, Physics, Chemistry & Biology',
      coreIds: ['eng-p1', 'eng-p2', 'physics', 'chemistry', 'biology'],
      optionalIds: ['mathematics', 'psychology', 'physical-education', 'computer-science', 'hindi'],
    },
    {
      id: 'commerce',
      name: 'Commerce',
      subtitle: 'English Paper 1 & 2, Accountancy, Commerce & Economics',
      coreIds: ['eng-p1', 'eng-p2', 'accounts', 'commerce', 'economics'],
      optionalIds: ['mathematics', 'computer-science', 'physical-education', 'psychology', 'hindi'],
    },
    {
      id: 'arts',
      name: 'Arts / Humanities',
      subtitle: 'English Paper 1 & 2, History, Political Science & Geography',
      coreIds: ['eng-p1', 'eng-p2', 'history', 'political-science', 'geography'],
      optionalIds: ['economics', 'psychology', 'physical-education', 'hindi', 'mathematics'],
    },
  ],
  'cbse-10': [
    {
      id: 'standard',
      name: 'CBSE Class 10 — Mathematics Standard',
      subtitle: 'Maths Standard (041), Science, English, Social Science & Hindi Course-A',
      coreIds: ['math-std', 'science', 'english', 'social-science', 'hindi-a'],
      optionalIds: ['it-402', 'ca-165', 'sanskrit', 'hindi-b'],
    },
    {
      id: 'basic',
      name: 'CBSE Class 10 — Mathematics Basic',
      subtitle: 'Maths Basic (241), Science, English, Social Science & Hindi Course-A',
      coreIds: ['math-basic', 'science', 'english', 'social-science', 'hindi-a'],
      optionalIds: ['it-402', 'ca-165', 'sanskrit', 'hindi-b'],
    },
  ],
  'icse-10': [
    {
      id: 'icse-core',
      name: 'ICSE Class 10 — Science & Humanities Core',
      subtitle: 'English P1 & P2, Maths, Physics, Chemistry, Biology, HCG & Hindi',
      coreIds: ['eng-p1', 'eng-p2', 'mathematics', 'physics', 'chemistry', 'biology', 'history-civics', 'geography', 'hindi'],
      optionalIds: ['computer-applications', 'commercial-applications', 'economic-applications'],
    },
  ],
};

/**
 * Official 2027 Season Important Dates per Board
 */
export function getMilestonesForBoard(boardKey) {
  if (boardKey === 'cbse-12') {
    return [
      {
        id: 'ms-cbse12-preboard',
        title: 'Pre-Board Examinations (School Mock Series)',
        category: 'Pre-Boards',
        date: '2026-12-18',
        notes: 'Full-length 3-hour school mock exams aligned to CBSE 2027 sample paper pattern.',
        completed: false,
      },
      {
        id: 'ms-cbse12-practicals',
        title: 'CBSE Class 12 Practicals & Project Viva Window Opens',
        category: 'Practicals',
        date: '2027-01-01',
        notes: 'Official CBSE window for regular schools: Jan 1 – Feb 13, 2027 (cbse.gov.in). Submit signed lab manuals and investigatory projects.',
        completed: false,
      },
      {
        id: 'ms-cbse12-admit',
        title: 'CBSE Class 12 Board Admit Card Release',
        category: 'Admit Card',
        date: '2027-02-05',
        notes: 'Collect stamped admit card from school. Verify roll number, subject codes, and exam centre.',
        completed: false,
      },
      {
        id: 'ms-cbse12-start',
        title: 'CBSE Class 12 Theory Board Exams Begin',
        category: 'Submission',
        date: '2027-02-16',
        notes: 'Official theory exam window: Feb 16 – Apr 9, 2027. Reporting time 10:00 AM, paper starts 10:30 AM IST.',
        completed: false,
      },
      {
        id: 'ms-cbse12-result',
        title: 'CBSE Class 12 Board Result Window',
        category: 'Result Day',
        date: '2027-05-14',
        notes: 'Expected CBSE official portal & DigiLocker result declaration window.',
        completed: false,
      },
    ];
  }

  if (boardKey === 'cbse-10') {
    return [
      {
        id: 'ms-cbse10-preboard',
        title: 'Class 10 Pre-Board Examination Series',
        category: 'Pre-Boards',
        date: '2026-12-18',
        notes: 'Complete NCERT & exemplar mock testing before practicals.',
        completed: false,
      },
      {
        id: 'ms-cbse10-practicals',
        title: 'CBSE Class 10 Internal Assessment & Practicals Window',
        category: 'Practicals',
        date: '2027-01-01',
        notes: 'Official CBSE regular school window: Jan 1 – Feb 13, 2027. Submit lab record, Maths portfolio, and SST project.',
        completed: false,
      },
      {
        id: 'ms-cbse10-admit',
        title: 'CBSE Class 10 Admit Card Issue',
        category: 'Admit Card',
        date: '2027-02-05',
        notes: 'Verify roll number, exam centre, photograph, and subject codes (Standard vs Basic Maths).',
        completed: false,
      },
      {
        id: 'ms-cbse10-result',
        title: 'CBSE Class 10 Board Result Window',
        category: 'Result Day',
        date: '2027-05-14',
        notes: 'Expected official CBSE portal & DigiLocker declaration.',
        completed: false,
      },
    ];
  }

  if (boardKey === 'isc-12') {
    return [
      {
        id: 'ms-isc-preboard',
        title: 'ISC Pre-Board Mock Examinations',
        category: 'Pre-Boards',
        date: '2026-12-20',
        notes: 'Full CISCE specimen paper practice (2:00 PM afternoon slot).',
        completed: false,
      },
      {
        id: 'ms-isc-practicals',
        title: 'ISC Visiting Examiner Practicals & Project Submission',
        category: 'Practicals',
        date: '2027-01-12',
        notes: 'Complete signed practical files, Science bench experiments, and project viva.',
        completed: false,
      },
      {
        id: 'ms-isc-admit',
        title: 'CISCE ISC Admission Card Issue',
        category: 'Admit Card',
        date: '2027-01-29',
        notes: 'Verify UID, Index Number, and 1:45 PM reading-time reporting schedule.',
        completed: false,
      },
      {
        id: 'ms-isc-result',
        title: 'ISC Class 12 Board Result Window',
        category: 'Result Day',
        date: '2027-05-06',
        notes: 'Expected CISCE official results portal & DigiLocker publication.',
        completed: false,
      },
    ];
  }

  if (boardKey === 'icse-10') {
    return [
      {
        id: 'ms-icse-preboard',
        title: 'ICSE Pre-Board Mock Series',
        category: 'Pre-Boards',
        date: '2026-12-20',
        notes: 'Practice 2-hour Science/HCG papers and 3-hour Maths paper under exam timing.',
        completed: false,
      },
      {
        id: 'ms-icse-practicals',
        title: 'ICSE Internal Assessments & Project Submissions',
        category: 'Practicals',
        date: '2027-01-10',
        notes: 'Final submission of History, Geography, Science lab manuals, and Group III project.',
        completed: false,
      },
      {
        id: 'ms-icse-admit',
        title: 'CISCE ICSE Admission Card Issue',
        category: 'Admit Card',
        date: '2027-02-02',
        notes: 'Check UID, Index Number, and 10:00 AM reporting time for 10:15 AM papers.',
        completed: false,
      },
      {
        id: 'ms-icse-result',
        title: 'ICSE Class 10 Board Result Window',
        category: 'Result Day',
        date: '2027-05-06',
        notes: 'Expected CISCE official results portal & DigiLocker publication.',
        completed: false,
      },
    ];
  }

  return [];
}

/**
 * Pure builder: Turns wizard selections into a complete, verified 2027 BoardPulse state.
 */
export function buildCustomBoardState({
  studentName = '',
  classLevel = '12',
  boardId = 'cbse',
  streamId = 'pure-science',
  selectedCoreIds = [],
  selectedOptionalIds = [],
  customBoardName = '',
  now = new Date(),
}) {
  const cleanStudentName = String(studentName || '').trim();

  if (boardId === 'other') {
    const label = customBoardName.trim() || `Class ${classLevel} Board Examinations (2027)`;
    return {
      version: 1,
      onboardingCompleted: true,
      studentName: cleanStudentName,
      presetId: 'manual',
      classLevel,
      boardId: 'other',
      streamId: 'manual',
      boardName: label,
      sourceMeta: BOARD_SOURCES.other,
      dailyMinutesBudget: 180,
      theme: 'system',
      reminders: {
        enabled: false,
        daysBefore: [7, 3, 1],
        dailyNudgeTime: '18:00',
      },
      exams: [],
      milestones: [],
      revisions: [],
      studyLog: {},
    };
  }

  const boardKey = `${boardId}-${classLevel}`;
  const catalog = SUBJECT_CATALOG[boardKey] || SUBJECT_CATALOG['cbse-12'];
  const streams = STREAMS_BY_BOARD[boardKey] || [];
  const streamObj = streams.find((s) => s.id === streamId) || streams[0];
  const sourceMeta = BOARD_SOURCES[boardId] || BOARD_SOURCES.cbse;

  // Combine unique selected core + optional IDs
  const uniqueIds = [];
  const seen = new Set();
  for (const id of [...selectedCoreIds, ...selectedOptionalIds]) {
    if (id && !seen.has(id) && catalog[id]) {
      seen.add(id);
      uniqueIds.push(id);
    }
  }

  // Build exams with real 2027 dates and evenly auto-distributed chapter target dates
  const rawExams = uniqueIds.map((subId) => {
    const item = catalog[subId];
    const baseExam = {
      id: `${boardKey}-${item.id}`,
      subject: item.subject,
      code: item.code,
      date: item.date,
      time: item.time,
      chapters: item.chapters.map((ch, idx) => ({
        id: `${boardKey}-${item.id}-ch-${idx + 1}`,
        title: ch.title,
        targetDate: '',
        estMinutes: ch.estMinutes || 60,
        done: false,
      })),
    };
    return {
      ...baseExam,
      chapters: autoScheduleChapters(baseExam, now),
    };
  });

  const sortedExams = sortExamsChronologically(rawExams);
  const milestones = getMilestonesForBoard(boardKey);
  const revisions = generateRevisionsForExams(sortedExams, now);

  const boardPrefix = boardId.toUpperCase();
  const streamSuffix = classLevel === '12' && streamObj ? ` — ${streamObj.name}` : '';
  const boardName = `${boardPrefix} Class ${classLevel}${streamSuffix} (2027)`;

  // Keep today's key cleanly initialized
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = toDateKey(startOfToday);

  return {
    version: 1,
    onboardingCompleted: true,
    studentName: cleanStudentName,
    presetId: `${boardKey}-${streamId}`,
    classLevel,
    boardId,
    streamId: streamObj?.id || streamId,
    boardName,
    sourceMeta,
    dailyMinutesBudget: 180,
    theme: 'system',
    reminders: {
      enabled: false,
      daysBefore: [7, 3, 1],
      dailyNudgeTime: '18:00',
    },
    exams: sortedExams,
    milestones,
    revisions,
    studyLog: {
      [todayKey]: 0,
    },
  };
}
