import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { careers, careerBySlug } from "../data/catalog";
import { analyze, duration } from "../engine/planner";
import { Heading, CareerCard } from "../components/UI";
import Tilt3D from "../components/Tilt3D";

export default function Dashboard() {
  const { state } = useApp(),
    career = careerBySlug(state.target),
    plan = state.roadmaps.find((r) => r.id === state.active),
    done = plan?.milestones.filter((m) => m.status === "Completed").length || 0,
    total = plan?.milestones.length || 0,
    next = plan?.milestones.find((m) => m.status !== "Completed"),
    hours = plan?.milestones.reduce((s, m) => s + (m.logged || 0), 0) || 0;
  const recommended = [...careers]
    .sort(
      (a, b) =>
        (analyze(b, state.skills).score || 0) -
        (analyze(a, state.skills).score || 0),
    )
    .slice(0, 3);
  return (
    <>
      <Heading
        eyebrow="YOUR PERSONAL COMPASS"
        title={`Make room for what’s next, ${state.profile.name || "explorer"}.`}
      >
        Progress is a collection of thoughtful little steps.
      </Heading>
      <Tilt3D as="section" className="dashboard-focus panel" intensity={5}>
        <div>
          <p className="eyebrow">YOUR DIRECTION</p>
          <h2>{career?.title || "Your next chapter is open."}</h2>
          <p>
            {next
              ? `Up next: ${next.title}`
              : plan
                ? "Your roadmap milestones are complete. Reflect on what you learned and update your skills."
                : "Choose a direction and turn your curiosity into a plan."}
          </p>
          <Link className="button" to={career ? "/roadmap" : "/careers"}>
            {career ? "Open my roadmap" : "Find my direction"}
          </Link>
        </div>
        <div
          className="progress-ring"
          style={{ "--progress": `${total ? (done / total) * 100 : 0}%` }}
        >
          <strong>{total ? Math.round((done / total) * 100) : 0}%</strong>
          <span>roadmap progress</span>
        </div>
      </Tilt3D>
      <div className="grid four stats">
        <Tilt3D className="panel" intensity={7}>
          <p>Skill match</p>
          <b className="stat">
            {career ? `${analyze(career, state.skills).score}%` : "—"}
          </b>
        </Tilt3D>
        <Tilt3D className="panel" intensity={7}>
          <p>Milestones completed</p>
          <b className="stat">
            {done}
            <small> / {total}</small>
          </b>
        </Tilt3D>
        <Tilt3D className="panel" intensity={7}>
          <p>Learning hours logged</p>
          <b className="stat">{hours}</b>
        </Tilt3D>
        <Tilt3D className="panel" intensity={7}>
          <p>Estimated weeks left</p>
          <b className="stat">
            {plan ? duration(plan, state.profile.weekly) : "—"}
          </b>
        </Tilt3D>
      </div>
      <div className="section-line">
        <h2>Directions worth exploring</h2>
        <Link to="/careers">View all careers</Link>
      </div>
      <p className="small">
        Ordered by your current skill match. Ties follow catalogue order; these
        are starting points for exploration.
      </p>
      <div className="grid three">
        {recommended.map((c) => (
          <CareerCard key={c.slug} career={c} />
        ))}
      </div>
      <Tilt3D as="section" className="panel" intensity={4}>
        <h2>Your recent steps</h2>
        {state.activity.length ? (
          state.activity.slice(0, 6).map((a) => (
            <div className="requirement" key={a.id}>
              <span>{a.label}</span>
              <time className="small">{new Date(a.at).toLocaleString()}</time>
            </div>
          ))
        ) : (
          <p>Your first saved action will appear here.</p>
        )}
      </Tilt3D>
    </>
  );
}
