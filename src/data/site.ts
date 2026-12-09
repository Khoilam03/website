// ─────────────────────────────────────────────────────────────
//  All personal content for the site lives here.
//  Edit this file to update your website — no other changes needed.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Khoi Lam",
  role: "Data & AI Engineer",
  tagline:
    "Applying data analytics, machine learning, and LLM-powered applications to improve real-world decision-making and operational efficiency.",
  description:
    "Khoi Lam — data and AI professional working across analytics, forecasting, machine learning, and AI-enabled applications.",
  email: "khoi.lam1123@gmail.com",
  // Free access key from https://web3forms.com (enter your email there; the key arrives by email).
  // Leave empty and the contact form falls back to opening the visitor's email app.
  contactFormKey: "",
  resumeUrl: "/Khoi-Lam-Resume.pdf", // file lives in /public. Leave empty to hide.
  availableForWork: false,

  // Add your profiles here, e.g. { label: "GitHub", url: "https://github.com/..." }
  socials: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/khoi-lam-a4916a232/" },
  ] as { label: string; url: string }[],

  about: [
    "I'm an early-career data and AI professional with a strong software engineering foundation. My work spans data analytics, forecasting, machine learning, and AI-enabled applications — from evaluating performance across 1,400+ power generation assets to building retrieval-augmented, multi-agent LLM assistants.",
    "I'm currently an Operations Analyst Engineer at Calpine while pursuing a Master's in Artificial Intelligence at the University of Pennsylvania. I'm focused on using quantitative analysis and AI tools to help teams make better, faster decisions.",
  ],

  skills: [
    { group: "Languages", items: ["Python", "SQL", "Java", "C"] },
    {
      group: "Data & Analytics",
      items: ["Pandas", "NumPy", "scikit-learn", "Statistical Analysis", "Forecasting", "Data Visualization"],
    },
    {
      group: "AI / ML",
      items: ["PyTorch", "NLP", "LLMs", "RAG", "Multi-Agent Systems", "Prompt Engineering"],
    },
    {
      group: "Software & Cloud",
      items: ["REST APIs", "Git", "Docker", "AWS", "CI/CD", "CUDA", "NVIDIA DGX"],
    },
  ],

  education: [
    {
      school: "University of Pennsylvania",
      logo: "/logos/upenn.svg",
      degree: "Master's in Artificial Intelligence",
      period: "2025 — 2027",
      note: "",
    },
    {
      school: "Virginia Tech",
      logo: "/logos/virginia-tech.svg",
      degree: "B.S. Computer Science, Minor in Mathematics",
      period: "2021 — 2025",
      note: "GPA 3.81",
    },
  ],

  certifications: [
    { name: "Deep Learning Certification", issuer: "Carnegie Mellon University", logo: "/logos/cmu.svg" },
  ],

  experience: [
    {
      role: "Operations Analyst Engineer",
      company: "Calpine",
      logo: "/logos/calpine.png",
      location: "Houston, TX",
      url: "",
      period: "Jun 2025 — Present",
      points: [
        "Analyzed performance, cost, and budget data across 1,400+ assets, developing a new evaluation methodology that surfaced previously unrecognized operational issues and resource-allocation opportunities.",
        "Developed a fleet planning and forecasting application for rotor maintenance across multiple power plants, modeling repair, replacement, swap, cost, timing, and asset-availability constraints.",
        "Built a GPT-OSS-20B plant operations assistant on NVIDIA DGX infrastructure, with RAG over plant and engineering documentation and a router-based multi-agent architecture.",
      ],
      tags: ["Python", "Forecasting", "LLMs", "RAG", "NVIDIA DGX"],
    },
    {
      role: "Machine Learning / Data Science Intern",
      company: "The Brite Group",
      logo: "/logos/brite-group.png",
      location: "Leesburg, VA",
      url: "",
      period: "Oct 2024 — Jun 2025",
      points: [
        "Developed a data-drift monitoring framework using statistical and ML techniques across 6 client use cases, enabling continuous analysis of feature and label distribution shifts.",
        "Applied NLP and semantic similarity techniques to contract documents to improve requirement matching and information retrieval.",
        "Contributed to R&D applying diffusion models to radio-frequency data to detect distribution shifts and reconstruct clean signals.",
      ],
      tags: ["Python", "scikit-learn", "NLP", "Diffusion Models"],
    },
    {
      role: "Software Engineering Intern",
      company: "FPT",
      logo: "/logos/fpt.svg",
      location: "Hanoi, Vietnam",
      url: "",
      period: "May 2024 — Aug 2025",
      points: [
        "Contributed to migrating a COX Automotive application from a monolithic architecture to microservices.",
        "Supported full-stack development and DevOps workflows using Git and CI/CD practices.",
      ],
      tags: ["Microservices", "Git", "CI/CD"],
    },
  ],

  projects: [
    {
      title: "Plant Operations AI Assistant",
      context: "Calpine",
      description:
        "An LLM assistant built on GPT-OSS-20B and NVIDIA DGX that answers operational and technical questions using RAG over plant documentation and a router-based multi-agent design.",
      tags: ["LLMs", "RAG", "Multi-Agent", "NVIDIA DGX"],
      liveUrl: "",
      sourceUrl: "",
    },
    {
      title: "Chess Bot with ML + MCTS",
      context: "Personal project",
      description:
        "A chess engine combining a PyTorch neural network with Monte Carlo Tree Search, improved through self-play reinforcement learning across openings and complex endgames.",
      tags: ["Python", "PyTorch", "MCTS", "Reinforcement Learning"],
      liveUrl: "",
      sourceUrl: "",
    },
    {
      title: "Data-Drift Monitoring Framework",
      context: "The Brite Group",
      description:
        "A framework using statistical and ML techniques to continuously track feature and label distribution shifts across 6 client machine-learning use cases.",
      tags: ["Python", "Statistics", "MLOps"],
      liveUrl: "",
      sourceUrl: "",
    },
  ],
};
