import { useRef, useState, useEffect, lazy, Suspense } from "react";
import { parse, type Portfolio } from "@/data/model";
const Code = lazy(() => import("./Code"));
const pretty = (data: unknown) => JSON.stringify(data, null, 2);
const exported = process.env.NEXT_PUBLIC_EXPORT === "true";
async function request(password: string, source?: string) {
  const res = await fetch("/api/portfolio", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password, source }),
  });
  if (!res.ok) throw Error(await res.text());
  return (await res.json()) as { data: Portfolio; write: boolean };
}
type Picker = () => Promise<{
  createWritable: () => Promise<FileSystemWritableFileStream>;
}>;
export default function Studio({
  data,
  close,
  apply,
}: {
  data: Portfolio;
  close: () => void;
  apply: (v: Portfolio, local: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [password, passwordSet] = useState(""),
    [base, setBase] = useState(""),
    [write, setWrite] = useState(false),
    [source, setSource] = useState(""),
    [message, msg] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    msg("");
    try {
      await fn();
    } catch (e) {
      msg(e instanceof Error ? e.message : "Operation failed");
    } finally {
      setBusy(false);
    }
  }
  function reset(value: string) {
    setBase(value);
    setSource(value);
  }
  async function unlock() {
    if (exported) {
      if (!password || password !== process.env.NEXT_PUBLIC_PREVIEW_PASSWORD)
        throw Error("Incorrect password");
      reset(pretty(data));
      return;
    }
    const result = await request(password);
    setWrite(result.write);
    reset(pretty(result.write ? result.data : data));
  }
  async function save() {
    const v = parse(source);
    if (!write) {
      apply(v, true);
      msg("Local preview only. Export JSON and redeploy to publish.");
      return;
    }
    const result = await request(password, source);
    reset(pretty(result.data));
    apply(result.data, false);
    msg("Saved portfolio.json");
  }
  async function download() {
    const json = pretty(parse(source));
    const picker = (window as Window & { showSaveFilePicker?: Picker })
      .showSaveFilePicker;
    if (picker) {
      const handle = await (picker as (o: object) => ReturnType<Picker>).call(
        window,
        { suggestedName: "portfolio.json" },
      );
      const out = await handle.createWritable();
      await out.write(json);
      await out.close();
      msg("Saved a local copy only.");
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([json], { type: "application/json" }),
    );
    a.download = "portfolio.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    msg("Download requested. Deployment unchanged.");
  }
  return (
    <dialog ref={dialog} aria-label="Portfolio console" onCancel={close}>
      {!base ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void run(unlock);
          }}
        >
          <label>
            sudo portfolio
            <input
              autoFocus
              type="password"
              autoComplete="off"
              required
              value={password}
              onChange={(e) => passwordSet(e.target.value)}
            />
          </label>
          <button disabled={busy}>Unlock</button>
          <button type="button" onClick={close}>
            Cancel
          </button>
        </form>
      ) : (
        <>
          <small>
            portfolio.json / {write ? "Server file" : "Preview only"} · Ctrl+F
            search & replace
          </small>
          <Suspense fallback="Loading editor…">
            <Code
              source={source}
              change={(v) => {
                setSource(v);
                msg("");
              }}
            />
          </Suspense>
          <fieldset disabled={busy}>
            <button className="primary" onClick={() => run(save)}>
              {write ? "Save Changes" : "Preview locally"}
            </button>
            <button
              onClick={() => run(async () => setSource(pretty(parse(source))))}
            >
              Format JSON
            </button>
            <button
              onClick={() => {
                setSource(base);
                msg("");
              }}
            >
              Reset Unsaved Changes
            </button>
            <label>
              Import JSON
              <input
                type="file"
                accept=".json"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f)
                    void run(async () =>
                      setSource(pretty(parse(await f.text()))),
                    );
                }}
              />
            </label>
            <button onClick={() => run(download)}>Download JSON</button>
            <button onClick={close}>Cancel</button>
          </fieldset>
        </>
      )}
      <div role="status">{message}</div>
    </dialog>
  );
}
