import React from "react";
import Link from "next/link";

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
  as?: React.ElementType;
}

export function Container({ children, className = "", as: Component = "div" }: ContainerProps) {
  return (
    <Component className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </Component>
  );
}

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const buttonBaseStyles =
  "inline-flex items-center justify-center font-medium rounded-lg transition-[background-color,border-color,color,box-shadow,opacity,translate,transform] duration-[var(--motion-base)] ease-[var(--ease-standard)] motion-safe:hover:not-active:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none";

const buttonVariantClasses: Record<ButtonVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-hover active:bg-brand-dark",
  secondary: "bg-slate-900 text-white hover:bg-slate-800 active:bg-slate-950",
  outline: "border border-slate-300 bg-transparent text-slate-800 hover:bg-slate-50 active:bg-slate-100",
  ghost: "bg-transparent text-slate-700 hover:bg-slate-100 active:bg-slate-200",
};

const buttonSizeClasses: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs sm:text-sm",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/**
 * Shared class composition for button-styled controls. Used by both the
 * <Button> element and the <ButtonLink> navigation control so styling and
 * focus behavior stay consistent without nesting interactive elements.
 */
export function buttonStyles({
  variant = "primary",
  size = "md",
  className = "",
}: ButtonStyleOptions = {}) {
  return `${buttonBaseStyles} ${buttonVariantClasses[variant]} ${buttonSizeClasses[size]} ${className}`.trim();
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button className={buttonStyles({ variant, size, className })} {...props}>
      {children}
    </button>
  );
}

interface ButtonLinkProps extends Omit<React.ComponentProps<typeof Link>, "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/**
 * A navigation control that renders a single anchor element with button
 * styling. Prefer this over wrapping <Button> in <Link>, which would nest a
 * button inside an anchor and break keyboard/semantic behavior.
 */
export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonStyles({ variant, size, className })} {...props}>
      {children}
    </Link>
  );
}

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

export function Card({ children, className = "", hoverEffect = false }: CardProps) {
  return (
    <div
      className={`bg-white border border-slate-200 rounded-xl p-6 ${
        hoverEffect
          ? "transition-[border-color,box-shadow,translate,transform] duration-[var(--motion-base)] ease-[var(--ease-standard)] hover:border-brand hover:shadow-md motion-safe:hover:-translate-y-0.5"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface BadgeProps {
  children: React.ReactNode;
  variant?: "brand" | "slate" | "green" | "amber";
  className?: string;
}

export function Badge({ children, variant = "slate", className = "" }: BadgeProps) {
  const variants = {
    brand: "bg-brand-soft text-brand-hover border-brand-border",
    slate: "bg-slate-100 text-slate-700 border-slate-200",
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  badge?: string;
  centered?: boolean;
  className?: string;
  /** Heading level. Use "h1" for the single page title and "h2" for section headings. */
  as?: "h1" | "h2" | "h3";
}

export function SectionHeading({
  title,
  subtitle,
  badge,
  centered = false,
  className = "",
  as: Heading = "h2",
}: SectionHeadingProps) {
  return (
    <div className={`mb-10 ${centered ? "text-center" : ""} ${className}`}>
      {badge && (
        <div className="mb-3">
          <Badge variant="brand">{badge}</Badge>
        </div>
      )}
      <Heading className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
        {title}
      </Heading>
      {subtitle && <p className="mt-3 text-base sm:text-lg text-slate-600 max-w-2xl">{subtitle}</p>}
    </div>
  );
}
