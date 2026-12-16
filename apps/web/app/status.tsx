"use client";

import { useEffect, useState } from "react";
import { fetchReadiness } from "../../../libs/validation/readiness";

export default function Status() {
  const [message, setMessage] = useState("Checking service connection…");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    void fetchReadiness("/api/status")
      .then((result) => {
        if (!current) return;
        setMessage(
          result.status === "unavailable"
            ? "Service unavailable. The configured database could not be reached."
            : result.database === "reachable"
              ? "API connected. Database connection verified."
              : "API connected. Database is unconfigured.",
        );
      })
      .catch(() => {
        if (current)
          setMessage("Service connection could not be verified. Try again.");
      });
    return () => {
      current = false;
    };
  }, [attempt]);
  return (
    <div className="connection">
      <p role="status">{message}</p>
      <button
        onClick={() => {
          setMessage("Checking service connection…");
          setAttempt(attempt + 1);
        }}
      >
        Check connection
      </button>
    </div>
  );
}
