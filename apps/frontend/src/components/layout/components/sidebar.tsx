import React from "react";
import { NavLink } from "react-router-dom";
import { listItems } from "./sidebar-items";
import { ArrowLeftToLine, ArrowRightToLine } from "lucide-react";
import { useUi } from "@/hooks/useUi";

function Sidebar() {
  const { isSidebarToggle, toggleSidebar } = useUi();
  return (
    <React.Fragment>
      <aside className="h-full w-full bg-purple-100 border-r-2 border-purple-600">
        <div className="flex items-center justify-between space-x-2 p-3">
          {isSidebarToggle && (
            <p className="text-[1.4rem] md:text-[1.8rem] lg:text-[2.1rem]">
              AI Quiz Gen.
            </p>
          )}
          <div
            onClick={() => toggleSidebar()}
            className="border-2 border-purple-600 rounded-[.4rem] p-2 cursor-pointer"
          >
            {isSidebarToggle ? (
              <ArrowLeftToLine className="text-purple-600" />
            ) : (
              <ArrowRightToLine className="text-purple-600" />
            )}
          </div>
        </div>
        <ul className="flex flex-col space-y-4 mt-6 p-1 lg:p-2">
          {listItems?.map((i) => {
            return (
              <React.Fragment>
                <NavLink
                  to={i?.link}
                  className={({ isActive }) =>
                    `${isActive ? "bg-purple-600 text-white" : ""} rounded-[.6rem]`
                  }
                >
                  <li
                    className={`px-2 py-4 flex items-center ${isSidebarToggle ? "space-x-4" : "justify-center"}`}
                  >
                    <div>
                      <i.icon />
                    </div>
                    <p
                      className={`text-[1.2rem] ${isSidebarToggle ? "block" : "hidden"}`}
                    >
                      {i?.text}
                    </p>
                  </li>
                </NavLink>
              </React.Fragment>
            );
          })}
        </ul>
      </aside>
    </React.Fragment>
  );
}

export default Sidebar;
