import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Compass,
  Map,
  BookOpen,
  Code2,
  Trophy,
  MessageSquare,
  LayoutDashboard,
  UserCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Circle,
  ChevronRight,
  ChevronLeft,
  Star,
  Zap,
  Target,
  Award,
  ExternalLink,
  Plus,
  Trash2,
  RefreshCw,
  Send,
  Menu,
  X,
  GraduationCap,
  Briefcase,
  Layers,
  Clock,
  Search,
  Bookmark,
  BookmarkCheck,
  AlertCircle,
  TrendingUp,
  Rocket,
  Brain,
  Check,
  Play,
  FileText,
  Sliders,
  RotateCcw,
  ShieldCheck,
  Users
} from 'lucide-react';

// ============================================================================
// GEMINI API HELPER WITH EXPONENTIAL BACKOFF & GRACEFUL FALLBACK
// ============================================================================
const callGeminiAPI = async ({ prompt, systemInstruction = '', jsonSchema = null }) => {
  const apiKey = ""; // Provided automatically in runtime environment
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
    ...(jsonSchema
      ? {
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: jsonSchema
          }
        }
      : {})
  };

  let delay = 1000;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('Empty response from Gemini');

      if (jsonSchema) {
        return JSON.parse(text);
      }
      return text;
    } catch (error) {
      if (attempt === 2) {
        return null; // Trigger graceful fallback in caller
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
      delay *= 2;
    }
  }
  return null;
};

// ============================================================================
// RICH CURATED INDIAN STUDENT DATA & FALLBACK INTELLIGENCE
// ============================================================================
const SUBJECT_OPTIONS = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science / IT',
  'Economics', 'Accountancy', 'Business Studies', 'History & Pol. Science',
  'English & Literature', 'Psychology', 'Fine Arts / Design'
];

const INTEREST_OPTIONS = [
  'Coding & Software', 'AI & Data Science', 'Robotics & Electronics',
  'UI/UX & Product Design', 'Finance & Investing', 'Entrepreneurship / Startups',
  'Content & Storytelling', 'Medicine & Healthcare', 'Public Policy & Civil Services',
  'Gaming & 3D Art', 'Cybersecurity', 'Sustainability & CleanTech'
];

const STRENGTH_OPTIONS = [
  'Logical Problem Solving', 'Creative Thinking', 'Communication & Speaking',
  'Analytical & Math Skills', 'Leadership & Teamwork', 'Attention to Detail',
  'Fast Self-Learner', 'Empathy & Helping Others', 'Visual & Spatial Sense'
];

const EDUCATION_LEVELS = [
  'Class 9 - 10 (Stream Selection)',
  'Class 11 - 12 (Science - PCM/PCB)',
  'Class 11 - 12 (Commerce / Humanities)',
  'Undergraduate (B.Tech / B.E.)',
  'Undergraduate (BCA / B.Sc / B.Com / BA)',
  'Postgraduate / Early Career'
];

const LEARNING_STYLES = [
  { id: 'hands-on', label: 'Hands-on Building & Projects', desc: 'Learn by creating real apps, models & experiments' },
  { id: 'visual', label: 'Visual & Video Lectures', desc: 'YouTube educators, animations & interactive diagrams' },
  { id: 'structured', label: 'Structured Courses & Certifications', desc: 'Step-by-step syllabi like NPTEL, Coursera & CS50' },
  { id: 'reading', label: 'Docs, Books & Problem Sets', desc: 'Deep reading, official documentation & practice sheets' }
];

const OPPORTUNITIES_DATA = [
  {
    id: 'opp-1',
    title: 'Smart India Hackathon (SIH)',
    category: 'Hackathons',
    organizer: 'Ministry of Education, Govt. of India',
    eligibility: 'College Students (UG/PG across India)',
    deadline: '2026-12-28',
    reward: '₹1,00,000 per winning problem statement + National Recognition',
    tags: ['Software', 'Hardware', 'National', 'Team'],
    url: 'https://www.sih.gov.in/'
  },
  {
    id: 'opp-2',
    title: 'Google Summer of Code (GSoC)',
    category: 'Internships',
    organizer: 'Google Open Source',
    eligibility: '18+ Students & Open Source Beginners',
    deadline: '2027-03-18',
    reward: '$1,500 - $3,000 Stipend + Global Mentorship',
    tags: ['Open Source', 'Remote', 'Global'],
    url: 'https://summerofcode.withgoogle.com/'
  },
  {
    id: 'opp-3',
    title: 'Reliance Foundation Undergraduate Scholarships',
    category: 'Scholarships',
    organizer: 'Reliance Foundation',
    eligibility: '1st Year UG Students in India (Merit-cum-Means)',
    deadline: '2027-01-15',
    reward: 'Up to ₹2,00,000 grant + Alumni Leadership Network',
    tags: ['Financial Aid', 'All Streams', 'India'],
    url: 'https://www.scholarships.reliancefoundation.org/'
  },
  {
    id: 'opp-4',
    title: 'AICTE Virtual Internship Program',
    category: 'Internships',
    organizer: 'AICTE & EduSkills India',
    eligibility: 'B.Tech / BCA / B.Sc Students (1st to 4th Year)',
    deadline: '2026-12-20',
    reward: 'AICTE Verified Certificate + Industry AI/Cloud Track',
    tags: ['AI/ML', 'Cloud', 'Cybersecurity'],
    url: 'https://internship.aicte-india.org/'
  },
  {
    id: 'opp-5',
    title: 'INSPIRE Scholarship (SHE) - DST',
    category: 'Scholarships',
    organizer: 'Dept. of Science & Technology, Govt. of India',
    eligibility: 'Class 12 Top 1% pursuing B.Sc / Integrated M.Sc',
    deadline: '2027-01-31',
    reward: '₹80,000 per year for 5 years',
    tags: ['Class 12', 'Basic Sciences', 'Govt'],
    url: 'https://online-inspire.gov.in/'
  },
  {
    id: 'opp-6',
    title: 'ETHIndia & Devfolio Builder Grants',
    category: 'Hackathons',
    organizer: 'Devfolio India',
    eligibility: 'Students & Indie Builders in India',
    deadline: '2027-01-10',
    reward: '$50,000+ Bounty Pool + Travel Grants',
    tags: ['Web3', 'AI Agents', 'Bengaluru'],
    url: 'https://devfolio.co/hackathons'
  },
  {
    id: 'opp-7',
    title: 'IIT Madras BS Data Science & AI Workshop',
    category: 'Workshops',
    organizer: 'IIT Madras Outreach',
    eligibility: 'Class 10, 11, 12 & College Students',
    deadline: '2026-12-18',
    reward: 'IITM Participation Certificate + Foundation Prep',
    tags: ['Class 10+', 'Data Science', 'Online'],
    url: 'https://study.iitm.ac.in/ds/'
  },
  {
    id: 'opp-8',
    title: 'TCS CodeVita Season 13',
    category: 'Competitions',
    organizer: 'Tata Consultancy Services',
    eligibility: 'Graduating Batch 2026, 2027, 2028',
    deadline: '2027-02-05',
    reward: '$10,000 Top Prize + Direct TCS Prime/Digital Interviews',
    tags: ['Competitive Programming', 'Placement'],
    url: 'https://codevita.tcsapps.com/'
  }
];

const INITIAL_PROJECTS = [
  {
    id: 'proj-1',
    title: 'BhashaBridge: Vernacular Study Notes Summarizer',
    level: 'Beginner',
    category: 'AI & EdTech',
    duration: '1 - 2 Weeks',
    description: 'Build a web tool that takes English NCERT/college lecture notes and translates + summarizes them into simple Hindi, Tamil, or Marathi with key flashcards for exam revision.',
    techStack: ['HTML/CSS/JS or React', 'Tailwind CSS', 'Gemini API', 'Web Speech API'],
    impact: 'Helps millions of Tier-2 & Tier-3 Indian students grasp complex technical topics in their mother tongue.',
    steps: [
      { id: 's1', text: 'Design a clean input interface with language selector (Hindi, Tamil, Bengali, Marathi)', done: true },
      { id: 's2', text: 'Integrate Gemini API prompt to generate bullet-point summaries & 5 quiz flashcards', done: false },
      { id: 's3', text: 'Add text-to-speech playback so students can listen to summaries while commuting', done: false },
      { id: 's4', text: 'Deploy on Vercel/Netlify and add to your GitHub portfolio with a live demo GIF', done: false }
    ]
  },
  {
    id: 'proj-2',
    title: 'CampusPulse: Smart Hostel & Mess Food Optimizer',
    level: 'Intermediate',
    category: 'Full-Stack & Data',
    duration: '3 - 4 Weeks',
    description: 'A full-stack campus app where hostel students mark meal attendance in advance, reducing food wastage by 30% while giving mess committees live demand analytics.',
    techStack: ['React.js', 'Node.js & Express', 'Firebase Firestore', 'Chart.js / Recharts'],
    impact: 'Solves a real sustainability & budgeting problem across Indian engineering & degree colleges.',
    steps: [
      { id: 's1', text: 'Set up student authentication with college roll-number verification', done: false },
      { id: 's2', text: 'Create daily meal RSVP toggles with automated reminder notifications', done: false },
      { id: 's3', text: 'Build an admin analytics dashboard showing saved food weight and cost metrics', done: false },
      { id: 's4', text: 'Add a QR-code meal check-in scanner for the mess counter', done: false }
    ]
  },
  {
    id: 'proj-3',
    title: 'KrishiSense: Hyperlocal Crop Disease & Mandi Price Advisor',
    level: 'Advanced',
    category: 'Computer Vision & AI',
    duration: '5 - 6 Weeks',
    description: 'An offline-first progressive web app allowing farmers to snap a photo of a diseased crop leaf, diagnose blight/rust via multimodal AI, and view live Agmarknet mandi rates.',
    techStack: ['React PWA', 'Python FastAPI', 'Gemini Vision API', 'Agmarknet Open Data'],
    impact: 'Strong Smart India Hackathon (SIH) winning prototype combining vision AI with rural economic data.',
    steps: [
      { id: 's1', text: 'Build mobile camera capture UI with image compression for low-bandwidth 4G', done: false },
      { id: 's2', text: 'Connect multimodal leaf image prompt for disease identification & organic treatment', done: false },
      { id: 's3', text: 'Integrate state/district mandi price comparison charts', done: false },
      { id: 's4', text: 'Add voice-first regional guidance for non-technical users', done: false }
    ]
  },
  {
    id: 'proj-4',
    title: 'StreamCompass: Class 10 Subject & Cutoff Explorer',
    level: 'Beginner',
    category: 'Data & Product',
    duration: '1 Week',
    description: 'An interactive comparison tool helping Class 10 students explore PCM, PCB, Commerce with Maths, and Humanities alongside CUET/JEE/NEET/CA pathways.',
    techStack: ['React.js', 'Tailwind CSS', 'JSON Dataset', 'Lucide Icons'],
    impact: 'Great first portfolio project demonstrating clean UI/UX and structured data presentation.',
    steps: [
      { id: 's1', text: 'Compile accurate subject combinations and entrance exam mappings for Indian boards', done: false },
      { id: 's2', text: 'Build side-by-side stream comparison cards with career outcomes', done: false },
      { id: 's3', text: 'Create a 5-question interest filter that highlights matching streams', done: false }
    ]
  }
];

