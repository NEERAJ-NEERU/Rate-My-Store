import "./StatsCard.css";

const StatsCard = ({ title, value }) => (
  <div className="stats-card">
    <h4 className="stats-title">{title}</h4>
    <h2 className="stats-value">{value}</h2>
  </div>
);

export default StatsCard;
