import { describe, expect, it } from "vitest";
import en from "./en.json";
import pt from "./pt.json";

type Tree = { [key: string]: string | Tree };

const PT_ONLY = ["a11y.libras", "a11y.librasHint"];
const DRAFT_MARKER = /\[[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][^\]]*\]/;

function keysOf(tree: Tree, prefix = ""): string[] {
  return Object.entries(tree).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === "string" ? [path] : keysOf(value, path);
  });
}

function valuesOf(tree: Tree): string[] {
  return Object.values(tree).flatMap((value) =>
    typeof value === "string" ? [value] : valuesOf(value),
  );
}

const ptKeys = keysOf(pt as Tree);
const enKeys = keysOf(en as Tree);

describe("messages", () => {
  it("keeps the VLibras toggle in pt only, where the panel renders it", () => {
    expect(ptKeys.filter((key) => !enKeys.includes(key)).sort()).toEqual([...PT_ONLY].sort());
  });

  it("leaves no en key without its pt counterpart", () => {
    expect(enKeys.filter((key) => !ptKeys.includes(key))).toEqual([]);
  });

  it.each([
    ["pt", pt],
    ["en", en],
  ])("%s carries no draft placeholder", (_locale, tree) => {
    expect(valuesOf(tree as Tree).filter((text) => DRAFT_MARKER.test(text))).toEqual([]);
  });
});
