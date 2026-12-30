import assert from "node:assert/strict";
import { test } from "node:test";
import { LEADERSHIP_UNITS } from "../src/config/members";
import {
  decodeShowcase,
  encodeShowcase,
  memberCards,
  parseShowcase,
  personalize,
  profileKey,
} from "../src/lib/member-showcase";

test("19 cards map to 13 people with the same name across teams", () => {
  const members = LEADERSHIP_UNITS.flatMap((u) => u.members);
  assert.equal(members.length, 19);
  assert.equal(new Set(members.map((m) => profileKey(m.id))).size, 13);
  for (const m of members) {
    const cards = memberCards(profileKey(m.id));
    assert.equal(cards[0].member.id, profileKey(m.id));
    assert.ok(cards.every((c) => c.member.name === m.name));
    assert.equal(personalize(m), m);
    assert.equal(parseShowcase(m).bio, m.bio);
  }
});

test("only personal details transfer across teams, no identity or contact overrides", () => {
  const cards = memberCards("tt-dinh-hai");
  assert.equal(cards.length, 3);
  const draft = parseShowcase({
    bio: "  Test ",
    nickname: "H",
    vibeTags: ["#A", "A", "B"],
    name: "test",
    roleTitle: "Lead",
    contact: {},
    photo: "test",
    owner_id: "test",
  });
  assert.deepEqual(draft.vibeTags, ["A", "B"]);
  assert.ok(!("owner_id" in draft));
  for (const { member } of cards) {
    const card = personalize(member, draft);
    assert.equal(card.bio, "Test");
    for (const key of ["roleTitle", "name", "photo", "contact", "id"] as const)
      assert.equal(card[key], member[key]);
  }
});

test("reject empty bios, oversized fields, malformed tags and incomplete milestones", () => {
  for (const data of [
    { bio: " " },
    { bio: "a".repeat(1201) },
    { vibeTags: [1] },
    { experiences: [{}] },
    { experiences: Array(11).fill({}) },
  ])
    assert.throws(() => parseShowcase({ bio: "x", ...data }));
  assert.equal(parseShowcase(memberCards("quang-anh")[0].member).experiences.length, 5);
});

test("migration 006 and public API keep the original bio field", () => {
  const data = decodeShowcase({ bioSerious: "Guitar", bio: "ignored", roleTitle: "Lead" });
  assert.equal(data.bio, "Guitar");
  const encoded = encodeShowcase(data);
  assert.equal(encoded.bioSerious, "Guitar");
  assert.ok(!("bio" in encoded));
  assert.ok(!("roleTitle" in encoded));
  assert.deepEqual(decodeShowcase(encoded), data);
});
