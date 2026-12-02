import { Dialog, DialogContent } from "@/components/ui/dialog";
import React from "react";

type Props = {
  open: boolean;
  setOpen: (value: boolean) => void;
};
function OnBoardingDialog(props: Props) {
  const { open, setOpen } = props;
  return (
    <React.Fragment>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent></DialogContent>
      </Dialog>
    </React.Fragment>
  );
}

export default OnBoardingDialog;
