import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Compass,
  ChartNoAxesCombined,
  Route,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import Tilt3D from "../components/Tilt3D";

export default function Landing() {
  const pillars = [
    [
      Compass,
      "Discover your direction",
      "Explore careers across technology, design, business and research.",
    ],
    [
      ChartNoAxesCombined,
      "See where you stand",
      "Understand the skills you have and the ones to develop.",
    ],
    [
      Route,
      "Make a thoughtful plan",
      "Get a prerequisite-aware roadmap around your weekly availability.",
    ],
    [
      BookOpen,
      "Learn with intention",
      "Find free learning materials and make progress through real projects.",
    ],
  ];

  const handleStageMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty("--rx", `${(-py * 24).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--ry", `${(px * 24).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--tx", `${(px * 18).toFixed(1)}px`);
    e.currentTarget.style.setProperty("--ty", `${(py * 18).toFixed(1)}px`);
  };

  const handleStageLeave = (e) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
    e.currentTarget.style.setProperty("--tx", "0px");
    e.currentTarget.style.setProperty("--ty", "0px");
  };

  return (
    <>
      <section className="hero hero-glacier-lemon">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="eyebrow">KNOWLEDGE SHAPING THE FUTURE</p>
          <h1>
            Your future,
            <br />
            <em>thoughtfully</em>
            <br />
            built.
          </h1>
          <p className="lede">
            You don’t need to have it all figured out.
            <br />
            Find your direction. Understand your skills.
            <br />
            Build a path that’s yours.
          </p>
          <div className="actions">
            <Link className="button" to="/signup">
              Build my roadmap
              <ArrowRight size={17} />
            </Link>
            <Link className="button secondary" to="/careers">
              Explore careers
            </Link>
          </div>
          <p className="small tabular">
            18 career paths · Transparent guidance · Your pace
          </p>
        </motion.div>

        <motion.div
          className="orb-scene"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          onPointerMove={handleStageMove}
          onPointerLeave={handleStageLeave}
        >
          <div className="orb">
            <i />
            <i />
            <i />
            <i />
          </div>

          <Tilt3D className="hero-float-tile tile-top" intensity={10}>
            <span className="tile-num tabular">18</span>
            <span className="tile-label">Career paths</span>
          </Tilt3D>

          <Tilt3D className="hero-float-tile tile-mid" intensity={10}>
            <span className="tile-num tabular">34</span>
            <span className="tile-label">Mapped skills</span>
          </Tilt3D>

          <Tilt3D className="hero-float-tile tile-bot" intensity={10}>
            <span className="tile-num tabular">04</span>
            <span className="tile-label">Roadmap phases</span>
          </Tilt3D>

          <span className="orb-caption">
            A world of possibilities.
            <br />
            <strong>One thoughtful next step.</strong>
          </span>
        </motion.div>
      </section>

      <section className="landing-bottom landing-navy-lemon">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="eyebrow">CLARITY STARTS HERE</p>
          <h2>
            From “what’s next?”
            <br />
            to a plan you can follow.
          </h2>
        </motion.div>

        <div className="grid four">
          {pillars.map(([Icon, t, d], idx) => (
            <motion.div
              key={t}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.34,
                delay: idx * 0.07,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <Tilt3D
                as="article"
                className="landing-feature-card"
                intensity={9}
              >
                <div className="feature-icon-3d" aria-hidden="true">
                  <Icon size={22} />
                </div>
                <h3>{t}</h3>
                <p>{d}</p>
              </Tilt3D>
            </motion.div>
          ))}
        </div>

        <p className="method-note">
          Built on transparent rules, not a hidden prediction model. Your
          self-assessment is a starting point, never a measure of your
          potential.
        </p>
      </section>
    </>
  );
}
