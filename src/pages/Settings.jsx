import { useApp } from "../context/AppContext";
import { Link } from "react-router-dom";
import { Heading } from "../components/UI";
import Tilt3D from "../components/Tilt3D";

export default function Settings() {
  const { state, mode, user } = useApp();
  function exportData() {
    const url = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            {
              format: "gyanomirai-backup-v1",
              exported: new Date().toISOString(),
              state,
            },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "gyanomirai-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="narrow">
      <Heading eyebrow="YOUR WORKSPACE" title="Keep things on your terms." />
      <Tilt3D className="panel" intensity={5}>
        <h2>Account and data</h2>
        <p>
          {mode === "cloud"
            ? `Signed in as ${user?.email}`
            : "Local workspace — saved only in this browser."}
        </p>
        <p>
          {mode === "cloud"
            ? "Profile and roadmap changes sync to your Supabase account when saved."
            : "Clearing browser storage removes local data. Export a backup before switching devices. Local data is not automatically transferred into a cloud account."}
        </p>
        <div className="actions">
          <button className="button" onClick={exportData}>
            Export my data
          </button>
          <Link className="button secondary" to="/profile">
            Edit profile and availability
          </Link>
        </div>
      </Tilt3D>
      <Tilt3D className="panel" intensity={5}>
        <h2>How planning works</h2>
        <p>
          GYANOMIRAI uses deterministic rules, editorial skill requirements and
          your self-assessment. It does not use a trained prediction model or
          paid AI API. Learning durations are estimates, not promises.
        </p>
        <p>
          Motion follows your device’s reduced-motion accessibility preference.
        </p>
      </Tilt3D>
    </div>
  );
}
