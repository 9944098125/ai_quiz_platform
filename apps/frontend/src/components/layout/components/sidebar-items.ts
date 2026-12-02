import {
  LayoutDashboardIcon,
  QuestionMarkIcon,
  BetweenHorizonalEnd,
  TrophyIcon,
  HistoryIcon,
  ClipboardCheck,
} from "lucide-react";

export const listItems = [
  {
    link: "/",
    icon: LayoutDashboardIcon,
    text: "Dashboard",
  },
  {
    link: "/generate-quiz",
    icon: QuestionMarkIcon,
    text: "Generate Quiz",
  },
  {
    link: "/quiz-attempts",
    icon: BetweenHorizonalEnd,
    text: "Quiz Attempts",
  },
  {
    link: "/results",
    icon: ClipboardCheck,
    text: "Results",
  },
  {
    link: "/quiz-history",
    icon: HistoryIcon,
    text: "Quiz History",
  },
  {
    link: "/leaderboard",
    icon: TrophyIcon,
    text: "Leader Board",
  },
];
