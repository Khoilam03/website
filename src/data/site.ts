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

  // Each project shows as a large card on the home page: picture, a one-line "what it is",
  // and a few highlights, so the card explains the project without a click.
  projects: [
    {
      title: "KF-bot (Khoi's Friend Bot): a chess engine that taught itself",
      context: "Personal project",
      image: "/projects/kfbot.webp",
      imageAlt: "A game against KF-bot in the browser, with the share of its search spent on each candidate move",
      description:
        "A neural network that looks at a board and guesses the best moves and who is winning, paired with a tree search that checks those guesses before committing. Built and trained from scratch on one laptop, and playable in your browser.",
      highlights: [
        "Learned from 72M positions of strong human games, then kept improving by playing thousands of games against Stockfish",
        "Performs at about 2,450 against Stockfish's calibrated levels, scoring 56.6% against its 2400 level",
        "Runs the whole training loop on one 8 GB laptop GPU: batched search and CUDA graphs made the network about 3× faster on small batches",
      ],
      tags: ["Python", "PyTorch", "MCTS", "Reinforcement Learning"],
      page: "/chess", // a page of its own
      liveUrl: "/play",
      liveLabel: "Play it",
      sourceUrl: "https://github.com/Khoilam03/chess-model",
    },
    {
      title: "Catching data drift with diffusion models",
      context: "The Brite Group · extended after the internship",
      image: "/projects/drift.webp",
      imageAlt: "Drift score of each incoming batch of radio waveforms: flat while healthy, crossing the alarm line as the signal degrades",
      description:
        "Models in production break quietly when the incoming data changes. This trains a small diffusion model on healthy radio signals only, then flags any batch the model finds hard to reconstruct, with no labels and no retraining per check.",
      highlights: [
        "Catches a 6 dB signal drop from 16 waveforms; the best classical test needs 64",
        "Spots a never-seen emitter type when just 2 of 16 waveforms come from it, 90% of the time; classical tests stay below 10%",
        "A second version closes its blind spots: a change in signal mix goes from never caught to 100%, and a 5% I/Q imbalance from 23% to 99% (averaged over 3 training seeds)",
        "0.84M parameters, 110× smaller than the original prototype, and it also beats tuned classical filters at cleaning noisy signals",
      ],
      tags: ["PyTorch", "Diffusion Models", "RF Signals", "MLOps"],
      page: "/drift", // a page of its own
      liveUrl: "",
      liveLabel: "",
      sourceUrl: "",
    },
    {
      title: "Plant operations AI assistant",
      context: "Calpine",
      image: "/projects/assistant.svg",
      imageAlt: "Diagram: a question goes to a router, which picks a specialist agent that retrieves plant documents for the language model to answer from",
      description:
        "Operators and engineers ask questions in plain English and get answers drawn from the plant's own procedures and engineering documentation, instead of digging through manuals.",
      highlights: [
        "GPT-OSS-20B running on NVIDIA DGX infrastructure",
        "Retrieval-augmented generation over plant and engineering documentation",
        "A router sends each question to a specialist agent suited to it",
      ],
      tags: ["LLMs", "RAG", "Multi-Agent", "NVIDIA DGX"],
      page: "",
      liveUrl: "",
      liveLabel: "",
      sourceUrl: "",
    },
  ],
};
