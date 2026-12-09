import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "../../styles/agent/StaffTicket.css";
import { getTicket } from "../../services/ticketService";
import { DASHBOARD } from "../../services/authService";
import TicketThread from "../../components/TicketThread";
import StaffTicketControls from "../../components/StaffTicketControls";

const fmt = (value) => (value ? new Date(value).toLocaleString() : "-");

function StaffTicketPage() {
  const { id } = useParams();
  const role = localStorage.getItem("user_role");

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    getTicket(id)
      .then(setTicket)
      .catch((err) => setError(err.message || "Unable to load the ticket."))
      .finally(() => setLoading(false));
  }, [id]);

  const canReply = ticket && !["RESOLVED", "CLOSED"].includes(ticket.status);

  return (
    <div className="tw-page">

      {loading && <p className="tw-muted">Loading ticket...</p>}
      {error && <p className="tw-error">{error}</p>}

      {!loading && !error && ticket && (
        <>
          <header className="tw-header">
            <h1>{ticket.title}</h1>
            <div className="tw-badges">
              <span className={`tw-badge tw-status-${ticket.status}`}>
                {ticket.status.replace("_", " ")}
              </span>
              <span className={`tw-badge tw-priority-${ticket.priority}`}>
                {ticket.priority}
              </span>
              <span className="tw-sub">
                {ticket.customer_name} · opened {fmt(ticket.created_at)}
              </span>
            </div>
          </header>

          <div className="tw-grid">
            <div className="tw-main">
              <section className="tw-card">
                <h3>Request</h3>
                <p className="tw-description">{ticket.description}</p>
              </section>

              <TicketThread
                ticketId={ticket.id}
                canReply={canReply}
                canSuggest
              />
            </div>

            <aside className="tw-side">
              <StaffTicketControls
                ticket={ticket}
                role={role}
                onChange={setTicket}
              />

              <section className="tw-card">
                <h3>Details</h3>
                <dl className="tw-details">
                  <dt>Customer</dt>
                  <dd>{ticket.customer_name}</dd>
                  <dt>Assigned agent</dt>
                  <dd>{ticket.assigned_agent_name || "Not assigned"}</dd>
                  <dt>Created</dt>
                  <dd>{fmt(ticket.created_at)}</dd>
                  <dt>Last updated</dt>
                  <dd>{fmt(ticket.updated_at)}</dd>
                </dl>
              </section>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}

export default StaffTicketPage;