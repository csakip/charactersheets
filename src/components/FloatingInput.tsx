import type { InputType } from "./BoxDrawer";
import React from "react";

type FloatingInputProps = {
  type: InputType;
  value: any;
  onChange: (value: any) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange">;

export function FloatingInput({ type, value, onChange, ...props }: FloatingInputProps) {
  switch (type) {
    case "textarea":
      return <textarea {...props} value={value} onChange={(e) => onChange(e.target.value)} />;
    case "text":
      return <input type='text' {...props} value={value} onChange={(e) => onChange(e.target.value)} />;
    case "number":
      return <input type='number' {...props} value={value} onChange={(e) => onChange(e.target.value)} />;
    case "checkbox":
      return <input type='checkbox' checked={Boolean(value)} {...props} onChange={(e) => onChange(e.target.checked)} />;
    default:
      return null;
  }
}
