import { create } from "zustand";
import { persist } from "zustand/middleware";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

import { axiosInstance } from "../lib/axios";
const BASE_URL =
  import.meta.env.MODE === "development" ? "http://localhost:5000" : "/";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      _hasHydrated: false,
      authUser: null,
      isSigningUp: false,
      isLoggingIng: false,
      isUpdatingProfile: false,
      isCheckingAuth: true,
      onlineUsers: [],
      socket: null,

      checkAuth: async () => {
        try {
          const res = await axiosInstance.get("/auth/check");
          set({ authUser: res.data });
          get().connectSocket();
        } catch (err) {
          set({ authUser: null });
          throw err;
        } finally {
          set({ isCheckingAuth: false });
        }
      },

      signup: async (data) => {
        set({ isSigningUp: true });
        try {
          const res = await axiosInstance.post("/auth/signup", data);
          set({ authUser: res.data });
          toast.success("Account created successfully.");
          get().connectSocket();
        } catch (err) {
          toast.error(err.response.data.message);
        } finally {
          set({ isSigningUp: false });
        }
      },

      logout: async () => {
        try {
          await axiosInstance.post("/auth/logout");
          set({ authUser: null });
          toast.success("Logged out successfully.");
          get().disconnectSocket();
        } catch (err) {
          toast.error(err.response.data.message);
        }
      },

      login: async (data) => {
        set({ isLoggingIn: true });
        try {
          const res = await axiosInstance.post("/auth/login", data);
          set({ authUser: res.data });
          toast.success("Logged in successfully");

          get().connectSocket();
        } catch (error) {
          toast.error(error.response.data.message);
        } finally {
          set({ isLoggingIn: false });
        }
      },

      updateProfile: async (data) => {
        set({ isUpdatingProfile: true });
        try {
          const res = await axiosInstance.put("/auth/update-profile", data);
          set({ authUser: res.data });
          toast.success("Profile updated successfully.");
        } catch (err) {
          toast.error(err.response.data.message);
        } finally {
          set({ isUpdatingProfile: false });
        }
      },

      connectSocket: () => {
        const { authUser } = get();
        console.log("hello");
        if (!authUser || get().socket?.connected) return;

        const socket = io(BASE_URL, {
          query: {
            userId: authUser._id,
          },
        });
        socket.connect();
        console.log(socket);
        set({ socket: socket });
        socket.on("getOnlineUsers", (userIds) => {
          set({ onlineUsers: userIds });
        });
      },

      disconnectSocket: () => {
        if (get().socket?.connected) get().socket.disconnect();
      },
    }),
    {
      partialize: (state) => {
        // TypeError: Converting circular structure to JSON" occurs because zustand's persist middleware tries to serialize the entire store state, including the socket object, which contains circular references and cannot be JSON-stringified.
        // return a copy of the state excluding `socket`
        const { socket, ...persistedState } = state;
        return persistedState;
      },
      // set _hasHydrated to true when rehydration is complete
      onRehydrateStorage: () => (state) => {
        state._hasHydrated = true;
      },
    }
  )
);

import { redirect } from "react-router-dom";
import { log } from "../utils/logger";

// You might check authentication status from cookie, localStorage, or an API
export async function authLoader({ request }) {
  // Get the current pathname from the request url
  const url = new URL(request.url);
  const pathname = url.pathname;
  log(pathname);
  try {
    const res = await axiosInstance.get("/auth/check", {
      headers: { "Content-Type": "application/json" },
      credentials: "include", // send cookie for server to check
    });
    console.log(res);

    //   if user is authenticated
    if (res.status === 200) {
      console.log("authenticated");
      // if trying to access login or signup, redirect to home
      if (pathname === "/login" || pathname === "/signup") {
        return redirect("/");
      }
      // Update authUser state outside React
      useAuthStore.setState({ authUser: res.data });
      useAuthStore.getState().connectSocket();
      return null;
    } else {
      console.log("not-authenticated");
      // user is not authenticated
      // for protected resources other than (login/signup) redirect to login
      if (pathname !== "/login" && pathname !== "/signup") {
        return redirect("/login");
      }

      // allow access to login/signup page
      return null;
    }
  } catch (error) {
    console.log(error);
    // Update authUser state outside React
    useAuthStore.setState({ authUser: null });
    // Important: Prevent infinite redirect loop by checking pathname
    if (pathname !== "/login" && pathname !== "/signup") {
      return redirect("/login");
    }
    // If we are already on login or signup, don't redirect again
    return null;
  } finally {
    // Update authUser state outside React
    useAuthStore.setState({ isCheckingAuth: false });
  }
}
