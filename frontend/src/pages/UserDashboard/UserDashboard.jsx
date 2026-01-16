import { useState, useEffect } from "react";
import Header from "../../components/Header/Header.jsx";
import SearchInput from "../../components/SearchInput/SearchInput.jsx";
import StoreTable from "../../components/StoreTable/StoreTable.jsx";
import Loader from "../../components/Loader/Loader.jsx";
import { userAPI } from "../../services/api.js";
import "./UserDashboard.css";

const UserDashboard = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchStores = async () => {
      try {
        setLoading(true);
        const filters = {};
        if (searchQuery) {
          filters.name = searchQuery;
        }
        const res = await userAPI.getUserStores(1, 20, filters);
        setStores(res.data?.stores || []);
      } catch (err) {
        setError(err.message || "Failed to fetch stores");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(fetchStores, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  if (loading && !stores.length) {
    return (
      <>
        <Header title="User Dashboard" />
        <Loader />
      </>
    );
  }

  if (error && !stores.length) {
    return (
      <>
        <Header title="User Dashboard" />
        <div style={{ padding: "20px", color: "red" }}>{error}</div>
      </>
    );
  }

  return (
    <>
      <Header title="User Dashboard" />

      <div className="user-container">
        <SearchInput
          placeholder="Search stores by name"
          onChange={setSearchQuery}
        />

        {error && <p style={{ color: "red" }}>{error}</p>}
        <StoreTable stores={stores} />
      </div>
    </>
  );
};

export default UserDashboard;