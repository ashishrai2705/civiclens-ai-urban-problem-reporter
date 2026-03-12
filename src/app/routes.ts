import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Report } from "./pages/Report";
import { MapPage } from "./pages/MapPage";
import { Dashboard } from "./pages/Dashboard";
import { Community } from "./pages/Community";
import { Leaderboard } from "./pages/Leaderboard";
import { Feedback } from "./pages/Feedback";
import { About } from "./pages/About";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "report", Component: Report },
      { path: "map", Component: MapPage },
      { path: "dashboard", Component: Dashboard },
      { path: "community", Component: Community },
      { path: "leaderboard", Component: Leaderboard },
      { path: "feedback", Component: Feedback },
      { path: "about", Component: About },
    ],
  },
]);
