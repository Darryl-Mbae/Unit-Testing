import { useEffect, useRef, useState } from "react";
import {
    IoIosArrowDown,
    IoIosGitBranch,
    IoMdInformationCircleOutline,
    IoIosArrowForward,
} from "react-icons/io";
import {
    LuSearch,
    LuPlay,
    LuSettings,
    LuCircleUser,
    LuTerminal,
} from "react-icons/lu";
import { VscCopy, VscExtensions, VscJson } from "react-icons/vsc";
import { HiDotsHorizontal } from "react-icons/hi";
import { FaGitAlt } from "react-icons/fa6";
import { LiaTimesSolid } from "react-icons/lia";

/* ================= NAV ITEMS ================= */
const navItems = [
    { id: "explorer", icon: <VscCopy size={22} />, label: "Explorer" },
    { id: "search", icon: <LuSearch size={22} />, label: "Search" },
    { id: "git", icon: <IoIosGitBranch size={22} />, label: "Source Control" },
    { id: "debug", icon: <LuPlay size={22} />, label: "Run and Debug" },
    { id: "extensions", icon: <VscExtensions size={22} />, label: "Extensions" },
];

/* ================= FILE TREE ================= */
const FileItem = ({ item, depth }) => {
    const isFolder = item.type === "folder";

    return (
        <div>
            <div
                className="flex items-center gap-2 py-[2px] hover:bg-white/5 cursor-pointer transition-colors"
                style={{ paddingLeft: `${depth * 12 + 6}px` }}
            >
                {isFolder ? (
                    item.isOpen ? (
                        <IoIosArrowDown size={14} />
                    ) : (
                        <IoIosArrowForward size={14} />
                    )
                ) : (
                    <span className="text-base pt-1">{item.icon}</span>
                )}

                <span className={isFolder ? "text-gray-200" : "text-gray-400"}>
                    {item.name}
                </span>
            </div>

            {isFolder && item.isOpen && item.children && (
                <div>
                    {item.children.map((child) => (
                        <FileItem key={child.name} item={child} depth={depth + 1} />
                    ))}
                </div>
            )}
        </div>
    );
};

