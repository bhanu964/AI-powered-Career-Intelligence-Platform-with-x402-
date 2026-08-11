/**
 * CareerVolt Knowledge Base
 *
 * Central data layer for all agents: skill taxonomy, role definitions,
 * career roadmaps and job-market intelligence.
 */

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert'

export interface SkillDef {
  name: string
  aliases: string[]
  category:
    | 'programming-language'
    | 'frontend'
    | 'backend'
    | 'database'
    | 'cloud'
    | 'devops'
    | 'data'
    | 'ml-ai'
    | 'testing'
    | 'mobile'
    | 'tools'
    | 'soft'
  weight: number
}

export const SKILLS: SkillDef[] = [
  // ── Programming languages
  { name: 'JavaScript', aliases: ['js', 'es6', 'javascript (es6)'], category: 'programming-language', weight: 5 },
  { name: 'TypeScript', aliases: ['ts', 'typescript (ts)'], category: 'programming-language', weight: 5 },
  { name: 'Python', aliases: ['py'], category: 'programming-language', weight: 5 },
  { name: 'Java', aliases: ['core java'], category: 'programming-language', weight: 5 },
  { name: 'C++', aliases: ['cpp'], category: 'programming-language', weight: 4 },
  { name: 'C#', aliases: ['csharp', 'dotnet'], category: 'programming-language', weight: 4 },
  { name: 'Go', aliases: ['golang', 'go language'], category: 'programming-language', weight: 4 },
  { name: 'Rust', aliases: [], category: 'programming-language', weight: 4 },
  { name: 'Ruby', aliases: [], category: 'programming-language', weight: 3 },
  { name: 'PHP', aliases: [], category: 'programming-language', weight: 3 },
  { name: 'Swift', aliases: [], category: 'programming-language', weight: 4 },
  { name: 'Kotlin', aliases: [], category: 'programming-language', weight: 4 },
  { name: 'SQL', aliases: ['sql queries', 'structured query language'], category: 'database', weight: 5 },
  { name: 'R', aliases: ['r programming', 'rstudio'], category: 'data', weight: 3 },
  { name: 'Scala', aliases: [], category: 'programming-language', weight: 3 },
  { name: 'Shell', aliases: ['bash', 'shell scripting', 'zsh'], category: 'tools', weight: 3 },

  // ── Frontend
  { name: 'React', aliases: ['react.js', 'reactjs', 'react js'], category: 'frontend', weight: 5 },
  { name: 'Next.js', aliases: ['nextjs', 'next js'], category: 'frontend', weight: 5 },
  { name: 'Vue', aliases: ['vue.js', 'vuejs'], category: 'frontend', weight: 4 },
  { name: 'Angular', aliases: ['angularjs', 'angular 2+'], category: 'frontend', weight: 4 },
  { name: 'Svelte', aliases: [], category: 'frontend', weight: 3 },
  { name: 'Redux', aliases: ['redux toolkit', 'redux saga'], category: 'frontend', weight: 3 },
  { name: 'HTML', aliases: ['html5'], category: 'frontend', weight: 3 },
  { name: 'CSS', aliases: ['css3', 'cascading style sheets'], category: 'frontend', weight: 3 },
  { name: 'Tailwind CSS', aliases: ['tailwind', 'tailwindcss'], category: 'frontend', weight: 3 },
  { name: 'SCSS', aliases: ['sass', 'less'], category: 'frontend', weight: 2 },
  { name: 'Webpack', aliases: ['bundlers', 'vite', 'esbuild'], category: 'frontend', weight: 2 },
  { name: 'Material UI', aliases: ['mui', 'chakra ui', 'ant design', 'bootstrap'], category: 'frontend', weight: 2 },
  { name: 'Responsive Design', aliases: ['responsive web design', 'rwd', 'mobile-first'], category: 'frontend', weight: 2 },
  { name: 'Accessibility', aliases: ['a11y', 'wcag', 'web accessibility'], category: 'frontend', weight: 2 },
  { name: 'Web Performance', aliases: ['performance optimization', 'core web vitals', 'lighthouse'], category: 'frontend', weight: 2 },
  { name: 'GraphQL', aliases: ['apollo', 'graphql api'], category: 'backend', weight: 3 },
  { name: 'WebSockets', aliases: ['socket.io', 'ws'], category: 'backend', weight: 2 },

  // ── Backend
  { name: 'Node.js', aliases: ['node', 'nodejs', 'node js'], category: 'backend', weight: 5 },
  { name: 'Express', aliases: ['express.js', 'nestjs', 'fastify'], category: 'backend', weight: 4 },
  { name: 'REST APIs', aliases: ['rest', 'restful', 'restful api', 'api design', 'apis'], category: 'backend', weight: 5 },
  { name: 'Microservices', aliases: ['micro service', 'micro-services', 'distributed systems'], category: 'backend', weight: 4 },
  { name: 'Django', aliases: ['django rest framework', 'drf'], category: 'backend', weight: 4 },
  { name: 'Flask', aliases: [], category: 'backend', weight: 3 },
  { name: 'FastAPI', aliases: [], category: 'backend', weight: 3 },
  { name: 'Spring Boot', aliases: ['spring', 'spring framework'], category: 'backend', weight: 4 },
  { name: '.NET', aliases: ['.net core', 'asp.net'], category: 'backend', weight: 4 },
  { name: 'Ruby on Rails', aliases: ['rails'], category: 'backend', weight: 3 },
  { name: 'Laravel', aliases: [], category: 'backend', weight: 3 },
  { name: 'gRPC', aliases: ['grpc api', 'protobuf'], category: 'backend', weight: 3 },
  { name: 'Message Queues', aliases: ['kafka', 'rabbitmq', 'mqtt', 'amqp', 'pub/sub'], category: 'backend', weight: 3 },
  { name: 'Docker', aliases: ['container', 'containers', 'containerization'], category: 'devops', weight: 4 },
  { name: 'Kubernetes', aliases: ['k8s', 'helm'], category: 'devops', weight: 4 },

  // ── Database
  { name: 'PostgreSQL', aliases: ['postgres', 'psql'], category: 'database', weight: 4 },
  { name: 'MySQL', aliases: [], category: 'database', weight: 4 },
  { name: 'MongoDB', aliases: ['mongo', 'mongodb (nosql)'], category: 'database', weight: 4 },
  { name: 'Redis', aliases: [], category: 'database', weight: 3 },
  { name: 'Elasticsearch', aliases: ['elastic stack', 'elk'], category: 'database', weight: 3 },
  { name: 'Firebase', aliases: ['firestore'], category: 'cloud', weight: 3 },
  { name: 'NoSQL', aliases: ['nosql databases', 'document databases'], category: 'database', weight: 3 },
  { name: 'Data Modeling', aliases: ['schema design', 'database design'], category: 'database', weight: 3 },
  { name: 'DynamoDB', aliases: [], category: 'database', weight: 3 },
  { name: 'Oracle', aliases: ['oracle sql'], category: 'database', weight: 3 },
  { name: 'SQLite', aliases: [], category: 'database', weight: 2 },

  // ── Cloud
  { name: 'AWS', aliases: ['amazon web services', 'ec2', 's3', 'lambda', 'aws services'], category: 'cloud', weight: 5 },
  { name: 'Azure', aliases: ['microsoft azure'], category: 'cloud', weight: 4 },
  { name: 'GCP', aliases: ['google cloud', 'google cloud platform', 'gcs'], category: 'cloud', weight: 4 },
  { name: 'Serverless', aliases: ['faas', 'lambda functions', 'cloud functions'], category: 'cloud', weight: 3 },
  { name: 'Terraform', aliases: ['infrastructure as code', 'iac'], category: 'devops', weight: 3 },

  // ── DevOps
  { name: 'CI/CD', aliases: ['continuous integration', 'continuous delivery', 'github actions', 'jenkins', 'gitlab ci', 'pipelines'], category: 'devops', weight: 4 },
  { name: 'Git', aliases: ['github', 'gitlab', 'bitbucket', 'version control'], category: 'tools', weight: 4 },
  { name: 'Linux', aliases: ['unix', 'ubuntu'], category: 'tools', weight: 4 },
  { name: 'Monitoring', aliases: ['grafana', 'prometheus', 'datadog', 'observability', 'logging'], category: 'devops', weight: 3 },
  { name: 'Nginx', aliases: [], category: 'devops', weight: 2 },
  { name: 'Load Balancing', aliases: ['scalability', 'scaling', 'horizontal scaling'], category: 'devops', weight: 3 },
  { name: 'System Design', aliases: ['architecture', 'software architecture', 'high-level design', 'lld', 'hld'], category: 'backend', weight: 4 },

  // ── Data / ML / AI
  { name: 'Pandas', aliases: ['pandas library', 'dataframe'], category: 'data', weight: 4 },
  { name: 'NumPy', aliases: [], category: 'data', weight: 3 },
  { name: 'Data Analysis', aliases: ['data analytics', 'exploratory data analysis', 'eda'], category: 'data', weight: 4 },
  { name: 'Data Visualization', aliases: ['matplotlib', 'seaborn', 'tableau', 'power bi', 'looker'], category: 'data', weight: 3 },
  { name: 'Machine Learning', aliases: ['ml', 'ml models', 'supervised learning', 'unsupervised learning'], category: 'ml-ai', weight: 5 },
  { name: 'Deep Learning', aliases: ['neural networks', 'ann', 'cnn', 'rnn', 'lstm'], category: 'ml-ai', weight: 4 },
  { name: 'TensorFlow', aliases: ['keras'], category: 'ml-ai', weight: 4 },
  { name: 'PyTorch', aliases: [], category: 'ml-ai', weight: 4 },
  { name: 'Scikit-learn', aliases: ['sklearn'], category: 'ml-ai', weight: 4 },
  { name: 'NLP', aliases: ['natural language processing', 'nlp models', 'transformers'], category: 'ml-ai', weight: 4 },
  { name: 'LLM', aliases: ['large language models', 'gpt', 'chatgpt', 'openai', 'langchain', 'rag', 'prompt engineering'], category: 'ml-ai', weight: 4 },
  { name: 'Spark', aliases: ['apache spark', 'pyspark'], category: 'data', weight: 3 },
  { name: 'ETL', aliases: ['data pipelines', 'data engineering', 'airflow'], category: 'data', weight: 3 },
  { name: 'Statistics', aliases: ['statistical analysis', 'probability', 'hypothesis testing'], category: 'data', weight: 3 },
  { name: 'Computer Vision', aliases: ['image processing', 'opencv', 'object detection'], category: 'ml-ai', weight: 3 },
  { name: 'A/B Testing', aliases: ['experimentation'], category: 'data', weight: 2 },

  // ── Testing
  { name: 'Unit Testing', aliases: ['jest', 'junit', 'pytest', 'vitest', 'mocha', 'test-driven development', 'tdd'], category: 'testing', weight: 3 },
  { name: 'Integration Testing', aliases: ['e2e', 'end-to-end', 'playwright', 'cypress', 'selenium'], category: 'testing', weight: 3 },
  { name: 'Test Automation', aliases: ['automated testing', 'qa automation'], category: 'testing', weight: 3 },

  // ── Mobile
  { name: 'React Native', aliases: ['react-native'], category: 'mobile', weight: 4 },
  { name: 'Flutter', aliases: ['dart'], category: 'mobile', weight: 4 },
  { name: 'Android Development', aliases: ['android', 'android sdk'], category: 'mobile', weight: 4 },
  { name: 'iOS Development', aliases: ['ios', 'swiftui'], category: 'mobile', weight: 4 },

  // ── Tools / soft
  { name: 'Agile', aliases: ['scrum', 'kanban', 'sprint'], category: 'tools', weight: 3 },
  { name: 'Jira', aliases: ['confluence'], category: 'tools', weight: 2 },
  { name: 'Communication', aliases: ['communication skills', 'written communication', 'verbal communication'], category: 'soft', weight: 2 },
  { name: 'Teamwork', aliases: ['collaboration', 'collaborative', 'cross-functional'], category: 'soft', weight: 2 },
  { name: 'Problem Solving', aliases: ['analytical skills', 'critical thinking', 'logical reasoning'], category: 'soft', weight: 2 },
  { name: 'Leadership', aliases: ['mentoring', 'mentorship', 'team lead', 'technical leadership'], category: 'soft', weight: 2 },
  { name: 'Time Management', aliases: ['prioritization', 'multitasking'], category: 'soft', weight: 1 },
  { name: 'Adaptability', aliases: ['flexible', 'fast learner', 'quick learner'], category: 'soft', weight: 1 },
  { name: 'Project Management', aliases: ['pmp', 'delivery management'], category: 'soft', weight: 3 },
  { name: 'Product Management', aliases: ['roadmapping', 'product lifecycle'], category: 'soft', weight: 3 },
  { name: 'Data Structures', aliases: ['dsa', 'algorithms', 'algorithm design', 'leetcode'], category: 'tools', weight: 4 },
  { name: 'Object-Oriented Programming', aliases: ['oop', 'oop concepts'], category: 'programming-language', weight: 3 },
  { name: 'Design Patterns', aliases: ['software design patterns'], category: 'backend', weight: 3 },
]

