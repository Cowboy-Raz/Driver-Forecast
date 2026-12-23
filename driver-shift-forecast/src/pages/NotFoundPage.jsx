import { Link } from "react-router-dom";
import StatusMessage from "../components/StatusMessage.jsx";

function NotFoundPage() {
  return (
    <StatusMessage variant="empty" title="Wrong turn — that page doesn't exist.">
      <Link to="/" className="button button--primary">
        Back to search
      </Link>
    </StatusMessage>
  );
}

export default NotFoundPage;
