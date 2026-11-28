import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const buttonBase =
  "flex h-12 w-full items-center justify-center rounded-2xl px-4 text-base font-semibold transition active:scale-[0.98] disabled:opacity-40";
const variants = {
  primary: "bg-emerald-600 text-white",
  secondary: "border border-stone-300 bg-white text-stone-800",
};

type Variant = keyof typeof variants;

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return (
    <button
      className={`${buttonBase} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export function LinkButton({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return (
    <Link
      className={`${buttonBase} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export function Card({ children }: { children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
      {children}
    </section>
  );
}

/** 불러오는 중·오류·없음처럼 화면 가운데에 한 줄 보여 줄 때 */
export function CenterMessage({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-sm text-stone-600">{children}</p>
      {action}
    </main>
  );
}
