import { useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  careers,
  categories,
  careerBySlug,
  skillById,
  resourcesFor,
} from "../data/catalog";
import { useApp } from "../context/AppContext";
import { analyze, generate } from "../engine/planner";
import { Heading, CareerCard, Empty, ResourceCard } from "../components/UI";
import Tilt3D from "../components/Tilt3D";
export function Explorer() {
  const [params, setParams] = useSearchParams(),
    [compare, setCompare] = useState([]),
    [notice, setNotice] = useState("");
  const { state } = useApp();
  const q = params.get("q") || "",
    category = params.get("category") || "",
    saved = params.get("saved") === "true";
  const set = (k, v) => {
    const p = new URLSearchParams(params);
    v ? p.set(k, v) : p.delete(k);
    setParams(p);
  };
  const list = careers.filter(
    (c) =>
      (!category || c.category === category) &&
      (!saved || state.favorites.includes(c.slug)) &&
      `${c.title} ${c.overview} ${c.requirements.map((r) => skillById(r.skill)?.name).join(" ")}`
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <>
      <Heading
        eyebrow="EXPLORE YOUR POSSIBILITIES"
        title="There’s more than one way forward."
      >
        Discover work that connects your curiosity with your capabilities.
      </Heading>
      <div className="toolbar">
        <label className="search-label">
          Search careers
          <input
            type="search"
            placeholder="Try design, Python or data…"
            value={q}
            onChange={(e) => set("q", e.target.value)}
          />
        </label>
        <label>
          Category
          <select
            value={category}
            onChange={(e) => set("category", e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="check-label">
          <input
            type="checkbox"
            checked={saved}
            onChange={(e) => set("saved", e.target.checked ? "true" : "")}
          />{" "}
          Saved only
        </label>
      </div>
      <div className="section-line">
        <p>{list.length} paths to explore</p>
        <p>Match is based on your self-assessed skills</p>
      </div>
      {notice && <p role="status">{notice}</p>}
      <div className="grid three">
        {list.map((c) => (
          <CareerCard
            key={c.slug}
            career={c}
            compare={compare}
            toggleCompare={(s) => {
              setNotice("");
              if (compare.includes(s))
                setCompare(compare.filter((x) => x !== s));
              else if (compare.length < 3) setCompare([...compare, s]);
              else
                setNotice(
                  "Compare up to three careers. Remove one to add another.",
                );
            }}
          />
        ))}
      </div>
      {!list.length && (
        <Empty title="No matching paths">Try another search or category.</Empty>
      )}
      {compare.length > 0 && (
        <div className="compare-tray">
          <span>{compare.length}/3 selected</span>
          <Link className="button" to={`/compare?careers=${compare.join(",")}`}>
            Compare paths
          </Link>
          <button className="text-button" onClick={() => setCompare([])}>
            Clear
          </button>
        </div>
      )}
    </>
  );
}
export function Details() {
  const { slug } = useParams(),
    career = careerBySlug(slug),
    { state, commit, busy, mode } = useApp(),
    nav = useNavigate();
  if (!career)
    return (
      <Empty title="Career not found" to="/careers" label="Explore careers" />
    );
  const a = analyze(career, state.skills);
  return (
    <>
      <Link to="/careers" className="back-link">
        All careers
      </Link>
      <Heading eyebrow={career.category} title={career.title}>
        {career.overview}
      </Heading>
      <div className="grid detail-grid">
        <div>
          <Tilt3D className="panel" intensity={4}>
            <h2>The work, in practice</h2>
            <ul>
              {career.responsibilities.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <h3>Your portfolio challenge</h3>
            <p>
              <b>{career.project}</b>
            </p>
            <p>{career.activity}</p>
          </Tilt3D>
          <Tilt3D className="panel" intensity={4}>
            <h2>Skills to build</h2>
            {a.rows.map((r) => (
              <div className="requirement" key={r.skill}>
                <span>
                  {r.name}
                  <small>
                    Prerequisites:{" "}
                    {skillById(r.skill).prerequisites.join(", ") || "None"}
                  </small>
                </span>
                <b>
                  {r.current} / {r.target}
                </b>
                <span className="meta-weight">Weight {r.weight}</span>
              </div>
            ))}
          </Tilt3D>
        </div>
        <Tilt3D as="aside" className="panel summary-panel" intensity={6}>
          <p className="eyebrow">YOUR STARTING POINT</p>
          <div className="big-score">
            {a.score}
            <span>%</span>
          </div>
          <h3>Current skill match</h3>
          <p>
            An estimate from self-reported skills, not a hiring probability.
          </p>
          <Link className="button" to={`/analysis/${slug}`}>
            View skill analysis
          </Link>
          <button
            className="button secondary"
            disabled={busy}
            onClick={async () => {
              if (!mode) {
                nav("/signup");
                return;
              }
              if (
                await commit(
                  { ...state, target: slug },
                  `Selected ${career.title}`,
                )
              )
                nav("/roadmap");
            }}
          >
            Choose this direction
          </button>
          <p className="small">
            {generate(career, state.skills, state.profile.weekly).hours}{" "}
            estimated remaining learning hours, including a project and
            portfolio preparation.
          </p>
        </Tilt3D>
      </div>
      <h2 className="section-title">Related directions</h2>
      <div className="grid three">
        {careers
          .filter((c) => c.category === career.category && c.slug !== slug)
          .map((c) => (
            <CareerCard key={c.slug} career={c} />
          ))}
      </div>
    </>
  );
}
export function Comparison() {
  const [params] = useSearchParams(),
    { state } = useApp();
  const selected = [...new Set((params.get("careers") || "").split(","))]
    .slice(0, 3)
    .map(careerBySlug)
    .filter(Boolean);
  const shared =
    selected.length > 1
      ? selected[0].requirements.filter((r) =>
          selected.every((c) =>
            c.requirements.some((x) => x.skill === r.skill),
          ),
        )
      : [];
  return (
    <>
      <Heading
        eyebrow="MAKE ROOM FOR PERSPECTIVE"
        title="Different paths. A clearer choice."
      >
        Compare requirements and effort. There is no single “best” career.
      </Heading>
      {!selected.length ? (
        <Empty
          title="Choose your comparison"
          to="/careers"
          label="Explore careers"
        >
          Select up to three career cards.
        </Empty>
      ) : (
        <>
          <Tilt3D className="panel" intensity={4}>
            <h3>Shared skills</h3>
            <p>
              {shared.map((r) => skillById(r.skill).name).join(" · ") ||
                "No single required skill is shared by all selected careers."}
            </p>
          </Tilt3D>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Compare</th>
                  {selected.map((c) => (
                    <th key={c.slug}>
                      <Link to={`/careers/${c.slug}`}>{c.title}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  "Overview",
                  "Skill match",
                  "Required skills",
                  "Unique missing skills",
                  "Estimated effort",
                  "Project",
                ].map((label, i) => (
                  <tr key={label}>
                    <th>{label}</th>
                    {selected.map((c) => {
                      const a = analyze(c, state.skills),
                        plan = generate(c, state.skills, state.profile.weekly);
                      return (
                        <td key={c.slug}>
                          {
                            [
                              c.overview,
                              `${a.score}%`,
                              a.rows
                                .map((r) => `${r.name} (${r.target}/5)`)
                                .join(", "),
                              a.gaps
                                .filter(
                                  (r) =>
                                    !selected.some(
                                      (other) =>
                                        other.slug !== c.slug &&
                                        other.requirements.some(
                                          (x) => x.skill === r.skill,
                                        ),
                                    ),
                                )
                                .map((r) => r.name)
                                .join(", ") || "None",
                              `${plan.hours} hours · about ${plan.weeks} weeks at ${state.profile.weekly} hours/week`,
                              c.project,
                            ][i]
                          }
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
