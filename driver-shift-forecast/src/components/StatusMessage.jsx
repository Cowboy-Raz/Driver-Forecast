/**
 * One component for the three "no data to show" situations every view has:
 *   - loading: request in flight
 *   - error:   request failed (optionally offers a retry)
 *   - empty:   request succeeded but there is nothing to show
 */
function StatusMessage({ variant, title, children, onRetry }) {
  if (variant === "loading") {
    return (
      <div className="status status--loading" role="status" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        <p>{title ?? "Loading…"}</p>
      </div>
    );
  }

  if (variant === "error") {
    return (
      <div className="status status--error" role="alert">
        <p className="status__title">{title ?? "Something went wrong."}</p>
        {children && <p>{children}</p>}
        {onRetry && (
          <button type="button" className="button" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="status status--empty">
      <p className="status__title">{title}</p>
      {children && <div>{children}</div>}
    </div>
  );
}

export default StatusMessage;
