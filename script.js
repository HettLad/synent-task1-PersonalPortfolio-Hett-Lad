const ROLES = [
  "MERN Stack Developer",
  "Full Stack Developer",
  "React.js Engineer",
  "Node.js Developer",
];

const FALLBACK_PROJECTS = [
  {
    name: "NotesNest MERN",
    tag: "t1",
    cat: "fullstack",
    desc: "A modern MERN-stack rebuild of the academic notes platform — featuring authentication, file uploads, role-based access and a polished React UI.",
    tech: ["React", "Node.js", "Express", "MongoDB"],
    github: "https://github.com/HettLad/NotesNest-MERN",
  },
  {
    name: "NotesNest React",
    tag: "t2",
    cat: "frontend",
    desc: "The React frontend for NotesNest — a clean, component-driven UI for browsing, uploading and managing academic notes.",
    tech: ["React", "JavaScript", "CSS"],
    github: "https://github.com/HettLad/NotesNest-React",
  },
  {
    name: "NotesNest React Backend",
    tag: "t3",
    cat: "fullstack",
    desc: "The Node.js + Express REST API powering NotesNest React — handling auth, file storage and MongoDB persistence.",
    tech: ["Node.js", "Express", "MongoDB", "JWT"],
    github: "https://github.com/HettLad/NotesNest-React-Backend",
  },
  {
    name: "NotesNest (PHP)",
    tag: "t1",
    cat: "fullstack",
    desc: "Full-stack academic notes sharing platform with user & admin panels — built with PHP & MySQL, featuring authentication, file upload and role-based access.",
    tech: ["PHP", "MySQL", "HTML", "CSS"],
    github: "https://github.com/HettLad/NotesNest",
  },
  {
    name: "Electro",
    tag: "t2",
    cat: "fullstack",
    desc: "An electronics-themed PHP web application showcasing dynamic product pages, server-side rendering and database-driven content.",
    tech: ["PHP", "MySQL", "CSS"],
    github: "https://github.com/HettLad/Electro",
  },
  {
    name: "Cantilever Task 2",
    tag: "t3",
    cat: "frontend",
    desc: "A JavaScript-powered web project built during the Cantilever internship task series — focusing on interactive UI and clean DOM logic.",
    tech: ["JavaScript", "HTML", "CSS"],
    github: "https://github.com/HettLad/CantileverTask2",
  },
  {
    name: "CantiLever",
    tag: "t1",
    cat: "frontend",
    desc: "Internship task project built with vanilla JavaScript — practicing structured frontend development, responsive layout and interactivity.",
    tech: ["JavaScript", "HTML", "CSS"],
    github: "https://github.com/HettLad/CantiLever",
  },
];

const SECTIONS = ["home", "about", "skills", "experience", "projects", "contact"];
let projectsList = [];
let currentFilter = "all";

document.addEventListener("DOMContentLoaded", async () => {
  // Initialize typing animation
  initTyping();

  // Initialize filters
  initFilters();

  // Initialize scroll functions (Scroll spy and back-to-top button)
  initScrollSpy();

  // Initialize IntersectionObserver for scroll reveal
  initScrollReveal();

  // Initialize contact form handler
  initContactForm();

  // Fetch projects from GitHub and render them
  await loadProjects();
});

// --- Typing Animation ---
function initTyping() {
  const typedEl = document.getElementById("typed-role");
  if (!typedEl) return;

  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;

  function tick() {
    const fullText = ROLES[roleIdx];

    if (!isDeleting) {
      charIdx++;
      typedEl.textContent = fullText.slice(0, charIdx);
      
      if (charIdx === fullText.length) {
        isDeleting = true;
        setTimeout(tick, 1600);
      } else {
        setTimeout(tick, 70);
      }
    } else {
      charIdx--;
      typedEl.textContent = fullText.slice(0, charIdx);

      if (charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % ROLES.length;
        setTimeout(tick, 200);
      } else {
        setTimeout(tick, 35);
      }
    }
  }

  // Start the typing loop
  setTimeout(tick, 200);
}

