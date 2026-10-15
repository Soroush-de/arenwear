export default function Field({ id, label, children, error }) {
  return (
    <div className={`fld${error ? " field-err" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <p className="err" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
