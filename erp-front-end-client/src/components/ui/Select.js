import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { cn } from '@/lib/utils';
const Select = React.forwardRef(({ className = '', label, error, options, ...props }, ref) => (_jsxs("div", { className: "w-full", children: [label ? (_jsx("label", { className: "mb-2 block text-sm font-medium text-foreground", children: label })) : null, _jsx("select", { ref: ref, className: cn('flex h-10 w-full rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50', error ? 'border-destructive' : '', className), ...props, children: options.map((option) => (_jsx("option", { value: option.value, children: option.label }, option.value))) }), error ? _jsx("p", { className: "mt-1 text-sm text-destructive", children: error }) : null] })));
Select.displayName = 'Select';
export { Select };
