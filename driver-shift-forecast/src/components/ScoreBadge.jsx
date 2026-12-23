function ScoreBadge({ score, rating, size = "md" }) {
  return (
    <span
      className={`score-badge score-badge--${rating.toLowerCase()} score-badge--${size}`}
      title={`Driving score ${score} out of 100 (${rating})`}
    >
      <strong>{score}</strong>
      <span>{rating}</span>
    </span>
  );
}

export default ScoreBadge;
