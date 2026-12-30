import type { RouteObject } from "react-router";
import { AppLayout } from "./layout/AppLayout";
import { Home } from "./pages/Home";
import { MyProjects } from "./pages/MyProjects";
import { NewProject } from "./pages/NewProject";
import { NotFound } from "./pages/NotFound";
import { ProjectDetails } from "./pages/ProjectDetails";
import { RouteError } from "./pages/RouteError";

const demoRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: "demo",
        lazy: async () => ({ Component: (await import("./pages/Demo")).Demo }),
      },
    ]
  : [];

export const routes: RouteObject[] = [
  {
    path: "/",
    Component: AppLayout,
    ErrorBoundary: RouteError,
    children: [
      { index: true, Component: Home },
      { path: "projects", Component: MyProjects },
      { path: "projects/new", Component: NewProject },
      { path: "projects/:id", Component: ProjectDetails },
      ...demoRoutes,
      { path: "*", Component: NotFound },
    ],
  },
];
