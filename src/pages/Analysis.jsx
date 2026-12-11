import { useParams, Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { careerBySlug } from "../data/catalog";
import { analyze } from "../engine/planner";
import { Heading, Empty } from "../components/UI";
import Tilt3D from "../components/Tilt3D";

export default function Analysis() {
  const { slug } = useParams(),
    { state, commit, busy } = useApp(),
    career = careerBySlug(slug || state.target);
  if (!career)
    return (
      <Empty
        title="Choose a direction first"
        to="/careers"
        label="Explore careers"
      />
    );
  const a = analyze(career, state.skills);
  return (
    <>
      <Heading
        eyebrow="CLARITY, NOT A VERDICT"
        title="See the distance. Find your next step."
      >
        {career.title} · Based on your current self-assessment.
      </Heading>
      <div className="grid three">
        <Tilt3D className="panel" intensity={7}>
          <p>Overall match</p>
          <strong className="stat">{a.score ?? "—"}%</strong>
        </Tilt3D>
        <Tilt3D className="panel" intensity={7}>
          <p>Requirements met</p>
          <strong className="stat">
            {a.rows.filter((r) => !r.gap).length}
            <small> / {a.rows.length}</small>
          </strong>
        </Tilt3D>
        <Tilt3D className="panel" intensity={7}>
          <p>Skills to develop</p>
          <strong className="stat">{a.gaps.length}</strong>
        </Tilt3D>
      </div>
      <Tilt3D className="panel" intensity={4}>
        <h2>Your skills alongside the target</h2>
        <div
          className="skill-chart"
          role="group"
          aria-label="Current and target proficiency"
        >
          {a.rows.map((r) => (
            <div className="chart-row" key={r.skill}>
              <span>{r.name}</span>
              <div>
                <div
                  className="chart-track"
                  title={`Your level ${r.current}/5`}
                >
                  <i style={{ width: `${(r.current / 5) * 100}%` }} />
                </div>
                <div
                  className="chart-track target"
                  title={`Target ${r.target}/5`}
                >
                  <i style={{ width: `${(r.target / 5) * 100}%` }} />
                </div>
              </div>
              <span className="tabular">
                {r.current} / {r.target}
              </span>
            </div>
          ))}
          <p className="small">Navy: your level · Lemon: target · Scale 0–5</p>
        </div>
      </Tilt3D>
      <Tilt3D className="panel" intensity={4}>
        <h2>Highest-priority gaps</h2>
        {a.gaps.length ? (
          a.gaps.map((r) => (
            <div className="requirement" key={r.skill}>
              <b>{r.name}</b>
              <span>
                {r.current === 0 ? "Not learned" : `${r.current}/5 currently`} ·
                target {r.target}/5
              </span>
              <span className="meta-weight">{r.gap} levels to develop</span>
            </div>
          ))
        ) : (
          <p>
            Your self-assessment meets all listed targets. Validate these skills
            through a practical project.
          </p>
        )}
        <div className="actions">
          <button
            className="button"
            disabled={busy}
            onClick={() =>
              commit(
                { ...state, target: career.slug },
                `Selected ${career.title}`,
              )
            }
          >
            Use this career as my target
          </button>
          <Link className="button secondary" to="/roadmap">
            Open roadmap
          </Link>
          <Link className="button secondary" to="/profile">
            Update skills
          </Link>
        </div>
      </Tilt3D>
      <Tilt3D as="details" className="panel" intensity={3}>
        <summary>How your score is calculated</summary>
        <p>
          For each skill: achievement = min(current ÷ target, 1). Overall match
          = Σ(weight × achievement) ÷ Σ(weight) × 100. Missing skills count as
          zero. A gap’s priority is weight × (1 − achievement).
        </p>
        <p>
          Targets, importance and effort are editorial planning assumptions.
          This score is not an objective certification, a hiring probability or
          a guarantee of readiness.
        </p>
      </Tilt3D>
    </>
  );
}
