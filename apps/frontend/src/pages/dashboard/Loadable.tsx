import { lazyLoad } from "../../utils/loadable";

const Dashboard = lazyLoad(
  () => import("./index"),
  (module) => module.Dashboard,
);

export default Dashboard;
