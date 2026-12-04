import { useUi } from "@/hooks/useUi";
import React from "react";

function Navbar() {
  const { isSidebarToggle } = useUi();

  return (
    <React.Fragment>
      <div className="h-full w-full flex items-center justify-between bg-purple-900">
        <p
          aria-hidden={isSidebarToggle}
          className={`text-[1.4rem] md:text-[1.8rem] lg:text-[2.1rem] transition-all duration-800  ${!isSidebarToggle ? "opacity-100 visible delay-700 duration-800" : "opacity-0 invisible delay-0 duration-450 pointer-events-none"}`}
        >
          AI Quiz Gen.
        </p>
      </div>
    </React.Fragment>
  );
}

export default Navbar;
