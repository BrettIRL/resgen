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
