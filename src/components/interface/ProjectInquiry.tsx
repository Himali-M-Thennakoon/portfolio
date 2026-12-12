"use client";

import { useState } from "react";

export default function ProjectInquiry({ email, project }: { email: string; project?: string }) {
  const [draft, setDraft] = useState("");
  if (!email) return null;

  return (
    <details className="project-inquiry">
      <summary>{project ? "Discuss a similar project" : "Discuss your project"}</summary>
      <form onChange={() => setDraft("")} onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const subject = project ? `Project inquiry inspired by ${project}` : "Project inquiry";
        const body = [
          "Hi Tharushika,",
          "",
          ...(project ? [`I'm interested in work similar to ${project}.`, ""] : []),
          `Project needs: ${fields.get("needs")}`,
          `Timeline: ${fields.get("timeline") || "To discuss"}`,
          `Reply to: ${fields.get("reply")}`,
        ].join("\r\n");
        const recipient = encodeURIComponent(email.trim()).replace(/%40/g, "@");
        setDraft(`mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
      }}>
        {project && <p>Inspired by <strong>{project}</strong></p>}
        <label>What do you need help with?<textarea name="needs" rows={3} required maxLength={800} /></label>
        <label>Timeline <span>(optional)</span><input name="timeline" maxLength={100} /></label>
        <label>Your email<input type="email" name="reply" autoComplete="email" required maxLength={150} /></label>
        <button className="inquiry-submit" type="submit">Prepare email</button>
        {draft && <p role="status"><a href={draft}>Open email app</a> to review and send your inquiry.</p>}
      </form>
    </details>
  );
}
