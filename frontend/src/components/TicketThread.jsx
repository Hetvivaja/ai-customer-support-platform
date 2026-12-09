import { useEffect, useRef, useState } from "react";
import { getMessages, sendSupportMessage } from "../services/chatService";
import { getStoredUser } from "../services/authService";
import { getAIReply } from "../services/ticketService";
import "../styles/ticket/TicketPanel.css";

const REFRESH_MS = 15000;

function TicketThread({ ticketId, canReply, canSuggest }) {
  const me = getStoredUser();
  const listRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [drafted, setDrafted] = useState(false);

  useEffect(() => {
    let active = true;

    async function load(showSpinner) {
      try {
        const data = await getMessages(ticketId, "SUPPORT");
        if (active) {
          setMessages(data);
          setError("");
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active && showSpinner) setLoading(false);
      }
    }

    setLoading(true);
    load(true);
    const timer = setInterval(() => load(false), REFRESH_MS);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [ticketId]);

  // Keep the newest message in view (scrolls the list, not the page).
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages.length]);

  async function suggestReply() {
    if (suggesting) return;
    if (
      text.trim() &&
      !window.confirm("Replace what you have typed with an AI draft?")
    ) {
      return;
    }

    setSuggesting(true);
    setError("");

    try {
      const data = await getAIReply(ticketId);
      setText(data.reply);
      setDrafted(true);
    } catch (err) {
      setError(err.message || "Could not create a draft.");
    } finally {
      setSuggesting(false);
    }
  }

  async function handleSend(event) {
    event.preventDefault();
    const content = text.trim();
    if (!content || sending) return;

    setSending(true);
    setError("");

    try {
      const message = await sendSupportMessage(ticketId, content);
      setMessages((previous) => [...previous, message]);
      setText("");
      setDrafted(false);
    } catch (err) {
      setError(err.message || "Could not send the message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="ticket-panel">
      <h3>Conversation</h3>

      <div className="ticket-thread" ref={listRef}>
        {loading && <p className="ticket-muted">Loading messages...</p>}

        {!loading && messages.length === 0 && (
          <p className="ticket-muted">No messages yet.</p>
        )}

        {messages.map((message) => {
          const mine = message.sender === me?.id;
          return (
            <div
              key={message.id}
              className={`ticket-bubble ${mine ? "ticket-bubble-mine" : ""}`}
            >
              <strong>{mine ? "You" : message.sender_name}</strong>
              <p>{message.content}</p>
              <small>{new Date(message.created_at).toLocaleString()}</small>
            </div>
          );
        })}
      </div>

      {error && <p className="ticket-error">{error}</p>}

      {canReply ? (
        <form className="ticket-reply-form" onSubmit={handleSend}>
          {canSuggest && (
            <div className="ticket-suggest-row">
              <button
                type="button"
                className="ticket-suggest"
                onClick={suggestReply}
                disabled={suggesting || sending}
              >
                {suggesting ? "Writing draft..." : "✦ Suggest reply"}
              </button>
              {drafted && (
                <small>AI draft: review and edit before sending.</small>
              )}
            </div>
          )}

          <div className="ticket-reply">
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Write a message..."
              rows={canSuggest ? 5 : 2}
              disabled={sending || suggesting}
            />
            <button
              type="submit"
              disabled={sending || suggesting || !text.trim()}
            >
              {sending ? "Sending..." : "Send"}
            </button>
          </div>
        </form>
      ) : (
        <p className="ticket-muted">
          This request is resolved or closed, so new messages are turned off.
        </p>
      )}
    </section>
  );
}

export default TicketThread;