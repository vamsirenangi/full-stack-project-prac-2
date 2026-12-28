import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getTickets, getCategories } from "../api/service";
import { errorMessage } from "../api/client";
import {
  Heading,
  Badge,
  Loading,
  ErrorMessage,
  Empty,
  label,
  dateText,
} from "../components/Shared";

export default function Tickets() {
  const [input, setInput] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    priority: "",
    category_id: "",
    page: 1,
    page_size: 10,
  });
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState("");
  function change(key, value) {
    setFilters((old) => ({ ...old, [key]: value, page: 1 }));
  }
  useEffect(() => {
    let live = true;
    getCategories()
      .then((v) => {
        if (live) setCategories(v);
      })
      .catch((e) => {
        if (live) setCategoryError(errorMessage(e));
      });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    let live = true;
    setBusy(true);
    setError("");
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== ""),
    );
    getTickets(params)
      .then((v) => {
        if (live) setData(v);
      })
      .catch((e) => {
        if (live) setError(errorMessage(e));
      })
      .finally(() => {
        if (live) setBusy(false);
      });
    return () => {
      live = false;
    };
  }, [filters]);
  const totalPages = Math.max(
    1,
    Math.ceil((data?.total || 0) / filters.page_size),
  );
  return (
    <>
      <Heading
        title="Ticket queue"
        subtitle="Search, filter and track support requests."
        action={
          <Link className="button" to="/tickets/new">
            + New ticket
          </Link>
        }
      />
      <section className="panel">
        <div className="toolbar">
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault();
              change("search", input);
            }}
          >
            <input
              aria-label="Search tickets"
              placeholder="Search tickets"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="secondary">Search</button>
          </form>
          <select
            aria-label="Status"
            value={filters.status}
            onChange={(e) => change("status", e.target.value)}
          >
            <option value="">All statuses</option>
            {["open", "in_progress", "resolved", "closed"].map((s) => (
              <option key={s} value={s}>
                {label(s)}
              </option>
            ))}
          </select>
          <select
            aria-label="Priority"
            value={filters.priority}
            onChange={(e) => change("priority", e.target.value)}
          >
            <option value="">All priorities</option>
            {["low", "medium", "high", "urgent"].map((s) => (
              <option key={s} value={s}>
                {label(s)}
              </option>
            ))}
          </select>
          <select
            aria-label="Category"
            value={filters.category_id}
            onChange={(e) => change("category_id", e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <button
            className="ghost"
            onClick={() => {
              setInput("");
              setFilters({
                search: "",
                status: "",
                priority: "",
                category_id: "",
                page: 1,
                page_size: 10,
              });
            }}
          >
            Reset
          </button>
        </div>
        <ErrorMessage message={categoryError} />
        {busy ? (
          <Loading />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : !data?.items.length ? (
          <Empty>No tickets match your filters.</Empty>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Category</th>
                  <th>Assignee</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <Link className="text-link" to={"/tickets/" + t.id}>
                        #{t.id} {t.title}
                      </Link>
                      <small>{t.requester.name}</small>
                    </td>
                    <td>
                      <Badge value={t.status} />
                    </td>
                    <td>
                      <Badge value={t.priority} />
                    </td>
                    <td>{t.category.name}</td>
                    <td>{t.assignee?.name || "Unassigned"}</td>
                    <td>{dateText(t.updated_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!busy && !error && data && (
          <div className="pagination">
            <span>
              {data.total} tickets · Page {filters.page} of {totalPages}
            </span>
            <div>
              <button
                className="secondary"
                disabled={filters.page === 1}
                onClick={() =>
                  setFilters((old) => ({ ...old, page: old.page - 1 }))
                }
              >
                Previous
              </button>{" "}
              <button
                className="secondary"
                disabled={filters.page >= totalPages}
                onClick={() =>
                  setFilters((old) => ({ ...old, page: old.page + 1 }))
                }
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
