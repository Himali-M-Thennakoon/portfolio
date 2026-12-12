/* eslint-disable @next/next/no-img-element */
import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Download,
  BookOpen,
  MapPin,
  Layers,
  Mail,
} from "lucide-react";
import {
  lockers,
  type Portfolio,
  type Profile,
  type Scene,
} from "@/data/model";
import ProjectInquiry from "./ProjectInquiry";
export function CV({ p }: { p: Profile }) {
  return p.cvPath ? (
    <a href={p.cvPath} download>
      <Download />
      Download CV
    </a>
  ) : (
    <a href={"mailto:" + p.email + "?subject=CV%20request"}>
      <Download />
      Request CV
    </a>
  );
}
function List({ items }: { items: string[] }) {
  return items.length ? (
    <ul>
      {items.map((v, i) => (
        <li key={i}>{v}</li>
      ))}
    </ul>
  ) : null;
}
function Links({ p }: { p: Profile }) {
  return (
    <div className="links">
      <a href={"mailto:" + p.email}>
        <Mail />
        {p.email}
      </a>
      {[
        { label: "LinkedIn", href: p.linkedin },
        { label: "GitHub", href: p.github },
        ...p.social,
      ].map(
        ({ label, href }, i) =>
          href && (
            <a key={i} href={href}>
              {label}
              <ArrowUpRight />
            </a>
          ),
      )}
      <CV p={p} />
    </div>
  );
}
function Skills({ data }: { data: Portfolio }) {
  const [category, filter] = useState("");
  return (
    <>
      <div className="tabs">
        {["", ...new Set(data.skills.map((s) => s.category))].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => filter(c)}
          >
            {c || "All"}
          </button>
        ))}
      </div>
      {data.skills
        .filter((s) => !category || category === s.category)
        .map((s, i) => (
          <details key={s.name + i}>
            <summary>{s.name}</summary>
            <small>{s.group}</small>
            <p>{s.description}</p>
            {s.projectNames.join(" · ")}
          </details>
        ))}
    </>
  );
}
export default function Panels({
  data,
  scene,
  choice,
  pick,
}: {
  data: Portfolio;
  scene: Scene;
  choice: number;
  pick: (i: number) => void;
}) {
  const { profile: p, projects, experiences, skills } = data;
  const [filter, set] = useState("");
  const project = projects[choice];
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if(choice>=0)ref.current?.focus({preventScroll:true});
  }, [choice]);
  const back = (
    <button onClick={() => pick(-1)}>
      <ArrowLeft />
      Back to {scene === "court" ? "projects" : "player room"}
    </button>
  );
  if (scene === "locker" && choice < 0)
    return (
      <div className="directory">
        <small>Player room</small>
        <h2>{p.name}</h2>
        <div>
          {lockers.map((l, i) => (
            <button key={l} onClick={() => pick(i)}>
              <small>0{i + 1}</small>
              {l}
            </button>
          ))}
        </div>
      </div>
    );
  if (scene === "court" && !project)
    return (
      <div className="courtHUD">
        <h2>Project court</h2>
        <div className="tabs">
          {["", ...new Set(projects.map((p) => p.type))].map((t) => (
            <button aria-pressed={filter === t} key={t} onClick={() => set(t)}>
              {t || "All"}
            </button>
          ))}
        </div>
        <div className="cards">
          {projects.map((v, i) => {
            const Icon = [BookOpen, MapPin, Layers][i % 3];
            return (
              (!filter || filter === v.type) && (
                <button key={i} onClick={() => pick(i)}>
                  {v.thumbnail ? <img alt="" src={v.thumbnail} /> : <Icon />}
                  <small>
                    0{i + 1} / {v.type} {v.status}
                  </small>
                  <h3>{v.name}</h3>
                  <p>{v.description}</p>
                  <span>{v.tools.join(" · ")}</span>
                  <b>
                    View Project <ArrowUpRight />
                  </b>
                </button>
              )
            );
          })}
          {!projects.length && <p>No projects listed.</p>}
        </div>
      </div>
    );
  const title =
    scene === "locker"
      ? lockers[choice]
      : scene === "court"
        ? project?.name
        : scene === "scoreboard"
          ? "Scoreboard"
          : "Team bench";
  return (
    <article key={choice} className="panel">
      {choice >= 0 && back}
      <h2 ref={ref} tabIndex={-1}>
        {title}
      </h2>
      {scene === "locker" &&
        [
          <div key="profile">
            {p.photo && <img src={p.photo} alt={p.name} />}
            <h3>{p.name}</h3>
            <small>{p.title}</small>
            <p>{p.tagline}</p>
            <p>{p.summary}</p>
            {p.location}
            <List items={p.objectives} />
            <details>
              <summary>Languages</summary>
              <List items={p.languages} />
            </details>
            <details>
              <summary>Leadership & athletics</summary>
              <List items={[...p.leadership, ...p.athletics]} />
            </details>
            <Links p={p} />
          </div>,
          <List key="edu" items={p.education} />,
          <div key="jobs" className="timeline">
            {experiences.map((v, i) => (
              <details key={i} open={i === 0}>
                <summary>{v.role}</summary>
                <small>
                  {v.organization} {v.period}
                </small>
                <p>{v.summary}</p>
                <List items={v.responsibilities} />
              </details>
            ))}
          </div>,
          <List key="cert" items={p.certifications} />,
          <Skills key="skills" data={data} />,
        ][choice]}
      {scene === "court" && project && (
        <>
          <small>
            {project.type} {project.status}
          </small>
          <p>{project.description}</p>
          {Object.entries({
            Objectives: project.objectives,
            Technologies: project.tools,
            Responsibilities: project.responsibilities,
            Testing: project.methodologies,
            "Testing tools": project.testingTools,
            Risks: project.risks,
            Challenges: project.challenges,
            Solutions: project.solutions,
          }).map(([key, items]) =>
            items?.length ? (
              <div key={key}>
                <h3>{key}</h3>
                <List items={items} />
              </div>
            ) : null,
          )}
          {project.outcome && <p>{project.outcome}</p>}
          {project.screenshots.map(
            (src, i) =>
              src && (
                <img
                  key={i}
                  src={src}
                  alt={project.name + " screenshot " + (i + 1)}
                />
              ),
          )}
          <div className="links">
            {[
              ["GitHub", project.github],
              ["Live demo", project.href],
              ["Documentation", project.documentation],
              [project.evidenceLabel || "Evidence", project.evidenceUrl],
            ].map(
              ([l, url], i) =>
                url && (
                  <a href={url} key={i}>
                    {l}
                    <ArrowUpRight />
                  </a>
                ),
            )}
          </div>
          <ProjectInquiry email={p.email} project={project.name} />
        </>
      )}
      {scene === "scoreboard" && (
        <>
          <div className="scores">
            {Object.entries({
              Projects: projects,
              Roles: experiences,
              Credentials: p.certifications,
              Skills: skills,
            }).map(([k, v]) => (
              <div key={k}>
                <strong>{String(v.length).padStart(2, "0")}</strong>
                {k}
              </div>
            ))}
          </div>
          <Skills data={data} />
          <h3>Leadership & athletics</h3>
          <List items={[...p.athletics, ...p.leadership]} />
        </>
      )}
      {scene === "contact" && (
        <>
          <h3>{p.name}</h3>
          <p>
            {p.title} · {p.location}
          </p>
          <Links p={p} />
          <ProjectInquiry email={p.email} />
        </>
      )}
    </article>
  );
}