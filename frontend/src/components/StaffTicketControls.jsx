import { useEffect, useState } from "react";
import {
  assignTicket,
  getAgents,
  getAIPriority,
  getAISummary,
  updateTicket,
} from "../services/ticketService";
import "../styles/agent/StaffTicket.css";

const ALL_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
const AGENT_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

function StaffTicketControls({ ticket, role, onChange }) {
  const canAssign = role === "MANAGER" || role === "ADMIN";

  // Agents resolve tickets; managers review and close them.
  let statuses = role === "AGENT" ? AGENT_STATUSES : ALL_STATUSES;
  if (!statuses.includes(ticket.status)) statuses = [...statuses, ticket.status];
  const locked = role === "AGENT" && ticket.status === "CLOSED";

  const [agents, setAgents] = useState([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [suggestion, setSuggestion] = useState(null);

  useEffect(() => {
    if (!canAssign) return;
    getAgents().then(setAgents).catch(() => setAgents([]));
  }, [canAssign]);

  async function run(name, action) {
    setBusy(name);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setBusy("");
    }
  }

  function changeStatus(value) {
    if (
      value === "RESOLVED" &&
      !window.confirm("Mark this ticket as resolved?\nThe customer and managers will be notified.")
    ) {
      return;
    }
    run("status", async () => {
      onChange(await updateTicket(ticket.id, { status: value }));
    });
  }

  const changePriority = (value) =>
    run("priority", async () => {
      onChange(await updateTicket(ticket.id, { priority: value }));
    });

  const handleAssign = (agentId) =>
    run("assign", async () => {
      onChange(await assignTicket(ticket.id, Number(agentId)));
    });

  const handleSummary = () =>
    run("summary", async () => {
      const result = await getAISummary(ticket.id);
      onChange({ ...ticket, ai_summary: result.summary });
    });

  const handleSuggestPriority = () =>
    run("suggest", async () => {
      const result = await getAIPriority(ticket.id);
      setSuggestion({ priority: result.suggested_priority, reason: result.reason });
      onChange({ ...ticket, ai_suggested_priority: result.suggested_priority });
    });

  const applySuggestion = () =>
    run("apply", async () => {
      onChange(await updateTicket(ticket.id, { priority: suggestion.priority }));
      setSuggestion(null);
    });

  return (
    <>
      <section className="tw-card">
        <h3>Actions</h3>

        <label className="sc-field">
          Status
          <select
            value={ticket.status}
            disabled={busy === "status" || locked}
            onChange={(e) => changeStatus(e.target.value)}
          >
            {statuses.map((s) => (
              <option key={s} value={s}>{s.replace("_", " ")}</option>
            ))}
          </select>
        </label>

        <label className="sc-field">
          Priority
          <select
            value={ticket.priority}
            disabled={busy === "priority"}
            onChange={(e) => changePriority(e.target.value)}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>

        {canAssign && (
          <label className="sc-field">
            Assigned agent
            <select
              value={ticket.assigned_agent || ""}
              disabled={busy === "assign"}
              onChange={(e) => e.target.value && handleAssign(e.target.value)}
            >
              <option value="">Select an agent...</option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.username} ({agent.active_tickets} active)
                </option>
              ))}
            </select>
          </label>
        )}

        {locked && (
          <p className="sc-hint">This ticket is closed. Only a manager can change it.</p>
        )}
        {error && <p className="tw-error">{error}</p>}
      </section>

      <section className="tw-card">
        <h3>AI assistant</h3>

        <div className="sc-ai-buttons">
          <button type="button" onClick={handleSummary} disabled={busy === "summary"}>
            {busy === "summary" ? "Summarizing..." : "✦ Summarize"}
          </button>
          <button type="button" onClick={handleSuggestPriority} disabled={busy === "suggest"}>
            {busy === "suggest" ? "Thinking..." : "✦ Suggest priority"}
          </button>
        </div>

        {ticket.ai_summary && (
          <div className="sc-ai-box">
            <strong>Summary</strong>
            <p>{ticket.ai_summary}</p>
          </div>
        )}

        {suggestion && (
          <div className="sc-ai-box">
            <strong>Suggested priority: {suggestion.priority}</strong>
            <p>{suggestion.reason}</p>
            {suggestion.priority !== ticket.priority ? (
              <button type="button" onClick={applySuggestion} disabled={busy === "apply"}>
                {busy === "apply" ? "Applying..." : `Apply ${suggestion.priority}`}
              </button>
            ) : (
              <p className="sc-hint">The ticket already has this priority.</p>
            )}
          </div>
        )}
      </section>
    </>
  );
}

export default StaffTicketControls;