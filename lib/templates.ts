export const templates = [
  {
    id: "meeting-notes",
    name: "Meeting Notes",
    icon: "🤝",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Meeting Name: [Subject]" },
      { type: "paragraph", content: "Date: " },
      { type: "heading", props: { level: 2 }, content: "Attendees" },
      { type: "bulletListItem", content: "Participant 1" },
      { type: "bulletListItem", content: "Participant 2" },
      { type: "heading", props: { level: 2 }, content: "Discussion Points" },
      { type: "bulletListItem", content: "What are we discussing?" },
      { type: "heading", props: { level: 2 }, content: "Action Items & Next Steps" },
      { type: "checkListItem", content: "Task 1 (Assignee)" }
    ])
  },
  {
    id: "project-plan",
    name: "Project Plan",
    icon: "🚀",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Project Overview" },
      { type: "paragraph", content: "Briefly explain the goal and the timeline of this project." },
      { type: "heading", props: { level: 2 }, content: "Milestones" },
      { type: "checkListItem", content: "Phase 1: Research" },
      { type: "checkListItem", content: "Phase 2: Execution" },
      { type: "checkListItem", content: "Phase 3: Launch" },
      { type: "heading", props: { level: 2 }, content: "Resources" },
      { type: "bulletListItem", content: "Link to assets" }
    ])
  },
  {
    id: "brainstorming",
    name: "Brainstorming",
    icon: "💡",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Brainstorming Session" },
      { type: "paragraph", content: "Focus on volume, not perfection. Write everything down." },
      { type: "heading", props: { level: 2 }, content: "Core Problem" },
      { type: "paragraph", content: "..." },
      { type: "heading", props: { level: 2 }, content: "Wild Ideas" },
      { type: "bulletListItem", content: "" }
    ])
  },
  {
    id: "daily-standup",
    name: "Daily Standup",
    icon: "🌅",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Daily Standup - [Date]" },
      { type: "heading", props: { level: 2 }, content: "What did I accomplish yesterday?" },
      { type: "bulletListItem", content: "Completed X" },
      { type: "heading", props: { level: 2 }, content: "What is my focus today?" },
      { type: "bulletListItem", content: "Working on Y" },
      { type: "heading", props: { level: 2 }, content: "Any Blockers?" },
      { type: "paragraph", content: "None!" }
    ])
  },
  {
    id: "saas-architecture",
    name: "SaaS Architecture MVP",
    icon: "🏗️",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "System Architecture" },
      { type: "heading", props: { level: 2 }, content: "Frontend Stack" },
      { type: "bulletListItem", content: "Framework: Next.js" },
      { type: "heading", props: { level: 2 }, content: "Backend & Database" },
      { type: "bulletListItem", content: "DB: Convex" },
      { type: "heading", props: { level: 2 }, content: "Authentication Strategy" },
      { type: "paragraph", content: "Clerk JWT Integration" }
    ])
  },
  {
    id: "sprint-retrospective",
    name: "Sprint Retro",
    icon: "🔄",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Sprint Retrospective" },
      { type: "heading", props: { level: 2 }, content: "What went well? 🟢" },
      { type: "bulletListItem", content: "" },
      { type: "heading", props: { level: 2 }, content: "What didn't go well? 🔴" },
      { type: "bulletListItem", content: "" },
      { type: "heading", props: { level: 2 }, content: "Action items to improve 📈" },
      { type: "checkListItem", content: "" }
    ])
  },
  {
    id: "incident-report",
    name: "Incident Report",
    icon: "🚨",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Incident Post-Mortem" },
      { type: "paragraph", content: "Incident Date: " },
      { type: "heading", props: { level: 2 }, content: "Summary" },
      { type: "paragraph", content: "What broke?" },
      { type: "heading", props: { level: 2 }, content: "Root Cause" },
      { type: "paragraph", content: "Why did it break?" },
      { type: "heading", props: { level: 2 }, content: "Resolution & Prevention" },
      { type: "checkListItem", content: "Fix the bug" }
    ])
  },
  {
    id: "personal-journal",
    name: "Personal Journal",
    icon: "📖",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Daily Journal" },
      { type: "heading", props: { level: 2 }, content: "Current Mood" },
      { type: "paragraph", content: "Feeling good!" },
      { type: "heading", props: { level: 2 }, content: "Gratitude Log" },
      { type: "bulletListItem", content: "I am grateful for..." },
      { type: "heading", props: { level: 2 }, content: "Brain Dump" },
      { type: "paragraph", content: "" }
    ])
  },
  {
    id: "weekly-goals",
    name: "Weekly Goals",
    icon: "🎯",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Goals for the Week" },
      { type: "heading", props: { level: 2 }, content: "High Priority 🔴" },
      { type: "checkListItem", content: "" },
      { type: "heading", props: { level: 2 }, content: "Medium Priority 🟡" },
      { type: "checkListItem", content: "" },
      { type: "heading", props: { level: 2 }, content: "Low Priority 🟢" },
      { type: "checkListItem", content: "" }
    ])
  },
  {
    id: "user-persona",
    name: "User Persona",
    icon: "👤",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Customer Profile: [Name]" },
      { type: "heading", props: { level: 2 }, content: "Demographics" },
      { type: "bulletListItem", content: "Age: " },
      { type: "bulletListItem", content: "Occupation: " },
      { type: "heading", props: { level: 2 }, content: "Pain Points" },
      { type: "bulletListItem", content: "Struggles to..." },
      { type: "heading", props: { level: 2 }, content: "How we solve it" },
      { type: "paragraph", content: "Our app fixes this by..." }
    ])
  },
  {
    id: "content-calendar",
    name: "Content Calendar",
    icon: "📅",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Marketing Calendar" },
      { type: "heading", props: { level: 2 }, content: "Twitter / X Threads" },
      { type: "checkListItem", content: "Draft thread about feature X" },
      { type: "heading", props: { level: 2 }, content: "Blog Posts" },
      { type: "checkListItem", content: "SEO Post targeting keyword Y" },
      { type: "heading", props: { level: 2 }, content: "Newsletters" },
      { type: "checkListItem", content: "Weekly recap" }
    ])
  },
  {
    id: "okr-tracker",
    name: "OKR Tracker",
    icon: "📊",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Objective & Key Results" },
      { type: "heading", props: { level: 2 }, content: "Objective 1: Increase ARR" },
      { type: "bulletListItem", content: "KR1: Reach 100 paid users" },
      { type: "bulletListItem", content: "KR2: Reduce churn by 5%" },
      { type: "heading", props: { level: 2 }, content: "Objective 2: Launch App" },
      { type: "bulletListItem", content: "KR1: Complete beta testing" }
    ])
  },
  {
    id: "bug-report",
    name: "Bug Report",
    icon: "🐛",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Bug Title" },
      { type: "heading", props: { level: 2 }, content: "Steps to Reproduce" },
      { type: "numberedListItem", content: "Navigate to X" },
      { type: "numberedListItem", content: "Click Y" },
      { type: "heading", props: { level: 2 }, content: "Expected Behavior" },
      { type: "paragraph", content: "It should do Z" },
      { type: "heading", props: { level: 2 }, content: "Actual Behavior" },
      { type: "paragraph", content: "It crashes" }
    ])
  },
  {
    id: "crm-contact",
    name: "CRM Contact",
    icon: "📱",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Lead: [Name]" },
      { type: "heading", props: { level: 2 }, content: "Contact Info" },
      { type: "bulletListItem", content: "Email: " },
      { type: "bulletListItem", content: "Phone: " },
      { type: "heading", props: { level: 2 }, content: "Status" },
      { type: "paragraph", content: "In Discussion / Cold / Won / Lost" },
      { type: "heading", props: { level: 2 }, content: "Notes" },
      { type: "paragraph", content: "" }
    ])
  },
  {
    id: "competitive-analysis",
    name: "Competitive Analysis",
    icon: "🔍",
    content: JSON.stringify([
      { type: "heading", props: { level: 1 }, content: "Competitor: [Company]" },
      { type: "heading", props: { level: 2 }, content: "Strengths" },
      { type: "bulletListItem", content: "Good UX" },
      { type: "heading", props: { level: 2 }, content: "Weaknesses" },
      { type: "bulletListItem", content: "Expensive pricing" },
      { type: "heading", props: { level: 2 }, content: "Where we win" },
      { type: "paragraph", content: "We are faster and have AI." }
    ])
  }
];
