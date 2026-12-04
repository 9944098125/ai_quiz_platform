import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import React from "react";
import { useForm } from "react-hook-form";

type Props = {
  open: boolean;
  setOpen: (value: boolean) => void;
};

interface OnboardingFormValues {
  username: string | undefined;
  preferredTopic: string | undefined;
}

function OnBoardingDialog(props: Props) {
  const { open } = props;

  const {
    register,
    setError,
    formState: { errors, isSubmitting },
    handleSubmit,
  } = useForm<OnboardingFormValues>({
    defaultValues: {
      username: undefined,
      preferredTopic: undefined,
    },
  });

  function submitOnboardingForm(data: OnboardingFormValues) {
    try {
      console.log("details", data);
    } catch (error) {
      setError("root", {
        type: "server",
        message: "Could not save your profile, Please try again...",
      });
    }
  }

  return (
    <React.Fragment>
      <Dialog
        disablePointerDismissal
        open={open}
        onOpenChange={(nextOpen, eventDetails) => {
          if (!nextOpen) {
            eventDetails?.cancel();
          }
        }}
      >
        <DialogContent showCloseButton={false}>
          {/* Header Element  */}
          <DialogHeader>
            <DialogTitle>Welcome to QuizGen</DialogTitle>
            <DialogDescription>
              Enter your Username to start generating quizzes, saving attempts
              and competing on the leaderboard.
            </DialogDescription>
          </DialogHeader>
          {/* form element  */}
          <form
            onSubmit={handleSubmit(submitOnboardingForm)}
            className="grid gap-4"
          >
            <div className="">
              <Label htmlFor="username">UserName</Label>
              <Input
                id="username"
                placeholder="Alex..."
                {...register("username", {
                  required: "User Name is required !",
                  minLength: {
                    value: 5,
                    message: "UserName must be at least 5 characters",
                  },
                })}
              />
              {errors.username && (
                <p className="text-[1rem] text-destructive">
                  {errors.username?.message}
                </p>
              )}
            </div>

            <div className="">
              <Label htmlFor="preferredTopic">Preferred Topic</Label>
              <Input
                id="preferredTopic"
                placeholder="Alex..."
                {...register("preferredTopic", {
                  required: "Preferred Topic is required !",
                })}
              />
              {errors.preferredTopic && (
                <p className="text-[1rem] text-destructive">
                  {errors.preferredTopic?.message}
                </p>
              )}
            </div>

            <DialogFooter>
              <Button type="submit" className="w-full">
                {isSubmitting ? "Saving..." : "Continue"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </React.Fragment>
  );
}

export default OnBoardingDialog;
