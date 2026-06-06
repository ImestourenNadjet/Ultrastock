import { useSelector, useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <div>
      <h2>Dashboard</h2>

      {user ? (
        <div>
          <p>Welcome 👋 {user.email}</p>
        </div>
      ) : (
        <p>No user loaded</p>
      )}

      <button onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
}