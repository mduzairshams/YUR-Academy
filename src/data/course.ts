export interface AgendaSession {
  day: number;
  title: string;
  topics: string;
}

export interface AgendaWeek {
  id: string;
  label: string;
  title: string;
  summary: string;
  sessions: AgendaSession[];
}

export interface AiToolItem {
  name: string;
  focus: string;
  description: string;
}

export const aiWebDevCourse = {
  slug: "ai-web-development",
  title: "AI Web Development",
  subtitle: "30-Day Training Program",
  shortDescription:
    "Learn to design and develop modern websites using HTML, CSS and JavaScript while exploring modern AI tools that make development smarter and more productive.",
  fullDescription: [
    "Learn to design and develop modern websites using HTML, CSS and JavaScript while exploring modern AI tools that make development smarter and more productive.",
    "This program combines foundational frontend development, practical coding exercises, AI-assisted development workflows, and hands-on website projects.",
  ],
  details: {
    programDuration: "30 Days",
    totalSessions: "26 Live Weekday Sessions",
    format: "Online Live Classes",
    schedule: "Monday to Friday",
    weekends: "Saturday and Sunday: Holidays",
    dailyDuration: "1.5 Hours",
    learningStructure: [
      {
        duration: "1 Hour",
        activity: "Concepts and Instructor Teaching",
      },
      {
        duration: "30 Minutes",
        activity: "Hands-on Implementation and Doubt Clearing",
      },
    ],
    calendarNote:
      "The program is structured as a 30-day training program comprising 26 live weekday sessions, with Saturday and Sunday as holidays. The actual calendar duration depends on the starting date.",
  },
  highlights: [
    "HTML, CSS and JavaScript",
    "AI-assisted development",
    "Prompt engineering",
    "Google Antigravity",
    "Live instructor-led classes",
    "Hands-on implementation",
    "Real-world website projects",
  ],
  technologies: [
    {
      name: "HTML",
      description: "Semantic document structure, forms, tables, and accessible markup.",
    },
    {
      name: "CSS",
      description: "Box model, Flexbox, CSS Grid, typography, and responsive media queries.",
    },
    {
      name: "JavaScript",
      description: "Core logic, DOM manipulation, events, storage, and Fetch API workflows.",
    },
  ],
  aiTools: [
    {
      name: "ChatGPT",
      focus: "Basic Prompt Engineering",
      description:
        "Use structured prompts to brainstorm layouts, clarify programming concepts, and draft starter code.",
    },
    {
      name: "Google Antigravity",
      focus: "AI-Assisted Development and Prompt Writing",
      description:
        "Write effective coding prompts and build websites iteratively with AI-assisted development workflows.",
    },
    {
      name: "Google NotebookLM",
      focus: "Learning and Research Assistance",
      description:
        "Organize study notes, summarize technical documentation, and review concepts efficiently.",
    },
    {
      name: "Perplexity AI",
      focus: "AI-Powered Research",
      description:
        "Look up web standards, compare implementation approaches, and verify technical references quickly.",
    },
    {
      name: "Napkin AI",
      focus: "Visual Explanations and Diagrams",
      description:
        "Turn technical notes and workflows into clear visual diagrams for better understanding.",
    },
    {
      name: "Canva AI",
      focus: "Visual Design Assistance",
      description:
        "Prepare clean visual assets, layouts, and presentation graphics to support web projects.",
    },
    {
      name: "GitHub Copilot",
      focus: "AI-Assisted Coding",
      description:
        "Assist with inline code suggestions, debugging support, and understanding existing code responsibly.",
    },
  ] satisfies AiToolItem[],
  agenda: [
    {
      id: "week-1",
      label: "Week 1",
      title: "HTML Fundamentals",
      summary: "Web foundations, document structure, forms, tables, and semantic HTML.",
      sessions: [
        {
          day: 1,
          title: "Web & HTML Basics",
          topics:
            "Introduction to Web Development, HTML Basics, VS Code and HTML Document Structure.",
        },
        {
          day: 2,
          title: "Text, Links & Media",
          topics: "Headings, Paragraphs, Formatting, Links and Images.",
        },
        {
          day: 3,
          title: "Structured Content",
          topics: "Lists, Tables and HTML Attributes.",
        },
        {
          day: 4,
          title: "Interactive Forms",
          topics: "Forms, Input Types, Buttons and Form Elements.",
        },
        {
          day: 5,
          title: "Semantic Markup",
          topics: "Semantic HTML, Header, Navigation, Sections, Footer and Multimedia.",
        },
      ],
    },
    {
      id: "week-2",
      label: "Week 2",
      title: "CSS Fundamentals",
      summary: "Styling, layout systems with Flexbox and Grid, and responsive design.",
      sessions: [
        {
          day: 6,
          title: "CSS Foundations",
          topics: "Introduction to CSS, Selectors, Colors and Backgrounds.",
        },
        {
          day: 7,
          title: "Typography & Spacing",
          topics: "Typography, Fonts, Borders, Margins and Padding.",
        },
        {
          day: 8,
          title: "Box Model & Positioning",
          topics: "CSS Box Model, Display, Position and Overflow.",
        },
        {
          day: 9,
          title: "Modern Layouts",
          topics: "Flexbox, Alignment and Introduction to CSS Grid.",
        },
        {
          day: 10,
          title: "Responsive Styling",
          topics: "Responsive Design, Media Queries, Hover Effects and Transitions.",
        },
      ],
    },
    {
      id: "week-3",
      label: "Week 3",
      title: "JavaScript Fundamentals",
      summary: "Core programming concepts, data structures, and DOM fundamentals.",
      sessions: [
        {
          day: 11,
          title: "JavaScript Basics",
          topics: "Introduction to JavaScript, Variables and Data Types.",
        },
        {
          day: 12,
          title: "Logic & Control Flow",
          topics: "Operators, Conditional Statements and Logical Operators.",
        },
        {
          day: 13,
          title: "Loops & Functions",
          topics: "Loops, Functions, Parameters and Return Values.",
        },
        {
          day: 14,
          title: "Arrays & Objects",
          topics: "Arrays, Objects and Basic Array Methods.",
        },
        {
          day: 15,
          title: "Introduction to the DOM",
          topics: "DOM Introduction, Selecting Elements and Updating Webpage Content.",
        },
      ],
    },
    {
      id: "week-4",
      label: "Week 4",
      title: "JavaScript and Practical Development",
      summary: "Interactive events, validation, modern JS syntax, storage, and APIs.",
      sessions: [
        {
          day: 16,
          title: "Events & Interactivity",
          topics: "DOM Manipulation, Events and Event Listeners.",
        },
        {
          day: 17,
          title: "Form Validation",
          topics: "Form Handling, Input Validation and Error Messages.",
        },
        {
          day: 18,
          title: "Modern JavaScript",
          topics:
            "Modern JavaScript Features — let, const, Arrow Functions, Template Literals and Destructuring.",
        },
        {
          day: 19,
          title: "Browser Data & JSON",
          topics: "JSON, LocalStorage and SessionStorage.",
        },
        {
          day: 20,
          title: "Working with APIs",
          topics: "Fetch API, Promises, Async/Await and Working with Public APIs.",
        },
      ],
    },
    {
      id: "week-5",
      label: "Week 5",
      title: "AI Tools and AI-Assisted Development",
      summary: "Practical introduction to modern AI tools for coding, research, and design.",
      sessions: [
        {
          day: 21,
          title: "Prompt Engineering Basics",
          topics: "ChatGPT Introduction and Basic Prompt Engineering.",
        },
        {
          day: 22,
          title: "AI-Assisted Development",
          topics:
            "Google Antigravity Introduction, Coding Prompts and AI-Assisted Website Development.",
        },
        {
          day: 23,
          title: "Technical Learning & Research",
          topics:
            "Google NotebookLM for Learning, Research and Understanding Technical Documentation.",
        },
        {
          day: 24,
          title: "Research, Diagrams & Visuals",
          topics:
            "Perplexity AI, Napkin AI and Canva AI for Research, Visual Explanations and Design.",
        },
        {
          day: 25,
          title: "AI Coding Assistance",
          topics:
            "GitHub Copilot, AI-Assisted Debugging, Code Explanation and Responsible AI Usage.",
        },
      ],
    },
  ] satisfies AgendaWeek[],
  finalSession: {
    day: 26,
    label: "Final Session",
    title: "Project Review, Testing & Demonstrations",
    topics:
      "Final Project Review, Website Improvements, Debugging, Responsive Testing, Deployment Introduction, Project Demonstrations and Doubt Clearing.",
  },
};
