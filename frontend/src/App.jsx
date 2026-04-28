import { useState } from "react";
import "./App.css";

function FlashCard({ card, index, total }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="card-scene" onClick={() => setFlipped(!flipped)}>
      <div className={`card-body ${flipped ? "flipped" : ""}`}>
        <div className="card-face card-front">
          <span className="card-label">QUESTION</span>
          <p>{card.question}</p>
          <span className="card-counter">{index + 1} / {total}</span>
        </div>
        <div className="card-face card-back">
          <span className="card-label">ANSWER</span>
          <p>{card.answer}</p>
          <span className="card-counter">{index + 1} / {total}</span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [text, setText] = useState("");
  const [numCards, setNumCards] = useState(8);
  const [flashcards, setFlashcards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [view, setView] = useState("input"); // input | study

  const generate = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://localhost:8000/generate-flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, num_cards: numCards }),
      });
      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      setFlashcards(data.flashcards);
      setCurrentIndex(0);
      setView("study");
    } catch (e) {
      setError("Something went wrong. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const prev = () => setCurrentIndex((i) => Math.max(0, i - 1));
  const next = () => setCurrentIndex((i) => Math.min(flashcards.length - 1, i + 1));

  return (
    <div className="app">
      <header className="header">
        <div className="logo">⚡ FlashAI</div>
        {view === "study" && (
          <button className="btn-ghost" onClick={() => setView("input")}>
            ← New Session
          </button>
        )}
      </header>

      {view === "input" && (
        <main className="input-view">
          <div className="hero">
            <h1>Turn your notes into<br /><span className="accent">flashcards.</span></h1>
            <p className="subtitle">Paste any text — lecture notes, book summaries, anything — and AI will generate flashcards for you instantly.</p>
          </div>

          <div className="form-card">
            <textarea
              className="textarea"
              placeholder="Paste your notes or any text here..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={10}
            />
            <div className="form-footer">
              <div className="num-control">
                <label>Flashcards</label>
                <div className="num-buttons">
                  {[5, 8, 10, 15].map((n) => (
                    <button
                      key={n}
                      className={`num-btn ${numCards === n ? "active" : ""}`}
                      onClick={() => setNumCards(n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <button
                className="btn-generate"
                onClick={generate}
                disabled={loading || !text.trim()}
              >
                {loading ? (
                  <span className="spinner-row"><span className="spinner" /> Generating...</span>
                ) : (
                  "Generate ⚡"
                )}
              </button>
            </div>
            {error && <p className="error">{error}</p>}
          </div>
        </main>
      )}

      {view === "study" && flashcards.length > 0 && (
        <main className="study-view">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${((currentIndex + 1) / flashcards.length) * 100}%` }}
            />
          </div>

          <FlashCard
            card={flashcards[currentIndex]}
            index={currentIndex}
            total={flashcards.length}
          />

          <p className="flip-hint">Click the card to flip it</p>

          <div className="nav-buttons">
            <button className="nav-btn" onClick={prev} disabled={currentIndex === 0}>
              ← Prev
            </button>
            <div className="dots">
              {flashcards.map((_, i) => (
                <span
                  key={i}
                  className={`dot ${i === currentIndex ? "active" : ""}`}
                  onClick={() => setCurrentIndex(i)}
                />
              ))}
            </div>
            <button className="nav-btn" onClick={next} disabled={currentIndex === flashcards.length - 1}>
              Next →
            </button>
          </div>

          <div className="all-cards">
            <h3>All Cards</h3>
            <div className="cards-grid">
              {flashcards.map((card, i) => (
                <div
                  key={i}
                  className={`mini-card ${i === currentIndex ? "active" : ""}`}
                  onClick={() => setCurrentIndex(i)}
                >
                  <span className="mini-num">{i + 1}</span>
                  <p>{card.question}</p>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
