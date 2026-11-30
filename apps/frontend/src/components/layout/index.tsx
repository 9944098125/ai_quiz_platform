import React from "react";
import { Outlet } from "react-router-dom";

function Layout() {
  return (
    <React.Fragment>
      <div className="grid grid-cols-12 h-screen overflow-hidden">
        <div className="col-span-1 lg:col-span-2 h-screen bg-green-600">
          Sidebar
        </div>
        <div className="col-span-11 lg:col-span-10 h-screen flex flex-col overflow-hidden">
          <div className="bg-green-600 shrink-0 h-15 border-b border-b-white w-full">
            Navbar
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto">
            <Outlet />
          </div>
        </div>
      </div>
    </React.Fragment>
  );
}

export default Layout;
