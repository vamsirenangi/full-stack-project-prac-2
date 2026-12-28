import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getTicket,
  getComments,
  getAgents,
  updateTicket,
  addComment,
} from "../api/service";
import { errorMessage } from "../api/client";
import { useAuth } from "../Auth";
import {
  Heading,
  Badge,
  Loading,
  ErrorMessage,
  label,
  dateText,
} from "../components/Shared";

const transitions = {
  open: ["in_progress"],
  in_progress: ["open", "resolved"],
  resolved: ["in_progress", "closed"],
  closed: [],
};
export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const staff = user.role !== "requester";
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(null);
  function show(t) {
    setTicket(t);
    setForm({
      status: t.status,
      priority: t.priority,
      assignee_id: t.assignee?.id || "",
    });
  }
  useEffect(() => {
    let live = true;
    setTicket(null);
    setLoadError("");
    Promise.all([
      getTicket(id),
      getComments(id),
      staff ? getAgents() : Promise.resolve([]),
    ])
      .then(([t, c, a]) => {
        if (live) {
          show(t);
          setComments(c);
          setAgents(a);
        }
      })
      .catch((e) => {
        if (live) setLoadError(errorMessage(e));
      });
    return () => {
      live = false;
    };
  }, [id, staff]);
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const t = await updateTicket(id, {
        ...form,
        assignee_id: form.assignee_id ? Number(form.assignee_id) : null,
      });
      show(t);
      setNotice("Ticket updated.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  async function comment(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const c = await addComment(id, draft);
      setComments((old) => [...old, c]);
      setDraft("");
      setNotice("Comment added.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  if (loadError)
    return (
      <>
        <Link to="/tickets" className="text-link">
          ← Ticket queue
        </Link>
        <ErrorMessage message={loadError} />
      </>
    );
  if (!ticket) return <Loading />;
  return (
    <>
      <Link to="/tickets" className="text-link">
        ← Ticket queue
      </Link>
      <Heading
        title={"#" + ticket.id + " " + ticket.title}
        subtitle={
          ticket.category.name + " · Created " + dateText(ticket.created_at)
        }
        action={<Badge value={ticket.status} />}
      />
      <ErrorMessage message={error} />
      {notice && (
        <p role="status" className="notice">
          {notice}
        </p>
      )}
      <div className="detail-grid">
        <div>
          <section className="panel section">
            <h2>Description</h2>
            <p className="description">{ticket.description}</p>
            <div className="metadata">
              <span>
                Requester<strong>{ticket.requester.name}</strong>
              </span>
              <span>
                Priority
                <strong>
                  <Badge value={ticket.priority} />
                </strong>
              </span>
              <span>
                Assignee<strong>{ticket.assignee?.name || "Unassigned"}</strong>
              </span>
            </div>
          </section>
          <section className="panel section">
            <h2>Conversation</h2>
            {comments.length ? (
              comments.map((c) => (
                <article className="comment" key={c.id}>
                  <strong>{c.author.name}</strong>
                  <small>{dateText(c.created_at)}</small>
                  <p>{c.body}</p>
                </article>
              ))
            ) : (
              <p className="muted">No comments yet.</p>
            )}
            {ticket.status !== "closed" && (
              <form onSubmit={comment}>
                <label>
                  Add comment
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    rows={3}
                    maxLength={2000}
                    required
                  />
                </label>
                <button disabled={busy}>Post comment</button>
              </form>
            )}
          </section>
        </div>
        {staff && (
          <section className="panel section">
            <h2>Ticket management</h2>
            <form onSubmit={save}>
              <label>
                Status
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((old) => ({ ...old, status: e.target.value }))
                  }
                >
                  {[ticket.status, ...transitions[ticket.status]].map((s) => (
                    <option key={s} value={s}>
                      {label(s)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Priority
                <select
                  value={form.priority}
                  onChange={(e) =>
                    setForm((old) => ({ ...old, priority: e.target.value }))
                  }
                >
                  {["low", "medium", "high", "urgent"].map((s) => (
                    <option key={s} value={s}>
                      {label(s)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Assignee
                <select
                  value={form.assignee_id}
                  onChange={(e) =>
                    setForm((old) => ({ ...old, assignee_id: e.target.value }))
                  }
                >
                  <option value="">Unassigned</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </label>
              <button disabled={busy}>Save changes</button>
            </form>
          </section>
        )}
      </div>
    </>
  );
}
