import { LEADERSHIP_UNITS, type PublicMemberProfile } from "../config/members";

// Secondary cards share personal details while each Ban keeps its own role and artwork.
const aliases = new Map([
  ["an-dinh-hai", "tt-dinh-hai"],
  ["hc-dinh-hai", "tt-dinh-hai"],
  ["hc-tuan-kiet", "an-tuan-kiet"],
  ["an-phong-phuc", "hc-phong-phuc"],
  ["hc-the-son", "an-the-son"],
  ["hc-thien-tam", "tt-thien-tam"],
]);

export const profileKey = (id: string) => aliases.get(id) ?? id;
export function memberCards(slug: string) {
  return LEADERSHIP_UNITS.flatMap((unit) =>
    unit.members.filter((m) => profileKey(m.id) === slug).map((member) => ({ member, unit })),
  ).sort((a, b) => Number(b.member.id === slug) - Number(a.member.id === slug));
}

export const textFields = {
  nickname: ["Biệt danh", 40],
  currentJob: ["Nghề nghiệp", 100],
  educationLabel: ["Học vấn", 160],
  bio: ["Giới thiệu", 1200],
  signatureLine: ["Câu nói yêu thích", 180],
} as const;

export const milestoneFields = {
  period: ["Thời gian", 40],
  role: ["Vai trò hoặc thành tích", 160],
  institution: ["CLB, tổ chức hoặc trường", 160],
  categoryTag: ["Lĩnh vực", 48],
} as const;

type TextValues<T> = { [K in keyof T]: string };
export type Milestone = TextValues<typeof milestoneFields>;
export type Showcase = TextValues<typeof textFields> & {
  vibeTags: string[];
  experiences: Milestone[];
};
export const maxMilestones = 10;
export const maxTags = 6;

function fields<T extends Record<string, readonly [string, number]>>(
  limits: T,
  raw: unknown,
  required = false,
) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    throw new Error("Dữ liệu hồ sơ không hợp lệ.");
  const values = {} as TextValues<T>;
  for (const key in limits) {
    const value = (raw as Record<string, unknown>)[key] ?? "";
    const [label, max] = limits[key];
    if (typeof value !== "string" || value.trim().length > max)
      throw new Error(label + " tối đa " + max + " ký tự.");
    if ((required || key === "bio") && !value.trim())
      throw new Error("Vui lòng nhập " + label.toLowerCase() + ".");
    values[key] = value.trim();
  }
  return values;
}

// Both server writes and public reads rebuild the allowlist. Never spread user JSON into a card.
export function parseShowcase(raw: unknown): Showcase {
  const text = fields(textFields, raw);
  const { vibeTags = [], experiences = [] } = raw as Record<string, unknown>;
  if (!Array.isArray(vibeTags) || vibeTags.some((tag) => typeof tag !== "string"))
    throw new Error("Hashtag không hợp lệ.");
  const tags = [
    ...new Set(vibeTags.map((tag) => tag.trim().replace(/^#+/, "").trim()).filter(Boolean)),
  ];
  if (tags.length > maxTags || tags.some((tag) => tag.length > 32))
    throw new Error("Tối đa 6 hashtag, mỗi hashtag tối đa 32 ký tự.");
  if (!Array.isArray(experiences) || experiences.length > maxMilestones)
    throw new Error("Tối đa 10 dấu mốc.");
  return {
    ...text,
    vibeTags: tags,
    experiences: experiences.map((item) => fields(milestoneFields, item, true)),
  };
}

export function personalize(member: PublicMemberProfile, data?: Showcase): PublicMemberProfile {
  if (!data) return member;
  const { experiences, ...details } = parseShowcase(data);
  return {
    ...member,
    ...details,
    experiences: experiences.map((item, i) => ({
      ...item,
      organization: item.institution,
      accentClass: member.experiences?.[i]?.accentClass ?? "bg-yellow-200 text-zinc-900",
    })),
  };
}

// Migration 006 and existing API clients use bioSerious. Keep the legacy key at the boundary.
export function encodeShowcase({ bio, ...rest }: Showcase) {
  return { ...rest, bioSerious: bio };
}
export function decodeShowcase(raw: unknown): Showcase {
  if (!raw || typeof raw !== "object" || !("bioSerious" in raw))
    throw new Error("Thiếu giới thiệu.");
  return parseShowcase({ ...raw, bio: raw.bioSerious });
}