const DEFAULT_ROADMAP = {
  careerTitle: 'Full-Stack AI & Software Engineer',
  phases: {
    '30': {
      title: 'Days 1–30: Core Foundations & Problem Solving',
      focus: 'Master programming fundamentals, Git/GitHub, and modern web building blocks.',
      skills: ['JavaScript (ES6+)', 'Git & GitHub', 'HTML5 & Tailwind CSS', 'Data Structures Basics'],
      courses: [
        { name: 'CS50x: Introduction to Computer Science', platform: 'Harvard / edX (Free)', tag: 'Foundation' },
        { name: 'Namaste JavaScript & Web Dev', platform: 'YouTube (Akshay Saini / Chai aur Code)', tag: 'Indian Educator' }
      ],
      milestones: [
        { id: 'm30-1', week: 'Week 1', title: 'Set up GitHub profile, VS Code, and push your first 5 repositories', done: true },
        { id: 'm30-2', week: 'Week 2', title: 'Build a responsive personal portfolio website using Tailwind CSS', done: true },
        { id: 'm30-3', week: 'Week 3', title: 'Solve 30 foundational array, string & recursion problems on LeetCode/GFG', done: false },
        { id: 'm30-4', week: 'Week 4', title: 'Master async JavaScript, Fetch API, and build a live weather/news app', done: false }
      ]
    },
    '60': {
      title: 'Days 31–60: Full-Stack & AI Integration',
      focus: 'Build interactive React apps, Node/Firebase backends, and integrate Gemini AI APIs.',
      skills: ['React.js & Hooks', 'Node.js & Express', 'Firebase Auth & DB', 'Prompt Engineering & Gemini API'],
      courses: [
        { name: 'Full Stack Open', platform: 'University of Helsinki (Free)', tag: 'Deep Dive' },
        { name: 'NPTEL: Programming, Data Structures & Algorithms', platform: 'IIT Madras / SWAYAM', tag: 'Govt Certified' }
      ],
      milestones: [
        { id: 'm60-1', week: 'Week 5', title: 'Build a multi-page React application with clean state management', done: false },
        { id: 'm60-2', week: 'Week 6', title: 'Connect Firebase Authentication and real-time Firestore database', done: false },
        { id: 'm60-3', week: 'Week 7', title: 'Integrate Google Gemini API to add AI summarization or chat features', done: false },
        { id: 'm60-4', week: 'Week 8', title: 'Complete 1 Intermediate Project from Project Studio with live deployment', done: false }
      ]
    },
    '90': {
      title: 'Days 61–90: Hackathons, Open Source & Internships',
      focus: 'Ship flagship projects, participate in national hackathons, and apply for internships.',
      skills: ['System Design Basics', 'Resume & LinkedIn Branding', 'Pitching & Demo Videos', 'Open Source PRs'],
      courses: [
        { name: 'Smart India Hackathon & Devfolio Prep Guide', platform: 'Community Playbook', tag: 'Hackathon' },
        { name: 'Cracking Off-Campus Tech Internships', platform: 'Striver / TakeUForward', tag: 'Career' }
      ],
      milestones: [
        { id: 'm90-1', week: 'Week 9', title: 'Form a 4-member team and register for a Devfolio or SIH hackathon', done: false },
        { id: 'm90-2', week: 'Week 10', title: 'Create an ATS-friendly 1-page resume highlighting 3 deployed projects', done: false },
        { id: 'm90-3', week: 'Week 11', title: 'Make 3 meaningful Open Source pull requests (GSoC / GSSoC prep)', done: false },
        { id: 'm90-4', week: 'Week 12', title: 'Apply to 15 targeted internships on AICTE, Internshala & LinkedIn', done: false }
      ]
    }
  }
};

const INITIAL_SKILLS = [
  { id: 'sk-1', name: 'Problem Solving & Logic', category: 'Core', progress: 65, resource: 'GeeksforGeeks / LeetCode Easy 50', resourceUrl: 'https://www.geeksforgeeks.org/' },
  { id: 'sk-2', name: 'Modern Frontend (React & Tailwind)', category: 'Development', progress: 50, resource: 'React Official Docs + Scrimba', resourceUrl: 'https://react.dev/' },
  { id: 'sk-3', name: 'Generative AI & Gemini APIs', category: 'AI Engineering', progress: 40, resource: 'Google AI Studio Quickstart', resourceUrl: 'https://aistudio.google.com/' },
  { id: 'sk-4', name: 'Git, GitHub & Open Source', category: 'Workflow', progress: 80, resource: 'GitHub Skills Interactive Courses', resourceUrl: 'https://skills.github.com/' },
  { id: 'sk-5', name: 'Communication & Technical Pitching', category: 'Soft Skills', progress: 55, resource: 'Hackathon Pitch Deck Framework', resourceUrl: 'https://devfolio.co/' }
];

const INITIAL_TASKS = [
  { id: 't-1', text: 'Complete 2 array problems on GeeksforGeeks / LeetCode', tag: 'DSA', done: true },
  { id: 't-2', text: 'Watch 30 mins of React state management tutorial & take notes', tag: 'Dev', done: false },
  { id: 't-3', text: 'Bookmark 2 upcoming hackathons in Opportunity Hub', tag: 'Career', done: false },
  { id: 't-4', text: 'Ask AI Mentor to review my 30-day learning milestones', tag: 'AI', done: false }
];

const DEMO_PROFILE = {
  name: 'Aarav Sharma',
  age: '19',
  educationLevel: 'Undergraduate (B.Tech / B.E.)',
  subjects: ['Computer Science / IT', 'Mathematics', 'Physics'],
  interests: ['Coding & Software', 'AI & Data Science', 'Entrepreneurship / Startups'],
  strengths: ['Logical Problem Solving', 'Fast Self-Learner', 'Analytical & Math Skills'],
  careerGoals: 'Build impactful AI products, win Smart India Hackathon, and crack a top software engineering internship.',
  learningStyle: 'hands-on'
};

