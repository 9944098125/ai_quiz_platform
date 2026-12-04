import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./components/navbar";
import Sidebar from "./components/sidebar";
import { useUi } from "@/hooks/useUi";

function Layout() {
  const { isSidebarToggle } = useUi();
  return (
    <React.Fragment>
      <div className="flex h-screen overflow-hidden">
        <div
          className={`h-screen text-white shrink-0 transition-all duration-1000 border-r-2 border-purple-600 ${isSidebarToggle ? "w-56 lg:w-70" : "w-18"}`}
        >
          <Sidebar />
        </div>
        <div className="flex flex-1 min-w-0 h-screen flex-col overflow-hidden">
          <div className="border-b-2 text-white border-purple-600 shrink-0 h-15 w-full">
            <Navbar />
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto bg-purple-100">
            <Outlet />
          </div>
        </div>
      </div>
    </React.Fragment>
  );
}

export default Layout;
