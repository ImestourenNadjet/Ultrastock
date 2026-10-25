import { useState } from "react";
import { useDispatch } from "react-redux";
import { createClient } from "./clientSlice";

const AddClientForm = () => {
  const dispatch = useDispatch();

  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    address: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(createClient(form));

    // reset form
    setForm({
      companyName: "",
      contactName: "",
      email: "",
      phone: "",
      address: "",
    });
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
      <h3>Add Client</h3>

      <input
        name="companyName"
        placeholder="Company Name"
        value={form.companyName}
        onChange={handleChange}
      />
      <br />

      <input
        name="contactName"
        placeholder="Contact Name"
        value={form.contactName}
        onChange={handleChange}
      />
      <br />

      <input
        name="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
      />
      <br />

      <input
        name="phone"
        placeholder="Phone"
        value={form.phone}
        onChange={handleChange}
      />
      <br />

      <input
        name="address"
        placeholder="Address"
        value={form.address}
        onChange={handleChange}
      />
      <br />

      <button type="submit">Add Client</button>
    </form>
  );
};

export default AddClientForm;