// --- Load Projects (GitHub API + Fallback) ---
async function loadProjects() {
  const container = document.getElementById("projects-container");
  if (!container) return;

  // Show loading spinner
  container.innerHTML = `
    <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: var(--muted);">
      <div class="spinner"></div>
      <p style="font-size: 14px; letter-spacing: 0.05em; margin: 0;">Fetching projects from GitHub...</p>
    </div>
  `;

  try {
    const response = await fetch("https://api.github.com/users/HettLad/repos?sort=updated&per_page=100");
    if (!response.ok) throw new Error("Network response was not ok");
    
    const repos = await response.json();
    
    // Filter out forks so only original projects are displayed
    const originalRepos = repos.filter(repo => !repo.fork);
    
    if (originalRepos.length === 0) {
      throw new Error("No public repositories found");
    }

    projectsList = originalRepos.map((repo, idx) => {
      // Determine category (fullstack or frontend) based on topics, name, and description
      let cat = "frontend";
      const name = repo.name.toLowerCase();
      const desc = (repo.description || "").toLowerCase();
      const topics = (repo.topics || []).map(t => t.toLowerCase());

      const fullStackKeywords = [
        "fullstack", "full-stack", "backend", "node", "express", 
        "mongodb", "php", "mysql", "mern", "database", "api", "server"
      ];

      const isFullStack = fullStackKeywords.some(keyword => 
        topics.includes(keyword) || name.includes(keyword) || desc.includes(keyword)
      );

      if (isFullStack) {
        cat = "fullstack";
      }

      // Map topics and languages to clean tech tags
      const techSet = new Set();
      if (repo.language) {
        techSet.add(repo.language);
      }

      const knownTechMap = {
        "react": "React",
        "reactjs": "React.js",
        "node": "Node.js",
        "nodejs": "Node.js",
        "express": "Express.js",
        "expressjs": "Express.js",
        "mongodb": "MongoDB",
        "php": "PHP",
        "mysql": "MySQL",
        "javascript": "JavaScript",
        "typescript": "TypeScript",
        "html": "HTML",
        "css": "CSS",
        "jwt": "JWT",
        "bootstrap": "Bootstrap",
        "tailwindcss": "TailwindCSS"
      };

      topics.forEach(topic => {
        if (knownTechMap[topic]) {
          techSet.add(knownTechMap[topic]);
        } else if (topic.length <= 12) {
          // Capitalize other short custom topics
          techSet.add(topic.charAt(0).toUpperCase() + topic.slice(1));
        }
      });

      let tech = Array.from(techSet);
      if (tech.length === 0) {
        tech = ["Web Tech"];
      }

      // Thumbnail gradient class mapping (t1, t2, t3)
      const tag = `t${(idx % 3) + 1}`;

      // Nice formatted display name
      const displayName = repo.name
        .replace(/[-_]/g, " ")
        .replace(/\b\w/g, c => c.toUpperCase());

      return {
        name: displayName,
        tag: tag,
        cat: cat,
        desc: repo.description || "A web development project built and maintained by Hett Lad.",
        tech: tech,
        github: repo.html_url
      };
    });
  } catch (error) {
    console.warn("GitHub API error, loading fallback projects:", error);
    // Load local fallback list if offline or rate-limited
    projectsList = FALLBACK_PROJECTS;
  }

  // Render projects with current active filter
  renderProjects(currentFilter);
}

// --- Dynamic Projects Rendering ---
function renderProjects(filter) {
  const container = document.getElementById("projects-container");
  if (!container) return;

  const filteredProjects = projectsList.filter(p => filter === "all" || p.cat === filter);
  
  if (filteredProjects.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--muted); font-size: 14px;">
        No projects found in this category.
      </div>
    `;
    return;
  }

  container.innerHTML = filteredProjects.map(p => `
    <article class="project glass reveal">
      <div class="project-thumb ${p.tag}">
        <div class="thumb-overlay"></div>
        <div class="thumb-grid"></div>
        <div class="window-mockup">
          <div class="window-header">
            <span class="dot red"></span>
            <span class="dot yellow"></span>
            <span class="dot green"></span>
            <span class="window-title">${p.cat === "fullstack" ? "server.js" : "app.jsx"}</span>
          </div>
          <div class="window-body">
            <div class="code-icon">${p.cat === "fullstack" ? "🗄️" : "💻"}</div>
            <div class="code-title">${p.name}</div>
          </div>
        </div>
      </div>
      <div class="project-body">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="tech-tags">
          ${p.tech.map(t => `<span class="tech-tag">${t}</span>`).join('')}
        </div>
        <div class="project-actions">
          <a class="btn btn-primary" href="${p.github}" target="_blank" rel="noreferrer">View on GitHub →</a>
        </div>
      </div>
    </article>
  `).join('');

  // Re-observe the new project elements for reveal effects
  observeRevealElements();
}

// --- Project Filters ---
function initFilters() {
  const filters = document.querySelectorAll(".filter");
  filters.forEach(btn => {
    btn.addEventListener("click", () => {
      // Remove active class from all filters
      filters.forEach(f => f.classList.remove("active"));
      // Add active class to clicked filter
      btn.classList.add("active");
      // Render projects corresponding to clicked filter
      currentFilter = btn.getAttribute("data-filter");
      renderProjects(currentFilter);
    });
  });
}

// --- Scroll Spy & Back to Top ---
function initScrollSpy() {
  const backTopBtn = document.getElementById("back-to-top");
  const navLinks = document.querySelectorAll(".nav a");

  // Back to top click handler
  if (backTopBtn) {
    backTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Scroll listener
  function onScroll() {
    const scrollY = window.scrollY;

    // Back to top visibility
    if (backTopBtn) {
      if (scrollY > 600) {
        backTopBtn.classList.add("show");
      } else {
        backTopBtn.classList.remove("show");
      }
    }

    // Scroll spy
    const checkOffset = scrollY + 140;
    let activeSectionId = "home";

    for (const id of SECTIONS) {
      const el = document.getElementById(id);
      if (!el) continue;
      
      const top = el.offsetTop;
      const bottom = top + el.offsetHeight;

      if (top <= checkOffset && bottom > checkOffset) {
        activeSectionId = id;
        break;
      }
    }

    // Update nav links
    navLinks.forEach(link => {
      const href = link.getAttribute("href");
      if (href === `#${activeSectionId}`) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  // Initial check
  onScroll();
}

// --- Scroll Reveal (IntersectionObserver) ---
let revealObserver;

function initScrollReveal() {
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        // Stop observing once it's visible
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  observeRevealElements();
}

function observeRevealElements() {
  if (!revealObserver) return;
  const revealElements = document.querySelectorAll(".reveal:not(.visible)");
  revealElements.forEach(el => {
    revealObserver.observe(el);
  });
}

// --- Contact Form ---
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const formData = new FormData(form);
    const name = formData.get("name");
    const email = formData.get("email");
    const message = formData.get("message");

    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);

    window.location.href = `mailto:hettplad06@gmail.com?subject=${subject}&body=${body}`;
  });
}
