export const label = (value) =>
  String(value)
    .replaceAll("_", " ")
    .replace(/^./, (c) => c.toUpperCase());
export const dateText = (value) =>
  new Date(value.endsWith("Z") ? value : value + "Z").toLocaleString();
export function Badge({ value }) {
  return <span className={"badge " + value}>{label(value)}</span>;
}
export function ErrorMessage({ message }) {
  return message ? (
    <div className="error" role="alert">
      {message}
    </div>
  ) : null;
}
export function Loading() {
  return (
    <div className="empty" role="status">
      Loading…
    </div>
  );
}
export function Empty({ children = "No records found." }) {
  return <div className="empty">{children}</div>;
}
export function Heading({ title, subtitle, action }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
