import {
  lazy,
  Suspense,
  type ComponentProps,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from "react";

interface LazyLoadOpts {
  fallback?: ReactNode;
}

export function lazyLoad<P extends object = Record<string, never>>(
  importFunc: () => Promise<{ default: ComponentType<P> }>,
  selectorFunc?: undefined,
  opts?: LazyLoadOpts,
): (props: ComponentProps<ComponentType<P>>) => ReactElement;
export function lazyLoad<T, P extends object = Record<string, never>>(
  importFunc: () => Promise<T>,
  selectorFunc: (module: T) => ComponentType<P>,
  opts?: LazyLoadOpts,
): (props: ComponentProps<ComponentType<P>>) => ReactElement;
export function lazyLoad<T, P extends object = Record<string, never>>(
  importFunc: () => Promise<T>,
  selectorFunc?: (module: T) => ComponentType<P>,
  opts: LazyLoadOpts = { fallback: null },
) {
  const lazyFactory: () => Promise<{ default: ComponentType<P> }> = selectorFunc
    ? () =>
        importFunc().then((module) => ({
          default: selectorFunc(module),
        }))
    : (importFunc as () => Promise<{ default: ComponentType<P> }>);

  const LazyComponent = lazy(lazyFactory);

  return function LoadableComponent(props: P): ReactElement {
    return (
      <Suspense fallback={opts.fallback ?? null}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
}
