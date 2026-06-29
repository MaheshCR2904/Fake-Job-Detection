import { useState, useMemo } from "react";

interface CodeBlockProps {
  code: string;
  filename: string;
  language?: "python" | "bash" | "markdown" | "text";
  maxHeight?: string;
}

// Very small Python-aware syntax highlighter.
// Tokenises into spans without using a 3rd-party lib (keeps bundle tiny).
function highlightPython(src: string) {
  const KEYWORDS = new Set([
    "def","class","return","if","elif","else","for","while","import","from",
    "as","with","try","except","finally","pass","break","continue","in","is",
    "not","and","or","None","True","False","lambda","yield","raise","global",
    "nonlocal","assert","del","self","cls",
  ]);
  const BUILTINS = new Set([
    "print","len","range","int","float","str","list","dict","set","tuple",
    "open","map","filter","zip","enumerate","sorted","sum","min","max","any","all",
  ]);

  // We tokenize line-by-line so comments / strings don't bleed across lines.
  const lines = src.split("\n");
  return lines.map((line) => {
    const out: { text: string; cls: string }[] = [];
    let i = 0;
    while (i < line.length) {
      const ch = line[i];

      // comment
      if (ch === "#") {
        out.push({ text: line.slice(i), cls: "text-slate-500 italic" });
        break;
      }
      // triple-string opener (treat the rest of the line as string)
      if (line.slice(i, i + 3) === '"""' || line.slice(i, i + 3) === "'''") {
        out.push({ text: line.slice(i), cls: "text-emerald-400" });
        break;
      }
      // string
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        while (j < line.length && line[j] !== ch) {
          if (line[j] === "\\") j++;
          j++;
        }
        j = Math.min(j + 1, line.length);
        out.push({ text: line.slice(i, j), cls: "text-emerald-400" });
        i = j;
        continue;
      }
      // number
      if (/[0-9]/.test(ch)) {
        let j = i;
        while (j < line.length && /[0-9._]/.test(line[j])) j++;
        out.push({ text: line.slice(i, j), cls: "text-amber-300" });
        i = j;
        continue;
      }
      // identifier
      if (/[A-Za-z_]/.test(ch)) {
        let j = i;
        while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
        const word = line.slice(i, j);
        let cls = "text-slate-100";
        if (KEYWORDS.has(word)) cls = "text-fuchsia-400 font-medium";
        else if (BUILTINS.has(word)) cls = "text-cyan-300";
        else if (/^[A-Z]/.test(word)) cls = "text-yellow-200";
        else if (line[j] === "(") cls = "text-sky-300";
        out.push({ text: word, cls });
        i = j;
        continue;
      }
      // decorator
      if (ch === "@") {
        let j = i + 1;
        while (j < line.length && /[A-Za-z0-9_.]/.test(line[j])) j++;
        out.push({ text: line.slice(i, j), cls: "text-rose-300" });
        i = j;
        continue;
      }
      // operators / punctuation
      if (/[=+\-*/%<>!&|^~,:;.()\[\]{}]/.test(ch)) {
        out.push({ text: ch, cls: "text-slate-400" });
        i++;
        continue;
      }
      out.push({ text: ch, cls: "text-slate-100" });
      i++;
    }
    return out;
  });
}

function highlightGeneric(src: string) {
  // For non-python (markdown, bash, txt) we keep it simple.
  return src.split("\n").map((line) => {
    if (line.startsWith("#")) return [{ text: line, cls: "text-fuchsia-400 font-medium" }];
    if (line.startsWith("- ") || line.startsWith("* ") || line.startsWith("| "))
      return [{ text: line, cls: "text-cyan-300" }];
    if (/^\s*```/.test(line)) return [{ text: line, cls: "text-slate-500" }];
    return [{ text: line, cls: "text-slate-100" }];
  });
}

export function CodeBlock({
  code,
  filename,
  language = "python",
  maxHeight = "32rem",
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [collapsed, setCollapsed] = useState(true);

  const tokens = useMemo(
    () => (language === "python" ? highlightPython(code) : highlightGeneric(code)),
    [code, language]
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const lineCount = code.split("\n").length;

  return (
    <div className="code-terminal rounded-xl overflow-hidden border border-slate-700/60 bg-slate-950 shadow-2xl">
      {/* Title bar */}
      <div className="flex items-center justify-between bg-slate-900/90 px-4 py-2.5 border-b border-slate-700/60">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/80" />
            <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <span className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <span className="text-slate-300 text-sm font-mono">{filename}</span>
          <span className="text-slate-500 text-xs">· {lineCount} lines</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="text-xs px-2.5 py-1 rounded-md text-slate-300 hover:bg-slate-700/60 transition"
          >
            {collapsed ? "Expand" : "Collapse"}
          </button>
          <button
            onClick={handleCopy}
            className="text-xs px-2.5 py-1 rounded-md bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 transition"
          >
            {copied ? "✓ Copied" : "Copy"}
          </button>
        </div>
      </div>

      {/* Code body */}
      <div
        className="overflow-auto font-mono text-[12.5px] leading-relaxed"
        style={{ maxHeight: collapsed ? "18rem" : maxHeight }}
      >
        <table className="min-w-full border-collapse">
          <tbody>
            {tokens.map((lineToks, idx) => (
              <tr key={idx} className="hover:bg-slate-900/40">
                <td className="select-none text-right pr-3 pl-3 text-slate-600 align-top w-10 border-r border-slate-800/60">
                  {idx + 1}
                </td>
                <td className="pl-4 pr-4 whitespace-pre">
                  {lineToks.length === 0 ? (
                    <span> </span>
                  ) : (
                    lineToks.map((t, i) => (
                      <span key={i} className={t.cls}>
                        {t.text}
                      </span>
                    ))
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
