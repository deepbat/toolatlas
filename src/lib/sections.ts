import { CATEGORIES, CATEGORY_MAP, TOOLS } from './catalog';
import type { Category, CategoryId, ToolMeta } from './types';

/**
 * Sections are the six collections of the catalogue. Each has its own URL
 * (/pdf-tools/<id>) and each is a group on the PDF tools index page, the same
 * shape PrintFriendly uses.
 */
export type SectionId = CategoryId;

export interface Section {
  id: SectionId;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  accent: string;
}

export const SECTIONS: Section[] = CATEGORIES.map((category) => ({
  id: category.id,
  name: category.name,
  shortName: category.shortName,
  description: category.description,
  icon: category.icon,
  accent: category.accent,
}));

export const SECTION_MAP: Record<SectionId, Section> = Object.fromEntries(
  SECTIONS.map((section) => [section.id, section])
) as Record<SectionId, Section>;

export function toolSection(tool: ToolMeta): SectionId {
  return tool.category;
}

export function sectionTools(id: SectionId): ToolMeta[] {
  return TOOLS.filter((tool) => toolSection(tool) === id);
}

export interface SectionGroup {
  category: Category;
  tools: ToolMeta[];
}

/** Tools of a section grouped by their catalogue category (one group here). */
export function sectionGroups(id: SectionId): SectionGroup[] {
  const tools = sectionTools(id);
  if (!tools.length) return [];
  return [{ category: CATEGORY_MAP[id], tools }];
}
