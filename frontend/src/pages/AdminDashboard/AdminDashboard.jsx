
import { useState, useEffect } from "react";
import Header from "../../components/Header/Header.jsx";
import StatsCard from "../../components/StatsCard/StatsCard.jsx";
import UserTable from "../../components/UserTable/UserTable.jsx";
import StoreTable from "../../components/StoreTable/StoreTable.jsx";
import Loader from "../../components/Loader/Loader.jsx";
import { adminAPI } from "../../services/api.js";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const dashboardRes = await adminAPI.getDashboard();
        setStats(dashboardRes.data);
        
        const usersRes = await adminAPI.getUsers(1, 10);
        setUsers(usersRes.data.users || []);
        
        const storesRes = await adminAPI.getStores(1, 10);
        setStores(storesRes.data.stores || []);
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
        <Header title="Admin Dashboard" />
        <Loader />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header title="Admin Dashboard" />
        <div style={{ padding: "20px", color: "red" }}>{error}</div>
      </>
    );
  }

  return (
    <>
      <Header title="Admin Dashboard" />

      <div className="admin-container">
        <div className="stats-row">
          <StatsCard title="Users" value={stats?.totalUsers || 0} />
          <StatsCard title="Stores" value={stats?.totalStores || 0} />
          <StatsCard title="Ratings" value={stats?.totalRatings || 0} />
        </div>

        <h3 className="section-title">Recent Users</h3>
        <UserTable users={users} />

        <h3 className="section-title">Recent Stores</h3>
        <StoreTable stores={stores} />
      </div>
    </>
  );
};

export default AdminDashboard;