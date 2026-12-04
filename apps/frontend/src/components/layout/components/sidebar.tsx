import React from "react";
import { NavLink } from "react-router-dom";
import { listItems } from "./sidebar-items";
import { ArrowLeftToLine, ArrowRightToLine } from "lucide-react";
import { useUi } from "@/hooks/useUi";

function Sidebar() {
  const { isSidebarToggle, toggleSidebar } = useUi();
  return (
    <React.Fragment>
      <aside className="h-full w-full bg-purple-900">
        <div className="flex items-center justify-between p-3">
          <p
            aria-hidden={!isSidebarToggle}
            className={`text-[1.4rem] md:text-[1.8rem] lg:text-[2.1rem] whitespace-nowrap overflow-hidden transition-all duration-800 transition-discrete ${
              isSidebarToggle
                ? "mr-2 max-w-52 opacity-100 visible delay-700 duration-300"
                : "mr-0 max-w-0 opacity-0 invisible delay-0 duration-150"
            }`}
          >
            AI Quiz Gen.
          </p>
          <div
            onClick={() => toggleSidebar()}
            className="shrink-0 border-2 border-white rounded-[.4rem] p-2 cursor-pointer"
          >
            {isSidebarToggle ? (
              <ArrowLeftToLine className="text-white" />
            ) : (
              <ArrowRightToLine className="text-white" />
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
                    `${isActive ? "border-2 border-white text-white" : "border-2 border-purple-900"} rounded-[.6rem]`
                  }
                >
                  <li
                    className={`p-4 flex items-center ${isSidebarToggle ? "space-x-4" : "justify-center"}`}
                  >
                    <div>
                      <i.icon />
                    </div>
                    <p
                      className={`text-[1.2rem] whitespace-nowrap overflow-hidden transition-all transition-discrete duration-800 ${isSidebarToggle ? "opacity-100 visible delay-700 duration-300" : "opacity-0 invisible delay-0 duration-150"}`}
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
