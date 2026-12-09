import { useEffect } from "react";
import { router, useSegments } from "expo-router";
import { useSelector } from "react-redux";

export default function RoleRouteGuard() {
  const segments = useSegments();
  const auth = useSelector((state) => state.auth);
  const section = segments[0];

  useEffect(() => {
    if (!auth.initialized || !["admin", "owner", "traveller"].includes(section)) return;

    if (!auth.isAuthenticated) {
      router.replace("/login");
      return;
    }

    const role = auth.user?.role;
    if (section === "admin" && role !== "admin") {
      router.replace(role === "owner" ? "/owner" : "/traveller");
    } else if (section === "owner" && role !== "owner") {
      router.replace(role === "admin" ? "/admin" : "/traveller");
    } else if (section === "traveller" && role !== "user") {
      router.replace(role === "admin" ? "/admin" : "/owner");
    }
  }, [auth.initialized, auth.isAuthenticated, auth.user?.role, section]);

  return null;
}