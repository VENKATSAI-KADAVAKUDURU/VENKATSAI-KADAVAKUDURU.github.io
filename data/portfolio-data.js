/**
 * PORTFOLIO CONTENT CONFIGURATION
 * -------------------------------------------------------------------------
 * Edit this file to update any text, project, skill, education entry, or
 * contact link on the portfolio website.
 */

window.PORTFOLIO_DATA = {
  meta: {
    siteTitle: "Venkat Sai Kadavakuduru",
    description:
      "Portfolio of Venkat Sai Kadavakuduru — Computer Science & Engineering Graduate from Mohan Babu University interested in AI, LLMs, and Software Development.",
    brandMark: "VS.",
    footerText: "© 2026 Venkat Sai Kadavakuduru"
  },

  hero: {
    firstName: "VENKAT SAI",
    lastName: "KADAVAKUDURU",
    subtitle: "Computer Science & Engineering Graduate",
    tagline:
      "Interested in building intelligent software and AI-powered experiences.",
    primaryCta: {
      label: "View Projects",
      href: "#projects"
    },
    secondaryCta: {
      label: "Contact Me",
      href: "#contact"
    }
  },

  about: {
    heading: "About",
    summary:
      "A Computer Science and Engineering graduate from Mohan Babu University, interested in software engineering, artificial intelligence and emerging technologies."
  },

  education: {
    heading: "Education",
    items: [
      {
        institution: "Mohan Babu University",
        degree: "B.Tech – Computer Science and Engineering",
        meta: "2026 | CGPA: 7.89"
      }
    ]
  },

  skills: {
    heading: "Skills",
    rows: [
      {
        category: "Programming",
        items: ["Java", "Python", "C++"]
      },
      {
        category: "AI & ML",
        items: ["LLMs", "Machine Learning"]
      },
      {
        category: "Development",
        items: ["HTML", "CSS", "JavaScript"]
      },
      {
        category: "Tools",
        items: ["Git", "GitHub"]
      }
    ]
  },

  projects: {
    heading: "Projects",
    items: [
      {
        id: "credit-card-fraud-detection",
        title: "Credit-Card-Fraud-Detection-System",
        description:
          "Credit card fraud detection system implemented in Jupyter Notebook.",
        technologies: ["Jupyter Notebook"],
        repoUrl:
          "https://github.com/VENKATSAI-KADAVAKUDURU/Credit-Card-Fraud-Detection-System.git"
      },
      {
        id: "talk-translate",
        title: "Talk-Translate",
        description: "Language translation application built with Python.",
        technologies: ["Python"],
        repoUrl: "https://github.com/VENKATSAI-KADAVAKUDURU/Talk-Translate.git"
      }
    ]
  },

  contact: {
    heading: "Let’s create something meaningful.",
    whatsapp: {
      label: "WhatsApp",
      url: "https://wa.me/917981406212"
    },
    gmail: {
      label: "Gmail",
      url: "mailto:kadavakuduruvenkatsai@gmail.com"
    },
    linkedin: {
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/venkat-sai-kadavakuduru-44941b344/"
    },
    github: {
      label: "GitHub",
      url: "https://github.com/VENKATSAI-KADAVAKUDURU"
    }
  }
};
