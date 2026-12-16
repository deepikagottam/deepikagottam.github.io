// Single source of truth for the interactive parts of the page (skills inspector + terminal).
// Every "evidence" entry points at a section on this page; skills without evidence are
// shown honestly as part of the toolkit rather than tied to invented work.

export const PROFILE = {
  name: 'Deepika Gottam',
  role: 'AI / ML Engineer',
  degree: 'M.S. Information Systems (Data Science track), Binghamton University, Aug 2024 – Dec 2026',
  location: 'Binghamton, NY',
  email: 'dgottam@binghamton.edu',
  github: 'https://github.com/deepikagottam',
  linkedin: 'https://linkedin.com/in/deepika-gottam',
  resume: 'assets/resume/Deepika_Gottam_Resume.pdf',
};

export const WORK = {
  'case-router':      { title: 'Cost-Aware LLM Router', short: 'router', line: '53.7% of LLM spend saved at 95% quality, vs 15.3% random routing', repo: 'https://github.com/deepikagottam/cost-aware-llm-router' },
  'case-safewalk':    { title: 'SafeWalk Manhattan', short: 'safewalk', line: 'Time-aware safe routing; ensemble captures 88% of future incidents (8.8× random)', repo: 'https://github.com/deepikagottam/safewalk-manhattan' },
  'case-ethics':      { title: 'Municipal Ethics Code Extraction Pipeline', short: 'ethics', line: '21 provisions from 655 legal PDFs; 47-pt undercount caught and fixed' },
  'case-anomaly':     { title: 'Real-Time Network Anomaly Detection', short: 'anomaly', line: 'Snort + six unsupervised detectors behind a live Streamlit dashboard', repo: 'https://github.com/deepikagottam/Real-Time-Anomaly-Detection' },
  'case-sidechannel': { title: 'Side-Channel Cryptanalysis', short: 'sidechannel', line: 'DPA recovers a 16-byte AES key; SPA on ECC; kleptographic RSA', repo: 'https://github.com/deepikagottam/Side-Channel-Cryptanalysis' },
  'proj-traffic':     { title: 'AI-Based Intelligent Traffic Management System', short: 'traffic', line: 'YOLO + OpenCV vehicle detection, intelligent routing, SUMO simulation' },
  'proj-rag':         { title: 'Retrieval-Augmented Generation Application', short: 'rag', line: 'RAG with FAISS vector search and API fallback integration' },
  'proj-battleship':  { title: 'Battleship AI', short: 'battleship', line: 'Double DQN reinforcement-learning agent' },
  'proj-malware':     { title: 'Malware Detection Web Application', short: 'malware', line: 'ML malware classifier inside a security-focused web app' },
  'proj-loan':        { title: 'Loan Approval Prediction', short: 'loan', line: 'LR + RF + XGBoost ensemble served as a Flask REST API' },
  'proj-inventory':   { title: 'Inventory Management System', short: 'inventory', line: 'Django CRUD app with audit trails' },
  'certifications':   { title: 'AWS Certified Solutions Architect – Associate', short: 'aws', line: 'Certification, Apr 2026 – Apr 2029' },
  'experience':       { title: 'AI Research Assistant, Binghamton University', short: 'ra', line: 'Research engineering role, Sep 2026 – present' },
  'lab':              { title: 'Engineering Lab', short: 'lab', line: 'Public repositories, live from GitHub' },
};

// [skill, [evidence anchor ids], optional note per anchor]
export const SKILLS = [
  { id: 'prog', name: 'Programming', items: [
    ['Python', ['case-router', 'case-safewalk', 'case-ethics', 'case-anomaly', 'case-sidechannel', 'proj-traffic', 'proj-battleship']],
    ['SQL', []],
    ['C++', []],
    ['Rust', []],
  ]},
  { id: 'ml', name: 'AI / Machine Learning', items: [
    ['PyTorch', []],
    ['scikit-learn', ['case-router', 'case-anomaly', 'proj-loan']],
    ['XGBoost', ['proj-loan']],
    ['LightGBM', ['case-safewalk']],
    ['Double DQN', ['proj-battleship']],
    ['YOLO', ['proj-traffic']],
    ['OpenCV', ['proj-traffic']],
    ['ONNX', []],
  ]},
  { id: 'genai', name: 'Generative AI', items: [
    ['RAG', ['proj-rag']],
    ['FAISS', ['proj-rag']],
    ['LLM applications', ['proj-rag', 'case-router']],
    ['API integrations', ['proj-rag']],
  ]},
  { id: 'data', name: 'Data · Geo · Simulation', items: [
    ['pandas', ['case-ethics', 'case-router', 'case-anomaly']],
    ['NumPy', ['case-sidechannel', 'case-safewalk']],
    ['GeoPandas', ['case-safewalk']],
    ['OSMnx', ['case-safewalk']],
    ['NetworkX', ['case-safewalk']],
    ['pdfplumber', ['case-ethics']],
    ['SUMO', ['proj-traffic']],
  ]},
  { id: 'backend', name: 'Backend / Development', items: [
    ['FastAPI', []],
    ['Streamlit', ['case-router', 'case-anomaly']],
    ['Gradio', ['case-safewalk']],
    ['Flask', ['proj-loan']],
    ['Django', ['proj-inventory']],
    ['Docker', []],
  ]},
  { id: 'db', name: 'Databases', items: [
    ['MySQL', []],
    ['MongoDB', []],
    ['Redis', []],
  ]},
  { id: 'cloud', name: 'Cloud / Tools', items: [
    ['AWS', ['certifications']],
    ['Vertex AI', ['case-ethics']],
    ['Git', ['lab']],
    ['GitHub', ['lab']],
    ['Jira', []],
  ]},
  { id: 'sec', name: 'Security', items: [
    ['Snort IDS', ['case-anomaly']],
    ['Cryptanalysis', ['case-sidechannel']],
    ['ML for security', ['case-anomaly', 'proj-malware']],
  ]},
];

export const EXPERIENCE = [
  ['Sep 2026 – Present', 'AI Research Assistant', 'Binghamton University (SUNY)'],
  ['Sep 2025 – Dec 2025', 'Research Intern', 'Boundless Impact Research & Analytics'],
  ['Jan 2025 – Aug 2025', 'International Student Orientation Leader', 'Binghamton University'],
];

export const EDUCATION = [
  ['Aug 2024 – Dec 2026', 'M.S. Information Systems, Data Science track', 'Binghamton University (SUNY)'],
  ['Aug 2024', 'Postgraduate Program in Data Science', 'Vellore Institute of Technology'],
  ['2020 – 2023', 'Bachelor of Computer Applications', 'Bangalore North University'],
];

export const CERTS = [
  ['AWS Certified Solutions Architect – Associate', 'Apr 2026', 'assets/certificates/aws-solutions-architect-associate.pdf'],
  ['Advanced Machine Learning (Binghamton University)', 'Apr 2026', 'assets/certificates/binghamton-advanced-machine-learning.pdf'],
];
