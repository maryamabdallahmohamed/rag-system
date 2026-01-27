import { createBrowserRouter } from "react-router";
import { Login } from "@/app/pages/Login";
import { Dashboard } from "@/app/pages/Dashboard";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Login,
  },
  {
    path: "/dashboard",
    Component: Dashboard,
  },
]);
