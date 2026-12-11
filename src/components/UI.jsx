import { Link, useNavigate } from "react-router-dom";
import { Sparkles, Compass, Bookmark, Check, ArrowUpRight } from "lucide-react";
import { useApp } from "../context/AppContext";
import { analyze } from "../engine/planner";
import Tilt3D from "./Tilt3D";

export function Heading({ eyebrow, title, children }) {
  return (
    <header className="page-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {children && <p className="lede">{children}</p>}
    </header>
  );
}

export function Empty({ title, children, to, label }) {
  return (
    <Tilt3D className="panel empty" intensity={5}>
      <div className="empty-icon-3d" aria-hidden="true">
        <Compass size={34} />
      </div>
      <h2>{title}</h2>
      <p>{children}</p>
      {to && (
        <Link className="button" to={to}>
          {label}
        </Link>
      )}
    </Tilt3D>
  );
}

export function Brand() {
  return (
    <Link className="brand" to="/">
      <span className="brand-mark" aria-hidden="true">
        <Sparkles size={18} />
      </span>
      <span className="brand-wordmark">GYANOMIRAI</span>
    </Link>
  );
}

export function CareerCard({ career, compare = [], toggleCompare }) {
  const { state, commit, busy, mode } = useApp();
  const nav = useNavigate();
  const saved = state.favorites.includes(career.slug);
  const score = analyze(career, state.skills).score;
  const isCompared = compare.includes(career.slug);

  return (
    <Tilt3D as="article" className="career-card" intensity={8}>
      <div className="card-top">
        <span className="meta-line">{career.category}</span>
        <button
          className="icon-button bookmark-btn"
          disabled={busy}
          aria-label={`${saved ? "Unsave" : "Save"} ${career.title}`}
          aria-pressed={saved}
          onClick={() =>
            mode
              ? commit(
                  {
                    ...state,
                    favorites: saved
                      ? state.favorites.filter((s) => s !== career.slug)
                      : [...state.favorites, career.slug],
                  },
                  `${saved ? "Unsaved" : "Saved"} ${career.title}`,
                )
              : nav("/signup")
          }
        >
          <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className={`career-art art-${career.slug}`} aria-hidden="true">
        <span className="art-plane p1" />
        <span className="art-plane p2" />
        <span className="art-plane p3" />
        <span className="art-grid" />
      </div>
      <h2 className="card-title-3d">
        <Link to={`/careers/${career.slug}`}>{career.title}</Link>
      </h2>
      <p>{career.overview}</p>
      <div className="card-bottom">
        <span className="tabular">
          <b>{score ?? "—"}%</b> skill match
        </span>
        {toggleCompare && (
          <button
            className={`text-button compare-btn ${isCompared ? "is-selected" : ""}`}
            aria-pressed={isCompared}
            onClick={() => toggleCompare(career.slug)}
          >
            {isCompared ? <Check size={15} /> : null}
            {isCompared ? "Selected" : "Compare"}
          </button>
        )}
      </div>
    </Tilt3D>
  );
}

export function ResourceCard({ resource }) {
  return (
    <Tilt3D as="article" className="panel resource" intensity={7}>
      <div className="meta-line">
        <span>{resource.provider}</span>
        <span aria-hidden="true">·</span>
        <span>{resource.difficulty}</span>
        <span aria-hidden="true">·</span>
        <span>{resource.type}</span>
      </div>
      <h3>{resource.title}</h3>
      <p>{resource.description}</p>
      <p className="small tabular">
        Access checked {resource.verified} · Free learning materials
      </p>
      <a
        className="button secondary"
        href={resource.url}
        target="_blank"
        rel="noreferrer"
      >
        Open resource
        <ArrowUpRight size={16} />
      </a>
    </Tilt3D>
  );
}
