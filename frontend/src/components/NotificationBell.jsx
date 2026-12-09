import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/components/NotificationBell.css";
import {
  getNotifications,
  markAllRead,
  markRead,
} from "../services/notificationService";

const POLL_MS = 15000;

function timeAgo(value) {
  const seconds = Math.max(0, (Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  return new Date(value).toLocaleDateString();
}

function NotificationBell() {
  const navigate = useNavigate();
  const rootRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState([]);

  const load = useCallback(async () => {
    try {
      const data = await getNotifications();
      setUnread(data.unread);
      setItems(data.results);
    } catch {
      /* the bell fails quietly; the next poll tries again */
    }
  }, []);

  // Load now, then every 30 seconds while the tab is visible.
  useEffect(() => {
    load();
    const timer = setInterval(() => {
      if (!document.hidden) load();
    }, POLL_MS);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  // Close when clicking outside or pressing Escape.
  useEffect(() => {
    if (!open) return;

    const onClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);

    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggle() {
    if (!open) load(); // fresh list every time it opens
    setOpen((v) => !v);
  }

  async function openItem(item) {
    setOpen(false);

    if (!item.is_read) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
      );
      setUnread((count) => Math.max(0, count - 1));
      markRead(item.id).catch(() => {});
    }

    if (item.ticket) navigate(`/tickets/${item.ticket}`);
  }

  async function readAll() {
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnread(0);
    markAllRead().catch(() => {});
  }

  return (
    <div className="nb-root" ref={rootRef}>
      <button
        type="button"
        className="nb-button"
        onClick={toggle}
        title="Notifications"
        aria-label={`Notifications, ${unread} unread`}
        aria-expanded={open}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" strokeWidth="1.9"
             strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
        {unread > 0 && (
          <span className="nb-badge">{unread > 9 ? "9+" : unread}</span>
        )}
      </button>

      {open && (
        <div className="nb-dropdown">
          <div className="nb-head">
            <strong>Notifications</strong>
            {unread > 0 && (
              <button type="button" onClick={readAll}>Mark all as read</button>
            )}
          </div>

          <div className="nb-list">
            {items.length === 0 && (
              <p className="nb-empty">You're all caught up.</p>
            )}

            {items.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`nb-item ${item.is_read ? "" : "nb-unread"}`}
                onClick={() => openItem(item)}
              >
                <span className="nb-text">{item.message}</span>
                <small>{timeAgo(item.created_at)}</small>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
export default NotificationBell;