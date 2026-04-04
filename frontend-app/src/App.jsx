import { useMemo, useState } from "react";
import "./App.css";

function App() {
  const liveLanguages = ["Python", "JavaScript"];

  const [sourceLanguage, setSourceLanguage] = useState("Python");
  const [targetLanguage, setTargetLanguage] = useState("JavaScript");
  const [inputCode, setInputCode] = useState("");
  const [translatedCode, setTranslatedCode] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const [history, setHistory] = useState([]);

  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

  const supportedCards = useMemo(
    () => [
      {
        title: "Python",
        status: "Live",
        description: "Input and output fully supported in the current prototype.",
      },
      {
        title: "JavaScript",
        status: "Live",
        description: "Input and output fully supported in the current prototype.",
      },
      {
        title: "Java",
        status: "Planned",
        description: "Visible in roadmap for future multi-language expansion.",
      },
      {
        title: "C++",
        status: "Planned",
        description: "Planned for future backend translation rules.",
      },
      {
        title: "Delphi",
        status: "Planned",
        description: "Important future language for niche and legacy workflows.",
      },
    ],
    []
  );

  const demoSample = `def check_number(n):
    if n % 2 == 0:
        print("Even")
    else:
        print("Odd")

check_number(7)`;

  const handleTranslate = async () => {
    setLoading(true);
    setErrorMessage("");
    setCopyMessage("");
    setTranslatedCode("");
    setExplanation("");

    try {
      const response = await fetch(`${API_BASE_URL}/translate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          source_lang: sourceLanguage,
          target_lang: targetLanguage,
          code: inputCode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Server error");
      }

      setTranslatedCode(data.translated_code || "");
      setExplanation(data.explanation || "");

      const historyItem = {
        id: Date.now(),
        sourceLanguage,
        targetLanguage,
        inputPreview: inputCode.trim().slice(0, 120) || "No input",
        outputPreview:
          (data.translated_code || "").trim().slice(0, 120) || "No output",
        timestamp: new Date().toLocaleString(),
      };

      setHistory((prev) => [historyItem, ...prev].slice(0, 8));
    } catch (error) {
      console.error("Translation error:", error);
      setErrorMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(translatedCode);
      setCopyMessage("Copied.");
      setTimeout(() => setCopyMessage(""), 1800);
    } catch {
      setCopyMessage("Copy failed.");
      setTimeout(() => setCopyMessage(""), 1800);
    }
  };

  const handleCopyExplanation = async () => {
    try {
      await navigator.clipboard.writeText(explanation);
      setCopyMessage("Explanation copied.");
      setTimeout(() => setCopyMessage(""), 1800);
    } catch {
      setCopyMessage("Copy failed.");
      setTimeout(() => setCopyMessage(""), 1800);
    }
  };

  const handleSwapLanguages = () => {
    const oldSource = sourceLanguage;
    const oldTarget = targetLanguage;
    const oldInput = inputCode;
    const oldOutput = translatedCode;

    setSourceLanguage(oldTarget);
    setTargetLanguage(oldSource);
    setInputCode(oldOutput);
    setTranslatedCode(oldInput);
    setExplanation("");
    setErrorMessage("");
    setCopyMessage("");
  };

  const loadDemoSample = () => {
    setSourceLanguage("Python");
    setTargetLanguage("JavaScript");
    setInputCode(demoSample);
    setTranslatedCode("");
    setExplanation("");
    setErrorMessage("");
    setCopyMessage("");
  };

  const clearWorkspace = () => {
    setInputCode("");
    setTranslatedCode("");
    setExplanation("");
    setErrorMessage("");
    setCopyMessage("");
  };

  return (
    <div className="page-shell">
      <div className="hero-card">
        <div className="hero-top-row">
          <div>
            <p className="eyebrow">Code Translation Prototype</p>
            <h1>CodeShift AI</h1>
            <p className="hero-subtext">
              Translate code between languages and understand what it does instantly.
              CodeShift AI helps developers move across syntax faster with clean output,
              readable explanations, and a demo-ready workflow.
            </p>
          </div>
          <div className="status-badge">AI Translation Live</div>
        </div>

        <div className="toolbar">
          <div className="selector-group">
            <label>Source Language</label>
            <select
              value={sourceLanguage}
              onChange={(e) => setSourceLanguage(e.target.value)}
            >
              {liveLanguages.map((language) => (
                <option key={`source-${language}`}>{language}</option>
              ))}
            </select>
          </div>

          <button className="swap-button" onClick={handleSwapLanguages}>
            Swap
          </button>

          <div className="selector-group">
            <label>Target Language</label>
            <select
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value)}
            >
              {liveLanguages.map((language) => (
                <option key={`target-${language}`}>{language}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="workspace-grid">
          <div className="editor-card">
            <div className="panel-header">
              <h3>Input Code</h3>
              <span>{sourceLanguage}</span>
            </div>
            <textarea
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder="Paste or type source code here..."
            />
          </div>

          <div className="editor-card">
            <div className="panel-header">
              <h3>Translated Output</h3>
              <span>{targetLanguage}</span>
            </div>
            <textarea
              value={translatedCode}
              readOnly
              placeholder="Translated code will appear here..."
            />
          </div>
        </div>

        <div className="editor-card explanation-card">
          <div className="panel-header">
            <h3>Explanation</h3>
            <span>AI</span>
          </div>

          <div className="explanation-box">
            {explanation ? (
              <pre>{explanation}</pre>
            ) : (
              <p className="placeholder-text">Explanation will appear here...</p>
            )}
          </div>
        </div>

        {errorMessage && <p className="error-text">{errorMessage}</p>}

        <div className="action-row">
          <button
            className="primary-button"
            onClick={handleTranslate}
            disabled={loading || !inputCode.trim()}
          >
            {loading ? "Translating..." : "Translate"}
          </button>

          <button
            className="secondary-button"
            onClick={handleCopy}
            disabled={!translatedCode}
          >
            Copy Output
          </button>

          <button
            className="secondary-button"
            onClick={handleCopyExplanation}
            disabled={!explanation}
          >
            Copy Explanation
          </button>

          <button className="secondary-button" onClick={loadDemoSample}>
            Demo Sample
          </button>

          <button className="secondary-button" onClick={clearWorkspace}>
            Clear
          </button>

          {copyMessage && <span className="copy-message">{copyMessage}</span>}
        </div>
      </div>

      <div className="bottom-grid">
        <div className="panel-card">
          <div className="panel-title-row">
            <h2>Recent Activity</h2>
            <span className="mini-tag">{history.length} items</span>
          </div>

          {history.length === 0 ? (
            <p className="empty-text">
              No translations yet. Run a translation to populate history.
            </p>
          ) : (
            <div className="history-list">
              {history.map((item) => (
                <div className="history-item" key={item.id}>
                  <div className="history-top">
                    <strong>
                      {item.sourceLanguage} → {item.targetLanguage}
                    </strong>
                    <span>{item.timestamp}</span>
                  </div>
                  <p>
                    <span>Input:</span> {item.inputPreview}
                  </p>
                  <p>
                    <span>Output:</span> {item.outputPreview}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel-card">
          <div className="panel-title-row">
            <h2>Supported Languages</h2>
            <span className="mini-tag">Roadmap View</span>
          </div>

          <div className="language-cards">
            {supportedCards.map((card) => (
              <div className="language-card" key={card.title}>
                <div className="language-card-top">
                  <h3>{card.title}</h3>
                  <span className={card.status === "Live" ? "live-pill" : "planned-pill"}>
                    {card.status}
                  </span>
                </div>
                <p>{card.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;