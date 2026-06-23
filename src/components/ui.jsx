import React from "react";
import { cn } from "../lib/utils";
export function Card({ className, children, ...props }) {
  return <div
    className={cn(
      "bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 p-6",
      className
    )}
    {...props}
  >
      {children}
    </div>;
}
const variantClasses = {
  primary: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-200 dark:shadow-indigo-900",
  secondary: "bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-200",
  danger: "bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-900/20 dark:hover:bg-red-900/30 dark:text-red-400",
  ghost: "hover:bg-slate-100 dark:hover:bg-slate-700/50 text-slate-600 dark:text-slate-400"
};
const sizeClasses = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-sm"
};
export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  disabled,
  type = "button",
  ...props
}) {
  return <button
    type={type}
    disabled={disabled}
    className={cn(
      "inline-flex items-center gap-2 font-medium rounded-xl transition-all duration-150 cursor-pointer",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      variantClasses[variant],
      sizeClasses[size],
      className
    )}
    {...props}
  >
      {children}
    </button>;
}
export const Input = React.forwardRef(({ className, ...props }, ref) => {
  return <input
    ref={ref}
    className={cn(
      "w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-600",
      "bg-white dark:bg-slate-700/50 text-slate-900 dark:text-slate-100",
      "placeholder:text-slate-400 dark:placeholder:text-slate-500",
      "focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-400",
      "transition-all duration-150",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      className
    )}
    {...props}
  />;
});
export function Select({ className, children, ...props }) {
  return <select
    className={cn(
      "w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-600",
      "bg-white dark:bg-slate-700/50 text-slate-900 dark:text-slate-100",
      "focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-400",
      "transition-all duration-150 cursor-pointer",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      className
    )}
    {...props}
  >
      {children}
    </select>;
}
export function Label({ className, children, htmlFor, ...props }) {
  return <label
    htmlFor={htmlFor}
    className={cn("block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wide", className)}
    {...props}
  >
      {children}
    </label>;
}
export function Badge({ className, children, color, style, ...props }) {
  const bgColor = color ? `${color}20` : void 0;
  return <span
    className={cn("inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold", className)}
    style={{ backgroundColor: bgColor, color, ...style }}
    {...props}
  >
      {children}
    </span>;
}
export function EmptyState({ icon, title, description }) {
  return <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center mb-4 text-slate-400">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">{title}</h3>
      {description && <p className="text-xs text-slate-400 dark:text-slate-500 max-w-xs">{description}</p>}
    </div>;
}
export function Spinner({ className }) {
  return <div className={cn("w-5 h-5 rounded-full border-2 border-slate-200 border-t-indigo-500 animate-spin", className)} />;
}
