import assert from "node:assert/strict";
import { test } from "node:test";
import {
  filterPaletteItems,
  normalizeVietnamese,
  type PaletteItem,
} from "../src/lib/portal/search";

test("Vietnamese search folds tones, decomposed Unicode and both forms of đ", () => {
  assert.equal(normalizeVietnamese("  Đậu   Đình Hải  "), "dau dinh hai");
  assert.equal(normalizeVietnamese("đàn"), "dan");
  assert.equal(normalizeVietnamese("Tết".normalize("NFD")), "tet");
  assert.equal(normalizeVietnamese("ÂM NHẠC"), "am nhac");
  assert.equal(normalizeVietnamese("LS-TET2027"), "ls-tet2027");
});

const items: PaletteItem[] = [
  { group: "navigation", title: "Lịch hoạt động", href: "/portal?view=calendar" },
  { group: "teams", title: "Ban Âm nhạc", href: "/portal/teams/am-nhac" },
  {
    group: "tasks",
    title: "Thử micro",
    href: "/portal/projects/1#task-1",
    workCode: "LS-TET2027",
    assigneeName: "Tiêu Tân",
    teamName: "Ban Âm nhạc",
  },
  {
    group: "projects",
    title: "Live Session Tết 2027",
    href: "/portal/projects/1",
    workCode: "LS-TET2027",
    teamName: "Ban Âm nhạc",
  },
  {
    group: "tasks",
    title: "Chốt lịch",
    href: "/portal/projects/1#task-2",
    projectTitle: "Live Session Tết 2027",
    assigneeName: "Phan Lê Thế Sơn",
  },
];

test("palette matches team, project, work code and assignee names without accents", () => {
  assert.deepEqual(filterPaletteItems(items, "am nhac"), [items[1], items[2], items[3]]);
  assert.deepEqual(filterPaletteItems(items, "tet"), [items[3], items[2], items[4]]);
  assert.deepEqual(filterPaletteItems(items, "LS-tet2027"), [items[2], items[3]]);
  assert.deepEqual(filterPaletteItems(items, "tieu tan"), [items[2]]);
  assert.deepEqual(filterPaletteItems(items, "son"), [items[4]]);
});

test("empty palette queries preserve order, and no match yields an empty list", () => {
  assert.deepEqual(filterPaletteItems(items, "   "), items);
  assert.deepEqual(filterPaletteItems([], ""), []);
  assert.deepEqual(filterPaletteItems(items, "khong tim thay"), []);
});

test("exact titles and codes beat partial matches and unrelated metadata without mutating input", () => {
  const team = { ...items[2], workCode: undefined, teamName: "Ban Tết" };
  const code = { ...items[3], title: "Live Session", workCode: "TET" };
  const exact = { ...items[3], title: "Tết" };
  const ordered = [team, items[3], code, exact];
  assert.deepEqual(filterPaletteItems(ordered, "tet"), [exact, code, items[3], team]);
  assert.deepEqual(ordered, [team, items[3], code, exact]);
});
