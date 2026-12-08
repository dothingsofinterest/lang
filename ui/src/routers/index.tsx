import { createBrowserRouter, createHashRouter, Navigate } from "react-router-dom";
import Login from "../views/Public/Login";
import App from "../views/Layout/App";
import NotFound from "../views/Public/NotFound";
import Read from "../views/Read/Index";
import Listen from "../views/Listen/Index";
import Fill from "../views/Fill/Index";
import Script from "../views/Script/Index";
import Stat from "../views/Stat/Index";

const routes = [
    {
        path: "/login",
        element: <Login />,
    },
    {
        path: "/",
        element: <App />,
        children: [
            {
                index: true,
                element: <Navigate to="home/1" replace />,
            },
            {
                path: "read/:id",
                element: <Read />,
            },
            {
                path: "listen/:id",
                element: <Listen />,
            },
            {
                path: "fill/:id",
                element: <Fill />,
            },
            {
                path: "script/:id",
                element: <Script />,
            },
            {
                path: "stat/:id",
                element: <Stat />,
            },
        ],
    },
    {
        path: "*",
        element: <NotFound />,
    },
];

export default createHashRouter(routes);
