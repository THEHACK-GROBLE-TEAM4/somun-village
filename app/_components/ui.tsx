import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const buttonBase =
  "flex h-13 w-full items-center justify-center gap-2 rounded-2xl px-4 text-base font-bold transition active:translate-y-0.5 disabled:opacity-40 disabled:shadow-none";
const variants = {
  primary: "bg-[#F08A24] text-white shadow-[0_3px_0_#C96A12]",
  secondary: "border-2 border-[#EFE4D6] bg-white text-[#5A3E2B]",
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

/** highlight: 지금 할 일을 가리키는 카드 (주황 테두리) */
export function Card({ children, highlight = false }: { children: ReactNode; highlight?: boolean }) {
  return (
    <section
      className={`rounded-3xl border-2 bg-white p-5 shadow-[0_3px_0_rgba(90,62,43,0.06)] ${
        highlight ? "border-[#F5A04A]" : "border-[#EFE4D6]"
      }`}
    >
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
      <p className="text-sm text-[#7A6250]">{children}</p>
      {action}
    </main>
  );
}
