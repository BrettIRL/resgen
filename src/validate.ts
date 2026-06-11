import { promises as fs } from "fs";
import ejs from "ejs";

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

const joinPath = (prefix: string, key: string): string =>
  prefix ? `${prefix}.${key}` : key;

const arrayIndexPath = (prefix: string, index: number): string =>
  prefix ? `${prefix}[${index}]` : `[${index}]`;

function walk(
  schema: Schema,
  data: unknown,
  path: string,
  errors: ValidationError[],
): void {
  switch (schema.type) {
    case "string":
      if (typeof data !== "string") {
        errors.push({
          path: path || "(root)",
          message: `Expected string, got ${data === null ? "null" : typeof data}`,
        });
      }
      return;

    case "number":
      if (typeof data !== "number") {
        errors.push({
          path: path || "(root)",
          message: `Expected number, got ${data === null ? "null" : typeof data}`,
        });
      }
      return;

    case "boolean":
      if (typeof data !== "boolean") {
        errors.push({
          path: path || "(root)",
          message: `Expected boolean, got ${data === null ? "null" : typeof data}`,
        });
      }
      return;

    case "array":
      if (!Array.isArray(data)) {
        errors.push({
          path: path || "(root)",
          message: `Expected array, got ${data === null ? "null" : typeof data}`,
        });
        return;
      }
      data.forEach((item, i) => {
        walk(schema.items, item, arrayIndexPath(path, i), errors);
      });
      return;

    case "object": {
      if (typeof data !== "object" || data === null || Array.isArray(data)) {
        errors.push({
          path: path || "(root)",
          message: `Expected object, got ${
            data === null ? "null" : Array.isArray(data) ? "array" : typeof data
          }`,
        });
        return;
      }
      const obj = data as Record<string, unknown>;
      for (const key of schema.required ?? []) {
        if (!(key in obj)) {
          errors.push({
            path: joinPath(path, key),
            message: "Missing required field",
          });
        }
      }
      for (const [key, fieldSchema] of Object.entries(schema.fields)) {
        if (key in obj) {
          walk(fieldSchema, obj[key], joinPath(path, key), errors);
        }
      }
      if (!schema.allowExtras) {
        for (const key of Object.keys(obj)) {
          if (!(key in schema.fields)) {
            errors.push({
              path: joinPath(path, key),
              message: "Unknown field (not in schema)",
            });
          }
        }
      }
      return;
    }
  }
}

export async function validate(
  dataPath: string,
  templatePath?: string,
): Promise<ValidationError[]> {
  const errors: ValidationError[] = [];

  let raw: string;
  try {
    raw = await fs.readFile(dataPath, "utf-8");
  } catch (err) {
    errors.push({
      path: dataPath,
      message: `Could not read file: ${(err as Error).message}`,
    });
    return errors;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    errors.push({
      path: dataPath,
      message: `Invalid JSON: ${(err as Error).message}`,
    });
    return errors;
  }

  walk(resumeSchema, parsed, "", errors);

  if (templatePath && errors.length === 0) {
    try {
      const template = await fs.readFile(templatePath, "utf-8");
      ejs.render(template, parsed as Record<string, unknown>);
    } catch (err) {
      errors.push({
        path: templatePath,
        message: `Template render failed: ${(err as Error).message}`,
      });
    }
  }

  return errors;
}
