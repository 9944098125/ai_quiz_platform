import { Suspense } from "react";
import { describe, expect, it } from "vitest";
import { lazyLoad } from "./loadable.tsx";

describe("lazyLoad utility", () => {
  it("creates a Suspense-wrapped component for default exports", () => {
    function SampleDefaultPage() {
      return <div>Default Page</div>;
    }

    const Wrapped = lazyLoad(
      () => Promise.resolve({ default: SampleDefaultPage }),
      undefined,
      { fallback: <span>Loading...</span> },
    );

    expect(typeof Wrapped).toBe("function");
    const element = Wrapped({});
    expect(element.type).toBe(Suspense);
  });

  it("supports selector functions for named exports", () => {
    function NamedPage({ title }: { title: string }) {
      return <div>{title}</div>;
    }

    const Wrapped = lazyLoad(
      () => Promise.resolve({ NamedPage }),
      (module) => module.NamedPage,
    );

    expect(typeof Wrapped).toBe("function");
    const element = Wrapped({ title: "QuizGen" });
    expect(element.type).toBe(Suspense);
  });
});
