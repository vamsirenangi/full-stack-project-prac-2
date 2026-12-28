import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createTicket, getCategories } from "../api/service";
import { errorMessage } from "../api/client";
import { Heading, ErrorMessage, Loading, label } from "../components/Shared";

export default function NewTicket() {
  const nav = useNavigate();
  const [categories, setCategories] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category_id: "",
    priority: "medium",
  });
  useEffect(() => {
    let live = true;
    getCategories()
      .then((v) => {
        if (live) setCategories(v);
      })
      .catch((e) => {
        if (live) setError(errorMessage(e));
      });
    return () => {
      live = false;
    };
  }, []);
  const change = (e) => {
    const { name, value } = e.target;
    setForm((old) => ({ ...old, [name]: value }));
  };
  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const t = await createTicket({
        ...form,
        category_id: Number(form.category_id),
      });
      nav("/tickets/" + t.id);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <Link to="/tickets" className="text-link">
        ← Ticket queue
      </Link>
      <Heading
        title="New support ticket"
        subtitle="Describe the issue and select the appropriate category."
      />
      <ErrorMessage message={error} />
      {!categories ? (
        error ? null : (
          <Loading />
        )
      ) : (
        <form className="panel form" onSubmit={submit}>
          <label>
            Title
            <input
              name="title"
              value={form.title}
              onChange={change}
              required
              minLength={5}
              maxLength={160}
            />
          </label>
          <label>
            Description
            <textarea
              name="description"
              rows={5}
              value={form.description}
              onChange={change}
              required
              minLength={10}
              maxLength={4000}
            />
          </label>
          <div className="form-grid">
            <label>
              Category
              <select
                name="category_id"
                value={form.category_id}
                onChange={change}
                required
              >
                <option value="">Choose category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Priority
              <select name="priority" value={form.priority} onChange={change}>
                {["low", "medium", "high", "urgent"].map((p) => (
                  <option key={p} value={p}>
                    {label(p)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="actions">
            <Link className="button secondary" to="/tickets">
              Cancel
            </Link>
            <button disabled={saving}>
              {saving ? "Creating…" : "Create ticket"}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
