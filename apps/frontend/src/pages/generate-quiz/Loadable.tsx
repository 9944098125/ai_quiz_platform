import { lazyLoad } from "../../utils/loadable";

const GenerateQuiz = lazyLoad(
  () => import("./index.tsx"),
  (module) => module.GenerateQuiz,
);

export default GenerateQuiz;
