import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type GlassCardProps = React.HTMLAttributes<HTMLDivElement> & {
  hover?: boolean;
  glow?: "blue" | "violet" | "amber" | "emerald" | "none";
  padding?: "none" | "sm" | "md" | "lg";
};

const glowClass = {
  blue: "metric-glow-blue",
  violet: "metric-glow-violet",
  amber: "metric-glow-amber",
  emerald: "metric-glow-emerald",
  none: "",
};

const padClass = {
  none: "",
  sm: "p-3",
  md: "p-4",
  lg: "p-5",
};

export function GlassCard({
  className,
  hover,
  glow = "none",
  padding = "md",
  children,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        hover ? "glass-panel-hover" : "glass-panel",
        glowClass[glow],
        padClass[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

type GlassCardLinkProps = GlassCardProps & { href: string };

export function GlassCardLink({ href, className, children, ...props }: GlassCardLinkProps) {
  return (
    <Link href={href} className={cn("block", className)}>
      <GlassCard hover {...props}>
        {children}
      </GlassCard>
    </Link>
  );
}
