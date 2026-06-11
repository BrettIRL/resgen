export interface Link {
  name: string;
  url: string;
  icon: string;
}

export interface Blurb {
  title: string;
  description: string;
}

export interface WorkExperience {
  title: string;
  company: { name: string; url: string };
  startDate: string;
  endDate: string;
  duration: string;
  industry: string;
  skills: string[];
  highlights: string[];
}

export interface Project {
  title: string;
  url: string;
  description: string;
  skills: string[];
}

export interface Additional {
  title: string;
  description: string;
}

export interface Resume {
  name: string;
  links: Link[];
  currentRole: string;
  experience: string;
  technologies: string;
  blurb: Blurb;
  workExperience: WorkExperience[];
  projects: Project[];
  additional: Additional[];
}

export const FILETYPES = ["pdf", "html"] as const;
export type Filetype = (typeof FILETYPES)[number];

export interface ValidationError {
  path: string;
  message: string;
}

export type Schema =
  | { type: "string" }
  | { type: "number" }
  | { type: "boolean" }
  | {
      type: "object";
      required?: string[];
      fields: Record<string, Schema>;
      allowExtras?: boolean;
    }
  | { type: "array"; items: Schema };

const linkSchema: Schema = {
  type: "object",
  required: ["name", "url", "icon"],
  fields: {
    name: { type: "string" },
    url: { type: "string" },
    icon: { type: "string" },
  },
};

const blurbSchema: Schema = {
  type: "object",
  required: ["title", "description"],
  fields: {
    title: { type: "string" },
    description: { type: "string" },
  },
};

const companySchema: Schema = {
  type: "object",
  required: ["name", "url"],
  fields: {
    name: { type: "string" },
    url: { type: "string" },
  },
};

const workExperienceSchema: Schema = {
  type: "object",
  required: [
    "title",
    "company",
    "startDate",
    "endDate",
    "duration",
    "industry",
    "skills",
    "highlights",
  ],
  fields: {
    title: { type: "string" },
    company: companySchema,
    startDate: { type: "string" },
    endDate: { type: "string" },
    duration: { type: "string" },
    industry: { type: "string" },
    skills: { type: "array", items: { type: "string" } },
    highlights: { type: "array", items: { type: "string" } },
  },
};

const projectSchema: Schema = {
  type: "object",
  required: ["title", "url", "description", "skills"],
  fields: {
    title: { type: "string" },
    url: { type: "string" },
    description: { type: "string" },
    skills: { type: "array", items: { type: "string" } },
  },
};

const additionalSchema: Schema = {
  type: "object",
  required: ["title", "description"],
  fields: {
    title: { type: "string" },
    description: { type: "string" },
  },
};

export const resumeSchema: Schema = {
  type: "object",
  required: [
    "name",
    "links",
    "currentRole",
    "experience",
    "technologies",
    "blurb",
    "workExperience",
    "projects",
    "additional",
  ],
  fields: {
    name: { type: "string" },
    currentRole: { type: "string" },
    experience: { type: "string" },
    technologies: { type: "string" },
    links: { type: "array", items: linkSchema },
    blurb: blurbSchema,
    workExperience: { type: "array", items: workExperienceSchema },
    projects: { type: "array", items: projectSchema },
    additional: { type: "array", items: additionalSchema },
  },
  allowExtras: false,
};
