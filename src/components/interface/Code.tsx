import CodeMirror from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";
const extensions = [json()];
export default function Code({
  source,
  change,
}: {
  source: string;
  change: (s: string) => void;
}) {
  return (
    <CodeMirror
      theme="dark"
      height="55dvh"
      value={source}
      extensions={extensions}
      onChange={change}
    />
  );
}
