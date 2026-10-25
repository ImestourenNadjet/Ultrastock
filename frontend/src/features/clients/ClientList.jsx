import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getClients, deleteClient, updateClient } from "./clientSlice";

const ClientList = () => {
  const dispatch = useDispatch();

  const { clients, loading, error } = useSelector(
    (state) => state.clients
  );

  const [editClient, setEditClient] = useState(null);
  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    address: "",
  });

  useEffect(() => {
    dispatch(getClients());
  }, [dispatch]);

  const handleEditClick = (client) => {
    setEditClient(client);
    setForm(client);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleUpdate = (e) => {
    e.preventDefault();

    dispatch(
      updateClient({
        id: editClient._id,
        data: form,
      })
    );

    setEditClient(null);
  };

  // ✅ CALCUL EN DEHORS DU RETURN
  const filteredClients = clients.filter((client) => {
    const keyword = search.toLowerCase();

    return (
      client.companyName?.toLowerCase().includes(keyword) ||
      client.contactName?.toLowerCase().includes(keyword) ||
      client.email?.toLowerCase().includes(keyword)
    );
  });

  if (loading) return <p>Loading clients...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Clients List</h2>

      {/* FORM EDIT */}
      {editClient && (
        <form onSubmit={handleUpdate} style={{ marginBottom: "20px" }}>
          <h3>Edit Client</h3>

          <input
            name="companyName"
            value={form.companyName || ""}
            onChange={handleChange}
          />

          <input
            name="contactName"
            value={form.contactName || ""}
            onChange={handleChange}
          />

          <input
            name="email"
            value={form.email || ""}
            onChange={handleChange}
          />

          <input
            name="phone"
            value={form.phone || ""}
            onChange={handleChange}
          />

          <input
            name="address"
            value={form.address || ""}
            onChange={handleChange}
          />

          <button type="submit">Update</button>

          <button type="button" onClick={() => setEditClient(null)}>
            Cancel
          </button>
        </form>
      )}

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search by company or contact..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          marginBottom: "15px",
          padding: "8px",
          width: "300px",
        }}
      />

      {/* TABLE */}
      {filteredClients.length === 0 ? (
        <p>No clients found</p>
      ) : (
        <table border="1" cellPadding="10">
          <thead>
            <tr>
              <th>Company</th>
              <th>Contact</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredClients.map((client) => (
              <tr key={client._id}>
                <td>{client.companyName}</td>
                <td>{client.contactName}</td>
                <td>{client.email}</td>
                <td>{client.phone}</td>
                <td>{client.address}</td>

                <td>
                  <button onClick={() => handleEditClick(client)}>
                    Edit
                  </button>

                  <button
                    onClick={() => dispatch(deleteClient(client._id))}
                    style={{ color: "white", background: "red" }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ClientList;