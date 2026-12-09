import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../../styles/customer/TicketDetails.css";
import { getTicket } from "../../services/ticketService";
import TicketThread from "../../components/TicketThread";
import StaffTicketControls from "../../components/StaffTicketControls";

function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const role = localStorage.getItem("user_role");
  const isStaff = ["AGENT", "MANAGER", "ADMIN"].includes(role);

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    getTicket(id)
      .then(setTicket)
      .catch((err) => setError(err.message || "Something went wrong."))
      .finally(() => setLoading(false));
  }, [id]);

  const canReply = ticket && !["RESOLVED", "CLOSED"].includes(ticket.status);

  const date = (value) =>
    value ? new Date(value).toLocaleString() : "Not available";

  return (
    <div className="ticket-details-page">
      <h1>Ticket Details</h1>

      {loading && <p>Loading ticket details...</p>}
      {error && <p className="ticket-details-error">{error}</p>}

      {!loading && !error && ticket && (
        <>
          <div className="ticket-details-card">
            <h2>{ticket.title}</h2>

            <div className="ticket-details-field">
              <strong>Description</strong>
              <p>{ticket.description}</p>
            </div>

            <div className="ticket-details-field">
              <strong>Status</strong>
              <p>{ticket.status?.replaceAll("_", " ")}</p>
            </div>

            <div className="ticket-details-field">
              <strong>Priority</strong>
              <p>{ticket.priority}</p>
            </div>

            <div className="ticket-details-field">
              <strong>Customer</strong>
              <p>{ticket.customer_name}</p>
            </div>

            <div className="ticket-details-field">
              <strong>Assigned agent</strong>
              <p>{ticket.assigned_agent_name || "Not assigned yet"}</p>
            </div>

            <div className="ticket-details-field">
              <strong>Created At</strong>
              <p>{date(ticket.created_at)}</p>
            </div>

            <div className="ticket-details-field">
              <strong>Last Updated</strong>
              <p>{date(ticket.updated_at)}</p>
            </div>

            {role === "CUSTOMER" && canReply && (
              <button
                className="ticket-details-back"
                onClick={() => navigate(`/ai-chat?ticketId=${ticket.id}`)}
              >
                ✦ Ask AI about this ticket
              </button>
            )}
          </div>

          {isStaff && (
            <StaffTicketControls
              ticket={ticket}
              role={role}
              onChange={setTicket}
            />
          )}

          <TicketThread
            ticketId={ticket.id}
            canReply={canReply}
            canSuggest={isStaff}
          />
        </>
      )}
    </div>
  );
}

export default TicketDetails;