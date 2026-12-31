import discoveredProjects from './github.json' with { type: 'json' };

// ============================================================
// PERSONAL CONFIGURATION FILE
// Update this file to change your details, projects, and links
// ============================================================

export const PERSONAL = {
  name: "Yash Jain",
  username: "@yshjain19",
  location: "Indore, Madhya Pradesh, India",
  role: "Full-Stack Web Developer · Backend Engineer",
  tagline: "Creator of SVVV Notes (9.7K+ Downloads · 1.3K+ Users) · CSE '28",
  avatar: "/avatar.jpg",

  // ── Social & Contact ────────────────────────────────────────
  github: "https://github.com/yshjain19",
  linkedin: "https://www.linkedin.com/in/yash-jain-6b6647320/",
  email: "yshjain19@gmail.com",

  // Status badge shown in hero section
  status: "Open to opportunities",

  // ── Bio paragraphs shown in Hero ────────────────────────────
  heroBio: [
    "I'm a full stack developer from India. I enjoy programming, building products, and exploring technology.",
    "I build things with JavaScript, Node.js, Express.js, MongoDB, React, HTML, CSS, Bootstrap, and REST APIs, along with other tools and technologies. I also occasionally write blogs.",
    "I'm currently building full stack projects like SVVV Notes and All Courier Services, exploring AI and developer tooling, and improving my problem-solving skills through DSA. I like building things that are fast, accessible, and well crafted.",
  ],

  // ── Longer About section ────────────────────────────────────
  about: [
    "I'm a full stack developer from India. I enjoy programming, building products, and exploring technology.",
    "I build things with JavaScript, Node.js, Express.js, MongoDB, React, HTML, CSS, Bootstrap, and REST APIs, along with other tools and technologies. I also occasionally write blogs.",
    "I'm currently building full stack projects like SVVV Notes and All Courier Services, exploring AI and developer tooling, and improving my problem-solving skills through DSA. I like building things that are fast, accessible, and well crafted.",
  ],
};

export const EDUCATION = {
  degree: "B.Tech — Computer Science Engineering",
  institution: "Shri Vaishnav Vidyapeeth Vishwavidyalaya (SVVV)",
  location: "Indore, Madhya Pradesh",
  year: "2028",
};

