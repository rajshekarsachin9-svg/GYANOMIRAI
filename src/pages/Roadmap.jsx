import { useState } from "react";
import { useApp } from "../context/AppContext";
import { careerBySlug, resources } from "../data/catalog";
import { generate, duration } from "../engine/planner";
import { Heading, Empty, ResourceCard } from "../components/UI";
import Tilt3D from "../components/Tilt3D";
export default function Roadmap() {
  const { state, commit, busy } = useApp(),
    [preview, setPreview] = useState(null),
    [version, setVersion] = useState("");
  const active = state.roadmaps.find((r) => r.id === state.active),
    plan = state.roadmaps.find((r) => r.id === (version || state.active)),
    career = careerBySlug(state.target),
    readonly = plan?.id !== state.active;
  const changed =
    active &&
    (active.career !== state.target ||
      JSON.stringify(active.levels) !== JSON.stringify(state.skills));
  if (!career)
    return (
      <Empty
        title="Give your roadmap a direction"
        to="/careers"
        label="Choose a career"
      >
        Your first milestone starts with a choice.
      </Empty>
    );
  async function accept() {
    const next = {
      ...state,
      roadmaps: [preview, ...state.roadmaps],
      active: preview.id,
    };
    if (await commit(next, "Generated a new roadmap version")) {
      setPreview(null);
      setVersion("");
    }
  }
  async function update(key, fields) {
    const next = {
      ...state,
      roadmaps: state.roadmaps.map((r) =>
        r.id === state.active
          ? {
              ...r,
              milestones: r.milestones.map((m) =>
                m.key === key ? { ...m, ...fields } : m,
              ),
            }
          : r,
      ),
    };
    await commit(
      next,
      fields.status
        ? `Milestone marked ${fields.status}`
        : "Updated learning hours",
    );
  }
  return (
    <>
      <Heading
        eyebrow="SMALL STEPS. REAL DIRECTION."
        title="A future you can work towards."
      >
        {career.title} · {state.profile.weekly} hours per week
      </Heading>
      <div className="actions">
        <button
          className="button"
          disabled={busy}
          onClick={() =>
            setPreview(
              generate(career, state.skills, state.profile.weekly, active),
            )
          }
        >
          {active ? "Review a new roadmap" : "Generate my roadmap"}
        </button>
        {state.roadmaps.length > 0 && (
          <label>
            Saved versions
            <select
              value={version || state.active}
              onChange={(e) => setVersion(e.target.value)}
            >
              {state.roadmaps.map((r, i) => (
                <option key={r.id} value={r.id}>
                  {careerBySlug(r.career)?.title} ·{" "}
                  {new Date(r.created).toLocaleString()}{" "}
                  {r.id === state.active ? "(current)" : ""}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {changed && (
        <p className="notice">
          Your skills or target career changed. Review a new roadmap to apply
          them. Existing progress remains saved.
        </p>
      )}
      {preview && (
        <Tilt3D
          as="section"
          className="panel review"
          role="region"
          aria-label="Review roadmap"
          intensity={3}
        >
          <h2>Review your new plan</h2>
          <p>
            {preview.milestones.length} milestones · {preview.hours} remaining
            estimated hours · about {preview.weeks} weeks
          </p>
          <p>
            {
              preview.milestones.filter((m) => m.status !== "Not Started")
                .length
            }{" "}
            milestones carry progress forward. {preview.obsolete.length}{" "}
            previous milestones are no longer required and remain in the
            previous version.
          </p>
          <ul>
            {preview.milestones.map((m) => (
              <li key={m.key}>
                {m.title} · {m.hours}h · {m.status}
              </li>
            ))}
          </ul>
          {preview.obsolete.length > 0 && (
            <details>
              <summary>Milestones omitted from this version</summary>
              <ul>
                {preview.obsolete.map((m) => (
                  <li key={m.key}>
                    {m.title} ({m.status})
                  </li>
                ))}
              </ul>
            </details>
          )}
          <div className="actions">
            <button className="button" disabled={busy} onClick={accept}>
              Confirm and save version
            </button>
            <button
              className="button secondary"
              disabled={busy}
              onClick={() => setPreview(null)}
            >
              Keep current plan
            </button>
          </div>
        </Tilt3D>
      )}
      {!plan && !preview && (
        <Empty title="A blank page, full of possibility">
          Generate a plan based on your current skills and available time.
        </Empty>
      )}
      {plan && (
        <>
          <div className="section-line">
            <p className="tabular">
              {plan.milestones.filter((m) => m.status === "Completed").length} /{" "}
              {plan.milestones.length} milestones completed
            </p>
            <p className="tabular">
              About {duration(plan, state.profile.weekly)} weeks remaining ·
              estimate
            </p>
          </div>
          {readonly && (
            <p className="notice">
              You’re viewing a previous version. It is preserved as a read-only
              snapshot.
            </p>
          )}
          {[1, 2, 3, 4].map((phase) => (
            <section className="phase" key={phase}>
              <div className="phase-label">
                <span>{String(phase).padStart(2, "0")}</span>
                <h2>
                  {
                    [
                      "Foundation",
                      "Core skills",
                      "Practical application",
                      "Career preparation",
                    ][phase - 1]
                  }
                </h2>
              </div>
              {plan.milestones.filter((m) => m.phase === phase).length === 0 ? (
                <p className="phase-empty">
                  No additional milestones needed for this phase.
                </p>
              ) : (
                plan.milestones
                  .filter((m) => m.phase === phase)
                  .map((m) => (
                    <Tilt3D
                      as="details"
                      className="milestone"
                      key={m.key}
                      intensity={3}
                    >
                      <summary>
                        <span
                          className={`milestone-node ${m.status === "Completed" ? "done" : ""}`}
                        />
                        <span>
                          <strong>{m.title}</strong>
                          <small>
                            {m.hours} estimated hours · {m.status}
                          </small>
                        </span>
                      </summary>
                      <div className="milestone-content">
                        <p>{m.description}</p>
                        <p>
                          <b>Put it into practice:</b> {m.activity}
                        </p>
                        <div className="grid two">
                          <label>
                            Progress
                            <select
                              disabled={readonly || busy}
                              value={m.status}
                              onChange={(e) =>
                                update(m.key, { status: e.target.value })
                              }
                            >
                              {["Not Started", "In Progress", "Completed"].map(
                                (s) => (
                                  <option key={s}>{s}</option>
                                ),
                              )}
                            </select>
                          </label>
                          <label>
                            Logged learning hours
                            <input
                              key={`${plan.id}-${m.key}-${m.logged}`}
                              type="number"
                              min="0"
                              max="10000"
                              step="0.5"
                              disabled={readonly || busy}
                              defaultValue={m.logged}
                              onBlur={(e) => {
                                const value = +e.target.value;
                                if (
                                  Number.isFinite(value) &&
                                  value >= 0 &&
                                  value <= 10000 &&
                                  value !== m.logged
                                )
                                  update(m.key, { logged: value });
                                else e.target.value = m.logged;
                              }}
                            />
                          </label>
                        </div>
                        <div className="grid two">
                          {m.resources
                            .map((id) => resources.find((r) => r.id === id))
                            .filter(Boolean)
                            .map((r) => (
                              <ResourceCard key={r.id} resource={r} />
                            ))}
                        </div>
                        {!m.resources.length && (
                          <p className="small">
                            No verified free resource is mapped to this
                            milestone yet. Use the practical activity and seek
                            feedback from a mentor.
                          </p>
                        )}
                      </div>
                    </Tilt3D>
                  ))
              )}
            </section>
          ))}
        </>
      )}
    </>
  );
}
