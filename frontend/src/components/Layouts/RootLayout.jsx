import { Outlet } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Navbar from "../Navbar.jsx";
import { useAuthStore } from "../../store/useAuthStore";

export default function RootLayout() {
  const {_hasHydrated, onlineUsers} = useAuthStore();
  console.log(_hasHydrated, onlineUsers)

  if (!_hasHydrated) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white">
        <p>Loading...</p>
      </div>
    );
  }
  
  return (
    <div>
      <Navbar />
      <Toaster />
      <Outlet />
    </div>
  );
}