export interface RoleDef {
  title: string
  aliases: string[]
  category: 'frontend' | 'backend' | 'fullstack' | 'data' | 'ml-ai' | 'devops' | 'cloud' | 'mobile' | 'qa' | 'management' | 'security'
  level: 'entry' | 'mid' | 'senior'
  coreSkills: string[]
  niceToHave: string[]
  salaryRange: { entry: string; mid: string; senior: string }
  demand: 'very-high' | 'high' | 'medium' | 'low'
  summary: string
}

export const ROLES: RoleDef[] = [
  {
    title: 'Frontend Developer',
    aliases: ['front end developer', 'frontend engineer', 'ui developer', 'react developer'],
    category: 'frontend',
    level: 'mid',
    coreSkills: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'REST APIs', 'Responsive Design', 'Git'],
    niceToHave: ['Next.js', 'Tailwind CSS', 'Redux', 'Testing', 'GraphQL', 'Web Performance', 'Accessibility'],
    salaryRange: { entry: '₹6-9 LPA', mid: '₹12-22 LPA', senior: '₹28-45 LPA' },
    demand: 'very-high',
    summary: 'Builds the user-facing layer of web apps with modern frameworks.',
  },
  {
    title: 'Backend Developer',
    aliases: ['backend engineer', 'server side developer', 'api developer', 'node developer', 'java developer', 'python developer'],
    category: 'backend',
    level: 'mid',
    coreSkills: ['JavaScript', 'Node.js', 'Python', 'REST APIs', 'SQL', 'PostgreSQL', 'Microservices', 'Git', 'System Design'],
    niceToHave: ['Docker', 'Kubernetes', 'Redis', 'Message Queues', 'GraphQL', 'CI/CD', 'AWS', 'Testing'],
    salaryRange: { entry: '₹6-10 LPA', mid: '₹14-24 LPA', senior: '₹30-50 LPA' },
    demand: 'very-high',
    summary: 'Designs the server logic, databases and APIs powering products.',
  },
  {
    title: 'Full Stack Developer',
    aliases: ['fullstack developer', 'full-stack engineer', 'mern developer', 'mevn developer'],
    category: 'fullstack',
    level: 'mid',
    coreSkills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Express', 'REST APIs', 'SQL', 'MongoDB', 'Git'],
    niceToHave: ['TypeScript', 'Next.js', 'Docker', 'AWS', 'Redis', 'Testing', 'CI/CD', 'System Design'],
    salaryRange: { entry: '₹7-11 LPA', mid: '₹16-28 LPA', senior: '₹35-55 LPA' },
    demand: 'very-high',
    summary: 'Owns entire features end-to-end across frontend and backend.',
  },
  {
    title: 'Data Analyst',
    aliases: ['business analyst', 'data analyst (sql)', 'analytics engineer'],
    category: 'data',
    level: 'mid',
    coreSkills: ['SQL', 'Python', 'Pandas', 'Data Analysis', 'Statistics', 'Data Visualization', 'Excel'],
    niceToHave: ['Tableau', 'Power BI', 'NumPy', 'A/B Testing', 'ETL', 'Spark'],
    salaryRange: { entry: '₹5-8 LPA', mid: '₹10-18 LPA', senior: '₹22-38 LPA' },
    demand: 'high',
    summary: 'Turns raw data into decisions with dashboards and insights.',
  },
  {
    title: 'Data Scientist',
    aliases: ['ml scientist', 'applied scientist'],
    category: 'ml-ai',
    level: 'senior',
    coreSkills: ['Python', 'SQL', 'Statistics', 'Machine Learning', 'Pandas', 'NumPy', 'Scikit-learn', 'Data Visualization'],
    niceToHave: ['Deep Learning', 'TensorFlow', 'PyTorch', 'NLP', 'Spark', 'LLM', 'Computer Vision'],
    salaryRange: { entry: '₹9-14 LPA', mid: '₹18-32 LPA', senior: '₹40-70 LPA' },
    demand: 'very-high',
    summary: 'Builds models that predict, classify and generate value from data.',
  },
  {
    title: 'ML Engineer',
    aliases: ['machine learning engineer', 'ml ops engineer'],
    category: 'ml-ai',
    level: 'senior',
    coreSkills: ['Python', 'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'SQL', 'Docker', 'REST APIs'],
    niceToHave: ['Kubernetes', 'AWS', 'NLP', 'LLM', 'Spark', 'CI/CD', 'System Design'],
    salaryRange: { entry: '₹10-16 LPA', mid: '₹22-38 LPA', senior: '₹45-80 LPA' },
    demand: 'very-high',
    summary: 'Operationalizes models into production-grade ML systems.',
  },
  {
    title: 'DevOps Engineer',
    aliases: ['sre', 'site reliability engineer', 'platform engineer', 'cloud engineer'],
    category: 'devops',
    level: 'mid',
    coreSkills: ['Linux', 'Git', 'Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Terraform', 'Shell'],
    niceToHave: ['Azure', 'GCP', 'Monitoring', 'Python', 'Message Queues', 'Serverless'],
    salaryRange: { entry: '₹7-12 LPA', mid: '₹16-28 LPA', senior: '₹35-60 LPA' },
    demand: 'very-high',
    summary: 'Automates infrastructure, deploys and keeps systems reliable.',
  },
  {
    title: 'Android Developer',
    aliases: ['android engineer', 'mobile developer'],
    category: 'mobile',
    level: 'mid',
    coreSkills: ['Kotlin', 'Java', 'Android Development', 'REST APIs', 'Git', 'SQL', 'Material UI'],
    niceToHave: ['React Native', 'Flutter', 'Firebase', 'Testing', 'CI/CD'],
    salaryRange: { entry: '₹6-10 LPA', mid: '₹13-24 LPA', senior: '₹28-48 LPA' },
    demand: 'high',
    summary: 'Crafts performant Android apps for millions of users.',
  },
  {
    title: 'iOS Developer',
    aliases: ['ios engineer', 'apple developer'],
    category: 'mobile',
    level: 'mid',
    coreSkills: ['Swift', 'iOS Development', 'REST APIs', 'Git', 'SQL', 'Xcode'],
    niceToHave: ['SwiftUI', 'React Native', 'Firebase', 'Testing', 'App Store', 'CI/CD'],
    salaryRange: { entry: '₹7-11 LPA', mid: '₹15-26 LPA', senior: '₹30-50 LPA' },
    demand: 'medium',
    summary: 'Builds native iOS experiences on the Apple platform.',
  },
  {
    title: 'QA Engineer',
    aliases: ['quality assurance engineer', 'sdet', 'test engineer', 'automation engineer'],
    category: 'qa',
    level: 'mid',
    coreSkills: ['Unit Testing', 'Integration Testing', 'Test Automation', 'REST APIs', 'Git', 'SQL'],
    niceToHave: ['Playwright', 'Cypress', 'Python', 'JavaScript', 'CI/CD', 'Docker'],
    salaryRange: { entry: '₹4-7 LPA', mid: '₹9-16 LPA', senior: '₹20-35 LPA' },
    demand: 'high',
    summary: 'Guards product quality with automated and manual testing.',
  },
  {
    title: 'Product Manager',
    aliases: ['product owner', 'pm', 'technical product manager'],
    category: 'management',
    level: 'mid',
    coreSkills: ['Product Management', 'Agile', 'Communication', 'Data Analysis', 'Project Management'],
    niceToHave: ['SQL', 'A/B Testing', 'Leadership', 'Roadmapping'],
    salaryRange: { entry: '₹8-12 LPA', mid: '₹18-32 LPA', senior: '₹40-70 LPA' },
    demand: 'high',
    summary: 'Owns vision, strategy and delivery of a product.',
  },
  {
    title: 'Cybersecurity Engineer',
    aliases: ['security engineer', 'application security', 'appsec', 'pentester'],
    category: 'security',
    level: 'mid',
    coreSkills: ['Linux', 'Python', 'Networking', 'Security', 'REST APIs', 'Git'],
    niceToHave: ['AWS', 'CI/CD', 'Kubernetes', 'Docker', 'Compliance'],
    salaryRange: { entry: '₹7-11 LPA', mid: '₹16-30 LPA', senior: '₹35-65 LPA' },
    demand: 'very-high',
    summary: 'Protects systems, data and users from threats.',
  },
]

