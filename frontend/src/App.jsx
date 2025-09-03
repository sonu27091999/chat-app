import { createBrowserRouter, RouterProvider } from "react-router-dom";

import RootLayout from "./components/Layouts/RootLayout";
import NotFoundPage from "./pages/NotFoundPage";
import HomePage from "./pages/HomePage";
import SignupPage from "./pages/SignupPage";
import LoginPage from "./pages/LoginPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";
import { authLoader } from "./store/useAuthStore";

// A simple fallback loading component
const Loading = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-white">
    <p>Loading...</p>
  </div>
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <NotFoundPage />,
    hydrateFallbackElement: <Loading />, // Add here!
    children: [
      {
        index: true,
        element: <HomePage />,
        loader: authLoader,
      },
      {
        path: "signup",
        element: <SignupPage />,
      },
      {
        path: "login",
        element: <LoginPage />,
      },
      {
        path: "settings",
        element: <SettingsPage />,
        loader: authLoader,
      },
      {
        path: "profile",
        element: <ProfilePage />,
        loader: authLoader,
      },
    ],
  },
]);

const App = () => {
  return <RouterProvider router={router} fallbackElement={<Loading />} />;
};

export default App;
