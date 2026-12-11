import { writeFileSync } from "node:fs";
import { careers, skills, resources } from "../src/data/catalog.js";
const q = (v) => "'" + String(v).replaceAll("'", "''") + "'";
const j = (v) => q(JSON.stringify(v)) + "::jsonb";
const lines = [
  "-- Apply after 001_schema.sql in the existing project. Idempotent catalogue seed.",
  "begin;",
];
for (const s of skills)
  lines.push(
    `insert into public.skills(id,name,description,hours_per_level,prerequisites) values(${q(s.id)},${q(s.name)},${q(s.description)},${s.hours},${j(s.prerequisites)}) on conflict(id) do update set description=excluded.description,hours_per_level=excluded.hours_per_level,prerequisites=excluded.prerequisites;`,
  );
for (const c of careers) {
  lines.push(
    `insert into public.careers(id,slug,title,category,overview,responsibilities) values(${q(c.id)},${q(c.slug)},${q(c.title)},${q(c.category)},${q(c.overview)},${j(c.responsibilities)}) on conflict(id) do update set overview=excluded.overview,responsibilities=excluded.responsibilities;`,
  );
  for (const r of c.requirements)
    lines.push(
      `insert into public.career_skills(career_id,skill_id,target,weight) values(${q(c.id)},${q(r.skill)},${r.target},${r.weight}) on conflict(career_id,skill_id) do update set target=excluded.target,weight=excluded.weight;`,
    );
  lines.push(
    `insert into public.career_projects(career_id,title,description) values(${q(c.id)},${q(c.project)},${q(c.activity)}) on conflict(career_id,title) do update set description=excluded.description;`,
  );
}
for (const r of resources)
  lines.push(
    `insert into public.resources(id,title,provider,url,description,skills,difficulty,resource_type,free_access_status,last_verified) values(${q(r.id)},${q(r.title)},${q(r.provider)},${q(r.url)},${q(r.description)},${j(r.skills)},${q(r.difficulty)},${q(r.type)},${q(r.access)},${q(r.verified)}) on conflict(id) do update set url=excluded.url,last_verified=excluded.last_verified;`,
  );
lines.push("commit;");
writeFileSync("supabase/002_seed.sql", lines.join("\n") + "\n");
console.log("Generated seed SQL for 18 careers.");
