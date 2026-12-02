import { useUi } from "@/hooks/useUi";
import React from "react";

function Navbar() {
  const { isSidebarToggle } = useUi();
  return (
    <React.Fragment>
      <div className="h-full w-full flex items-center justify-between bg-purple-100 border-b-2 border-purple-600">
        {!isSidebarToggle && (
          <p className="text-[1.4rem] md:text-[1.8rem] lg:text-[2.1rem] transition-all duration-800">
            AI Quiz Gen.
          </p>
        )}
      </div>
    </React.Fragment>
  );
}

export default Navbar;