export interface Phase {
  title: string
  duration: string
  focus: string[]
  deliverables: string[]
  milestones: string[]
}

export interface RoadmapDef {
  role: string
  phases: Phase[]
}

export const ROADMAPS: RoadmapDef[] = [
  {
    role: 'Frontend Developer',
    phases: [
      { title: 'Foundations', duration: '4-6 weeks', focus: ['HTML', 'CSS', 'JavaScript'], deliverables: ['Semantic HTML pages', 'Responsive layouts', 'JS DOM projects'], milestones: ['Build a portfolio landing page'] },
      { title: 'Core Framework', duration: '8-12 weeks', focus: ['React', 'TypeScript', 'Git'], deliverables: ['React component library', 'State-managed todo/quiz apps', 'Type-safe components'], milestones: ['Ship 2 React projects'] },
      { title: 'Ecosystem & Tooling', duration: '6-8 weeks', focus: ['Next.js', 'REST APIs', 'Tailwind CSS'], deliverables: ['A Next.js app consuming APIs', 'Optimized build', 'Deployed to Vercel'], milestones: ['1 full app deployed live'] },
      { title: 'Interview Prep', duration: '4-6 weeks', focus: ['Data Structures', 'System Design', 'Web Performance'], deliverables: ['150+ DSA problems', 'System design notes', 'Mock interview rounds'], milestones: ['Reach 80%+ on practice rounds'] },
    ],
  },
  {
    role: 'Backend Developer',
    phases: [
      { title: 'Language & CS Core', duration: '6-8 weeks', focus: ['JavaScript', 'Python', 'Data Structures'], deliverables: ['CLI tools', 'DSA practice', 'OOP projects'], milestones: ['Build a URL shortener'] },
      { title: 'Server & Databases', duration: '8-12 weeks', focus: ['Node.js', 'Express', 'SQL', 'PostgreSQL'], deliverables: ['REST API with auth', 'E-commerce API', 'Schema design'], milestones: ['Ship a complete CRUD API'] },
      { title: 'Scale & Deploy', duration: '8-10 weeks', focus: ['Docker', 'Microservices', 'Redis', 'AWS'], deliverables: ['Containerized services', 'Message-queue integration', 'Deployed cluster'], milestones: ['Deploy a microservice stack'] },
      { title: 'System Design & Interview', duration: '6 weeks', focus: ['System Design', 'Testing', 'CI/CD'], deliverables: ['Design docs for 10 systems', 'Test coverage', 'Mock interviews'], milestones: ['Comfortable with LLD + HLD'] },
    ],
  },
  {
    role: 'Full Stack Developer',
    phases: [
      { title: 'Frontend Foundations', duration: '6-8 weeks', focus: ['HTML', 'CSS', 'JavaScript', 'React'], deliverables: ['Responsive UI', 'React components', 'State management'], milestones: ['Clone a real UI'] },
      { title: 'Backend Foundations', duration: '8-10 weeks', focus: ['Node.js', 'Express', 'SQL', 'MongoDB'], deliverables: ['REST API', 'Auth system', 'Database models'], milestones: ['Full CRUD + auth API'] },
      { title: 'Build Full Products', duration: '10-12 weeks', focus: ['Next.js', 'Docker', 'CI/CD', 'Testing'], deliverables: ['2 full-stack products', 'Deployed with CI', 'Tested flows'], milestones: ['Ship your capstone project'] },
      { title: 'Interview & Scale', duration: '6 weeks', focus: ['Data Structures', 'System Design', 'Cloud'], deliverables: ['200+ DSA problems', 'Architecture notes', 'Mock interviews'], milestones: ['Apply to 20+ roles'] },
    ],
  },
  {
    role: 'Data Scientist',
    phases: [
      { title: 'Math & Tools', duration: '6-8 weeks', focus: ['Python', 'Statistics', 'Pandas', 'NumPy'], deliverables: ['EDA notebooks', 'Stats exercises'], milestones: ['Analyze 3 public datasets'] },
      { title: 'ML Fundamentals', duration: '8-12 weeks', focus: ['Machine Learning', 'Scikit-learn', 'Data Visualization'], deliverables: ['Regression/classification models', 'Feature engineering'], milestones: ['Kaggle beginner competition'] },
      { title: 'Deep Learning & Specialize', duration: '10-12 weeks', focus: ['Deep Learning', 'TensorFlow', 'PyTorch', 'NLP'], deliverables: ['CNN/RNN/Transformer projects', 'Model deployment'], milestones: ['Deploy a model via API'] },
      { title: 'Interview Prep', duration: '4-6 weeks', focus: ['SQL', 'ML system design', 'Statistics'], deliverables: ['Case studies', 'ML interview questions'], milestones: ['Target 60%+ match roles'] },
    ],
  },
  {
    role: 'ML Engineer',
    phases: [
      { title: 'ML + Code Foundations', duration: '6-8 weeks', focus: ['Python', 'Machine Learning', 'Deep Learning'], deliverables: ['Model training pipelines', 'ML notebooks'], milestones: ['Reproduce an existing model'] },
      { title: 'MLOps Basics', duration: '8-10 weeks', focus: ['Docker', 'REST APIs', 'AWS', 'CI/CD'], deliverables: ['Model as an API', 'Containerized training', 'Serving scripts'], milestones: ['Serve a model in production'] },
      { title: 'Production ML', duration: '10-12 weeks', focus: ['Kubernetes', 'NLP', 'LLM', 'Monitoring'], deliverables: ['Scalable inference service', 'Feature stores', 'Drift monitoring'], milestones: ['Handle 10k+ requests/day'] },
      { title: 'Interview & Impact', duration: '6 weeks', focus: ['System Design', 'ML System Design', 'DSA'], deliverables: ['ML design docs', 'Interview rehearsals'], milestones: ['2-3 capstone case studies'] },
    ],
  },
  {
    role: 'DevOps Engineer',
    phases: [
      { title: 'Linux & Networking', duration: '4-6 weeks', focus: ['Linux', 'Shell', 'Networking'], deliverables: ['Shell automation scripts', 'Network troubleshooting'], milestones: ['Automate a routine task'] },
      { title: 'Containerization & CI/CD', duration: '8-10 weeks', focus: ['Docker', 'Kubernetes', 'CI/CD'], deliverables: ['Dockerized apps', 'GitHub Actions pipelines', 'K8s manifests'], milestones: ['Deploy a service to K8s'] },
      { title: 'Cloud & IaC', duration: '8-10 weeks', focus: ['AWS', 'Terraform', 'Monitoring'], deliverables: ['Infrastructure as code', 'Cloud dashboards', 'Autoscaling setup'], milestones: ['Provision infra from code'] },
      { title: 'SRE & Interviews', duration: '6 weeks', focus: ['SLO/SLI', 'Incident response', 'System Design'], deliverables: ['Reliability runbooks', 'Design drills'], milestones: ['Run a production-grade demo'] },
    ],
  },
]

