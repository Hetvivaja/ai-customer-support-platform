import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/agent/AgentDashboard.css";
import { getTickets, updateTicket } from "../../services/ticketService";

const TABS = [
  { key: "ACTIVE", label: "Active" },
  { key: "RESOLVED", label: "Resolved" },
  { key: "ALL", label: "All" },
];

// The one next step an agent can take on each status
const NEXT_STEP = {
  OPEN: { status: "IN_PROGRESS", label: "Start work" },
  IN_PROGRESS: { status: "RESOLVED", label: "Mark resolved" },
};

const PRIORITY_RANK = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

function AgentDashboard() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("ACTIVE");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    getTickets()
      .then(setTickets)
      .catch((err) => setError(err.message || "Unable to load your tickets."))
      .finally(() => setLoading(false));
  }, []);

  const count = (status) => tickets.filter((t) => t.status === status).length;
  const isActive = (t) => ["OPEN", "IN_PROGRESS"].includes(t.status);

  const visible = useMemo(() => {
    let list = tickets;
    if (tab === "ACTIVE") list = tickets.filter(isActive);
    if (tab === "RESOLVED") list = tickets.filter((t) => t.status === "RESOLVED");

    // Most urgent first, then newest first
    return [...list].sort(
      (a, b) =>
        PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
        new Date(b.created_at) - new Date(a.created_at)
    );
  }, [tickets, tab]);

  const tabCount = (key) =>
    key === "ACTIVE"
      ? tickets.filter(isActive).length
      : key === "RESOLVED"
      ? count("RESOLVED")
      : tickets.length;

  async function advance(ticket) {
    const step = NEXT_STEP[ticket.status];
    if (!step) return;

    if (
      step.status === "RESOLVED" &&
      !window.confirm(
        `Mark "${ticket.title}" as resolved?\nThe customer and your manager will be notified.`
      )
    ) {
      return;
    }

    setBusyId(ticket.id);
    setError("");

    try {
      const updated = await updateTicket(ticket.id, { status: step.status });
      setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(err.message || "Could not update the ticket.");
    } finally {
      setBusyId(null);
    }
  }

  const show = (value) => (loading ? "..." : value);
  const emptyText = {
    ACTIVE: "No active tickets. You're all caught up.",
    RESOLVED: "You have not resolved any tickets yet.",
    ALL: "No tickets are assigned to you yet.",
  }[tab];

  return (
    <div className="ag-page">
      <header className="ag-header">
        <h1>My tickets</h1>
        <p>Work through your assigned requests, most urgent first.</p>
      </header>

      <section className="ag-cards">
        <div className="ag-card">
          <p>Total assigned</p>
          <h2>{show(tickets.length)}</h2>
        </div>
        <div className="ag-card">
          <p>Open</p>
          <h2>{show(count("OPEN"))}</h2>
        </div>
        <div className="ag-card">
          <p>In progress</p>
          <h2>{show(count("IN_PROGRESS"))}</h2>
        </div>
        <div className="ag-card">
          <p>Resolved</p>
          <h2>{show(count("RESOLVED"))}</h2>
        </div>
      </section>

      <section className="ag-panel">
        <div className="ag-tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`ag-tab ${tab === t.key ? "ag-tab-active" : ""}`}
              onClick={() => setTab(t.key)}
            >
              {t.label} <span>{tabCount(t.key)}</span>
            </button>
          ))}
        </div>

        {error && <p className="ag-error">{error}</p>}
        {loading && <p className="ag-empty">Loading tickets...</p>}
        {!loading && !error && visible.length === 0 && (
          <p className="ag-empty">{emptyText}</p>
        )}

        {visible.map((ticket) => {
          const step = NEXT_STEP[ticket.status];
          return (
            <div className="ag-row" key={ticket.id}>
              <div
                className="ag-row-main"
                onClick={() => navigate(`/tickets/${ticket.id}`)}
              >
                <strong>{ticket.title}</strong>
                <small>
                  {ticket.customer_name} ·{" "}
                  {new Date(ticket.created_at).toLocaleDateString()}
                </small>
              </div>

              <span className={`ag-badge ag-priority-${ticket.priority}`}>
                {ticket.priority}
              </span>
              <span className={`ag-badge ag-status-${ticket.status}`}>
                {ticket.status.replace("_", " ")}
              </span>

              <div className="ag-actions">
                <button
                  className="ag-btn ag-btn-outline"
                  onClick={() => navigate(`/tickets/${ticket.id}`)}
                >
                  Open
                </button>

                {step && (
                  <button
                    className="ag-btn ag-btn-primary"
                    disabled={busyId === ticket.id}
                    onClick={() => advance(ticket)}
                  >
                    {busyId === ticket.id ? "Saving..." : step.label}
                  </button>
                )}

                {ticket.status === "RESOLVED" && (
                  <span className="ag-hint">Awaiting manager review</span>
                )}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
export default AgentDashboard;