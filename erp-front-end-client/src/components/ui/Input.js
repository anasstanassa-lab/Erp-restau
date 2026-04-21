import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { cn } from '@/lib/utils';
const Input = React.forwardRef(({ className, label, error, helperText, type = 'text', ...props }, ref) => (_jsxs("div", { className: "w-full", children: [label ? (_jsx("label", { className: "mb-2 block text-sm font-medium text-foreground", children: label })) : null, _jsx("input", { type: type, ref: ref, className: cn('flex h-10 w-full rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50', error ? 'border-destructive' : '', className), ...props }), error ? _jsx("p", { className: "mt-1 text-sm text-destructive", children: error }) : null, helperText && !error ? (_jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: helperText })) : null] })));
Input.displayName = 'Input';
export { Input };