export interface JobListing {
  title: string
  company: string
  location: string
  type: string
  salary: string
  skills: string[]
  match: number
  posted: string
}

export const JOB_MARKET: JobListing[] = [
  { title: 'Senior Frontend Engineer', company: 'Stripe', location: 'Remote (India)', type: 'Full-time', salary: '₹45-70 LPA', skills: ['React', 'TypeScript', 'JavaScript', 'GraphQL', 'Web Performance'], match: 0, posted: '2 days ago' },
  { title: 'Full Stack Developer', company: 'Razorpay', location: 'Bengaluru', type: 'Full-time', salary: '₹24-38 LPA', skills: ['Node.js', 'React', 'MySQL', 'Docker', 'REST APIs'], match: 0, posted: '1 week ago' },
  { title: 'Backend Engineer II', company: 'Zerodha', location: 'Bengaluru', type: 'Full-time', salary: '₹28-45 LPA', skills: ['Python', 'PostgreSQL', 'Microservices', 'System Design', 'Redis'], match: 0, posted: '3 days ago' },
  { title: 'Data Scientist', company: 'Flipkart', location: 'Bengaluru', type: 'Full-time', salary: '₹32-55 LPA', skills: ['Python', 'Machine Learning', 'SQL', 'Statistics', 'PyTorch'], match: 0, posted: '5 days ago' },
  { title: 'ML Engineer (GenAI)', company: 'Microsoft India', location: 'Hyderabad', type: 'Full-time', salary: '₹40-70 LPA', skills: ['Python', 'LLM', 'PyTorch', 'Azure', 'NLP'], match: 0, posted: '1 day ago' },
  { title: 'DevOps / SRE Engineer', company: 'Atlassian', location: 'Bengaluru', type: 'Full-time', salary: '₹35-60 LPA', skills: ['AWS', 'Kubernetes', 'Terraform', 'CI/CD', 'Linux'], match: 0, posted: '1 week ago' },
  { title: 'React Native Developer', company: 'Cred', location: 'Bengaluru', type: 'Full-time', salary: '₹20-35 LPA', skills: ['React Native', 'JavaScript', 'REST APIs', 'Redux', 'Git'], match: 0, posted: '4 days ago' },
  { title: 'Product Analyst', company: 'Swiggy', location: 'Bengaluru', type: 'Full-time', salary: '₹15-25 LPA', skills: ['SQL', 'Python', 'Data Analysis', 'A/B Testing', 'Statistics'], match: 0, posted: '2 days ago' },
  { title: 'Security Engineer', company: 'PhonePe', location: 'Bengaluru', type: 'Full-time', salary: '₹30-50 LPA', skills: ['Linux', 'Python', 'Networking', 'Security', 'AWS'], match: 0, posted: '6 days ago' },
  { title: 'Frontend Developer (React)', company: 'Zomato', location: 'Gurgaon', type: 'Full-time', salary: '₹18-30 LPA', skills: ['React', 'JavaScript', 'CSS', 'REST APIs', 'Testing'], match: 0, posted: '3 days ago' },
]

