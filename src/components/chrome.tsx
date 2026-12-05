"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function VioletButton({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      className={cn(
        "h-auto rounded-full bg-[#8052ff] px-4 py-[14px] text-sm font-semibold tracking-[0.025em] text-white uppercase shadow-none hover:bg-[#8052ff] hover:opacity-90",
        className,
      )}
      {...props}
    />
  );
}

export function GhostButton({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant="ghost"
      className={cn(
        "h-auto rounded-none bg-transparent px-0 py-0 text-sm font-normal text-[#9a9a9a] shadow-none hover:bg-transparent hover:text-white",
        className,
      )}
      {...props}
    />
  );
}

export const fieldClass =
  "h-12 w-full min-w-0 rounded-none border-0 border-b border-white/25 bg-transparent px-0 text-base font-normal text-white shadow-none outline-none placeholder:text-[#9a9a9a] focus-visible:border-[#8052ff] focus-visible:ring-0 md:text-base";

export function Field({ className, ...props }: React.ComponentProps<typeof Input>) {
  return <Input className={cn(fieldClass, className)} {...props} />;
}

export function SaffronLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("text-sm font-semibold tracking-[0.025em] text-[#ffb829]", className)}>
      {children}
    </p>
  );
}

export function LightCopy({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("max-w-[520px] text-[18px] leading-[1.5] font-extralight text-white", className)}>
      {children}
    </p>
  );
}

export function LogoMark({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden>
      <defs>
        <linearGradient id="yueji-logo" x1="2" y1="1" x2="14" y2="15" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8052ff" />
          <stop offset="1" stopColor="#15846e" />
        </linearGradient>
      </defs>
      <path d="M8 1.2 L14.6 14.2 H1.4 Z" fill="url(#yueji-logo)" />
    </svg>
  );
}

export function TriangleMark({
  color = "#8052ff",
  className = "size-3",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 12 12" className={className} aria-hidden>
      <path d="M6 1.15 L11 10.6 H1 Z" fill="none" stroke={color} strokeWidth="1.2" />
    </svg>
  );
}

export function EmphasisText({ text }: { text: string }) {
  const match = text.match(/^(.*?)(\d+%)(.*)$/);
  if (!match) return text;
  return (
    <>
      {match[1]}
      <span className="text-[#ffb829]">{match[2]}</span>
      {match[3]}
    </>
  );
}
