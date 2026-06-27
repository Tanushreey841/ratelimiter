import PropTypes from "prop-types";
import "./Loading.css";

export default function Loading({ message = "Loading…" }) {
  return (
    <div className="loading-wrapper">
      <div className="loading-spinner" />
      <span className="loading-msg">{message}</span>
    </div>
  );
}

Loading.propTypes = {
  message: PropTypes.string,
};

Loading.defaultProps = {
  message: "Loading…",
};
