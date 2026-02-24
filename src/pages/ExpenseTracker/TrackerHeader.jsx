import { memo } from "react";
// import { useDispatch } from "react-redux";
// import { useNavigate } from "react-router-dom";
// import { logout } from "../../store/slices/authSlice";

const TrackerHeader = memo(() => {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();

//   const handleLogout = () => {
//     dispatch(logout());
//     navigate("/login");
//   };

  return (
    <header className="tracker-header">
      <div className="header-content">
        <h1><span className="header-icon">💰</span> Expense Tracker</h1>
        {/* <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button> */}
      </div>
    </header>
  );
});

TrackerHeader.displayName = "TrackerHeader";

export default TrackerHeader;