/* ================= SYNTAX HIGHLIGHTER ================= */
const highlightCode = (code) => {
    let escaped = code
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    const placeholders = [];
    const stash = (html) => {
        const token = `«P${placeholders.length}»`;
        placeholders.push(html);
        return token;
    };

    // Stash strings
    escaped = escaped.replace(
        /(['"`])(?:(?!\1)[^\\]|\\.)*\1/g,
        (m) => stash(`<span class="text-green-400">${m}</span>`)
    );

    // Stash comments
    escaped = escaped.replace(
        /\/\/[^\n]*/g,
        (m) => stash(`<span class="text-gray-500">${m}</span>`)
    );

    // Keywords
    escaped = escaped.replace(
        /\b(export|function|return|if|import|from|const|let|var)\b/g,
        (m) => stash(`<span class="text-purple-400">${m}</span>`)
    );

    // Functions
    escaped = escaped.replace(
        /\b(describe|it|test|expect|toBe|max|fizzBuzz|calculateAverage)\b/g,
        (m) => stash(`<span class="text-yellow-200">${m}</span>`)
    );

    // Numbers
    escaped = escaped.replace(
        /\b\d+\b/g,
        (m) => stash(`<span class="text-orange-400">${m}</span>`)
    );

    // Restore all
    escaped = escaped.replace(/«P(\d+)»/g, (_, i) => placeholders[+i]);

    return escaped;
};

/* ================= CODE EDITOR ================= */
const CodeEditor = ({ fileId, files, setFiles }) => {
    const currentFile = files[fileId];
    const code = currentFile.content;
    const lineNumbersRef = useRef(null);
    const preRef = useRef(null);
    const textareaRef = useRef(null);

    const lineCount = code.split("\n").length;
    const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

    const handleChange = (e) => {
        if (currentFile.readOnly) return;
        setFiles({ ...files, [fileId]: { ...currentFile, content: e.target.value } });
    };

    const syncScroll = (e) => {
        const { scrollTop, scrollLeft } = e.target;
        if (lineNumbersRef.current) lineNumbersRef.current.scrollTop = scrollTop;
        if (preRef.current) {
            preRef.current.scrollTop = scrollTop;
            preRef.current.scrollLeft = scrollLeft;
        }
    };

    return (
        <div className="flex-1 flex overflow-hidden font-mono text-sm bg-[#121314] relative">

            {/* LINE NUMBERS */}
            <div
                ref={lineNumbersRef}
                className="w-12 bg-[#121314] border-r border-white/5 flex flex-col items-center pt-2 text-gray-600 select-none overflow-hidden"
                style={{ scrollbarWidth: "none" }}
            >
                {lineNumbers.map((n) => (
                    <div key={n} className="h-6 leading-6 shrink-0">
                        {n}
                    </div>
                ))}
            </div>

            {/* EDITOR */}
            <div className="flex-1 relative overflow-hidden">

                {/* TEXTAREA */}
                <textarea
                    ref={textareaRef}
                    value={code}
                    onChange={handleChange}
                    onScroll={syncScroll}
                    readOnly={currentFile.readOnly}
                    spellCheck="false"
                    style={{ scrollbarWidth: "none", whiteSpace: "pre" }}
                    className={`
            absolute inset-0 w-full h-full
            pl-4 pr-4 pt-2 pb-2
            bg-transparent text-transparent caret-white
            resize-none outline-none z-10
            font-mono leading-6 overflow-auto
            ${currentFile.readOnly ? "cursor-default" : "cursor-text"}
          `}
                />

                {/* HIGHLIGHT LAYER */}
                <pre
                    ref={preRef}
                    className="absolute inset-0 pl-4 pr-4 pt-2 pb-2 pointer-events-none font-mono leading-6 whitespace-pre overflow-auto"
                    style={{ scrollbarWidth: "none" }}
                >
                    <code
                        dangerouslySetInnerHTML={{ __html: highlightCode(code) }}
                    />
                </pre>
            </div>

            {/* READ ONLY BADGE */}
            {currentFile.readOnly && (
                <div className="absolute top-2 right-4 text-[10px] bg-white/10 px-2 py-1 rounded text-gray-400 z-20">
                    READ-ONLY
                </div>
            )}
        </div>
    );
};

/* ================= IN-BROWSER TEST RUNNER ================= */

// Strips ES module import/export syntax so we can eval the code
const stripModuleSyntax = (code) =>
    code
        .replace(/^\s*import\s+.*?from\s+['"][^'"]+['"]\s*;?\s*$/gm, "")
        .replace(/^\s*export\s+(default\s+)?/gm, "");

// Loads user's intro.js functions via eval, returns { max, fizzBuzz, calculateAverage } or throws
const loadIntroFunctions = (introCode) => {
    const cleaned = stripModuleSyntax(introCode);
    const mod = {};
    // eslint-disable-next-line no-new-func
    new Function("mod", `
    ${cleaned}
    if (typeof max !== 'undefined') mod.max = max;
    if (typeof fizzBuzz !== 'undefined') mod.fizzBuzz = fizzBuzz;
    if (typeof calculateAverage !== 'undefined') mod.calculateAverage = calculateAverage;
  `)(mod);
    return mod;
};

// The test suite definition — mirrors intro.test.js exactly
const TEST_SUITE = [
    {
        describe: "max",
        tests: [
            { label: "should return the first argument if it is greater", fn: (f) => f.max(2, 1) === 2 },
            { label: "should return the second argument if it is greater", fn: (f) => f.max(1, 2) === 2 },
            { label: "should return the first argument if equal", fn: (f) => f.max(1, 1) === 1 },
        ],
    },
    {
        describe: "fizzBuzz",
        tests: [
            { label: 'should return "Fizz" if n is divisible by 3', fn: (f) => f.fizzBuzz(3) === "Fizz" },
            { label: 'should return "Buzz" if n is divisible by 5', fn: (f) => f.fizzBuzz(5) === "Buzz" },
            { label: 'should return "FizzBuzz" if n is divisible by both 3 and 5', fn: (f) => f.fizzBuzz(15) === "FizzBuzz" },
            { label: "should return the number as a string if not divisible by 3 or 5", fn: (f) => f.fizzBuzz(1) === "1" },
        ],
    },
    {
        describe: "calculateAverage",
        tests: [
            { label: "should return NaN if given an empty array", fn: (f) => Number.isNaN(f.calculateAverage([])) },
            { label: "should calculate average of an array of single element", fn: (f) => f.calculateAverage([5]) === 5 },
            { label: "should calculate average of an array of two elements", fn: (f) => f.calculateAverage([5, 10]) === 7.5 },
            { label: "should calculate average of an array of three elements", fn: (f) => f.calculateAverage([5, 10, 15]) === 10 },
        ],
    },
];

// Runs all tests, returns structured results
const runTestSuite = (introCode) => {
    let fns;
    try {
        fns = loadIntroFunctions(introCode);
    } catch (e) {
        return { error: `Syntax error in intro.js: ${e.message}` };
    }

    const suites = TEST_SUITE.map((suite) => {
        const results = suite.tests.map((t) => {
            const start = performance.now();
            let passed = false;
            let error = null;
            try {
                passed = t.fn(fns);
            } catch (e) {
                error = e.message;
            }
            const ms = Math.round(performance.now() - start);
            return { label: t.label, passed, error, ms };
        });
        return { describe: suite.describe, results };
    });

    const totalTests = suites.reduce((a, s) => a + s.results.length, 0);
    const passedTests = suites.reduce((a, s) => a + s.results.filter((r) => r.passed).length, 0);
    return { suites, totalTests, passedTests };
};

/* ================= TERMINAL ================= */
const Terminal = ({ files }) => {
    const introCode = files["intro.js"]?.content ?? "";
    const [lines, setLines] = useState([
        { text: "Call any function with your own args, e.g.  max(10, 3)  or  calculateAverage([1,2,3])", type: "info" },
        { text: "Run  npm test  to check all tests.", type: "info" },
    ]);
    const [input, setInput] = useState("");
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [lines]);

    const push = (...items) => setLines((prev) => [...prev, ...items]);

    const handleRunTests = () => {
        const now = new Date();
        const timeStr = now.toTimeString().slice(0, 8);
        push({ text: "$ npm test", type: "cmd" }, { text: "", type: "output" });

        const result = runTestSuite(introCode);

        if (result.error) {
            push({ text: result.error, type: "fail" });
            return;
        }

        push({ text: " RUN  v4.x  src/Tests/intro.test.js", type: "info" }, { text: "", type: "output" });

        let totalMs = 0;
        result.suites.forEach((suite) => {
            const suiteMs = suite.results.reduce((a, r) => a + r.ms, 0);
            totalMs += suiteMs;
            const allPass = suite.results.every((r) => r.passed);
            push({
                text: ` ${allPass ? "✓" : "✗"} ${suite.describe} (${suite.results.length})`,
                type: allPass ? "pass" : "fail",
            });
            suite.results.forEach((r) => {
                push({
                    text: `   ${r.passed ? "✓" : "✗"} ${r.label}${r.ms > 0 ? ` ${r.ms}ms` : ""}${r.error ? ` — ${r.error}` : ""}`,
                    type: r.passed ? "pass" : "fail",
                });
            });
            push({ text: "", type: "output" });
        });

        const allPassed = result.passedTests === result.totalTests;
        push(
            { text: `Test Files  1 ${allPassed ? "passed" : "failed"} (1)`, type: allPassed ? "pass" : "fail" },
            { text: `Tests  ${result.passedTests} passed${result.passedTests < result.totalTests ? `, ${result.totalTests - result.passedTests} failed` : ""} (${result.totalTests})`, type: allPassed ? "pass" : "fail" },
            { text: `Start at  ${timeStr}`, type: "output" },
            { text: `Duration  ${totalMs}ms`, type: "output" },
            { text: "", type: "output" },
        );
    };

    const handleRunExpression = (expr) => {
        push({ text: `› ${expr}`, type: "cmd" });
        let fns;
        try {
            fns = loadIntroFunctions(introCode);
        } catch (e) {
            push({ text: `Error loading intro.js: ${e.message}`, type: "fail" });
            return;
        }
        try {
            // eslint-disable-next-line no-new-func
            const result = new Function(
                "max", "fizzBuzz", "calculateAverage",
                `return (${expr})`
            )(fns.max, fns.fizzBuzz, fns.calculateAverage);
            push({ text: `  ${JSON.stringify(result) ?? "undefined"}`, type: "pass" });
        } catch (e) {
            push({ text: `  ${e.message}`, type: "fail" });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const cmd = input.trim();
        if (!cmd) return;
        setInput("");
        if (cmd === "npm test" || cmd === "npm run test") handleRunTests();
        else if (cmd === "clear") setLines([]);
        else handleRunExpression(cmd);
    };

    const colorClass = (type) => {
        if (type === "cmd") return "text-white";
        if (type === "pass") return "text-green-400";
        if (type === "fail") return "text-red-400";
        if (type === "info") return "text-blue-400";
        if (type === "header") return "text-yellow-300 mt-1";
        return "text-gray-400";
    };

    return (
        <div className="h-76 border-t border-white/10 bg-[#0d0e0f] flex flex-col text-xs font-mono shrink-0">
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-1 border-b border-white/10 text-gray-400 shrink-0">
                <div className="flex items-center gap-2">
                    <LuTerminal size={13} />
                    <span className="text-[11px]">TERMINAL</span>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleRunTests}
                        className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors cursor-pointer"
                    >
                        <LuPlay size={11} />
                        Run Tests
                    </button>
                </div>
            </div>

            {/* Output */}
            <div
                data-testid="terminal-output"
                className="flex-1 overflow-y-auto px-3 py-2"
                style={{ scrollbarWidth: "none" }}
            >
                {lines.map((l, i) => (
                    <div key={i} className={`leading-5 whitespace-pre-wrap ${colorClass(l.type)}`}>
                        {l.text || "\u00A0"}
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="flex items-center gap-2 px-3 py-1.5 border-t border-white/10 shrink-0">
                <span className="text-green-400">›</span>
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="max(2,1)  |  fizzBuzz(15)  |  npm test  |  clear"
                    className="flex-1 bg-transparent outline-none text-white placeholder-gray-600"
                />
            </form>
        </div>
    );
};
const initialFileContents = {
    "intro.test.js": {
        readOnly: true,
        content: `// Lesson: Writing your first unit tests
import { describe, test, it, expect } from "vitest";
import { calculateAverage, fizzBuzz, max } from "../intro";

describe("max", () => {
    it('should return the first argument if it is greater', () => {
        expect(max(2, 1)).toBe(2);
    });

    it('should return the second argument if it is greater', () => {
        expect(max(1, 2)).toBe(2);
    });

     it('should return the first argument if equal', () => {
        expect(max(1, 1)).toBe(1);
    });
});


describe("fizzBuzz", () => {
    it('should return "Fizz" if n is divisible by 3', () => {
        expect(fizzBuzz(3)).toBe("Fizz");
    });
     it('should return "Buzz" if n is divisible by 5', () => {
        expect(fizzBuzz(5)).toBe("Buzz");
    });
     it('should return "FizzBuzz" if n is divisible by both 3 and 5', () => {
        expect(fizzBuzz(15)).toBe("FizzBuzz");
    });
     it('should return the number as a string if it is not divisible by 3 or 5', () => {
        expect(fizzBuzz(1)).toBe("1");
    });
});


describe("calculateAverage", () => {
    it('should return not a number if given an empty array', () => {
        expect(calculateAverage([])).toBe(NaN);
    });

    it('should calculate average of an array of single element', () => {
        expect(calculateAverage([5])).toBe(5);
    });

    it('should calculate average of an array of two elements', () => {
        expect(calculateAverage([5, 10])).toBe(7.5);
    });
    it('should calculate average of an array of three elements', () => {
        expect(calculateAverage([5, 10, 15])).toBe(10);
    });
});
`,
    },

    "intro.js": {
        readOnly: false,
        content: `// Lesson: Writing your first unit tests
export function max(a, b) {
  return a > b ? a : b;
}

export function fizzBuzz(n) {
  if (n % 3 === 0 && n % 5 === 0) return 'FizzBuzz';
  if (n % 3 === 0) return 'Fizz';
  if (n % 5 === 0) return 'Buzz';
  return n.toString();
}

export function calculateAverage(arr) {
  if (arr.length === 0) return NaN;
  const sum = arr.reduce((acc, num) => acc + num, 0);
  return sum / arr.length;
}`,
    },
};



/* ================= MAIN LAYOUT ================= */
const Layout = () => {
    const [showPanel, setShowPanel] = useState(false);
    const [active, setActive] = useState("explorer");
    const [activeFile, setActiveFile] = useState("intro.js");
    // const [showTerminal, setShowTerminal] = useState(true);
    const [files, setFiles] = useState(initialFileContents);

    const tabs = [
        { id: "intro.js", name: "intro.js", lang: "JS", color: "text-yellow-200" },
        { id: "intro.test.js", name: "intro.test.js", lang: "JS", color: "text-orange-600" }
    ];

    const fileData = [
        {
            name: "node_modules",
            type: "folder",
            children: []
        },
        {
            name: "src",
            type: "folder",
            isOpen: true,
            children: [
                {
                    name: "libs",
                    type: "folder",
                    children: []
                },
                {
                    name: "tests",
                    type: "folder",
                    isOpen: true,
                    children: [
                        { name: "intro.test.js", type: "file", icon: <div className="text-[10px] font-semibold text-orange-600">JS</div> },
                    ]
                },
                { name: "core.js", type: "file", icon: <div className="text-[10px] font-semibold text-yellow-200">JS</div> },
                { name: "intro.js", type: "file", icon: <div className="text-[10px] font-semibold text-yellow-200">JS</div> },
                { name: "mocking.js", type: "file", icon: <div className="text-[10px] font-semibold text-yellow-200">JS</div> },
            ]
        },
        { name: ".gitignore", type: "file", icon: <FaGitAlt className="text-default/90" /> },
        { name: "package-lock.json", type: "file", icon: <VscJson className="text-yellow-200" /> },
        { name: "package.json", type: "file", icon: <VscJson className="text-yellow-200" /> },
        {
            name: "README.md", type: "file", icon: <IoMdInformationCircleOutline className="text-blue-400" />
        },

    ];

    // Ctrl + B toggle panel
    useEffect(() => {
        const handleKey = (e) => {
            if (e.ctrlKey && e.key.toLowerCase() === "b") {
                e.preventDefault();
                setShowPanel((prev) => !prev);
            }
        };

        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, []);

    return (
        <div className="flex w-full bg-background text-white h-[94vh] overflow-y-hidden">

            {/* ================= LEFT: Activity Bar ================= */}
            <div className="w-12 flex flex-col justify-between border-r border-white/10 py-3">

                {/* Top icons */}
                <ul className="w-full p-0 m-0 flex flex-col items-center gap-6">
                    {navItems.map((item) => (
                        <li
                            key={item.id}
                            onClick={() => {
                                setActive(item.id);
                                if (item.id === "explorer") {
                                    setShowPanel((prev) => !prev);
                                }
                            }}
                            className={`w-full flex items-center justify-center cursor-pointer transition-colors 
                                ${active === item.id ? "text-white border-l border-white" : "text-gray-400"} hover:text-white`}
                            title={item.label}
                        >
                            {item.icon}
                        </li>
                    ))}
                </ul>

                {/* Bottom icons */}
                <div className="flex flex-col items-center gap-6 text-gray-400">
                    <LuCircleUser size={20} className="hover:text-white cursor-pointer" />
                    <LuSettings size={20} className="hover:text-white cursor-pointer" />
                </div>
            </div>

            {/* ================= MIDDLE: Explorer Panel ================= */}
            <div
                className={`border-r border-white/10  overflow-hidden transition-all duration-300 ${showPanel ? "w-64" : "w-0"
                    }`}
            >
                {showPanel && (
                    <div className="p-3 text-sm text-gray-300">
                        <div className="flex flex-row items-center justify-between text-xs font-light">
                            EXPLORER
                            <HiDotsHorizontal />
                        </div>
                        <div className="w-full pt-2">
                            <div className="row gap-1 font-semibold">
                                <IoIosArrowDown />
                                UNIT-TESTING
                            </div>
                            <div className="mt-2">
                                {fileData.map((item) => (
                                    <FileItem key={item.name} item={item} depth={1} />
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>


            {/* RIGHT SIDE */}
            <div className="flex-1 flex flex-col">

                {/* TABS */}
                <div className="h-10 border-b border-white/10 flex items-center text-sm">
                    {tabs.map((tab) => (
                        <div
                            key={tab.id}
                            onClick={() => setActiveFile(tab.id)}
                            className={`px-3 h-full flex items-center gap-2 cursor-pointer border-r border-white/5
                ${activeFile === tab.id ? "bg-[#121314] text-white" : "text-gray-400"}`}
                        >
                            <span className={tab.color}>{tab.lang}</span>
                            {tab.name}
                            <LiaTimesSolid />
                        </div>
                    ))}
                </div>

                {/* EDITOR */}
                <CodeEditor fileId={activeFile} files={files} setFiles={setFiles} />

                {/* TERMINAL */}
                <Terminal files={files} />

            </div>
        </div>
    );
};

export default Layout;