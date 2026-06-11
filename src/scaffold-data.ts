import { Resume } from "./types.js";

const emptyIcon =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E";

export const scaffoldData: Resume = {
  name: "Your Name",
  links: [
    { name: "email", url: "mailto:you@example.com", icon: emptyIcon },
    { name: "github", url: "https://github.com/your-handle", icon: emptyIcon },
  ],
  currentRole: "Your current role",
  experience: "Industries you've worked in",
  technologies: "Languages, frameworks, tools",
  blurb: {
    title: "I want to work for a company that...",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  },
  workExperience: [
    {
      title: "Job Title",
      company: { name: "Company Name", url: "https://example.com" },
      startDate: "Jan 2024",
      endDate: "Present",
      duration: "1y",
      industry: "Industry",
      skills: ["Skill 1", "Skill 2"],
      highlights: [
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
        "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
      ],
    },
  ],
  projects: [
    {
      title: "Project Name",
      url: "https://example.com",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      skills: ["Skill 1", "Skill 2"],
    },
  ],
  additional: [
    {
      title: "Outside of work I...",
      description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    },
  ],
};
