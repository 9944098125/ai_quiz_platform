import { useMemo } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Layout from "@/components/layout";
import Dashboard from "../pages/dashboard/Loadable";
import GenerateQuiz from "../pages/generate-quiz/Loadable";

export function BaseRoutes() {
  const router = useMemo(
    () =>
      createBrowserRouter([
        {
          path: "/",
          element: <Layout />,
          children: [
            {
              index: true,
              element: <Dashboard />,
            },
            {
              path: "generate-quiz",
              element: <GenerateQuiz />,
            },
          ],
        },
      ]),
    [],
  );

  return <RouterProvider router={router} />;
}
