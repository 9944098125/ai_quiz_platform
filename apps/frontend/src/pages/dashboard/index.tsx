import React, { useEffect, useState } from "react";
import OnBoardingDialog from "./components/onboarding-dialog";

export function Dashboard() {
  const [openOD, setOpenOD] = useState<boolean>(false);

  useEffect(() => {
    setOpenOD(true);

    return () => setOpenOD(false);
  }, []);

  return (
    <React.Fragment>
      {/* <div className="h-screen"></div> */}
      <OnBoardingDialog open={openOD} setOpen={setOpenOD} />
    </React.Fragment>
  );
}
