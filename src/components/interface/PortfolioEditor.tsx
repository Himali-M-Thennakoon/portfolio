"use client";

import { useEffect, useRef, useState } from "react";
import { defaultPortfolio, portfolioFields, readPortfolio, type EditableRecord, type PortfolioField } from "@/data/portfolio-content";
import { usePortfolioContent } from "@/store/portfolio.store";

const collections = [
  { key: "skills", label: "Skills", item: "skill" },
  { key: "projects", label: "Projects", item: "project" },
  { key: "experiences", label: "Experience", item: "role" },
] as const;

type Collection = (typeof collections)[number]["key"];
type Draft = { profile: EditableRecord } & Record<Collection, EditableRecord[]>;

function toDraft(content: unknown) {
  return structuredClone(readPortfolio(content)) as unknown as Draft;
}

function RecordFields({ record, fields, onChange }: {
  record: EditableRecord;
  fields: PortfolioField[];
  onChange: (record: EditableRecord) => void;
}) {
  return fields.map(({ key, label, kind, choices }) => {
    const value = record[key] ?? "";
    const update = (nextValue: string | string[]) => onChange({ ...record, [key]: nextValue });

    return (
      <label key={key}>
        {label}{kind === "list" && " (one per line)"}
        {choices ? (
          <select value={String(value)} onChange={(event) => update(event.target.value)}>
            {choices.map((choice) => <option key={choice}>{choice}</option>)}
          </select>
        ) : kind === "list" || kind === "description" ? (
          <textarea rows={3} value={Array.isArray(value) ? value.join("\n") : value} onChange={(event) => update(kind === "list" ? event.target.value.split("\n") : event.target.value)} />
        ) : (
          <input value={String(value)} onChange={(event) => update(event.target.value)} />
        )}
      </label>
    );
  });
}

export default function PortfolioEditor({ onClose }: { onClose: () => void }) {
  const content = usePortfolioContent((state) => state.content);
  const save = usePortfolioContent((state) => state.save);
  const [draft, setDraft] = useState(() => toDraft(content));
  const [message, setMessage] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  const add = (section: Collection) => {
    const record = Object.fromEntries((portfolioFields[section] as PortfolioField[]).map((field) => [
      field.key, field.kind === "list" ? [] : field.choices?.[0] ?? "",
    ]));
    setDraft((current) => ({ ...current, [section]: [...current[section], record] }));
  };

  const updateRecord = (section: Collection, index: number, record?: EditableRecord) => {
    setDraft((current) => ({
      ...current,
      [section]: record
        ? current[section].map((item, position) => position === index ? record : item)
        : current[section].filter((_, position) => position !== index),
    }));
  };

  const validateDraft = () => readPortfolio(draft);

  const exportJSON = () => {
    try {
      const file = new Blob([JSON.stringify(validateDraft(), null, 2) + "\n"], { type: "application/json" });
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = "portfolio.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  return (
    <dialog ref={dialog} className="portfolio-editor" aria-labelledby="edit-portfolio-title" onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <form onSubmit={(event) => {
        event.preventDefault();
        try {
          save(validateDraft());
          onClose();
        } catch (error) {
          setMessage((error as Error).message);
        }
      }}>
        <div className="editor-header">
          <h2 id="edit-portfolio-title">Edit portfolio</h2>
          <button type="button" className="secondary-button" onClick={onClose}>Close</button>
        </div>
        <p>Saved changes apply in this browser. Export JSON to publish your changes with the site.</p>
        <div className="editor-tools">
          <label className="secondary-button editor-import">Import JSON
            <input type="file" accept=".json,application/json" onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              try {
                setDraft(toDraft(JSON.parse(await file.text())));
                setMessage("JSON loaded. Save to apply the changes.");
              } catch (error) {
                setMessage((error as Error).message);
              }
            }} />
          </label>
          <button type="button" className="secondary-button" onClick={exportJSON}>Export JSON</button>
          <button type="button" className="secondary-button" onClick={() => {
            setDraft(toDraft(defaultPortfolio));
            setMessage("Site defaults loaded. Save to apply them.");
          }}>Load site defaults</button>
        </div>
        <p role="status">{message}</p>
        <details open>
          <summary>Profile and contact</summary>
          <div className="editor-fields">
            <RecordFields record={draft.profile} fields={portfolioFields.profile} onChange={(profile) => setDraft((current) => ({ ...current, profile }))} />
          </div>
        </details>
        {collections.map(({ key, label, item }) => (
          <details key={key}>
            <summary>{label} ({draft[key].length})</summary>
            {draft[key].map((record, index) => (
              <fieldset key={index}>
                <legend>{String(record.name || record.role || `New ${item}`)}</legend>
                <div className="editor-fields">
                  <RecordFields record={record} fields={portfolioFields[key]} onChange={(next) => updateRecord(key, index, next)} />
                </div>
                <button type="button" className="secondary-button" onClick={() => updateRecord(key, index)}>Remove {item}</button>
              </fieldset>
            ))}
            <button type="button" className="secondary-button" onClick={() => add(key)}>Add {item}</button>
          </details>
        ))}
        <footer className="editor-tools">
          <button className="primary-button" type="submit">Save changes</button>
          <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
        </footer>
      </form>
    </dialog>
  );
}
