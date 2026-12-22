/**
 * PORTFOLIO CONTENT CONFIGURATION
 * -------------------------------------------------------------------------
 * Edit this file to update any text, image path, project, education entry,
 * certification, or profile link on your portfolio website.
 *
 * Image tips:
 * - Place your image files inside the `portfolio/images/` folder.
 * - Update the `src` paths below if you use different filenames or extensions
 *   (e.g., .png, .webp, .jpeg).
 * - If an image file is missing, the website automatically shows a clean
 *   neutral placeholder instead of a broken image.
 */

window.PORTFOLIO_DATA = {
  meta: {
    siteTitle: "Venkat Sai Kadavakuduru | Portfolio",
    brandInitials: "VSK",
    brandName: "Venkat Sai",
    footerNote: "Built for Venkat Sai Kadavakuduru"
  },

  hero: {
    name: "Venkat Sai Kadavakuduru",
    role: "Computer Science and Engineering Student · Aspiring Web Developer",
    location: "Ongole",
    availabilityBadge: "Computer Science & Engineering · Ongole",
    intro:
      "Computer Science and Engineering undergraduate based in Ongole with a strong interest in web development and software engineering. Focused on building responsive interfaces, practicing full-stack workflows, and strengthening core skills in Java, SQL, and PostgreSQL.",
    primaryCta: {
      label: "View Projects",
      href: "#projects"
    },
    secondaryCta: {
      label: "Contact Me",
      href: "#contact"
    },
    vfxBackground: "images/hero-vfx-bg.jpg",
    glassLogo: "images/venkat-logo-glass.png",
    portrait: {
      src: "images/portrait-cutout.png",
      alt: "Portrait photograph of Venkat Sai Kadavakuduru",
      placeholderTitle: "Portrait Photo Placeholder",
      placeholderHint: "Add your photo at portfolio/images/portrait-cutout.png"
    },
    quickStats: [
      { label: "Education", value: "B.Tech CSE · CGPA 7.7" },
      { label: "Internship", value: "EduSkills Full-Stack" },
      { label: "Core Stack", value: "Java · SQL · JS · PostgreSQL" },
      { label: "Certifications", value: "Cisco & Infosys Springboard" }
    ]
  },

  about: {
    heading: "About Me",
    subheading: "Academic focus, technical interests, and continuous learning.",
    paragraphs: [
      "I am pursuing a Bachelor of Technology in Computer Science and Engineering at Mohan Babu University (2022–2026). My studies center on programming fundamentals, database management, and modern web technologies.",
      "I enjoy building practical, easy-to-navigate web applications and learning how front-end interfaces connect with back-end logic and databases. Through coursework, virtual internship experience, and self-paced certifications, I remain committed to steady, hands-on growth as an aspiring web developer."
    ],
    highlights: [
      {
        label: "Degree Focus",
        value: "B.Tech in Computer Science & Engineering"
      },
      {
        label: "Primary Location",
        value: "Ongole"
      },
      {
        label: "Core Interests",
        value: "Web Development, Java & Databases"
      }
    ]
  },

  skills: {
    heading: "Technical Skills",
    subheading: "Core languages, web technologies, databases, and tools.",
    categories: [
      {
        title: "Programming",
        items: ["Java", "SQL"]
      },
      {
        title: "Web Development",
        items: ["HTML", "CSS", "JavaScript"]
      },
      {
        title: "Database",
        items: ["PostgreSQL"]
      },
      {
        title: "Tools",
        items: ["VS Code"]
      }
    ]
  },

  experience: {
    heading: "Experience",
    subheading: "Practical full-stack internship experience.",
    items: [
      {
        organization: "EduSkills",
        role: "Web Full Stack Developer Virtual Internship",
        period: "May 2025 – June 2025",
        type: "Virtual Internship",
        bullets: [
          "Worked on full stack development workflows.",
          "Built responsive applications using HTML5, CSS3, JavaScript, React.js, Node.js, and MongoDB.",
          "Worked with authentication and session management.",
          "Used Git and GitHub."
        ],
        technologies: [
          "HTML5",
          "CSS3",
          "JavaScript",
          "React.js",
          "Node.js",
          "MongoDB",
          "Git",
          "GitHub"
        ]
      }
    ]
  },

  projects: {
    heading: "Projects",
    subheading:
      "Selected coursework and personal projects. Update descriptions, technologies, and links anytime in data/portfolio-data.js.",
    items: [
      {
        id: "credit-card-fraud-detection",
        title: "Credit-Card-Fraud-Detection-System",
        technologies: ["Jupyter Notebook"],
        // Leave description as "" or replace with your own summary when ready
        description: "",
        descriptionPlaceholder:
          "Project description placeholder: Add a short summary of your Credit-Card-Fraud-Detection-System project in data/portfolio-data.js.",
        additionalTechPlaceholder:
          "Add additional libraries or tools used (optional)",
        image: {
          src: "images/project-credit-card-fraud.jpg",
          alt: "Project visual for Credit-Card-Fraud-Detection-System",
          placeholderTitle: "Project Photo Placeholder",
          placeholderHint:
            "Add your project image at portfolio/images/project-credit-card-fraud.jpg"
        },
        links: {
          repoUrl: "https://github.com/VENKATSAI-KADAVAKUDURU/Credit-Card-Fraud-Detection-System.git",
          repoLabel: "Repository"
        }
      },
      {
        id: "talk-translate",
        title: "Talk-Translate",
        technologies: ["Python"],
        // Leave description as "" or replace with your own summary when ready
        description: "",
        descriptionPlaceholder:
          "Project description placeholder: Add a short summary of your Talk-Translate project in data/portfolio-data.js.",
        additionalTechPlaceholder:
          "Add additional libraries or tools used (optional)",
        image: {
          src: "images/project-talk-translate.png",
          alt: "Project visual for Talk-Translate",
          placeholderTitle: "Project Photo Placeholder",
          placeholderHint:
            "Add your project image at portfolio/images/project-talk-translate.png"
        },
        links: {
          repoUrl: "https://github.com/VENKATSAI-KADAVAKUDURU/Talk-Translate.git",
          repoLabel: "Repository",
          demoUrl: "", // Optional live demo URL
          demoLabel: "Live Demo"
        }
      }
    ]
  },

  education: {
    heading: "Education",
    subheading: "Academic background and institutions attended.",
    items: [
      {
        institution: "Mohan Babu University",
        program: "B.Tech in Computer Science and Engineering",
        period: "October 2022 – April 2026",
        scoreLabel: "CGPA",
        scoreValue: "7.7",
        image: {
          src: "images/mohan-babu-university.jpg",
          alt: "Campus photograph of Mohan Babu University",
          placeholderTitle: "University Photo Placeholder",
          placeholderHint:
            "Add your photo at portfolio/images/mohan-babu-university.jpg"
        }
      },
      {
        institution: "Sri Sarswati Jr College",
        program: "Intermediate, MPC",
        period: "June 2020 – April 2022",
        scoreLabel: "Percentage",
        scoreValue: "48%",
        image: {
          src: "images/sri-sarswati-jr-college.png",
          alt: "Logo and banner for Sri Sarswati Jr College",
          fit: "contain",
          placeholderTitle: "College Photo Placeholder",
          placeholderHint:
            "Add your photo at portfolio/images/sri-sarswati-jr-college.png"
        }
      },
      {
        institution: "Ongole Public School",
        program: "SSC",
        period: "June 2019 – April 2020",
        scoreLabel: "Percentage",
        scoreValue: "75%",
        image: {
          src: "images/ongole-public-school.png",
          alt: "Emblem for Ongole Public School",
          fit: "contain",
          placeholderTitle: "School Photo Placeholder",
          placeholderHint:
            "Add your photo at portfolio/images/ongole-public-school.png"
        }
      }
    ]
  },

  certifications: {
    heading: "Certifications",
    subheading: "Completed foundational courses and technical certifications.",
    items: [
      {
        title: "Python Essentials",
        issuer: "Cisco Networking"
      },
      {
        title: "Data Structures and Algorithms",
        issuer: "Infosys Springboard"
      },
      {
        title: "Introduction to Cyber Security",
        issuer: "Cisco Networking"
      }
    ]
  },

  contact: {
    heading: "Contact",
    subheading:
      "Get in touch via email or phone, or add your profile links in data/portfolio-data.js.",
    email: "kadavakuduruvenkatsai@gmail.com",
    phone: "+91 7981406212",
    phoneHref: "tel:+917981406212",
    location: "Ongole",
    profiles: [
      {
        platform: "LinkedIn",
        url: "https://www.linkedin.com/in/venkat-sai-kadavakuduru-44941b344/",
        placeholderText: "Add LinkedIn profile URL in data/portfolio-data.js"
      },
      {
        platform: "GitHub",
        url: "https://github.com/VENKATSAI-KADAVAKUDURU",
        placeholderText: "Add GitHub profile URL in data/portfolio-data.js"
      },
      {
        platform: "Other Profile",
        url: "https://www.linkedin.com/in/venkat-sai-kadavakuduru-44941b344/",
        placeholderText: "Add another profile link (optional)"
      }
    ]
  }
};