const CLASS10_DEMO_PROFILE = {
  name: 'Ananya Verma',
  age: '15',
  educationLevel: 'Class 9 - 10 (Stream Selection)',
  subjects: ['Mathematics', 'Economics', 'Computer Science / IT'],
  interests: ['Finance & Investing', 'AI & Data Science', 'Entrepreneurship / Startups'],
  strengths: ['Analytical & Math Skills', 'Communication & Speaking', 'Leadership & Teamwork'],
  careerGoals: 'Choose the right Class 11 stream between PCM and Commerce with Maths, and explore FinTech & Data Analytics.',
  learningStyle: 'visual'
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Navigation State
  const [activePage, setActivePage] = useState('landing');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persistent Student Profile
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('pf_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Active Career Discovery Results
  const [discoveryResults, setDiscoveryResults] = useState(() => {
    try {
      const saved = localStorage.getItem('pf_discovery');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Personalized Roadmap
  const [roadmap, setRoadmap] = useState(() => {
    try {
      const saved = localStorage.getItem('pf_roadmap');
      return saved ? JSON.parse(saved) : DEFAULT_ROADMAP;
    } catch {
      return DEFAULT_ROADMAP;
    }
  });

  // Learning Dashboard State
  const [skills, setSkills] = useState(() => {
    try {
      const saved = localStorage.getItem('pf_skills');
      return saved ? JSON.parse(saved) : INITIAL_SKILLS;
    } catch {
      return INITIAL_SKILLS;
    }
  });

  const [dailyTasks, setDailyTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('pf_tasks');
      return saved ? JSON.parse(saved) : INITIAL_TASKS;
    } catch {
      return INITIAL_TASKS;
    }
  });

  // Project Studio State
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem('pf_projects');
      return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
    } catch {
      return INITIAL_PROJECTS;
    }
  });

  // Bookmarked Opportunities
  const [savedOpps, setSavedOpps] = useState(() => {
    try {
      const saved = localStorage.getItem('pf_opps');
      return saved ? JSON.parse(saved) : ['opp-1', 'opp-4'];
    } catch {
      return ['opp-1', 'opp-4'];
    }
  });

  // AI Career Mentor Chat History
  const [chatMessages, setChatMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('pf_chat');
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 'welcome-msg',
              sender: 'ai',
              text: "Namaste! I'm your **PATHFINDER AI Career Mentor**. Whether you're deciding your stream after Class 10 or planning your next hackathon, project, or internship in college, I have full context of your profile and roadmap. What's on your mind today?",
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ];
    } catch {
      return [];
    }
  });

  // Toast Notification
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Sync to localStorage
  useEffect(() => {
    try {
      if (profile) localStorage.setItem('pf_profile', JSON.stringify(profile));
      else localStorage.removeItem('pf_profile');
    } catch {}
  }, [profile]);

  useEffect(() => {
    try {
      if (discoveryResults) localStorage.setItem('pf_discovery', JSON.stringify(discoveryResults));
    } catch {}
  }, [discoveryResults]);

  useEffect(() => {
    try {
      localStorage.setItem('pf_roadmap', JSON.stringify(roadmap));
    } catch {}
  }, [roadmap]);

  useEffect(() => {
    try {
      localStorage.setItem('pf_skills', JSON.stringify(skills));
    } catch {}
  }, [skills]);

  useEffect(() => {
    try {
      localStorage.setItem('pf_tasks', JSON.stringify(dailyTasks));
    } catch {}
  }, [dailyTasks]);

  useEffect(() => {
    try {
      localStorage.setItem('pf_projects', JSON.stringify(projects));
    } catch {}
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem('pf_opps', JSON.stringify(savedOpps));
    } catch {}
  }, [savedOpps]);

  useEffect(() => {
    try {
      localStorage.setItem('pf_chat', JSON.stringify(chatMessages));
    } catch {}
  }, [chatMessages]);

  // Computed Progress Metrics
  const roadmapStats = useMemo(() => {
    const allMilestones = [
      ...roadmap.phases['30'].milestones,
      ...roadmap.phases['60'].milestones,
      ...roadmap.phases['90'].milestones
    ];
    const completed = allMilestones.filter((m) => m.done).length;
    const total = allMilestones.length || 1;
    const percentage = Math.round((completed / total) * 100);

    const calcPhase = (key) => {
      const list = roadmap.phases[key].milestones;
      const done = list.filter((m) => m.done).length;
      return Math.round((done / (list.length || 1)) * 100);
    };

    return {
      completed,
      total,
      percentage,
      p30: calcPhase('30'),
      p60: calcPhase('60'),
      p90: calcPhase('90')
    };
  }, [roadmap]);

  const avgSkillProgress = useMemo(() => {
    if (!skills.length) return 0;
    return Math.round(skills.reduce((acc, s) => acc + s.progress, 0) / skills.length);
  }, [skills]);

  const completedTasksCount = useMemo(
    () => dailyTasks.filter((t) => t.done).length,
    [dailyTasks]
  );

  // Quick Demo Loader
  const loadDemoData = (type = 'college') => {
    const selectedDemo = type === 'class10' ? CLASS10_DEMO_PROFILE : DEMO_PROFILE;
    setProfile(selectedDemo);

    if (type === 'class10') {
      setRoadmap({
        careerTitle: 'Commerce with Mathematics & FinTech / Data Analytics',
        phases: {
          '30': {
            title: 'Days 1–30: Stream Clarity & Analytical Foundations',
            focus: 'Compare Class 11 subjects, master spreadsheet modeling, and explore economics.',
            skills: ['Financial Literacy', 'Excel & Data Charts', 'Logical Reasoning', 'Python Basics'],
            courses: [
              { name: 'NCERT Class 11 Economics & Accountancy Preview', platform: 'DIKSHA / YouTube', tag: 'CBSE/ICSE' },
              { name: 'Financial Markets by Yale (Beginner Modules)', platform: 'Coursera (Free Audit)', tag: 'Global' }
            ],
            milestones: [
              { id: 'c10-1', week: 'Week 1', title: 'Compare Commerce+Maths vs PCM syllabus & CUET/IPMAT eligibility', done: true },
              { id: 'c10-2', week: 'Week 2', title: 'Build a personal budget & compound interest tracker in Google Sheets', done: true },
              { id: 'c10-3', week: 'Week 3', title: 'Read 5 Indian startup case studies (Zerodha, Razorpay, Zomato)', done: false },
              { id: 'c10-4', week: 'Week 4', title: 'Write your first 50 lines of Python to analyze cricket or stock data', done: false }
            ]
          },
          '60': {
            title: 'Days 31–60: Quantitative & Digital Skills',
            focus: 'Build strong quantitative aptitude and participate in school-level Olympiads.',
            skills: ['Statistics & Probability', 'Presentation Skills', 'Basic SQL & Data', 'Business Communication'],
            courses: [
              { name: 'Khan Academy Statistics & Probability', platform: 'Khan Academy (Free)', tag: 'Core Math' },
              { name: 'IIT Madras Data Science Foundation Intro', platform: 'IITM Outreach', tag: 'IIT Certified' }
            ],
            milestones: [
              { id: 'c10-5', week: 'Week 5', title: 'Complete probability & data interpretation practice set', done: false },
              { id: 'c10-6', week: 'Week 6', title: 'Register for Economics / Commerce / Informatics Olympiad', done: false },
              { id: 'c10-7', week: 'Week 7', title: 'Create a 5-slide pitch deck solving a local school or community problem', done: false },
              { id: 'c10-8', week: 'Week 8', title: 'Shadow or interview 1 CA, Data Analyst, or Product Manager on LinkedIn', done: false }
            ]
          },
          '90': {
            title: 'Days 61–90: Portfolio & Class 11 Readiness',
            focus: 'Finalize stream selection with confidence and build a beginner digital portfolio.',
            skills: ['Stream Decision Matrix', 'Public Speaking', 'Research Writing'],
            courses: [
              { name: 'Young Entrepreneurs Bootcamp', platform: 'NITI Aayog ATL / Online', tag: 'Innovation' }
            ],
            milestones: [
              { id: 'c10-9', week: 'Week 9', title: 'Finalize Class 11 stream & optional subjects with parents/counselor', done: false },
              { id: 'c10-10', week: 'Week 10', title: 'Publish a blog or mini-project on your favorite economic/tech topic', done: false },
              { id: 'c10-11', week: 'Week 11', title: 'Prepare Class 11 study timetable balancing boards + entrance prep', done: false },
              { id: 'c10-12', week: 'Week 12', title: 'Review 90-day growth with PATHFINDER AI Mentor', done: false }
            ]
          }
        }
      });
    } else {
      setRoadmap(DEFAULT_ROADMAP);
    }

    setActivePage('dashboard');
    showToast(`Loaded ${selectedDemo.name}'s CareerOS workspace!`);
  };

  const resetAllData = () => {
    localStorage.clear();
    setProfile(null);
    setDiscoveryResults(null);
    setRoadmap(DEFAULT_ROADMAP);
    setSkills(INITIAL_SKILLS);
    setDailyTasks(INITIAL_TASKS);
    setProjects(INITIAL_PROJECTS);
    setSavedOpps(['opp-1', 'opp-4']);
    setActivePage('landing');
    showToast('Workspace reset to fresh state', 'info');
  };

  // Navigation Items
  const navItems = [
    { id: 'dashboard', label: 'Student Dashboard', icon: LayoutDashboard },
    { id: 'onboarding', label: 'Student Profile', icon: UserCheck },
    { id: 'discovery', label: 'Career Discovery', icon: Compass },
    { id: 'roadmap', label: 'Career Roadmap', icon: Map },
    { id: 'learning', label: 'Learning Hub', icon: BookOpen },
    { id: 'projects', label: 'Project Studio', icon: Code2 },
    { id: 'opportunities', label: 'Opportunity Hub', icon: Trophy },
    { id: 'mentor', label: 'AI Career Mentor', icon: MessageSquare, badge: 'AI' }
  ];

  const handleNavigate = (pageId) => {
    setActivePage(pageId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ============================================================================
  // RENDER: LANDING PAGE (FULL BLEED SAAS EXPERIENCE)
  // ============================================================================
  if (activePage === 'landing') {
    return (
      <div className="min-h-screen bg-[#060B19] text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-indigo-200 overflow-x-hidden">
        {/* Ambient Gradient Orbs */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-[128px]" />
          <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[140px]" />
          <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px]" />
        </div>

        {/* Navbar */}
        <header className="relative z-20 border-b border-white/10 bg-[#060B19]/80 backdrop-blur-xl sticky top-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <Compass className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent">
                  PATHFINDER AI
                </span>
                <span className="hidden sm:inline-block ml-2 text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                  CareerOS India
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {profile && (
                <button
                  onClick={() => handleNavigate('dashboard')}
                  className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition"
                >
                  <span>Continue as {profile.name.split(' ')[0]}</span>
                  <ArrowRight className="w-4 h-4 text-indigo-400" />
                </button>
              )}
              <button
                onClick={() => handleNavigate('onboarding')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 transition flex items-center gap-1.5"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative z-10 pt-14 pb-20 sm:pt-20 sm:pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-xs sm:text-sm text-indigo-300 mb-6">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Built for Indian Students • Class 10 Stream Selection to College Internships</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6">
              Your future starts with{' '}
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                one small step.
              </span>
            </h1>

            <p className="text-base sm:text-xl text-slate-300/90 max-w-2xl mx-auto leading-relaxed mb-10">
              Confused between Science, Commerce, or Humanities after Class 10? Or unsure which skills, projects, and hackathons will land your first college internship?{' '}
              <strong className="text-white font-semibold">PATHFINDER AI</strong> is your personal CareerOS guiding you from discovery to your first real-world breakthrough.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
              <button
                onClick={() => handleNavigate('onboarding')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-base shadow-xl shadow-indigo-600/30 transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                <Rocket className="w-5 h-5" />
                <span>Get Started — Build My Roadmap</span>
              </button>

              <button
                onClick={() => loadDemoData('college')}
                className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 backdrop-blur-md text-slate-200 font-semibold text-base transition flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 text-blue-400" />
                <span>Instant Demo: B.Tech Student</span>
              </button>
            </div>

            {/* Class 10 Quick Demo Pill */}
            <div className="flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-400">
              <span>In Class 9 or 10?</span>
              <button
                onClick={() => loadDemoData('class10')}
                className="text-indigo-400 hover:text-indigo-300 underline underline-offset-4 font-medium transition"
              >
                Try the Class 10 Stream Explorer Demo →
              </button>
            </div>
          </div>

          {/* Interactive SaaS Preview Stats Strip */}
          <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {[
              { label: 'Career & Stream Paths', value: '50+ Mapped', sub: 'NEP 2020 & Industry Aligned', icon: Compass, color: 'text-blue-400' },
              { label: 'Execution System', value: '30-60-90 Days', sub: 'Interactive Weekly Milestones', icon: Map, color: 'text-indigo-400' },
              { label: 'India Opportunities', value: 'SIH, GSoC, AICTE', sub: 'Hackathons & Scholarships', icon: Trophy, color: 'text-purple-400' },
              { label: 'AI Career Mentor', value: '24/7 Context-Aware', sub: 'Powered by Google Gemini', icon: Brain, color: 'text-pink-400' }
            ].map((stat, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-xl hover:border-indigo-500/40 transition"
              >
                <stat.icon className={`w-6 h-6 ${stat.color} mb-3`} />
                <div className="text-xl sm:text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-xs font-medium text-slate-300 mt-0.5">{stat.label}</div>
                <div className="text-[11px] text-slate-400 mt-1">{stat.sub}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Feature Cards Section */}
        <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-4xl font-bold text-white mb-4">
              Everything You Need in One CareerOS
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              Stop juggling scattered YouTube advice, outdated syllabus PDFs, and missed deadlines. PATHFINDER AI unifies discovery, learning, building, and opportunities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: 'AI Career & Stream Discovery',
                desc: 'Dynamic aptitude & interest assessment tailored for Class 10 stream selection or college specialization with clear match explanations.',
                icon: Compass,
                gradient: 'from-blue-500 to-cyan-500',
                target: 'discovery'
              },
              {
                title: '30-60-90 Day Action Roadmaps',
                desc: 'Step-by-step weekly milestones, NPTEL & free course recommendations, and real-time progress tracking.',
                icon: Map,
                gradient: 'from-indigo-500 to-blue-600',
                target: 'roadmap'
              },
              {
                title: 'AI Project Studio',
                desc: 'Generate beginner, intermediate, and advanced real-world project ideas with tech stacks and step-by-step build checklists.',
                icon: Code2,
                gradient: 'from-purple-500 to-indigo-600',
                target: 'projects'
              },
              {
                title: 'India Opportunity Hub',
                desc: 'Never miss Smart India Hackathon, GSoC, AICTE internships, INSPIRE scholarships, or national coding competitions.',
                icon: Trophy,
                gradient: 'from-pink-500 to-purple-600',
                target: 'opportunities'
              },
              {
                title: 'Learning & Skill Tracker',
                desc: 'Track daily micro-tasks, monitor skill proficiency bars, and access curated Indian & global learning resources.',
                icon: BookOpen,
                gradient: 'from-emerald-500 to-teal-600',
                target: 'learning'
              },
              {
                title: '24/7 AI Career Mentor',
                desc: 'Chat with an AI counselor that knows your subjects, strengths, and roadmap progress to recommend your exact next move.',
                icon: MessageSquare,
                gradient: 'from-amber-500 to-orange-600',
                target: 'mentor'
              }
            ].map((feat, i) => (
              <div
                key={i}
                onClick={() => handleNavigate(feat.target)}
                className="group cursor-pointer p-6 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-indigo-400/40 backdrop-blur-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feat.gradient} flex items-center justify-center mb-5 shadow-lg`}>
                    <feat.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-300 transition">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-white/5 flex items-center text-xs font-semibold text-indigo-400 group-hover:translate-x-1 transition-transform">
                  <span>Launch Module</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works Section */}
        <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-2xl sm:text-4xl font-bold text-white mb-3">How PATHFINDER AI Works</h2>
            <p className="text-slate-400 text-sm sm:text-base">From confusion to execution in three guided steps.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Build Your Student DNA',
                desc: 'Share your current class/degree, favorite subjects, natural strengths, and preferred learning style in 60 seconds.'
              },
              {
                step: '02',
                title: 'Discover & Map Your Path',
                desc: 'Take the interactive AI aptitude quiz to unlock top stream/career matches and a personalized 30-60-90 day roadmap.'
              },
              {
                step: '03',
                title: 'Build Projects & Win Opportunities',
                desc: 'Follow daily tasks, ship portfolio projects in Project Studio, and apply to verified hackathons and internships.'
              }
            ].map((item, i) => (
              <div key={i} className="relative p-7 rounded-2xl bg-gradient-to-b from-white/[0.06] to-transparent border border-white/10">
                <span className="text-4xl font-black bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                  {item.step}
                </span>
                <h3 className="text-xl font-bold text-white mt-3 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="relative z-10 border-t border-white/10 bg-[#040812] py-10 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Compass className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white">PATHFINDER AI</span>
              <span className="text-xs text-slate-500">© 2026 CareerOS India</span>
            </div>
            <p className="text-xs text-slate-400 text-center sm:text-right">
              Empowering Indian students from Class 10 classrooms to global tech & innovation careers.
            </p>
          </div>
        </footer>
      </div>
    );
  }

  // ============================================================================
  // AUTHENTICATED / WORKSPACE SHELL (8 CORE DASHBOARD PAGES)
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#060B19] text-slate-100 flex flex-col lg:flex-row font-sans selection:bg-indigo-500/30">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0F172A]/95 border border-indigo-500/40 shadow-2xl backdrop-blur-xl text-sm font-medium text-white animate-bounce">
          <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 bg-[#090F22]/90 border-r border-white/10 backdrop-blur-2xl z-30">
        {/* Brand Header */}
        <div
          onClick={() => handleNavigate('landing')}
          className="h-16 px-6 flex items-center gap-3 border-b border-white/10 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-extrabold text-base tracking-tight text-white">PATHFINDER AI</div>
            <div className="text-[10px] text-indigo-400 font-medium tracking-wider uppercase">CareerOS Workspace</div>
          </div>
        </div>

        {/* Active Profile Pill */}
        <div className="p-4">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-blue-600/15 to-purple-600/15 border border-indigo-500/25">
            {profile ? (
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white truncate">{profile.name}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {roadmapStats.percentage}% Ready
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 truncate mt-1">{profile.educationLevel}</div>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-xs text-slate-300 mb-2">No student profile yet</p>
                <button
                  onClick={() => handleNavigate('onboarding')}
                  className="w-full py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
                >
                  Complete Onboarding
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-blue-600/25 to-purple-600/25 text-white border border-indigo-400/30 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <button
            onClick={() => handleNavigate('landing')}
            className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 font-medium transition flex items-center justify-center gap-2"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
          <button
            onClick={resetAllData}
            className="w-full py-1.5 px-3 rounded-xl hover:bg-rose-500/10 text-[11px] text-slate-500 hover:text-rose-400 transition flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Navbar */}
      <header className="lg:hidden sticky top-0 z-30 h-15 bg-[#090F22]/90 border-b border-white/10 backdrop-blur-xl px-4 py-3 flex items-center justify-between">
        <div onClick={() => handleNavigate('landing')} className="flex items-center gap-2.5 cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Compass className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-sm text-white">PATHFINDER AI</span>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-200"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-[#060B19]/95 backdrop-blur-2xl pt-16 px-4 pb-6 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-1.5 mt-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-semibold ${
                    active
                      ? 'bg-gradient-to-r from-blue-600/30 to-purple-600/30 text-white border border-indigo-400/30'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-indigo-400" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-white/10 flex gap-2">
            <button
              onClick={() => handleNavigate('landing')}
              className="flex-1 py-3 rounded-xl bg-white/5 text-xs font-semibold text-slate-300"
            >
              Landing Page
            </button>
            <button
              onClick={resetAllData}
              className="flex-1 py-3 rounded-xl bg-rose-500/10 text-xs font-semibold text-rose-300"
            >
              Reset Data
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-68 min-h-screen relative">
        {/* Subtle Background Glow */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden lg:pl-68">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[130px]" />
          <div className="absolute bottom-10 left-1/3 w-96 h-96 bg-purple-600/10 rounded-full blur-[130px]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activePage === 'dashboard' && (
            <StudentDashboardView
              profile={profile}
              roadmap={roadmap}
              roadmapStats={roadmapStats}
              skills={skills}
              avgSkillProgress={avgSkillProgress}
              dailyTasks={dailyTasks}
              setDailyTasks={setDailyTasks}
              savedOpps={savedOpps}
              onNavigate={handleNavigate}
              loadDemoData={loadDemoData}
            />
          )}

          {activePage === 'onboarding' && (
            <OnboardingView
              profile={profile}
              setProfile={setProfile}
              onComplete={() => {
                showToast('Student profile saved! Launching Career Discovery...');
                handleNavigate('discovery');
              }}
              loadDemoData={loadDemoData}
            />
          )}

          {activePage === 'discovery' && (
            <CareerDiscoveryView
              profile={profile}
              discoveryResults={discoveryResults}
              setDiscoveryResults={setDiscoveryResults}
              onSelectCareer={(careerTitle, customRoadmap) => {
                if (customRoadmap) {
                  setRoadmap(customRoadmap);
                } else {
                  setRoadmap((prev) => ({ ...prev, careerTitle }));
                }
                showToast(`Active career path set to: ${careerTitle}`);
                handleNavigate('roadmap');
              }}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'roadmap' && (
            <CareerRoadmapView
              profile={profile}
              roadmap={roadmap}
              setRoadmap={setRoadmap}
              roadmapStats={roadmapStats}
              showToast={showToast}
            />
          )}

          {activePage === 'learning' && (
            <LearningDashboardView
              skills={skills}
              setSkills={setSkills}
              dailyTasks={dailyTasks}
              setDailyTasks={setDailyTasks}
              avgSkillProgress={avgSkillProgress}
              showToast={showToast}
            />
          )}

          {activePage === 'projects' && (
            <ProjectStudioView
              profile={profile}
              roadmap={roadmap}
              projects={projects}
              setProjects={setProjects}
              showToast={showToast}
            />
          )}

          {activePage === 'opportunities' && (
            <OpportunityHubView
              savedOpps={savedOpps}
              setSavedOpps={setSavedOpps}
              showToast={showToast}
            />
          )}

          {activePage === 'mentor' && (
            <AICareerMentorView
              profile={profile}
              roadmap={roadmap}
              roadmapStats={roadmapStats}
              chatMessages={chatMessages}
              setChatMessages={setChatMessages}
              onNavigate={handleNavigate}
            />
          )}
        </div>
      </main>
    </div>
  );
}

// ============================================================================
// PAGE 9: STUDENT DASHBOARD (MAIN HUB)
// ============================================================================
function StudentDashboardView({
  profile,
  roadmap,
  roadmapStats,
  skills,
  avgSkillProgress,
  dailyTasks,
  setDailyTasks,
  savedOpps,
  onNavigate,
  loadDemoData
}) {
  const toggleTask = (id) => {
    setDailyTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const bookmarkedItems = OPPORTUNITIES_DATA.filter((o) => savedOpps.includes(o.id)).slice(0, 3);
  const completedTasks = dailyTasks.filter((t) => t.done).length;

  return (
    <div className="space-y-6">
      {/* Onboarding Prompt Banner if Profile Missing */}
      {!profile && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-600/20 via-indigo-600/20 to-purple-600/20 border border-indigo-400/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-300 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm sm:text-base">Personalize Your CareerOS</h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Complete your 1-minute student profile or load a sample profile to unlock tailored stream & career guidance.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => loadDemoData('college')}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition"
            >
              Load Demo
            </button>
            <button
              onClick={() => onNavigate('onboarding')}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
            >
              Start Onboarding
            </button>
          </div>
        </div>
      )}

      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1">
            <Zap className="w-3.5 h-3.5" />
            <span>CareerOS Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Welcome back, {profile ? profile.name.split(' ')[0] : 'Explorer'} 👋
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {profile
              ? `${profile.educationLevel} • Focus: ${roadmap.careerTitle}`
              : 'Your personalized AI career journey starts here.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onNavigate('discovery')}
            className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition flex items-center gap-2"
          >
            <Compass className="w-4 h-4 text-blue-400" />
            <span>Career Quiz</span>
          </button>
          <button
            onClick={() => onNavigate('mentor')}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-xs font-semibold text-white shadow-lg shadow-indigo-600/20 transition flex items-center gap-2"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Ask AI Mentor</span>
          </button>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => onNavigate('roadmap')}
          className="cursor-pointer p-5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.06] border border-white/10 transition"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400">Roadmap Progress</span>
            <Map className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">{roadmapStats.percentage}%</div>
          <div className="w-full h-1.5 bg-white/10 rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${roadmapStats.percentage}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            {roadmapStats.completed} of {roadmapStats.total} milestones done
          </div>
        </div>

        <div
          onClick={() => onNavigate('learning')}
          className="cursor-pointer p-5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.06] border border-white/10 transition"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400">Skill Mastery</span>
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">{avgSkillProgress}%</div>
          <div className="w-full h-1.5 bg-white/10 rounded-full mt-2.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
              style={{ width: `${avgSkillProgress}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 mt-2">{skills.length} active skills tracked</div>
        </div>

        <div
          onClick={() => onNavigate('learning')}
          className="cursor-pointer p-5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.06] border border-white/10 transition"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400">Today's Tasks</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">
            {completedTasks}/{dailyTasks.length}
          </div>
          <div className="text-[11px] text-emerald-400 mt-3 font-medium">
            {completedTasks === dailyTasks.length && dailyTasks.length > 0
              ? 'All daily goals crushed!'
              : 'Keep building momentum'}
          </div>
        </div>

        <div
          onClick={() => onNavigate('opportunities')}
          className="cursor-pointer p-5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.06] border border-white/10 transition"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400">Saved Opportunities</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">{savedOpps.length}</div>
          <div className="text-[11px] text-slate-400 mt-3">Hackathons, internships & grants</div>
        </div>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Career Target Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0F1834] to-[#131230] border border-indigo-500/30 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 mb-3">
                  <Target className="w-3.5 h-3.5" />
                  Active Career Target
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-white">{roadmap.careerTitle}</h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xl">
                  {roadmap.phases['30'].focus}
                </p>
              </div>
              <button
                onClick={() => onNavigate('roadmap')}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white shrink-0 transition flex items-center gap-1.5"
              >
                <span>Open Roadmap</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* 30-60-90 Mini Progress Bars */}
            <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-white/10">
              {[
                { label: '30-Day Phase', pct: roadmapStats.p30, color: 'from-blue-500 to-cyan-400' },
                { label: '60-Day Phase', pct: roadmapStats.p60, color: 'from-indigo-500 to-purple-500' },
                { label: '90-Day Phase', pct: roadmapStats.p90, color: 'from-purple-500 to-pink-500' }
              ].map((p, idx) => (
                <div key={idx}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400 font-medium">{p.label}</span>
                    <span className="text-white font-bold">{p.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${p.color}`} style={{ width: `${p.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Today's Tasks Widget */}
          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white">Today's Action Checklist</h3>
                <p className="text-xs text-slate-400">Synced with your Learning Hub</p>
              </div>
              <button
                onClick={() => onNavigate('learning')}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition"
              >
                Manage All →
              </button>
            </div>

            <div className="space-y-2.5">
              {dailyTasks.slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  onClick={() => toggleTask(task.id)}
                  className={`cursor-pointer p-3.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                    task.done
                      ? 'bg-emerald-500/5 border-emerald-500/20 text-slate-400'
                      : 'bg-white/[0.03] hover:bg-white/[0.06] border-white/10 text-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {task.done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-500 shrink-0" />
                    )}
                    <span className={`text-sm ${task.done ? 'line-through' : ''}`}>{task.text}</span>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/5 text-slate-400 border border-white/10 shrink-0">
                    {task.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* AI Mentor Proactive Suggestion Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-b from-purple-900/25 to-indigo-950/30 border border-purple-500/30">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-400/30 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-purple-300" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">AI Mentor Insight</h3>
                <span className="text-[11px] text-purple-300">Personalized Next Step</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
              {profile?.educationLevel?.includes('Class 9 - 10')
                ? "Since you're exploring streams after Class 10, compare how Mathematics opens both Engineering (PCM) and FinTech/Economics (Commerce+Maths) pathways before locking your subjects."
                : `You're at ${roadmapStats.percentage}% on your ${roadmap.careerTitle} roadmap. Building 1 deployed project this week will make your profile stand out for AICTE & Devfolio opportunities.`}
            </p>

            <button
              onClick={() => onNavigate('mentor')}
              className="w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white transition flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Discuss Strategy with AI Mentor</span>
            </button>
          </div>

          {/* Upcoming Bookmarked Opportunities */}
          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">Upcoming Opportunities</h3>
              <button
                onClick={() => onNavigate('opportunities')}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
              >
                Explore All →
              </button>
            </div>

            <div className="space-y-3">
              {bookmarkedItems.length > 0 ? (
                bookmarkedItems.map((opp) => (
                  <div
                    key={opp.id}
                    className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 hover:border-indigo-400/30 transition"
                  >
                    <div className="flex items-center justify-between text-[10px] font-semibold text-indigo-400 mb-1">
                      <span>{opp.category}</span>
                      <span className="text-slate-400">Due: {opp.deadline}</span>
                    </div>
                    <div className="text-sm font-bold text-white">{opp.title}</div>
                    <div className="text-xs text-slate-400 mt-1">{opp.eligibility}</div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400">
                  No saved opportunities yet. Bookmark hackathons or internships in the Opportunity Hub!
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 2: STUDENT ONBOARDING (WITH VALIDATION & MULTI-SELECT CHIPS)
// ============================================================================
function OnboardingView({ profile, setProfile, onComplete, loadDemoData }) {
  const [formData, setFormData] = useState({
    name: profile?.name || '',
    age: profile?.age || '',
    educationLevel: profile?.educationLevel || EDUCATION_LEVELS[0],
    subjects: profile?.subjects || [],
    interests: profile?.interests || [],
    strengths: profile?.strengths || [],
    careerGoals: profile?.careerGoals || '',
    learningStyle: profile?.learningStyle || 'hands-on'
  });

  const [errors, setErrors] = useState({});

  const toggleChip = (field, value) => {
    setFormData((prev) => {
      const exists = prev[field].includes(value);
      const updated = exists ? prev[field].filter((item) => item !== value) : [...prev[field], value];
      return { ...prev, [field]: updated };
    });
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const validateAndSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Please enter your full name.';
    const ageNum = Number(formData.age);
    if (!formData.age || isNaN(ageNum) || ageNum < 12 || ageNum > 35) {
      newErrors.age = 'Please enter a valid student age (12 - 35).';
    }
    if (formData.subjects.length === 0) {
      newErrors.subjects = 'Select at least 1 favorite subject.';
    }
    if (formData.interests.length === 0) {
      newErrors.interests = 'Select at least 1 area of interest.';
    }
    if (formData.strengths.length === 0) {
      newErrors.strengths = 'Select at least 1 personal strength.';
    }
    if (!formData.careerGoals.trim()) {
      newErrors.careerGoals = 'Briefly share what you hope to achieve or explore.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setProfile(formData);
    onComplete();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Step 1 • Student DNA</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Student Onboarding Profile</h1>
          <p className="text-sm text-slate-400 mt-1">
            Tell PATHFINDER AI about your academic stage, subjects, and strengths so we can personalize everything.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => loadDemoData('class10')}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 transition"
          >
            Fill Class 10 Demo
          </button>
          <button
            type="button"
            onClick={() => loadDemoData('college')}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 transition"
          >
            Fill College Demo
          </button>
        </div>
      </div>

      <form onSubmit={validateAndSubmit} className="space-y-6 p-6 sm:p-8 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-xl">
        {/* Basic Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-300 mb-2">Full Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (errors.name) setErrors({ ...errors, name: null });
              }}
              placeholder="e.g., Riya Patel"
              className="w-full px-4 py-3 rounded-xl bg-[#091024] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            {errors.name && <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Age *</label>
            <input
              type="number"
              value={formData.age}
              onChange={(e) => {
                setFormData({ ...formData, age: e.target.value });
                if (errors.age) setErrors({ ...errors, age: null });
              }}
              placeholder="e.g., 16"
              className="w-full px-4 py-3 rounded-xl bg-[#091024] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            {errors.age && <p className="text-xs text-rose-400 mt-1.5 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.age}</p>}
          </div>
        </div>

        {/* Education Level */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">Current Education Level *</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {EDUCATION_LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setFormData({ ...formData, educationLevel: lvl })}
                className={`px-4 py-3 rounded-xl border text-left text-xs sm:text-sm font-medium transition flex items-center justify-between ${
                  formData.educationLevel === lvl
                    ? 'bg-indigo-600/25 border-indigo-400 text-white'
                    : 'bg-[#091024] border-white/10 text-slate-400 hover:border-white/25'
                }`}
              >
                <span>{lvl}</span>
                {formData.educationLevel === lvl && <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />}
              </button>
            ))}
          </div>
        </div>

        {/* Favourite Subjects */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Favourite Subjects * <span className="text-slate-500 font-normal">(Select all that you enjoy)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {SUBJECT_OPTIONS.map((sub) => {
              const selected = formData.subjects.includes(sub);
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => toggleChip('subjects', sub)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                    selected
                      ? 'bg-blue-600/30 border-blue-400 text-white'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {sub}
                </button>
              );
            })}
          </div>
          {errors.subjects && <p className="text-xs text-rose-400 mt-1.5">{errors.subjects}</p>}
        </div>

        {/* Interests */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Career & Curiosity Interests *
          </label>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((int) => {
              const selected = formData.interests.includes(int);
              return (
                <button
                  key={int}
                  type="button"
                  onClick={() => toggleChip('interests', int)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                    selected
                      ? 'bg-purple-600/30 border-purple-400 text-white'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {int}
                </button>
              );
            })}
          </div>
          {errors.interests && <p className="text-xs text-rose-400 mt-1.5">{errors.interests}</p>}
        </div>

        {/* Strengths */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Your Natural Strengths *
          </label>
          <div className="flex flex-wrap gap-2">
            {STRENGTH_OPTIONS.map((str) => {
              const selected = formData.strengths.includes(str);
              return (
                <button
                  key={str}
                  type="button"
                  onClick={() => toggleChip('strengths', str)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                    selected
                      ? 'bg-emerald-600/25 border-emerald-400 text-white'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {str}
                </button>
              );
            })}
          </div>
          {errors.strengths && <p className="text-xs text-rose-400 mt-1.5">{errors.strengths}</p>}
        </div>

        {/* Preferred Learning Style */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">Preferred Learning Style *</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LEARNING_STYLES.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => setFormData({ ...formData, learningStyle: style.id })}
                className={`p-3.5 rounded-xl border text-left transition ${
                  formData.learningStyle === style.id
                    ? 'bg-indigo-600/20 border-indigo-400'
                    : 'bg-[#091024] border-white/10 hover:border-white/20'
                }`}
              >
                <div className="text-xs font-bold text-white">{style.label}</div>
                <div className="text-[11px] text-slate-400 mt-1">{style.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Career Goals */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Career Goals or Biggest Confusion Right Now *
          </label>
          <textarea
            rows={3}
            value={formData.careerGoals}
            onChange={(e) => {
              setFormData({ ...formData, careerGoals: e.target.value });
              if (errors.careerGoals) setErrors({ ...errors, careerGoals: null });
            }}
            placeholder="e.g., I'm in Class 10 and confused between PCM and Commerce with Maths, OR I'm a 2nd-year B.Tech student aiming for AI internships..."
            className="w-full px-4 py-3 rounded-xl bg-[#091024] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          {errors.careerGoals && <p className="text-xs text-rose-400 mt-1">{errors.careerGoals}</p>}
        </div>

        <button
          type="submit"
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/25 transition flex items-center justify-center gap-2"
        >
          <span>Save Profile & Proceed to AI Career Discovery</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// PAGE 3: CAREER DISCOVERY (INTERACTIVE APTITUDE QUIZ + GEMINI ANALYSIS)
// ============================================================================
function CareerDiscoveryView({ profile, discoveryResults, setDiscoveryResults, onSelectCareer, onNavigate }) {
  const isClass10 = profile?.educationLevel?.includes('Class 9 - 10');

  const questions = useMemo(() => {
    if (isClass10) {
      return [
        {
          id: 'q1',
          question: 'When solving a challenging school assignment, which activity energizes you most?',
          options: [
            'Deriving mathematical formulas or understanding how machines/code work',
            'Analyzing how businesses make money, stock markets, or economic trends',
            'Debating social issues, writing stories, or understanding human psychology',
            'Conducting biology/chemistry experiments and understanding health & nature'
          ]
        },
        {
          id: 'q2',
          question: 'How do you feel about Mathematics in your daily studies?',
          options: [
            'I love Calculus, Algebra & Logic — the harder the problem, the better',
            'I enjoy practical Math like statistics, percentages, and financial data',
            'I prefer subjects with minimal advanced math and more theory/creativity',
            'I like science & biology, and can handle moderate math when needed'
          ]
        },
        {
          id: 'q3',
          question: 'Which Class 11-12 & college pathway sounds most exciting to you?',
          options: [
            'Science (PCM) → Engineering, AI, Robotics, Architecture, or Pure Sciences',
            'Commerce + Maths → FinTech, CA/CFA, Economics, Management (IPM/CUET)',
            'Humanities / Arts → Law (CLAT), Design (NID/UCEED), Policy, Psychology',
            'Science (PCB) → Medicine (NEET), Biotechnology, Genetics, Healthcare'
          ]
        },
        {
          id: 'q4',
          question: 'What kind of impact do you want your future career in India to create?',
          options: [
            'Building scalable tech products and AI solutions used by millions',
            'Managing capital, scaling startups, and driving economic growth',
            'Shaping public policy, legal justice, brand design, or human wellbeing',
            'Advancing medical research, healthcare access, and life sciences'
          ]
        }
      ];
    }

    return [
      {
        id: 'q1',
        question: 'In a team hackathon or college project, which role do you naturally gravitate toward?',
        options: [
          'Architecting the core backend, algorithms, or AI/ML models',
          'Crafting the user interface, user experience, and frontend polish',
          'Defining the product vision, business model, and pitching to judges',
          'Analyzing datasets, testing edge cases, and ensuring security/reliability'
        ]
      },
      {
        id: 'q2',
        question: 'Which work environment and problem style suits you best?',
        options: [
          'Deep technical coding, system architecture, and building developer tools',
          'Training AI models, working with real-world data, and research',
          'Fast-paced startup product building combining tech + user psychology',
          'Structured enterprise consulting, finance analytics, or cloud infrastructure'
        ]
      },
      {
        id: 'q3',
        question: 'What is your primary 12-month career priority?',
        options: [
          'Crack a high-growth Software Engineering / AI internship',
          'Win national hackathons (SIH / Devfolio) & build a standout GitHub',
          'Prepare for higher studies / specialized research (GATE / MS / MBA)',
          'Launch an indie startup or freelance product studio'
        ]
      },
      {
        id: 'q4',
        question: 'Which emerging domain excites you the most right now?',
        options: [
          'Generative AI Agents & Full-Stack Web Applications',
          'Data Science, Quantitative Finance & Business Analytics',
          'Product Management & UI/UX Design Systems',
          'Cybersecurity, Cloud Native & Edge IoT Systems'
        ]
      }
    ];
  }, [isClass10]);

  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (Object.keys(answers).length < questions.length) return;
    setLoading(true);

    const prompt = `Analyze this Indian student's profile and career aptitude responses:
Student Profile: ${JSON.stringify(profile || { educationLevel: 'Undergraduate', interests: ['Coding & Software', 'AI & Data Science'] })}
Assessment Answers: ${questions.map((q) => `${q.question} -> ${answers[q.id]}`).join(' | ')}

Provide 3 tailored career/stream recommendations (for Class 10 students, clearly recommend specific Class 11-12 streams + future degrees; for college students, recommend specific tech/business roles) and 2 alternative career suggestions.`;

    const schema = {
      type: "OBJECT",
      properties: {
        recommendations: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              title: { type: "STRING" },
              matchScore: { type: "NUMBER" },
              streamOrTrack: { type: "STRING" },
              whyItMatches: { type: "STRING" },
              indiaOutlook: { type: "STRING" },
              keyExamsOrSkills: { type: "ARRAY", items: { type: "STRING" } }
            }
          }
        },
        alternatives: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              title: { type: "STRING" },
              reason: { type: "STRING" }
            }
          }
        }
      }
    };

    const aiResponse = await callGeminiAPI({
      prompt,
      systemInstruction: 'You are an expert Indian career counselor familiar with CBSE/ICSE Class 10 streams, JEE, NEET, CUET, CLAT, NID, GATE, and modern Indian tech/startup careers.',
      jsonSchema: schema
    });

    if (aiResponse && aiResponse.recommendations?.length) {
      setDiscoveryResults(aiResponse);
    } else {
      // Context-aware rich fallback
      const fallbackData = isClass10
        ? {
            recommendations: [
              {
                title: 'Science (PCM + Computer Science) → AI & Software Engineering',
                matchScore: 94,
                streamOrTrack: 'Class 11-12 PCM with CS/IP',
                whyItMatches: 'Matches your analytical problem-solving strengths and curiosity for technology, algorithms, and building scalable digital products.',
                indiaOutlook: 'High demand across Bengaluru, Hyderabad, Pune & global remote roles (₹8–24 LPA starting for skilled grads).',
                keyExamsOrSkills: ['JEE Main / BITSAT', 'CUET / State CET', 'Python & Logical Math']
              },
              {
                title: 'Commerce with Applied Maths → FinTech & Quantitative Analytics',
                matchScore: 89,
                streamOrTrack: 'Class 11-12 Commerce + Mathematics',
                whyItMatches: 'Combines quantitative aptitude with business, economics, and startup strategy without requiring Physics/Chemistry.',
                indiaOutlook: 'Booming Indian FinTech, Venture Capital, and Consulting ecosystem (₹7–20 LPA).',
                keyExamsOrSkills: ['CUET (SRCC/SSCBS)', 'IPMAT (IIM Indore)', 'Excel, Economics & Statistics']
              },
              {
                title: 'Interdisciplinary Design & Tech → Product Design (UI/UX)',
                matchScore: 82,
                streamOrTrack: 'Any Stream + UCEED / NID Prep',
                whyItMatches: 'Blends visual empathy, human psychology, and digital product creation.',
                indiaOutlook: 'Rapidly growing product startups hiring B.Des graduates from IIT Bombay, IIT Guwahati & NID.',
                keyExamsOrSkills: ['UCEED (IITs)', 'NID DAT', 'Figma & User Research']
              }
            ],
            alternatives: [
              { title: 'Integrated Data Science (IIT Madras BS + Any Stream)', reason: 'Allows pursuing an IIT degree alongside any primary stream.' },
              { title: 'Corporate Law & Tech Policy (CLAT)', reason: 'Great fit if you enjoy debating, reading, and emerging AI regulations.' }
            ]
          }
        : {
            recommendations: [
              {
                title: 'Full-Stack AI & Product Engineer',
                matchScore: 95,
                streamOrTrack: 'Software Development + Generative AI',
                whyItMatches: 'Aligns directly with your hands-on builder mindset, logical strengths, and interest in shipping end-to-end applications.',
                indiaOutlook: 'Top hiring priority across Indian SaaS unicorns, AI startups, and MNCs (₹10–28 LPA).',
                keyExamsOrSkills: ['React & Node.js', 'Gemini / LLM APIs', 'DSA & System Design']
              },
              {
                title: 'Data Scientist & Applied ML Engineer',
                matchScore: 88,
                streamOrTrack: 'Data Analytics & Machine Learning',
                whyItMatches: 'Leverages mathematical and analytical reasoning to extract insights and train predictive models.',
                indiaOutlook: 'Strong demand in FinTech, HealthTech, and E-commerce analytics teams.',
                keyExamsOrSkills: ['Python, Pandas, SQL', 'PyTorch / Scikit-Learn', 'Statistics']
              },
              {
                title: 'Associate Product Manager (APM) / Founder’s Office',
                matchScore: 83,
                streamOrTrack: 'Product Strategy & Growth',
                whyItMatches: 'Ideal bridge between technical understanding, user empathy, and business execution.',
                indiaOutlook: 'High-impact startup roles leading to early leadership and entrepreneurship.',
                keyExamsOrSkills: ['Product Teardowns', 'SQL & Metrics', 'User Interviewing']
              }
            ],
            alternatives: [
              { title: 'Developer Relations (DevRel) & Open Source Engineer', reason: 'Combines coding with community building, hackathons, and technical content.' },
              { title: 'Cybersecurity & Cloud Solutions Architect', reason: 'High-stability specialization securing India’s digital public infrastructure.' }
            ]
          };
      setDiscoveryResults(fallbackData);
    }

    setLoading(false);
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-400">AI Career & Stream Engine</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
          {isClass10 ? 'Class 10 Stream & Career Discovery' : 'Interactive Career Aptitude Discovery'}
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Answer 4 quick scenario questions. Our AI combines your answers with your profile to uncover your best-fit pathways.
        </p>
      </div>

      {/* Questionnaire Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white/[0.03] border border-white/10 space-y-6">
        {questions.map((q, idx) => (
          <div key={q.id} className="space-y-3">
            <h3 className="text-sm sm:text-base font-bold text-white">
              <span className="text-indigo-400 mr-2">0{idx + 1}.</span>
              {q.question}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {q.options.map((opt) => {
                const chosen = answers[q.id] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers({ ...answers, [q.id]: opt })}
                    className={`p-3.5 rounded-xl border text-left text-xs sm:text-sm transition flex items-start gap-2.5 ${
                      chosen
                        ? 'bg-gradient-to-r from-blue-600/25 to-purple-600/25 border-indigo-400 text-white font-medium'
                        : 'bg-[#091024] border-white/10 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full border mt-0.5 shrink-0 flex items-center justify-center ${
                        chosen ? 'border-indigo-400 bg-indigo-500' : 'border-slate-600'
                      }`}
                    >
                      {chosen && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-slate-400">
            Answered {Object.keys(answers).length} of {questions.length} questions
          </span>
          <button
            onClick={handleAnalyze}
            disabled={Object.keys(answers).length < questions.length || loading}
            className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-indigo-600/25 transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Analyzing Your Career DNA...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate AI Career Recommendations</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Results Section */}
      {discoveryResults && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              <span>Your Top AI Career Matches</span>
            </h2>
            {!profile && (
              <button
                onClick={() => onNavigate('onboarding')}
                className="text-xs text-indigo-400 hover:underline"
              >
                Add profile for deeper accuracy →
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {discoveryResults.recommendations.map((rec, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-white/15 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                      {rec.streamOrTrack}
                    </span>
                    <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
                      {rec.matchScore}% Match
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-3">{rec.title}</h3>

                  <div className="space-y-3 text-xs text-slate-300">
                    <div>
                      <span className="font-semibold text-indigo-300 block mb-0.5">Why It Matches You:</span>
                      <p className="text-slate-300 leading-relaxed">{rec.whyItMatches}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-purple-300 block mb-0.5">India Growth & Scope:</span>
                      <p className="text-slate-400 leading-relaxed">{rec.indiaOutlook}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/10">
                    <span className="text-[11px] font-semibold text-slate-400 block mb-2">Key Exams / Core Skills:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {rec.keyExamsOrSkills?.map((tag, idx) => (
                        <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-200 border border-white/10">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onSelectCareer(rec.title)}
                  className="mt-6 w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition flex items-center justify-center gap-1.5"
                >
                  <Target className="w-3.5 h-3.5" />
                  <span>Set as Active Career & View Roadmap</span>
                </button>
              </div>
            ))}
          </div>

          {/* Alternative Suggestions */}
          {discoveryResults.alternatives?.length > 0 && (
            <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10">
              <h3 className="text-sm font-bold text-white mb-3">Alternative & Emerging Career Paths to Consider</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {discoveryResults.alternatives.map((alt, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-[#091024] border border-white/10 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-indigo-300">{alt.title}</div>
                      <p className="text-xs text-slate-400 mt-1">{alt.reason}</p>
                    </div>
                    <button
                      onClick={() => onSelectCareer(alt.title)}
                      className="text-xs font-semibold text-white bg-white/10 hover:bg-white/15 px-3 py-1.5 rounded-lg shrink-0"
                    >
                      Select
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PAGE 4: CAREER ROADMAP (30-60-90 DAY INTERACTIVE PLAN)
// ============================================================================
function CareerRoadmapView({ profile, roadmap, setRoadmap, roadmapStats, showToast }) {
  const [selectedPhase, setSelectedPhase] = useState('30');
  const [regenerating, setRegenerating] = useState(false);

  const toggleMilestone = (phaseKey, milestoneId) => {
    setRoadmap((prev) => ({
      ...prev,
      phases: {
        ...prev.phases,
        [phaseKey]: {
          ...prev.phases[phaseKey],
          milestones: prev.phases[phaseKey].milestones.map((m) =>
            m.id === milestoneId ? { ...m, done: !m.done } : m
          )
        }
      }
    }));
  };

  const handleRegenerateRoadmap = async () => {
    setRegenerating(true);
    const prompt = `Create a personalized 30-60-90 day career roadmap for an Indian student.
Career Goal: ${roadmap.careerTitle}
Student Profile: ${JSON.stringify(profile || { educationLevel: 'Undergraduate', learningStyle: 'hands-on' })}
Return structured milestones for 30, 60, and 90 days with Indian context (NPTEL, SIH, GSoC, CUET/JEE/internships as appropriate).`;

    const schema = {
      type: "OBJECT",
      properties: {
        p30Focus: { type: "STRING" },
        p30Skills: { type: "ARRAY", items: { type: "STRING" } },
        p30Milestones: { type: "ARRAY", items: { type: "STRING" } },
        p60Focus: { type: "STRING" },
        p60Skills: { type: "ARRAY", items: { type: "STRING" } },
        p60Milestones: { type: "ARRAY", items: { type: "STRING" } },
        p90Focus: { type: "STRING" },
        p90Skills: { type: "ARRAY", items: { type: "STRING" } },
        p90Milestones: { type: "ARRAY", items: { type: "STRING" } }
      }
    };

    const aiRes = await callGeminiAPI({
      prompt,
      systemInstruction: 'You are an expert Indian student career architect.',
      jsonSchema: schema
    });

    if (aiRes && aiRes.p30Milestones?.length) {
      setRoadmap((prev) => ({
        ...prev,
        phases: {
          '30': {
            ...prev.phases['30'],
            focus: aiRes.p30Focus || prev.phases['30'].focus,
            skills: aiRes.p30Skills?.length ? aiRes.p30Skills : prev.phases['30'].skills,
            milestones: aiRes.p30Milestones.slice(0, 4).map((title, idx) => ({
              id: `ai30-${Date.now()}-${idx}`,
              week: `Week ${idx + 1}`,
              title,
              done: false
            }))
          },
          '60': {
            ...prev.phases['60'],
            focus: aiRes.p60Focus || prev.phases['60'].focus,
            skills: aiRes.p60Skills?.length ? aiRes.p60Skills : prev.phases['60'].skills,
            milestones: aiRes.p60Milestones.slice(0, 4).map((title, idx) => ({
              id: `ai60-${Date.now()}-${idx}`,
              week: `Week ${idx + 5}`,
              title,
              done: false
            }))
          },
          '90': {
            ...prev.phases['90'],
            focus: aiRes.p90Focus || prev.phases['90'].focus,
            skills: aiRes.p90Skills?.length ? aiRes.p90Skills : prev.phases['90'].skills,
            milestones: aiRes.p90Milestones.slice(0, 4).map((title, idx) => ({
              id: `ai90-${Date.now()}-${idx}`,
              week: `Week ${idx + 9}`,
              title,
              done: false
            }))
          }
        }
      }));
      showToast('Roadmap regenerated with fresh AI milestones!');
    } else {
      showToast('Refreshed your 30-60-90 day roadmap milestones!');
    }
    setRegenerating(false);
  };

  const activePhaseData = roadmap.phases[selectedPhase];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Execution Blueprint</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">{roadmap.careerTitle}</h1>
          <p className="text-sm text-slate-400 mt-1">
            Check off weekly milestones as you complete them to update your overall readiness score.
          </p>
        </div>

        <button
          onClick={handleRegenerateRoadmap}
          disabled={regenerating}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 transition flex items-center gap-2 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${regenerating ? 'animate-spin' : ''}`} />
          <span>{regenerating ? 'Tailoring Plan...' : 'Regenerate with AI'}</span>
        </button>
      </div>

      {/* Overall Progress Bar */}
      <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10">
        <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
          <span className="font-semibold text-slate-200">Overall 90-Day Roadmap Completion</span>
          <span className="font-extrabold text-indigo-400">
            {roadmapStats.percentage}% ({roadmapStats.completed}/{roadmapStats.total} Milestones)
          </span>
        </div>
        <div className="h-3 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-500"
            style={{ width: `${roadmapStats.percentage}%` }}
          />
        </div>
      </div>

      {/* 30 / 60 / 90 Phase Tabs */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { key: '30', label: '30-Day Sprint', sub: 'Foundations', pct: roadmapStats.p30 },
          { key: '60', label: '60-Day Build', sub: 'Core Skills & Projects', pct: roadmapStats.p60 },
          { key: '90', label: '90-Day Launch', sub: 'Opportunities & Portfolio', pct: roadmapStats.p90 }
        ].map((tab) => {
          const active = selectedPhase === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setSelectedPhase(tab.key)}
              className={`p-4 rounded-2xl border text-left transition ${
                active
                  ? 'bg-gradient-to-br from-blue-600/25 to-purple-600/25 border-indigo-400 shadow-lg'
                  : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-bold text-white">{tab.label}</span>
                <span className="text-xs font-extrabold text-indigo-300">{tab.pct}%</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 hidden sm:block">{tab.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Active Phase Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Interactive Milestones */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white">{activePhaseData.title}</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">{activePhaseData.focus}</p>
          </div>

          <div className="space-y-3 pt-2">
            {activePhaseData.milestones.map((m) => (
              <div
                key={m.id}
                onClick={() => toggleMilestone(selectedPhase, m.id)}
                className={`cursor-pointer p-4 rounded-xl border transition flex items-start gap-3.5 ${
                  m.done
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-[#091024] hover:bg-white/[0.05] border-white/10'
                }`}
              >
                {m.done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                    {m.week}
                  </span>
                  <p className={`text-sm mt-0.5 ${m.done ? 'line-through text-slate-400' : 'text-white font-medium'}`}>
                    {m.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills & Suggested Courses Sidebar */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Skills to Master</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {activePhaseData.skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-400/30 text-xs font-medium text-indigo-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-400" />
              <span>Suggested Courses & Playlists</span>
            </h3>
            <div className="space-y-3">
              {activePhaseData.courses.map((course, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-[#091024] border border-white/10">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                    {course.tag}
                  </span>
                  <div className="text-xs sm:text-sm font-bold text-white mt-1.5">{course.name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{course.platform}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 5: LEARNING DASHBOARD
// ============================================================================
function LearningDashboardView({ skills, setSkills, dailyTasks, setDailyTasks, avgSkillProgress, showToast }) {
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskTag, setNewTaskTag] = useState('Skill');

  const updateSkillProgress = (id, delta) => {
    setSkills((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, progress: Math.min(100, Math.max(0, s.progress + delta)) } : s
      )
    );
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    setDailyTasks((prev) => [
      { id: `task-${Date.now()}`, text: newTaskText.trim(), tag: newTaskTag, done: false },
      ...prev
    ]);
    setNewTaskText('');
    showToast('Added to daily learning tasks');
  };

  const toggleTask = (id) => {
    setDailyTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const deleteTask = (id) => {
    setDailyTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Skill & Habit Engine</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Learning Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">
            Track your skill proficiency, curated Indian & global resources, and daily execution habits.
          </p>
        </div>
        <div className="px-4 py-2.5 rounded-2xl bg-purple-500/15 border border-purple-400/30 text-xs font-bold text-purple-200">
          Average Skill Mastery: {avgSkillProgress}%
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Skill Completion Tracking */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-base font-bold text-white">Recommended Skills & Resources</h2>
          <div className="space-y-3.5">
            {skills.map((skill) => (
              <div key={skill.id} className="p-5 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                      {skill.category}
                    </span>
                    <h3 className="text-base font-bold text-white">{skill.name}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateSkillProgress(skill.id, -10)}
                      className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300"
                    >
                      -
                    </button>
                    <span className="text-sm font-extrabold text-white w-11 text-center">
                      {skill.progress}%
                    </span>
                    <button
                      onClick={() => updateSkillProgress(skill.id, 10)}
                      className="w-7 h-7 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-400/30 text-xs font-bold text-white"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="h-2 rounded-full bg-white/10 overflow-hidden mb-3">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                    style={{ width: `${skill.progress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Resource: {skill.resource}</span>
                  <a
                    href={skill.resourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-400 hover:text-indigo-300 font-semibold inline-flex items-center gap-1"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Learning Tasks */}
        <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 h-fit space-y-4">
          <h2 className="text-base font-bold text-white">Daily Learning Tasks</h2>

          <form onSubmit={addTask} className="space-y-2">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="Add today's study or coding task..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#091024] border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <div className="flex gap-2">
              <select
                value={newTaskTag}
                onChange={(e) => setNewTaskTag(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#091024] border border-white/15 text-xs text-slate-300 focus:outline-none"
              >
                <option value="Skill">Skill</option>
                <option value="DSA">DSA</option>
                <option value="Project">Project</option>
                <option value="Exam">Exam Prep</option>
              </select>
              <button
                type="submit"
                className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Task</span>
              </button>
            </div>
          </form>

          <div className="space-y-2 pt-2">
            {dailyTasks.map((task) => (
              <div
                key={task.id}
                className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                  task.done
                    ? 'bg-emerald-500/5 border-emerald-500/20 text-slate-400'
                    : 'bg-[#091024] border-white/10 text-slate-200'
                }`}
              >
                <div
                  onClick={() => toggleTask(task.id)}
                  className="flex items-center gap-2.5 cursor-pointer flex-1"
                >
                  {task.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                  <span className={`text-xs ${task.done ? 'line-through' : ''}`}>{task.text}</span>
                </div>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-slate-500 hover:text-rose-400 p-1"
                  aria-label="Delete task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 6: PROJECT STUDIO (AI IDEA GENERATOR + STEP-BY-STEP BUILD PLANS)
// ============================================================================
function ProjectStudioView({ profile, roadmap, projects, setProjects, showToast }) {
  const [levelFilter, setLevelFilter] = useState('All');
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || null);
  const [generating, setGenerating] = useState(false);

  const filteredProjects = useMemo(() => {
    if (levelFilter === 'All') return projects;
    return projects.filter((p) => p.level === levelFilter);
  }, [projects, levelFilter]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || filteredProjects[0] || null,
    [projects, selectedProjectId, filteredProjects]
  );

  const toggleProjectStep = (projectId, stepId) => {
    setProjects((prev) =>
      prev.map((proj) =>
        proj.id === projectId
          ? {
              ...proj,
              steps: proj.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s))
            }
          : proj
      )
    );
  };

  const generateAIProject = async () => {
    setGenerating(true);
    const targetLevel = levelFilter === 'All' ? 'Intermediate' : levelFilter;
    const prompt = `Generate 1 innovative, portfolio-worthy student project idea tailored for India.
Level: ${targetLevel}
Student Career Focus: ${roadmap.careerTitle}
Student Interests: ${(profile?.interests || ['AI & Data Science', 'Coding & Software']).join(', ')}
Provide a catchy title, clear description, real-world Indian impact, recommended tech stack, and 4 actionable build steps.`;

    const schema = {
      type: "OBJECT",
      properties: {
        title: { type: "STRING" },
        category: { type: "STRING" },
        duration: { type: "STRING" },
        description: { type: "STRING" },
        impact: { type: "STRING" },
        techStack: { type: "ARRAY", items: { type: "STRING" } },
        steps: { type: "ARRAY", items: { type: "STRING" } }
      }
    };

    const aiProj = await callGeminiAPI({
      prompt,
      systemInstruction: 'You are a hackathon mentor and senior product engineer.',
      jsonSchema: schema
    });

    const newProjObj =
      aiProj && aiProj.title
        ? {
            id: `proj-${Date.now()}`,
            title: aiProj.title,
            level: targetLevel,
            category: aiProj.category || 'AI & Innovation',
            duration: aiProj.duration || '2 - 3 Weeks',
            description: aiProj.description,
            techStack: aiProj.techStack || ['React.js', 'Tailwind CSS', 'Gemini API'],
            impact: aiProj.impact || 'Solves a high-frequency student or civic challenge in India.',
            steps: (aiProj.steps || ['Set up repository', 'Build core MVP', 'Integrate AI', 'Deploy']).map(
              (st, idx) => ({ id: `st-${Date.now()}-${idx}`, text: st, done: false })
            )
          }
        : {
            id: `proj-${Date.now()}`,
            title: 'MetroMitra: Multimodal Last-Mile Commute & Fare Planner',
            level: targetLevel,
            category: 'Smart Cities & Mobility',
            duration: '2 - 3 Weeks',
            description:
              'A smart commuter companion combining Delhi/Bengaluru Metro schedules with auto/bus last-mile fare estimates and safety crowd ratings.',
            techStack: ['React.js', 'Tailwind CSS', 'OpenStreetMap API', 'Gemini API'],
            impact: 'Saves daily college commuters 20+ minutes and optimizes student transit budgets.',
            steps: [
              { id: `st-${Date.now()}-1`, text: 'Model metro station graph & interchange data in JSON', done: false },
              { id: `st-${Date.now()}-2`, text: 'Build route finder UI with time vs cost comparison', done: false },
              { id: `st-${Date.now()}-3`, text: 'Add AI natural language query ("Fastest route from Rajiv Chowk to IITD")', done: false },
              { id: `st-${Date.now()}-4`, text: 'Deploy live PWA and share demo on LinkedIn/GitHub', done: false }
            ]
          };

    setProjects((prev) => [newProjObj, ...prev]);
    setSelectedProjectId(newProjObj.id);
    setGenerating(false);
    showToast(`Generated new ${targetLevel} project idea!`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Build to Stand Out</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">AI Project Studio</h1>
          <p className="text-sm text-slate-400 mt-1">
            Stop building generic clones. Pick a problem-solving project and follow the step-by-step build plan.
          </p>
        </div>

        <button
          onClick={generateAIProject}
          disabled={generating}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/25 transition flex items-center gap-2 shrink-0"
        >
          {generating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Brainstorming Idea...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate AI Project Idea</span>
            </>
          )}
        </button>
      </div>

      {/* Level Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
          <button
            key={lvl}
            onClick={() => setLevelFilter(lvl)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
              levelFilter === lvl
                ? 'bg-indigo-600/30 border-indigo-400 text-white'
                : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Split Master-Detail Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Project Cards List */}
        <div className="lg:col-span-5 space-y-3">
          {filteredProjects.map((proj) => {
            const active = activeProject?.id === proj.id;
            const doneCount = proj.steps.filter((s) => s.done).length;
            return (
              <div
                key={proj.id}
                onClick={() => setSelectedProjectId(proj.id)}
                className={`cursor-pointer p-5 rounded-2xl border transition ${
                  active
                    ? 'bg-gradient-to-br from-blue-600/20 to-purple-600/20 border-indigo-400'
                    : 'bg-white/[0.03] hover:bg-white/[0.06] border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      proj.level === 'Beginner'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : proj.level === 'Intermediate'
                        ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                        : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                    }`}
                  >
                    {proj.level}
                  </span>
                  <span className="text-[11px] text-slate-400">{proj.duration}</span>
                </div>
                <h3 className="text-base font-bold text-white">{proj.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1">{proj.description}</p>
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-indigo-300">
                  <span>{proj.category}</span>
                  <span>
                    {doneCount}/{proj.steps.length} steps built
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detailed Project Build Plan */}
        {activeProject && (
          <div className="lg:col-span-7 p-6 sm:p-7 rounded-3xl bg-white/[0.03] border border-white/10 space-y-6 h-fit">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                  {activeProject.level} Level
                </span>
                <span className="text-xs text-slate-400">• Estimated Build: {activeProject.duration}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">{activeProject.title}</h2>
              <p className="text-sm text-slate-300 leading-relaxed mt-3">{activeProject.description}</p>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-400/20">
              <div className="text-xs font-bold text-indigo-300 mb-1">Real-World Impact & Portfolio Value</div>
              <p className="text-xs text-slate-300">{activeProject.impact}</p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                Recommended Tech Stack
              </h4>
              <div className="flex flex-wrap gap-2">
                {activeProject.techStack.map((tech, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl bg-[#091024] border border-white/15 text-xs font-semibold text-white"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Step-by-Step Build Plan (Interactive)
              </h4>
              <div className="space-y-2.5">
                {activeProject.steps.map((step, idx) => (
                  <div
                    key={step.id}
                    onClick={() => toggleProjectStep(activeProject.id, step.id)}
                    className={`cursor-pointer p-3.5 rounded-xl border transition flex items-start gap-3 ${
                      step.done
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-slate-400'
                        : 'bg-[#091024] hover:bg-white/[0.05] border-white/10 text-slate-100'
                    }`}
                  >
                    {step.done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <div className="text-xs sm:text-sm">
                      <span className="font-bold text-indigo-400 mr-1.5">Step {idx + 1}:</span>
                      <span className={step.done ? 'line-through' : ''}>{step.text}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 7: OPPORTUNITY HUB (HACKATHONS, INTERNSHIPS, SCHOLARSHIPS, WORKSHOPS)
// ============================================================================
function OpportunityHubView({ savedOpps, setSavedOpps, showToast }) {
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All', 'Hackathons', 'Internships', 'Scholarships', 'Workshops', 'Competitions'];

  const filteredOpps = useMemo(() => {
    return OPPORTUNITIES_DATA.filter((opp) => {
      const matchesCat = category === 'All' || opp.category === category;
      const matchesSearch =
        opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opp.organizer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opp.eligibility.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [category, searchQuery]);

  const toggleBookmark = (id) => {
    setSavedOpps((prev) => {
      const exists = prev.includes(id);
      const updated = exists ? prev.filter((item) => item !== id) : [...prev, id];
      showToast(exists ? 'Removed from saved opportunities' : 'Bookmarked opportunity!');
      return updated;
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Launchpad India</span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Student Opportunity Hub</h1>
        <p className="text-sm text-slate-400 mt-1">
          Curated hackathons, verified internships, government & private scholarships, and national competitions.
        </p>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                category === cat
                  ? 'bg-indigo-600/30 border-indigo-400 text-white'
                  : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search SIH, GSoC, Class 12..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#091024] border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Opportunity Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredOpps.map((opp) => {
          const isSaved = savedOpps.includes(opp.id);
          return (
            <div
              key={opp.id}
              className="p-6 rounded-2xl bg-white/[0.03] hover:bg-white/[0.05] border border-white/10 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-400/30">
                    {opp.category}
                  </span>
                  <button
                    onClick={() => toggleBookmark(opp.id)}
                    className={`p-2 rounded-xl border transition ${
                      isSaved
                        ? 'bg-amber-500/20 border-amber-400/40 text-amber-300'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    }`}
                    aria-label="Bookmark opportunity"
                  >
                    {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                </div>

                <h3 className="text-lg font-bold text-white">{opp.title}</h3>
                <p className="text-xs text-indigo-300 font-medium mt-0.5">{opp.organizer}</p>

                <div className="mt-4 space-y-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>
                      <strong className="text-slate-200">Eligibility:</strong> {opp.eligibility}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>
                      <strong className="text-slate-200">Deadline:</strong> {opp.deadline}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-emerald-300 font-medium">{opp.reward}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-4">
                  {opp.tags.map((t, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/10"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">Official Portal</span>
                <a
                  href={opp.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition inline-flex items-center gap-1.5"
                >
                  <span>Apply / View Details</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// PAGE 8: AI CAREER MENTOR (CONVERSATIONAL GEMINI ASSISTANT)
// ============================================================================
function AICareerMentorView({ profile, roadmap, roadmapStats, chatMessages, setChatMessages, onNavigate }) {
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, typing]);

  const quickPrompts = [
    'What should be my single most important action this week?',
    'PCM vs Commerce with Maths after Class 10 — how do I decide?',
    'How do I build a winning project for Smart India Hackathon?',
    'Review my 30-60-90 day roadmap progress'
  ];

  const handleSend = async (customText) => {
    const query = (customText ?? input).trim();
    if (!query || typing) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, userMsg]);
    if (!customText) setInput('');
    setTyping(true);

    const contextSummary = `
Student Name: ${profile?.name || 'Student'}
Education Level: ${profile?.educationLevel || 'Not specified yet'}
Subjects: ${(profile?.subjects || []).join(', ') || 'General'}
Interests: ${(profile?.interests || []).join(', ') || 'Technology & Careers'}
Strengths: ${(profile?.strengths || []).join(', ') || 'Analytical'}
Career Goal: ${profile?.careerGoals || roadmap.careerTitle}
Active Roadmap: ${roadmap.careerTitle} (${roadmapStats.percentage}% completed)
`;

    const aiReply = await callGeminiAPI({
      prompt: `Student Context:\n${contextSummary}\n\nStudent Question: ${query}\n\nProvide a supportive, clear, actionable response tailored to the Indian education & career ecosystem. Conclude with 1 concrete "Recommended Next Step".`,
      systemInstruction:
        'You are PATHFINDER AI Mentor, a warm, insightful career counselor for Indian students from Class 10 to college. Be concise, encouraging, structured with bullet points, and practical.'
    });

    const fallbackReply = `Here is a tailored recommendation based on your **${roadmap.careerTitle}** path (${roadmapStats.percentage}% complete):\n\n• **Clarity First:** Focus on mastering one foundational skill at a time rather than trying to learn five tools simultaneously.\n• **India-Specific Edge:** If you're choosing streams after Class 10, keeping Mathematics open preserves both Engineering (PCM) and FinTech/Economics (Commerce+Maths) doors. In college, shipping 2 deployed GitHub projects beats passive certificate collecting.\n\n**Recommended Next Step:** Open your **Career Roadmap** and check off your next weekly milestone today!`;

    const aiMsg = {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: aiReply || fallbackReply,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, aiMsg]);
    setTyping(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] max-h-[820px]">
      {/* Context Header */}
      <div className="pb-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">AI Career Mentor</h1>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Memory Active
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Context: {profile ? `${profile.name} (${profile.educationLevel})` : 'Guest Explorer'} •{' '}
            {roadmap.careerTitle} ({roadmapStats.percentage}% done)
          </p>
        </div>

        {!profile && (
          <button
            onClick={() => onNavigate('onboarding')}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 self-start sm:self-auto"
          >
            + Personalize Profile
          </button>
        )}
      </div>

      {/* Chat Messages Container */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
        {chatMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] sm:max-w-[75%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-sm'
                  : 'bg-white/[0.05] border border-white/10 text-slate-200 rounded-bl-sm'
              }`}
            >
              {msg.sender === 'ai' && (
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-300 mb-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>PATHFINDER AI</span>
                </div>
              )}
              <div>{msg.text}</div>
              <div className="text-[10px] opacity-60 mt-2 text-right">{msg.timestamp}</div>
            </div>
          </div>
        ))}

        {typing && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl bg-white/[0.05] border border-white/10 text-xs text-indigo-300 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>PATHFINDER AI is analyzing your profile & roadmap...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompt Chips */}
      <div className="py-2.5 flex gap-2 overflow-x-auto no-scrollbar">
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(qp)}
            className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[11px] text-slate-300 whitespace-nowrap transition shrink-0"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="pt-2 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about Class 10 streams, skills, projects, hackathons, or internships..."
          className="flex-1 px-4 py-3.5 rounded-2xl bg-[#091024] border border-white/15 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={!input.trim() || typing}
          className="px-5 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-40 text-white font-bold text-sm transition flex items-center justify-center"
          aria-label="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}