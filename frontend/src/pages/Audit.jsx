import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../Auth";
import { getAudit } from "../api/service";
import { errorMessage } from "../api/client";
import {
  Heading,
  Loading,
  ErrorMessage,
  Empty,
  dateText,
  label,
} from "../components/Shared";
export default function Audit() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    if (user.role === "admin")
      getAudit()
        .then((v) => {
          if (live) setData(v);
        })
        .catch((e) => {
          if (live) setError(errorMessage(e));
        });
    return () => {
      live = false;
    };
  }, [user.role]);
  if (user.role !== "admin") return <Navigate to="/" replace />;
  return (
    <>
      <Heading
        title="Audit history"
        subtitle="Most recent 100 ticket activity events."
      />
      <section className="panel">
        {error ? (
          <ErrorMessage message={error} />
        ) : !data ? (
          <Loading />
        ) : !data.length ? (
          <Empty />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Ticket</th>
                  <th>Actor</th>
                  <th>Action</th>
                  <th>Change</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {data.map((a) => (
                  <tr key={a.id}>
                    <td>{a.id}</td>
                    <td>
                      <Link
                        className="text-link"
                        to={"/tickets/" + a.ticket_id}
                      >
                        #{a.ticket_id}
                      </Link>
                    </td>
                    <td>{a.actor.name}</td>
                    <td>{label(a.action)}</td>
                    <td>
                      <code>{a.detail}</code>
                    </td>
                    <td>{dateText(a.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
