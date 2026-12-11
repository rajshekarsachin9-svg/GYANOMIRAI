import test from "node:test";
import assert from "node:assert/strict";
import { analyze, generate, duration } from "../src/engine/planner.js";
import { careers, skills, resources } from "../src/data/catalog.js";
test("18 distinct careers with valid skills, weights and targets", () => {
  assert.equal(careers.length, 18);
  assert.equal(new Set(careers.map((c) => c.project)).size, 18);
  for (const c of careers)
    for (const r of c.requirements) {
      assert(skills.some((s) => s.id === r.skill));
      assert(r.target >= 1 && r.target <= 5);
      assert(r.weight >= 1 && r.weight <= 5);
    }
});
test("weighted score, missing skills, caps and invalid requirements", () => {
  const c = {
    requirements: [
      { skill: "a", target: 4, weight: 3 },
      { skill: "b", target: 2, weight: 1 },
    ],
  };
  assert.equal(analyze(c, {}).score, 0);
  assert.equal(analyze(c, { a: 2, b: 2 }).score, 63);
  assert.equal(analyze(c, { a: 5, b: 5 }).score, 100);
  assert.equal(analyze({ requirements: [] }).score, null);
});
test("every path produces a valid dependency-aware plan", () => {
  for (const c of careers) {
    const p = generate(c, {}, 8);
    assert(p.milestones.length >= 2);
    assert.equal(
      new Set(p.milestones.map((m) => m.key)).size,
      p.milestones.length,
    );
    p.milestones.forEach((m, i) => {
      if (!m.skill) return;
      for (const name of skills.find((s) => s.id === m.skill).prerequisites) {
        const prereq = skills.find((s) => s.name === name);
        assert(p.milestones.findIndex((n) => n.skill === prereq.id) < i);
      }
    });
    for (const m of p.milestones)
      for (const id of m.resources) assert(resources.some((r) => r.id === id));
  }
});
test("regeneration preserves unchanged progress without mutating original", () => {
  const c = careers[1],
    p = generate(c, {}, 8);
  p.milestones[0].status = "Completed";
  p.milestones[0].logged = 5;
  const snapshot = JSON.stringify(p),
    next = generate(c, {}, 16, p);
  assert.equal(next.milestones[0].status, "Completed");
  assert.equal(next.milestones[0].logged, 5);
  assert.equal(JSON.stringify(p), snapshot);
  assert.notEqual(next.id, p.id);
});
test("skills removed from a plan are retained as obsolete metadata", () => {
  const c = careers[0],
    p = generate(c, {}, 8),
    levels = Object.fromEntries(skills.map((s) => [s.id, 5]));
  p.milestones[0].status = "Completed";
  const next = generate(c, levels, 8, p);
  assert.equal(next.milestones.length, 2);
  assert(next.obsolete.some((m) => m.status === "Completed"));
});
test("weekly availability changes duration, never statuses", () => {
  const p = generate(careers[0], {}, 8);
  assert(duration(p, 16) <= duration(p, 8));
  assert.throws(() => generate(careers[0], {}, 0));
  assert.throws(() => generate(careers[0], {}, 81));
  p.milestones.forEach((m) => (m.status = "Completed"));
  assert.equal(duration(p, 8), 0);
});
test("career switch preserves transferable skill progress only", () => {
  const p = generate(careers[0], {}, 8);
  p.milestones.forEach((m) => (m.status = "Completed"));
  const next = generate(careers[2], {}, 8, p);
  assert(next.milestones.some((m) => m.skill && m.status === "Completed"));
  assert.equal(
    next.milestones.find((m) => m.phase === 3).status,
    "Not Started",
  );
});
