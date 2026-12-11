import type { ButtonHTMLAttributes } from "react";

/** Figma "Button/Text", "Button/Contained" and "Button/Outlined" (MUI Button). */
export function Button({
  variant = "text",
  className = "",
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "text" | "contained" | "outlined" }) {
  return <button type={type} className={`ac-btn ac-btn--${variant} ${className}`} {...rest} />;
}
