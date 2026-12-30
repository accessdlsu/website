"use client";

import { FilterButtonProps } from "./types";

export function FilterButton({
  label,
  icon: Icon,
  isActive,
  onClick,
  className = "",
}: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`category-filter ${isActive ? "category-filter-active" : ""} transition-transform duration-150 touch-manipulation [-webkit-tap-highlight-color:transparent] motion-safe:active:scale-[0.97] [@media(hover:none)]:motion-safe:active:scale-[0.94] flex items-center gap-2 px-6 py-3 font-medium text-zinc-700 dark:text-gray-300 ${className}`}
      style={{ fontFamily: "var(--font-manrope)" }}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}

export default FilterButton;