export interface LearningResource {
  skill: string
  courses: string[]
  practice: string[]
  timeEstimate: string
  priority: 'critical' | 'recommended' | 'optional'
}

export function buildLearningPlan(missingSkills: string[]): LearningResource[] {
  const map: Record<string, LearningResource> = {
    React: { skill: 'React', courses: ['Scrimba Learn React', 'Epic React (Kent C. Dodds)', 'Codevolution React Tutorial'], practice: ['Build a dashboard with 5+ stateful components', 'Refactor class to hooks', 'Add routing + context'], timeEstimate: '6-10 weeks', priority: 'critical' },
    TypeScript: { skill: 'TypeScript', courses: ['TypeScript Handbook', 'Ultimate TypeScript', 'Executable TypeScript (ThePrimeagen)'], practice: ['Migrate a JS project to TS', 'Type a REST client', 'Build generics utilities'], timeEstimate: '3-5 weeks', priority: 'critical' },
    'Node.js': { skill: 'Node.js', courses: ['Node.js & Express (Mosh)', 'Node.js Course - Codevolution', 'The Odin Project Node'], practice: ['Build a REST API', 'Add auth + file upload', 'Stream large files'], timeEstimate: '4-6 weeks', priority: 'critical' },
    Python: { skill: 'Python', courses: ['Python Crash Course', 'Automate the Boring Stuff', 'CS50P'], practice: ['Automate a daily task', 'Scrape + analyze a dataset', 'Build a CLI tool'], timeEstimate: '3-5 weeks', priority: 'critical' },
    SQL: { skill: 'SQL', courses: ['SQLBolt', 'SQL for Data Science (Coursera)', 'Mode Analytics SQL Tutorial'], practice: ['50+ LeetCode SQL problems', 'Design a schema for an e-commerce app'], timeEstimate: '2-4 weeks', priority: 'critical' },
    'REST APIs': { skill: 'REST APIs', courses: ['APIs for Beginners', 'Designing RESTful APIs (Udacity)'], practice: ['Document an API with OpenAPI', 'Version and paginate an API'], timeEstimate: '2-3 weeks', priority: 'critical' },
    Docker: { skill: 'Docker', courses: ['Docker Mastery (Udemy)', 'Docker & K8s the Practical Guide'], practice: ['Containerize 3 apps', 'Write multi-stage Dockerfiles', 'Compose a dev stack'], timeEstimate: '2-4 weeks', priority: 'recommended' },
    Kubernetes: { skill: 'Kubernetes', courses: ['CKA Prep Course (KodeKloud)', 'Kubernetes the Hard Way'], practice: ['Deploy a stateless + stateful app', 'Write Helm charts', 'Set autoscaling'], timeEstimate: '6-8 weeks', priority: 'recommended' },
    AWS: { skill: 'AWS', courses: ['AWS Certified Solutions Architect (A Cloud Guru)', 'FreeCodeCamp AWS'], practice: ['Host a static site on S3+CloudFront', 'Serverless API with Lambda', 'Deploy EC2 + RDS'], timeEstimate: '6-10 weeks', priority: 'recommended' },
    'Machine Learning': { skill: 'Machine Learning', courses: ['Andrew Ng ML Specialization', 'StatQuest ML', 'Kaggle Learn'], practice: ['Complete 2 Kaggle competitions', 'Tune a model with GridSearch'], timeEstimate: '8-12 weeks', priority: 'critical' },
    Pandas: { skill: 'Pandas', courses: ['Kaggle Pandas', 'Data Analysis with Pandas (freeCodeCamp)'], practice: ['Clean + analyze a messy dataset', 'Join and aggregate data'], timeEstimate: '2-3 weeks', priority: 'recommended' },
    Git: { skill: 'Git', courses: ['Git & GitHub (freeCodeCamp)', 'Learn Git Branching'], practice: ['Use rebase/merge workflows', 'Contribute to an OSS repo'], timeEstimate: '1-2 weeks', priority: 'critical' },
    'Next.js': { skill: 'Next.js', courses: ['Next.js Learn', 'Fireship Next.js'], practice: ['Build a blog with SSR/ISR', 'Add API routes + auth'], timeEstimate: '4-6 weeks', priority: 'recommended' },
    'Deep Learning': { skill: 'Deep Learning', courses: ['Fast.ai', 'DeepLearning.AI Specialization', 'Neural Networks from Scratch'], practice: ['Train CNNs on image datasets', 'Build a transformer from scratch'], timeEstimate: '10-14 weeks', priority: 'recommended' },
    PyTorch: { skill: 'PyTorch', courses: ['PyTorch Official Tutorials', 'Deep Learning with PyTorch'], practice: ['Fine-tune a pretrained model', 'Implement a custom training loop'], timeEstimate: '6-8 weeks', priority: 'recommended' },
    'Data Structures': { skill: 'Data Structures', courses: ['NeetCode DSA', 'AlgoExpert', 'CS50 Algorithms'], practice: ['150 NeetCode problems', 'Weekly contests'], timeEstimate: '8-12 weeks', priority: 'critical' },
    'System Design': { skill: 'System Design', courses: ['Grokking System Design', 'System Design Interview (Alex Xu)'], practice: ['Design 5 systems in writing', 'Diagram with Excalidraw'], timeEstimate: '6-8 weeks', priority: 'recommended' },
    'CI/CD': { skill: 'CI/CD', courses: ['GitHub Actions in Action', 'CI/CD with GitLab'], practice: ['Automate test+deploy pipeline', 'Add linting gate'], timeEstimate: '2-3 weeks', priority: 'recommended' },
    PostgreSQL: { skill: 'PostgreSQL', courses: ['PostgreSQL Bootcamp (Udemy)', 'Postgres Tutorial (Crunchy Data)'], practice: ['Design a normalized schema', 'Write complex queries + indexes'], timeEstimate: '3-4 weeks', priority: 'critical' },
    MongoDB: { skill: 'MongoDB', courses: ['MongoDB University', 'Mongo Crash Course'], practice: ['Model documents for an app', 'Use aggregation pipelines'], timeEstimate: '2-3 weeks', priority: 'recommended' },
    Redis: { skill: 'Redis', courses: ['Redis University', 'Redis Crash Course'], practice: ['Cache API responses', 'Implement rate limiting'], timeEstimate: '1-2 weeks', priority: 'optional' },
    'Data Analysis': { skill: 'Data Analysis', courses: ['Google Data Analytics Cert', 'Kaggle Learn'], practice: ['Analyze a public dataset', 'Build a Tableau/PowerBI dashboard'], timeEstimate: '4-6 weeks', priority: 'critical' },
    Statistics: { skill: 'Statistics', courses: ['Khan Academy Statistics', 'Statistics 110 (Harvard)'], practice: ['Run hypothesis tests', 'Interpret regressions'], timeEstimate: '4-6 weeks', priority: 'recommended' },
    NLP: { skill: 'NLP', courses: ['Stanford CS224N', 'Hugging Face Course'], practice: ['Sentiment analysis project', 'Build a RAG chatbot'], timeEstimate: '8-10 weeks', priority: 'recommended' },
    LLM: { skill: 'LLM', courses: ['DeepLearning.AI Short Courses', 'Andrej Karpathy Zero to Hero'], practice: ['Build a RAG pipeline', 'Fine-tune an open model'], timeEstimate: '4-8 weeks', priority: 'recommended' },
    TensorFlow: { skill: 'TensorFlow', courses: ['TensorFlow Developer Cert (Coursera)', 'TensorFlow in Practice'], practice: ['Build CNN models', 'Deploy via TF Serving'], timeEstimate: '6-8 weeks', priority: 'optional' },
    Terraform: { skill: 'Terraform', courses: ['HashiCorp Learn', 'Terraform with AWS (Udemy)'], practice: ['Provision VPC + EC2', 'Manage infra as modules'], timeEstimate: '3-5 weeks', priority: 'recommended' },
    Linux: { skill: 'Linux', courses: ['Linux Journey', 'OverTheWire Bandit'], practice: ['Administer a cloud VM', 'Write bash automation'], timeEstimate: '2-4 weeks', priority: 'critical' },
    'Unit Testing': { skill: 'Unit Testing', courses: ['Testing JavaScript (Kent C. Dodds)', 'Jest Official Docs'], practice: ['Add tests to a project', 'Reach 70%+ coverage'], timeEstimate: '2-3 weeks', priority: 'recommended' },
    Flutter: { skill: 'Flutter', courses: ['Flutter & Dart - The Complete Guide (Udemy)', 'Flutter Official Codelabs'], practice: ['Build 2 cross-platform apps', 'Add state management'], timeEstimate: '8-10 weeks', priority: 'optional' },
    ReactNative: { skill: 'React Native', courses: ['React Native Course (freeCodeCamp)', 'Meta React Native Specialization'], practice: ['Build a mobile todo app', 'Ship to TestFlight/Play beta'], timeEstimate: '8-10 weeks', priority: 'optional' },
    GraphQL: { skill: 'GraphQL', courses: ['GraphQL Tutorial (Apollo)', 'How to GraphQL'], practice: ['Build a GraphQL API', 'Consume with Apollo Client'], timeEstimate: '3-4 weeks', priority: 'optional' },
    'Agile': { skill: 'Agile', courses: ['Scrum Master Cert', 'Agile Fundamentals'], practice: ['Run a sprint board', 'Hold retros'], timeEstimate: '1-2 weeks', priority: 'optional' },
    'Data Visualization': { skill: 'Data Visualization', courses: ['Data Viz Society', 'Matplotlib/Seaborn docs'], practice: ['Dashboard with 5+ charts', 'Design for storytelling'], timeEstimate: '2-3 weeks', priority: 'recommended' },
    'Web Performance': { skill: 'Web Performance', courses: ['Web Performance Fundamentals', 'Core Web Vitals'], practice: ['Get 90+ Lighthouse scores', 'Optimize images/bundles'], timeEstimate: '2-3 weeks', priority: 'optional' },
    'Responsive Design': { skill: 'Responsive Design', courses: ['Responsive Web Design (freeCodeCamp)', 'CSS Grid/Flexbox (Wes Bos)'], practice: ['Build mobile-first layouts', 'Accessible nav + forms'], timeEstimate: '2-3 weeks', priority: 'recommended' },
    Kotlin: { skill: 'Kotlin', courses: ['Android Basics in Kotlin (Google)', 'Kotlin Bootcamp'], practice: ['Build an Android app', 'Use coroutines'], timeEstimate: '8-10 weeks', priority: 'critical' },
    Swift: { skill: 'Swift', courses: ['SwiftUI (Apple)', 'iOS Academy'], practice: ['Build an iOS app', 'Publish a beta build'], timeEstimate: '8-10 weeks', priority: 'critical' },
    Go: { skill: 'Go', courses: ['A Tour of Go', 'Go by Example'], practice: ['Build a CLI tool', 'Write a web server'], timeEstimate: '3-5 weeks', priority: 'optional' },
  }
  return missingSkills
    .map((s) => map[s] ?? { skill: s, courses: [`Master ${s} with official docs & tutorials`], practice: [`Hands-on project using ${s}`], timeEstimate: '3-4 weeks', priority: 'recommended' })
    .sort((a, b) => a.priority === 'critical' ? -1 : b.priority === 'critical' ? 1 : 0)
}

export const CATEGORY_ICONS: Record<string, string> = {
  'programming-language': '💻',
  frontend: '🎨',
  backend: '⚙️',
  database: '🗄️',
  cloud: '☁️',
  devops: '🚀',
  data: '📊',
  'ml-ai': '🧠',
  testing: '🧪',
  mobile: '📱',
  tools: '🛠️',
  soft: '🤝',
}
