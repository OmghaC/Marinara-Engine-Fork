import { applyRegexReplacement, type RegexPlacement } from "@marinara-engine/shared";
import type { RegexScriptStorageRow } from "../storage/regex-scripts.storage.js";
import type { ScanMessage } from "./keyword-scanner.js";
import { vmRegexReplace } from "./regex-timeout.js";

export interface LorebookKeywordPreprocessor {
  id: string;
  enabled: boolean;
  findRegex: string;
  replaceString: string;
  trimStrings: string[];
  placement: RegexPlacement[];
  flags: string;
  order: number;
  minDepth: number | null;
  maxDepth: number | null;
  lorebookIds: string[];
}

function parseStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((entry): entry is string => typeof entry === "string" && entry.length > 0);
  }
  if (typeof value !== "string") return [];
  try {
    return parseStringArray(JSON.parse(value) as unknown);
  } catch {
    return [];
  }
}

function parsePlacement(value: unknown): RegexPlacement[] {
  return parseStringArray(value).filter(
    (entry): entry is RegexPlacement => entry === "ai_output" || entry === "user_input",
  );
}

function parseDepth(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) ? value : null;
}

function normalizePreprocessor(row: RegexScriptStorageRow): LorebookKeywordPreprocessor | null {
  if (row.purpose !== "lorebook_keyword_preprocessor") return null;
  const lorebookIds = parseStringArray(row.lorebookIds);
  if (lorebookIds.length === 0) return null;
  return {
    id: row.id,
    enabled: row.enabled === "true",
    findRegex: row.findRegex,
    replaceString: row.replaceString,
    trimStrings: parseStringArray(row.trimStrings),
    placement: parsePlacement(row.placement),
    flags: row.flags,
    order: row.order,
    minDepth: parseDepth(row.minDepth),
    maxDepth: parseDepth(row.maxDepth),
    lorebookIds,
  };
}

export function buildLorebookKeywordPreprocessorMap(
  rows: readonly RegexScriptStorageRow[],
): Map<string, LorebookKeywordPreprocessor[]> {
  const result = new Map<string, LorebookKeywordPreprocessor[]>();
  for (const row of rows) {
    const script = normalizePreprocessor(row);
    if (!script?.enabled) continue;
    for (const lorebookId of script.lorebookIds) {
      const scripts = result.get(lorebookId) ?? [];
      scripts.push(script);
      result.set(lorebookId, scripts);
    }
  }
  for (const scripts of result.values()) scripts.sort((a, b) => a.order - b.order);
  return result;
}

function placementForRole(role: string): RegexPlacement | null {
  if (role === "assistant") return "ai_output";
  if (role === "user") return "user_input";
  return null;
}

export function preprocessMessagesForLorebook(
  messages: readonly ScanMessage[],
  scripts: readonly LorebookKeywordPreprocessor[],
): ScanMessage[] {
  return messages.map((message, index) => {
    const placement = placementForRole(message.role);
    if (!placement) return message;
    const depth = messages.length - 1 - index;
    let content = message.content;

    for (const script of scripts) {
      if (!script.enabled) continue;
      if (!script.placement.includes(placement)) continue;
      if (script.minDepth !== null && depth < script.minDepth) continue;
      if (script.maxDepth !== null && depth > script.maxDepth) continue;

      const guardedReplacement = vmRegexReplace(script.findRegex, script.flags, content, script.replaceString);
      if (guardedReplacement === null) continue;
      try {
        content = applyRegexReplacement(content, new RegExp(script.findRegex, script.flags), script.replaceString);
      } catch {
        continue;
      }
      for (const trim of script.trimStrings) {
        if (trim) content = content.split(trim).join("");
      }
    }

    return content === message.content ? message : { ...message, content };
  });
}
