
import { useState, useEffect } from "react";
import Header from "../../components/Header/Header";
import UserTable from "../../components/UserTable/UserTable";
import Loader from "../../components/Loader/Loader";
import { ownerAPI } from "../../services/api.js";
import "./OwnerDashboard.css";

const OwnerDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await ownerAPI.getDashboard();
        setDashboardData(res.data);
      } catch (err) {
        setError(err.message || "Failed to fetch dashboard data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <>
        <Header title="Owner Dashboard" />
        <Loader />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header title="Owner Dashboard" />
        <div style={{ padding: "20px", color: "red" }}>{error}</div>
      </>
    );
  }

  return (
    <>
      <Header title="Owner Dashboard" />
      <div className="owner-container">
        {/* Owner Information */}
        <div className="owner-info-section">
          <h2 className="owner-name">{dashboardData?.owner?.name}</h2>
          <div className="owner-details">
            <p><strong>Email:</strong> {dashboardData?.owner?.email || "N/A"}</p>
          </div>
        </div>

        <hr style={{ margin: "20px 0", borderColor: "#ddd" }} />

        {/* Dashboard Statistics */}
        <h3 className="owner-rating">
          Average Rating: {dashboardData?.stats?.average_rating || 0}
        </h3>
        <p>Total Stores: {dashboardData?.stats?.stores_count || 0}</p>
        <p>Total Ratings: {dashboardData?.stats?.total_ratings_received || 0}</p>

        <hr style={{ margin: "20px 0", borderColor: "#ddd" }} />

        {/* Stores Information */}
        {dashboardData?.stores && dashboardData.stores.length > 0 && (
          <div className="stores-section">
            <h3 className="section-title">Your Stores</h3>
            <div className="stores-list">
              {dashboardData.stores.map(store => (
                <div key={store.id} className="store-card">
                  <h4>{store.name}</h4>
                  <p><strong>Email:</strong> {store.email}</p>
                  <p><strong>Address:</strong> {store.address}</p>
                  <p><strong>Rating:</strong> {store.average_rating} ({store.total_ratings} ratings)</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <h3 className="section-title">Recent Ratings</h3>
        <UserTable users={dashboardData?.recentRatings || []} />
      </div>
    </>
  );
};

export default OwnerDashboard;
