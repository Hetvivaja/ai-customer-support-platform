import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import "../../styles/knowledge/Knowledge.css";
import { getArticles } from "../../services/knowledgeService";

function FAQ() {
  const [params] = useSearchParams();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [openId, setOpenId] = useState(Number(params.get("article")) || null);

  useEffect(() => {
    getArticles()
      .then(setArticles)
      .catch((err) => setError(err.message || "Unable to load help articles."))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => [...new Set(articles.map((a) => a.category).filter(Boolean))].sort(),
    [articles]
  );

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (category !== "ALL" && a.category !== category) return false;
      if (!term) return true;
      return (
        a.title.toLowerCase().includes(term) ||
        a.content.toLowerCase().includes(term)
      );
    });
  }, [articles, search, category]);

  return (
    <div className="kb-page">
      <header className="kb-header">
        <h1>Help Center</h1>
        <p>Find quick answers before contacting support.</p>
      </header>

      <input
        type="text"
        className="kb-search"
        placeholder="Search help articles..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {categories.length > 0 && (
        <div className="kb-chips">
          {["ALL", ...categories].map((c) => (
            <button
              key={c}
              className={`kb-chip ${category === c ? "kb-chip-active" : ""}`}
              onClick={() => setCategory(c)}
            >
              {c === "ALL" ? "All" : c}
            </button>
          ))}
        </div>
      )}

      {error && <p className="kb-error">{error}</p>}
      {loading && <p className="kb-muted">Loading articles...</p>}

      {!loading && !error && visible.length === 0 && (
        <p className="kb-muted">
          {articles.length === 0
            ? "No help articles have been published yet."
            : "No articles match your search."}
        </p>
      )}

      <div className="kb-list">
        {visible.map((article) => {
          const open = openId === article.id;
          return (
            <article className="kb-item" key={article.id}>
              <button
                className="kb-question"
                onClick={() => setOpenId(open ? null : article.id)}
                aria-expanded={open}
              >
                <span>
                  <strong>{article.title}</strong>
                  {article.category && <small>{article.category}</small>}
                </span>
                <span className="kb-toggle">{open ? "−" : "+"}</span>
              </button>
              {open && <div className="kb-answer">{article.content}</div>}
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default FAQ;