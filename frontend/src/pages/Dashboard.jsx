import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboard } from "../api/service";
import { errorMessage } from "../api/client";
import { Heading, Loading, ErrorMessage, label } from "../components/Shared";
import { useAuth } from "../Auth";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const { user } = useAuth();
  useEffect(() => {
    let live = true;
    getDashboard()
      .then((v) => {
        if (live) setData(v);
      })
      .catch((e) => {
        if (live) setError(errorMessage(e));
      });
    return () => {
      live = false;
    };
  }, []);
  return (
    <>
      <Heading
        title="Service overview"
        subtitle={
          user.role === "requester"
            ? "Track your support requests."
            : "Monitor support demand and active incidents."
        }
        action={
          <Link className="button" to="/tickets/new">
            + New ticket
          </Link>
        }
      />
      {error ? (
        <ErrorMessage message={error} />
      ) : !data ? (
        <Loading />
      ) : (
        <>
          <div className="stats">
            {["total", "open", "in_progress", "urgent"].map((key) => (
              <section className="panel stat" key={key}>
                <span>{key === "urgent" ? "Active urgent" : label(key)}</span>
                <strong>{data[key]}</strong>
              </section>
            ))}
          </div>
          <section className="panel breakdown">
            <h2>Tickets by status</h2>
            {["open", "in_progress", "resolved", "closed"].map((key) => (
              <div className="bar-row" key={key}>
                <span>{label(key)}</span>
                <div className="track">
                  <div
                    style={{
                      width:
                        (data.total ? (data[key] / data.total) * 100 : 0) + "%",
                    }}
                  />
                </div>
                <strong>{data[key]}</strong>
              </div>
            ))}
            <Link className="text-link" to="/tickets">
              Open ticket queue
            </Link>
          </section>
        </>
      )}
    </>
  );
}
