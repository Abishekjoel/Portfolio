/**
 * Skills Section Data File
 * ----------------------------------------------------
 * Configured for the interactive 5-screen workspace and
 * the live bottom detail dashboard.
 */

const skillsData = {
    "fullstack": {
        id: "fullstack",
        screenTitle: "Full Stack Development",
        screenDesc: "Build complete web applications from frontend to backend.",
        detailTitle: "Full Stack Development",
        detailDesc: "End-to-end web development with modern frameworks and scalable architecture.",
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
        techBadges: [
            { icon: "⚛", name: "React" },
            { icon: "▲", name: "Next.js" },
            { icon: "🟩", name: "Node.js" },
            { icon: "TS", name: "TypeScript" },
            { icon: "⚡", name: "Supabase" }
        ],
        metrics: [
            { label: "Frontend", percent: 95 },
            { label: "Backend", percent: 92 },
            { label: "Database", percent: 90 }
        ],
        keyProjects: "GigZnation • Sithara Marina • LearningVibe",
        badge: "Architecture & Engineering",
        subtitle: "Architecting end-to-end web applications with modern frontend frameworks, high-performance backends, and robust database layers.",
        skills: [
            { name: "Frontend Development", description: "Modern single-page applications, responsive layouts, and reactive state.", proficiency: 95, icon: "🎨" },
            { name: "Backend Development", description: "Microservices, RESTful & GraphQL APIs, and asynchronous business logic.", proficiency: 92, icon: "⚙️" },
            { name: "API Architecture", description: "Contract-first API design, Swagger/OpenAPI docs, and rate-limiting.", proficiency: 90, icon: "🔌" },
            { name: "Database Engineering", description: "Relational modeling, query optimization, connection pooling, and caching.", proficiency: 90, icon: "💾" }
        ],
        technologies: ["HTML", "CSS", "JavaScript", "Bootstrap", "Tailwind CSS", "React", "Next.js", "Node.js", "Express", "Django", "Django REST Framework", "FastAPI", "SQL", "PostgreSQL"],
        projects: [],
        additionalInfo: "Specialized in full development lifecycles from initial domain modeling to continuous production deployment, maintaining a strict commitment to clean code and maintainability."
    },

    "ai-ml": {
        id: "ai-ml",
        screenTitle: "AI & Machine Learning",
        screenDesc: "Turn data into intelligent solutions.",
        detailTitle: "AI & Machine Learning",
        detailDesc: "Designing intelligent neural networks, generative AI pipelines, and predictive models.",
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line></svg>`,
        techBadges: [
            { icon: "🔥", name: "PyTorch" },
            { icon: "🧠", name: "TensorFlow" },
            { icon: "👁️", name: "OpenCV" },
            { icon: "🦜", name: "LangChain" },
            { icon: "⚡", name: "FastAPI" }
        ],
        metrics: [
            { label: "ML Models", percent: 94 },
            { label: "Deep Learning", percent: 90 },
            { label: "Gen AI & RAG", percent: 92 }
        ],
        keyProjects: "Vision Defect AI • Neural RAG Agent • Financial Predictor",
        badge: "Intelligent Systems",
        subtitle: "Designing intelligent neural networks, generative AI pipelines, computer vision systems, and production predictive models.",
        skills: [
            { name: "Machine Learning", description: "Supervised and unsupervised models, ensemble methods, and predictive pipelines.", proficiency: 94, icon: "🧠" },
            { name: "Deep Learning", description: "Convolutional Networks, Transformers, and PyTorch inference acceleration.", proficiency: 90, icon: "🔮" },
            { name: "Generative AI & LLMs", description: "RAG pipelines, vector embeddings, prompt engineering, and agent systems.", proficiency: 92, icon: "✨" },
            { name: "Computer Vision", description: "Real-time object detection, image segmentation, and edge processing.", proficiency: 88, icon: "👁️" }
        ],
        technologies: ["Python", "PyTorch", "TensorFlow", "Scikit-Learn", "OpenCV", "Hugging Face", "LangChain", "ChromaDB", "NumPy", "Pandas", "CUDA", "RAG", "ADK", "ML5", "MLXtend"],
        projects: [
            { title: "Autonomous Vision Inspection", description: "Edge-deployed Computer Vision pipeline running custom YOLO models at 60 FPS.", tags: ["PyTorch", "OpenCV", "CUDA"], linkText: "View Model Details" },
            { title: "Multi-Modal Contextual RAG", description: "Contextual Q&A engine combining vector embeddings with LLMs for technical documents.", tags: ["LangChain", "ChromaDB", "Python"], linkText: "Explore Pipeline" },
            { title: "Predictive Telemetry Engine", description: "Multi-variate time-series forecasting model processing high-velocity metrics.", tags: ["TensorFlow", "Pandas", "NumPy"], linkText: "Read Benchmarks" }
        ],
        additionalInfo: "Dedicated to building practical, ethical AI solutions that balance deep inference precision with low computational latency in live production environments."
    },

    "project-mgmt": {
        id: "project-mgmt",
        screenTitle: "Project Management",
        screenDesc: "Plan, organize and deliver with efficiency.",
        detailTitle: "Project Management",
        detailDesc: "Orchestrating agile engineering sprints, cross-functional collaboration, and continuous delivery.",
        iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect><path d="M9 14l2 2 4-4"></path></svg>`,
        techBadges: [
            { icon: "🔷", name: "Jira" },
            { icon: "⚡", name: "Linear" },
            { icon: "🐙", name: "GitHub" },
            { icon: "🔄", name: "Agile" },
            { icon: "📘", name: "Confluence" }
        ],
        metrics: [
            { label: "Sprint Delivery", percent: 92 },
            { label: "Version Control", percent: 95 },
            { label: "Team Leadership", percent: 90 }
        ],
        keyProjects: "Agile Sprint Lifecycle • Release Governance • Team Knowledge Hub",
        badge: "Workflow & Leadership",
        subtitle: "Orchestrating agile engineering sprints, cross-functional collaboration, git workflows, and continuous quality delivery.",
        skills: [
            { name: "Project Planning", description: "Roadmapping, sprint estimation, scope definition, and cross-team dependencies.", proficiency: 92, icon: "🗓️" },
            { name: "Agile Execution", description: "Scrum ceremonies, backlog refinement, and sprint velocity optimization.", proficiency: 94, icon: "📋" },
            { name: "Version Governance", description: "Git branching strategies, trunk-based releases, and PR code reviews.", proficiency: 95, icon: "🌿" },
            { name: "Team Mentorship", description: "Cross-functional technical leadership and asynchronous documentation.", proficiency: 90, icon: "🤝" }
        ],
        technologies: ["Jira", "Mermaid", "Git", "GitHub", "Trello", "Confluence", "Notion", "Slack", "Agile / Scrum", "Figma", "FRD", "Scope", "Sprint Planning"],
        projects: [
            { title: "Agile Sprint Framework", description: "Standardized agile delivery process improving team sprint velocity predictability by 30%.", tags: ["Jira", "Linear", "Agile"], linkText: "View Framework" },
            { title: "Release Governance Automation", description: "Continuous release pipeline automating changelog compilation and semantic versions.", tags: ["GitHub Actions", "Git", "SemVer"], linkText: "Inspect Workflow" },
            { title: "Centralized Knowledge Architecture", description: "Technical design hub connecting architectural decisions with active tasks.", tags: ["Notion", "Markdown", "Slack API"], linkText: "Explore System" }
        ],
        additionalInfo: "Combines technical engineering depth with empathetic project leadership to remove roadblocks, empower developers, and hit product milestones on schedule."
    },

    "ui-ux": {
        id: "ui-ux",
        screenTitle: "UI/UX & Design",
        screenDesc: "Create intuitive and beautiful user experiences.",
        detailTitle: "UI/UX & Design",
        detailDesc: "Crafting immersive, intuitive user interfaces, micro-interactions, and design systems.",
        iconSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"></path><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"></path><path d="M2 2l7.586 7.586"></path><circle cx="11" cy="11" r="2"></circle></svg>`,
        techBadges: [
            { icon: "🎨", name: "Figma" },
            { icon: "🌊", name: "Tailwind" },
            { icon: "✨", name: "Framer" },
            { icon: "🎬", name: "GSAP" },
            { icon: "🧊", name: "Three.js" }
        ],
        metrics: [
            { label: "UI Systems", percent: 95 },
            { label: "Prototyping", percent: 91 },
            { label: "UX Research", percent: 88 }
        ],
        keyProjects: "Lumina Design System • Fintech Analytics Mobile • 3D WebGL Canvas",
        badge: "Design & Interaction",
        subtitle: "Crafting modern, accessible user interfaces, intuitive interactions, and cohesive design systems with high visual polish.",
        skills: [
            { name: "UI Design & Systems", description: "Visual hierarchy, typography, glassmorphism, tokenization, and dark-mode themes.", proficiency: 95, icon: "💎" },
            { name: "Prototyping & Motion", description: "Interactive Figma prototypes, micro-interactions, and transition choreography.", proficiency: 91, icon: "⚡" },
            { name: "UX Research", description: "User journey mapping, wireframing, heuristic evaluation, and persona modeling.", proficiency: 88, icon: "🔍" },
            { name: "Creative Development", description: "WebGL 3D canvas, CSS animations, and accessible responsive interfaces.", proficiency: 92, icon: "📱" }
        ],
        technologies: ["Framer", "Tailwind CSS", "CSS3 / SCSS", "GSAP", "Three.js", "Adobe XD", "Storybook", "SVG Animation", "Tokens", "Figma", "Spline"],
        projects: [
            { title: "Lumina Design System", description: "70+ fully tokenized component library supporting dark/light themes and WCAG AA standards.", tags: ["Figma", "Tokens", "Tailwind"], linkText: "View Design System" },
            { title: "Fintech Mobile Analytics", description: "Mobile-first analytics app with animated gesture charts and intuitive categorization.", tags: ["UX Research", "Framer", "Figma"], linkText: "View Prototype" },
            { title: "Interactive 3D Product Canvas", description: "WebGL-powered creative portfolio showcase featuring custom shaders and smooth camera motion.", tags: ["Three.js", "GSAP", "CSS3"], linkText: "Launch Experience" }
        ],
        additionalInfo: "Passionate about bridging the gap between design vision and frontend execution, ensuring every interaction feels natural, responsive, and delightful."
    },

    "cloud-devops": {
        id: "cloud-devops",
        screenTitle: "DevOps & Cloud",
        screenDesc: "Deploy, scale and monitor with confidence.",
        detailTitle: "DevOps & Cloud",
        detailDesc: "Building resilient cloud infrastructure, automated CI/CD pipelines, and high-performance databases.",
        iconSvg: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path></svg>`,
        techBadges: [
            { icon: "🐳", name: "Docker" },
            { icon: "☸️", name: "Kubernetes" },
            { icon: "☁️", name: "AWS" },
            { icon: "🐘", name: "PostgreSQL" },
            { icon: "🔄", name: "CI/CD" }
        ],
        metrics: [
            { label: "Containers", percent: 92 },
            { label: "CI/CD Automation", percent: 90 },
            { label: "Cloud Uptime", percent: 88 }
        ],
        keyProjects: "Auto-Scaling AWS Cluster • GitOps Pipeline • Clustered Postgres",
        badge: "Infrastructure & Cloud",
        subtitle: "Engineering automated deployment pipelines, resilient cloud infrastructure, container orchestration, and high-availability databases.",
        skills: [
            { name: "Containerization", description: "Docker multi-stage builds, Kubernetes pod orchestration, and Helm charts.", proficiency: 92, icon: "📦" },
            { name: "CI/CD Pipelines", description: "Automated test suites, build caching, secret injection, and zero-downtime releases.", proficiency: 90, icon: "🔄" },
            { name: "Cloud Infrastructure", description: "AWS/GCP architectures, VPC routing, load balancers, and Terraform IaC.", proficiency: 88, icon: "☁️" },
            { name: "Database Operations", description: "PostgreSQL clustering, backup replication, connection pooling, and monitoring.", proficiency: 88, icon: "🗄️" }
        ],
        technologies: ["Docker", "Kubernetes", "AWS", "Google Cloud", "Terraform", "GitHub Actions", "Linux / Bash", "Nginx", "PostgreSQL", "Redis", "Prometheus"],
        projects: [
            { title: "Auto-Scaling Multi-Region AWS", description: "Infrastructure-as-Code Terraform setup orchestrating auto-scaling container nodes.", tags: ["AWS", "Terraform", "Kubernetes"], linkText: "View Architecture" },
            { title: "GitOps Continuous Delivery", description: "End-to-end GitHub Actions workflow validating, containerizing, and rolling out deployments.", tags: ["GitHub Actions", "Docker", "CI/CD"], linkText: "Inspect Pipeline" },
            { title: "High-Availability Clustered DB", description: "PostgreSQL active-passive cluster with automated master failover and Prometheus metrics.", tags: ["PostgreSQL", "Prometheus", "Grafana"], linkText: "View Documentation" }
        ],
        additionalInfo: "Committed to DevSecOps principles, automated failure recovery, and maintaining 99.99% service availability through proactive observability."
    }
};
