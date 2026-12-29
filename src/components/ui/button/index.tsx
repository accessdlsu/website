"use client";

import Link from "next/link";
import { ButtonProps } from "./types";

export function Button({
  children,
  href,
  variant = "primary",
  className = "",
}: ButtonProps) {
  const variantClasses = {
    primary: "hero-button-primary text-white",
    secondary: "hero-button-secondary text-zinc-200 dark:text-gray-300",
  };

  return (
    <Link
      href={href}
      className={`px-8 py-4 rounded-full transition-all font-semibold text-lg hover:scale-105 active:scale-95 [@media(hover:none)]:active:scale-90 touch-manipulation [-webkit-tap-highlight-color:transparent] ${variantClasses[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}

export default Button;

