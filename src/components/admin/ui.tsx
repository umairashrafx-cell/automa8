import type { ReactNode } from "react";

/** The site's field at the admin's slightly tighter height. */
export const adminField = "field [--field-h:2.75rem]";

/** When a screen can't show its data: what happened, and what to do next. */
export function AdminNotice({
  title,
  message,
  children,
}: {
  title: string;
  message: string;
  children?: ReactNode;
}) {
  return (
    <div className="max-w-xl py-8 md:py-16">
      <h1 className="type-title">{title}</h1>
      <p className="mt-5 text-muted-foreground">{message}</p>
      {children && <div className="mt-8">{children}</div>}
    </div>
  );
}

/* Loading states. Each repeats the shape of the screen it stands in for, so nothing jumps. */

function Bar({ className }: { className: string }) {
  return <div className={`skeleton rounded-[8px] ${className}`} />;
}

function Loading({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">{label}</span>
      <div aria-hidden>{children}</div>
    </div>
  );
}

const rows = (n: number) => Array.from({ length: n }, (_, i) => i);

export function PipelineSkeleton() {
  return (
    <Loading label="Loading proposals">
      <div className="flex items-end justify-between gap-6">
        <Bar className="h-12 w-52 max-w-[55%] md:h-14" />
        <Bar className="h-12 w-36" />
      </div>
      <div className="mt-10 grid grid-cols-2 gap-8 border-y border-border py-8 lg:grid-cols-4">
        {rows(4).map((i) => (
          <div key={i}>
            <Bar className="h-4 w-24" />
            <Bar className="mt-3 h-8 w-32 max-w-full" />
          </div>
        ))}
      </div>
      <Bar className="mt-14 h-8 w-48" />
      <div className="mt-6 border-t border-border">
        {rows(5).map((i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-8 border-b border-border py-6"
          >
            <div className="flex-1">
              <Bar className="h-5 w-56 max-w-full" />
              <Bar className="mt-2 h-4 w-40 max-w-[80%]" />
            </div>
            <Bar className="h-5 w-20" />
            <Bar className="h-11 w-36 max-md:hidden" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

export function RatesSkeleton() {
  return (
    <Loading label="Loading the rate card">
      <Bar className="h-12 w-52 md:h-14" />
      <Bar className="mt-5 h-5 w-full max-w-2xl" />
      <Bar className="mt-2 h-5 w-3/4 max-w-xl" />
      <Bar className="mt-10 h-11 w-full max-w-md" />
      <div className="mt-12 grid gap-x-14 gap-y-6 lg:grid-cols-[1fr_2.4fr]">
        <Bar className="h-8 w-40" />
        <div>
          {rows(8).map((i) => (
            <div key={i} className="flex items-center justify-between gap-6 py-3">
              <Bar className="h-5 w-64 max-w-[55%]" />
              <Bar className="h-11 w-36" />
            </div>
          ))}
        </div>
      </div>
    </Loading>
  );
}

export function BuilderSkeleton() {
  return (
    <Loading label="Loading the proposal">
      <Bar className="h-4 w-28" />
      <Bar className="mt-4 h-9 w-64 max-w-full" />
      <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <Bar className="h-7 w-32" />
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            {rows(8).map((i) => (
              <div key={i}>
                <Bar className="h-4 w-28" />
                <Bar className="mt-2 h-11 w-full" />
              </div>
            ))}
          </div>
        </div>
        <Bar className="h-96 w-full rounded-[18px]! max-lg:hidden" />
      </div>
    </Loading>
  );
}
