import { describe, expect, it } from "vitest";
import { approach } from "./approach";
import { bio, experience, stack } from "./about";
import { experiments } from "./experiments";
import { projects } from "./projects";
import { services } from "./services";

const DRAFT_MARKER = /\[[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][^\]]*\]/;

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

const published: Record<string, unknown> = {
  about: { bio, experience, stack },
  approach,
  experiments,
  projects,
  services,
};

describe("published content carries no draft placeholder", () => {
  it.each(Object.keys(published))("%s", (name) => {
    const offenders = strings(published[name]).filter((text) => DRAFT_MARKER.test(text));
    expect(offenders).toEqual([]);
  });
});
