import { useEffect, useState } from "react";
import "../../styles/knowledge/Knowledge.css";
import {
  createArticle,
  deleteArticle,
  getArticles,
  updateArticle,
} from "../../services/knowledgeService";

const EMPTY = { title: "", category: "", content: "", is_published: true };

function KnowledgeManager() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(null); // null | "new" | article id
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    getArticles()
      .then(setArticles)
      .catch((err) => setError(err.message || "Unable to load articles."))
      .finally(() => setLoading(false));
  }, []);

  function startNew() {
    setForm(EMPTY);
    setFormError("");
    setEditing("new");
  }

  function startEdit(article) {
    setForm({
      title: article.title,
      category: article.category || "",
      content: article.content,
      is_published: article.is_published,
    });
    setFormError("");
    setEditing(article.id);
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setFormError("");

    try {
      if (editing === "new") {
        const created = await createArticle(form);
        setArticles((prev) => [created, ...prev]);
      } else {
        const updated = await updateArticle(editing, form);
        setArticles((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      }
      setEditing(null);
    } catch (err) {
      setFormError(err.message || "Could not save the article.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(article) {
    if (!window.confirm(`Delete "${article.title}"?`)) return;
    setError("");

    try {
      await deleteArticle(article.id);
      setArticles((prev) => prev.filter((a) => a.id !== article.id));
    } catch (err) {
      setError(err.message || "Could not delete the article.");
    }
  }

  const setField = (name) => (e) =>
    setForm((prev) => ({ ...prev, [name]: e.target.value }));

  return (
    <div className="kb-page">
      <header className="kb-header kb-header-row">
        <div>
          <h1>Knowledge base</h1>
          <p>The AI assistant and the Help Center answer from these articles.</p>
        </div>
        {editing === null && (
          <button className="kb-btn kb-btn-primary" onClick={startNew}>
            + New article
          </button>
        )}
      </header>

      {editing !== null && (
        <form className="kb-panel" onSubmit={save}>
          <h3>{editing === "new" ? "New article" : "Edit article"}</h3>

          <label>
            Title
            <input
              type="text"
              value={form.title}
              onChange={setField("title")}
              maxLength={200}
              required
            />
          </label>

          <label>
            Category (optional)
            <input
              type="text"
              value={form.category}
              onChange={setField("category")}
              maxLength={60}
              placeholder="Example: Account, Billing"
            />
          </label>

          <label>
            Content
            <textarea
              rows={8}
              value={form.content}
              onChange={setField("content")}
              maxLength={10000}
              required
            />
          </label>

          <label className="kb-check">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, is_published: e.target.checked }))
              }
            />
            Published (visible to customers and used by the AI)
          </label>

          {formError && <p className="kb-error">{formError}</p>}

          <div className="kb-form-actions">
            <button className="kb-btn kb-btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save article"}
            </button>
            <button
              className="kb-btn kb-btn-outline"
              type="button"
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && <p className="kb-error">{error}</p>}
      {loading && <p className="kb-muted">Loading articles...</p>}

      {!loading && articles.length === 0 && (
        <p className="kb-muted">
          No articles yet. Add the first one so the AI can answer company questions.
        </p>
      )}

      <div className="kb-panel kb-manage-list">
        {articles.map((article) => (
          <div className="kb-manage-row" key={article.id}>
            <div className="kb-manage-main">
              <strong>{article.title}</strong>
              <small>
                {article.category || "No category"} · Updated{" "}
                {new Date(article.updated_at).toLocaleDateString()}
              </small>
            </div>

            <span
              className={`kb-badge ${article.is_published ? "kb-live" : "kb-draft"}`}
            >
              {article.is_published ? "Published" : "Draft"}
            </span>

            <button
              className="kb-btn kb-btn-outline"
              onClick={() => startEdit(article)}
            >
              Edit
            </button>
            <button
              className="kb-btn kb-btn-danger"
              onClick={() => remove(article)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default KnowledgeManager;