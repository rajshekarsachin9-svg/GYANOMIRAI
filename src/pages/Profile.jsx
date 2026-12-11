import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { skills, careers } from "../data/catalog";
import { Heading } from "../components/UI";
import Tilt3D from "../components/Tilt3D";
export default function Profile() {
  const { state, commit, busy } = useApp(),
    nav = useNavigate();
  const [profile, setProfile] = useState({ ...state.profile }),
    [levels, setLevels] = useState({ ...state.skills }),
    [step, setStep] = useState(state.profile.onboarded ? 2 : 0),
    [selected, setSelected] = useState(skills[0].id),
    [target, setTarget] = useState(state.target || "");
  const set = (k, v) => setProfile({ ...profile, [k]: v });
  const labels = ["About you", "Your skills", "Your direction"];
  async function submit(e) {
    e.preventDefault();
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    if (
      await commit(
        {
          ...state,
          profile: {
            ...profile,
            name: profile.name.trim(),
            weekly: +profile.weekly,
            onboarded: true,
          },
          skills: levels,
          target: target || null,
        },
        "Updated profile and skills",
      )
    )
      nav("/dashboard");
  }
  return (
    <div className="narrow wide">
      <Heading
        eyebrow="A PLAN THAT STARTS WITH YOU"
        title={
          state.profile.onboarded
            ? "Your profile. Your pace."
            : "Let’s find your starting point."
        }
      >
        Your skills can change. Your plan can, too.
      </Heading>
      <ol className="steps">
        {labels.map((s, i) => (
          <li className={step === i ? "current" : ""} key={s}>
            <button
              type="button"
              onClick={() => {
                if (state.profile.onboarded || i < step) setStep(i);
              }}
            >
              {i + 1}. {s}
            </button>
          </li>
        ))}
      </ol>
      <Tilt3D as="form" className="panel" onSubmit={submit} intensity={3}>
        {step === 0 && (
          <>
            <h2>Tell us a little about yourself</h2>
            <label>
              Your name
              <input
                required
                maxLength={80}
                value={profile.name}
                onChange={(e) => set("name", e.target.value)}
              />
            </label>
            <div className="grid two">
              <label>
                Education level
                <select
                  value={profile.education}
                  onChange={(e) => set("education", e.target.value)}
                >
                  {[
                    "School",
                    "Undergraduate",
                    "Postgraduate",
                    "Graduate",
                    "Other",
                  ].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label>
                Degree / course
                <input
                  maxLength={120}
                  value={profile.degree}
                  onChange={(e) => set("degree", e.target.value)}
                  placeholder="B.Tech, Computer Science"
                />
              </label>
            </div>
            <label>
              Field of study
              <input
                maxLength={120}
                value={profile.field}
                onChange={(e) => set("field", e.target.value)}
              />
            </label>
            <label>
              What interests you?
              <textarea
                maxLength={1000}
                value={profile.interests}
                onChange={(e) => set("interests", e.target.value)}
                placeholder="Making useful things, understanding data, visual storytelling…"
              />
            </label>
          </>
        )}
        {step === 1 && (
          <>
            <h2>What have you explored so far?</h2>
            <p>
              0 Not learned · 1 Beginner · 2 Basic · 3 Intermediate · 4 Advanced
              · 5 Highly proficient
            </p>
            <div className="actions">
              <select
                aria-label="Skill to add"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
              >
                {skills.map((s) => (
                  <option key={s.id} value={s.id} disabled={s.id in levels}>
                    {s.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="button secondary"
                disabled={selected in levels}
                onClick={() => setLevels({ ...levels, [selected]: 1 })}
              >
                Add skill
              </button>
            </div>
            {Object.entries(levels).map(([id, value]) => (
              <div className="skill-edit" key={id}>
                <label>
                  {skills.find((s) => s.id === id)?.name}
                  <input
                    aria-label={`${skills.find((s) => s.id === id)?.name} proficiency`}
                    type="range"
                    min="0"
                    max="5"
                    step="1"
                    value={value}
                    onChange={(e) =>
                      setLevels({ ...levels, [id]: +e.target.value })
                    }
                  />
                </label>
                <b>{value}/5</b>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    const next = { ...levels };
                    delete next[id];
                    setLevels(next);
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
            {!Object.keys(levels).length && (
              <p>No skills added yet? That’s a valid starting point.</p>
            )}
          </>
        )}
        {step === 2 && (
          <>
            <h2>Make space for your future</h2>
            <label>
              Career interest
              <select
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              >
                <option value="">I’m still exploring</option>
                {careers.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Weekly learning availability
              <input
                required
                type="number"
                min="1"
                max="80"
                value={profile.weekly}
                onChange={(e) => set("weekly", e.target.value)}
              />
            </label>
            <p>
              Changing your availability adjusts the estimated timeline. Your
              completed milestones stay saved. Skill changes take effect in a
              new roadmap only after you review and confirm it.
            </p>
            {!profile.name.trim() && (
              <label>
                Your name
                <input
                  required
                  maxLength={80}
                  value={profile.name}
                  onChange={(e) => set("name", e.target.value)}
                />
              </label>
            )}
          </>
        )}
        <div className="actions">
          {step > 0 && (
            <button
              type="button"
              className="button secondary"
              onClick={() => setStep(step - 1)}
            >
              Back
            </button>
          )}
          <button className="button" disabled={busy}>
            {busy ? "Saving…" : step < 2 ? "Continue" : "Save my profile"}
          </button>
        </div>
      </Tilt3D>
    </div>
  );
}
