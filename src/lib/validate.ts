import { promises as fs } from "fs";
import { renderString } from "./render.js";
import { resumeSchema, Schema, ValidationError } from "./types.js";

const joinPath = (prefix: string, key: string): string =>
  prefix ? `${prefix}.${key}` : key;

const arrayIndexPath = (prefix: string, index: number): string =>
  prefix ? `${prefix}[${index}]` : `[${index}]`;

const describeGot = (got: unknown): string => {
  if (got === null) return "null";
  if (Array.isArray(got)) return "array";
  return typeof got;
};

const typeError = (
  path: string,
  expected: string,
  got: unknown,
): ValidationError => ({
  path: path || "(root)",
  message: `Expected ${expected}, got ${describeGot(got)}`,
});

function walk(
  schema: Schema,
  data: unknown,
  path: string,
  errors: ValidationError[],
): void {
  switch (schema.type) {
    case "string":
      if (typeof data !== "string") {
        errors.push(typeError(path, "string", data));
      }
      return;

    case "number":
      if (typeof data !== "number") {
        errors.push(typeError(path, "number", data));
      }
      return;

    case "boolean":
      if (typeof data !== "boolean") {
        errors.push(typeError(path, "boolean", data));
      }
      return;

    case "array":
      if (!Array.isArray(data)) {
        errors.push(typeError(path, "array", data));
        return;
      }
      data.forEach((item, i) => {
        walk(schema.items, item, arrayIndexPath(path, i), errors);
      });
      return;

    case "object": {
      if (typeof data !== "object" || data === null || Array.isArray(data)) {
        errors.push(typeError(path, "object", data));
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
      renderString(template, parsed);
    } catch (err) {
      errors.push({
        path: templatePath,
        message: `Template render failed: ${(err as Error).message}`,
      });
    }
  }

  return errors;
}