export const CURATED = [
  {
    "id": "courier",
    "name": "All Courier Services",
    "category": "Business",
    "description": "Customers check delivery by PIN code and request a callback. The Indore counter manages enquiries in one inbox.",
    "tags": [
      "Node.js",
      "Express",
      "PostgreSQL"
    ],
    "live": "https://courierservice.bitbros.in/",
    "githubId": 1512392614,
    "repo": "https://github.com/yshjain19/Courier-Services",
    "thumbnail": "/courier.webp"
  },
  {
    "id": "notes",
    "name": "SVVV Notes",
    "category": "Education",
    "description": "Students share PDFs, request missing notes and message classmates about coursework across semesters.",
    "tags": [
      "Node.js",
      "MongoDB",
      "EJS"
    ],
    "live": "https://svvv-notes.onrender.com/",
    "githubId": 1324661714,
    "repo": "https://github.com/yshjain19/SVVV_Notes",
    "thumbnail": "/notes.webp"
  },
  {
    "id": "solar",
    "name": "Sky Solar",
    "category": "Business",
    "description": "Homeowners estimate rooftop solar savings and book a consultation. The team can track each lead through installation enquiries.",
    "tags": [
      "Express",
      "MongoDB",
      "EJS"
    ],
    "live": "https://sky-solar.onrender.com/",
    "githubId": 1329843958,
    "repo": "https://github.com/yshjain19/Sky-solar",
    "thumbnail": "/solar.webp"
  },
  {
    "id": "university",
    "name": "University Finder",
    "category": "Education",
    "description": "Search by country to find universities and see how many institutions match, all in the browser.",
    "tags": [
      "JavaScript",
      "CSS",
      "HTML"
    ],
    "live": "https://yshjain19.github.io/University-Finder/",
    "githubId": 1186879329,
    "repo": "https://github.com/yshjain19/University-Finder",
    "thumbnail": "/university.webp"
  },
  {
    "id": "stay",
    "name": "PrestigeStay",
    "category": "Business",
    "description": "Guests browse holiday homes and leave reviews. Hosts can publish listings, upload photos and edit property details.",
    "tags": [
      "Express",
      "MongoDB",
      "Cloudinary"
    ],
    "live": "https://prestigestay.onrender.com/listings",
    "githubId": 1245622679,
    "repo": "https://github.com/yshjain19/Prestige_stay",
    "thumbnail": "/stay.webp"
  },
  {
    "id": "kisan",
    "name": "Kisan Mitra AI",
    "category": "Agriculture",
    "description": "Farmers can ask questions about crops, check the weather and compare market prices in one place.",
    "tags": [
      "Node.js",
      "JavaScript",
      "AI"
    ],
    "live": "https://kisanmitraai-d626.onrender.com/",
    "thumbnail": "/kisan.webp"
  },
  {
    "id": "cyber",
    "name": "CyberTrace",
    "category": "Business",
    "description": "Investigators can map connections between people and transactions, track evidence history and export case reports.",
    "tags": [
      "React",
      "TypeScript",
      "FastAPI"
    ],
    "githubId": 1367952788,
    "repo": "https://github.com/yshjain19/void-hack",
    "thumbnail": "/cyber.webp"
  },
  {
    "id": "simon",
    "name": "Simon Says",
    "category": "Frontend",
    "description": "Watch the coloured tiles light up, then repeat the sequence. Each round adds another step to remember.",
    "tags": [
      "JavaScript",
      "HTML",
      "CSS"
    ],
    "live": "https://yshjain19.github.io/Simon-Says-Game/",
    "githubId": 1172926465,
    "repo": "https://github.com/yshjain19/Simon-Says-Game",
    "thumbnail": "/simon.webp"
  },
  {
    "id": "spotify",
    "name": "Spotify UI Clone",
    "category": "Frontend",
    "description": "A static music player interface with a library sidebar, playlist cards and playback controls built in HTML and CSS.",
    "tags": [
      "HTML",
      "CSS"
    ],
    "live": "https://yshjain19.github.io/Spotify-clone/",
    "githubId": 1160137645,
    "repo": "https://github.com/yshjain19/Spotify-clone",
    "thumbnail": "/spotify.webp"
  },
  {
    "id": "photo",
    "name": "Photography Sidebar",
    "category": "Frontend",
    "description": "A photography page with a slide-out navigation menu. A hidden checkbox opens and closes the sidebar without JavaScript.",
    "tags": [
      "HTML",
      "CSS"
    ],
    "live": "https://yshjain19.github.io/CSS-Mini-project/",
    "githubId": 1187872969,
    "repo": "https://github.com/yshjain19/CSS-Mini-project",
    "thumbnail": "/photo.webp"
  },
  {
    "id": "delta",
    "name": "Delta Student",
    "category": "Education",
    "description": "My web development learning roadmap, from HTML and CSS through JavaScript, Node.js and hands-on coursework.",
    "tags": [
      "HTML",
      "JavaScript",
      "Node.js"
    ],
    "githubId": 1304568717,
    "repo": "https://github.com/yshjain19/Delta-Student",
    "thumbnail": "/delta.webp"
  },
  {
    "id": "folio",
    "name": "Developer Portfolio",
    "category": "Personal",
    "description": "The site you’re browsing, built with React and Vite. It includes a filterable project gallery and light and dark themes.",
    "tags": [
      "React",
      "Vite",
      "CSS"
    ],
    "live": "https://yashjain.urbackend.in/",
    "githubId": 1414043087,
    "repo": "https://github.com/yshjain19/portfolio",
    "thumbnail": "/folio.webp"
  },
  {
    "id": "profile",
    "name": "GitHub Profile",
    "category": "Personal",
    "description": "My GitHub profile README introduces my work and uses a scheduled workflow to refresh public activity stats.",
    "tags": [
      "Markdown",
      "JavaScript",
      "GitHub Actions"
    ],
    "live": "https://github.com/yshjain19",
    "githubId": 1189451017,
    "repo": "https://github.com/yshjain19/yshjain19",
    "thumbnail": "/profile.webp"
  }
];

export const FEATURED_COUNT = 6;
export const PROJECTS = [
  ...CURATED.slice(0, FEATURED_COUNT),
  ...discoveredProjects,
  ...CURATED.slice(FEATURED_COUNT),
];

export const IMPACT_METRICS = [
  {
    value: "9.7k+",
    label: "PDF DOWNLOADS",
    tag: "@SVVV_NOTES",
  },
  {
    value: "1.3k+",
    label: "UNIQUE SESSIONS",
    tag: "STUDENT USERS",
  },
  {
    value: "210+",
    label: "CURATED NOTES",
    tag: "STUDY MATERIALS",
  },
  {
    value: "45+",
    label: "ACTIVE USERS",
    tag: "REGISTERED STUDENTS",
  },
  {
    value: String(PROJECTS.length),
    label: "PROJECTS",
    tag: "IN PORTFOLIO",
  },
];

export const TECH_STACK = {
  languages: [
    { name: "JavaScript", learning: false },
    { name: "C / C++", learning: false },
    { name: "SQL", learning: false },
  ],
  backend: [
    { name: "Node.js", learning: false },
    { name: "Express.js", learning: false },
    { name: "REST APIs", learning: false },
    { name: "Auth & Sessions", learning: false },
  ],
  frontend: [
    { name: "HTML5", learning: false },
    { name: "CSS3", learning: false },
    { name: "Bootstrap", learning: false },
    { name: "EJS", learning: false },
    { name: "React.js", learning: true }, // currently learning
  ],
  database: [
    { name: "MongoDB", learning: false },
    { name: "Mongoose", learning: false },
    { name: "MySQL", learning: false },
    { name: "Cloudinary", learning: false },
  ],
  tools: [
    { name: "Git", learning: false },
    { name: "GitHub", learning: false },
    { name: "Postman", learning: false },
    { name: "VS Code", learning: false },
    { name: "Render", learning: false },
  ],
};
