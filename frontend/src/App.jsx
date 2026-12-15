import { useEffect, useState } from "react";
import AboutFooter from "./components/AboutFooter.jsx";

// Setup check only: this page asks the backend "are you alive?"
// The real weather app replaces this in Phase 6.
export default function App() {
  const [status, setStatus] = useState("checking...");

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => setStatus(data.status))
      .catch(() => setStatus("not reachable (is the backend running?)"));
  }, []);

  return (
    <>
      <main className="setup-check">
        <h1>Weather App</h1>
        <p>Frontend: running</p>
        <p>Backend: {status}</p>
      </main>
      <AboutFooter />
    </>
  );
}
