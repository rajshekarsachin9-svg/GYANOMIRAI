import { useState } from "react";
import { resources, skills, careers } from "../data/catalog";
import { Heading, ResourceCard, Empty } from "../components/UI";
export default function Library() {
  const [q, setQ] = useState(""),
    [skill, setSkill] = useState(""),
    [difficulty, setDifficulty] = useState(""),
    [career, setCareer] = useState("");
  const list = resources.filter(
    (r) =>
      (!skill || r.skills.includes(skill)) &&
      (!difficulty || r.difficulty === difficulty) &&
      (!career ||
        careers
          .find((c) => c.slug === career)
          .requirements.some((s) => r.skills.includes(s.skill))) &&
      `${r.title} ${r.provider}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <Heading
        eyebrow="GOOD RESOURCES. OPEN POSSIBILITIES."
        title="Learn a little. Open a lot."
      >
        A deliberately small collection of free learning materials from primary
        sources.
      </Heading>
      <div className="toolbar">
        <label>
          Search
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Find a resource…"
          />
        </label>
        <label>
          Skill
          <select value={skill} onChange={(e) => setSkill(e.target.value)}>
            <option value="">All skills</option>
            {skills.map((s) => (
              <option value={s.id} key={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Level
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="">All levels</option>
            <option>Beginner</option>
            <option>Intermediate</option>
          </select>
        </label>
        <label>
          Career
          <select value={career} onChange={(e) => setCareer(e.target.value)}>
            <option value="">All careers</option>
            {careers.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid three">
        {list.map((r) => (
          <ResourceCard resource={r} key={r.id} />
        ))}
      </div>
      {!list.length && (
        <Empty title="No verified resource mapped yet">
          Try broader filters. Coverage is intentionally shown honestly.
        </Empty>
      )}
    </>
  );
}
