import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React from 'react';
import { cn } from '@/lib/utils';
const variantClasses = {
    primary: 'bg-primary text-primary-foreground shadow hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    outline: 'border-2 border-primary bg-background text-primary hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    ghost: 'text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    danger: 'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
};
const sizeClasses = {
    sm: 'h-8 rounded-md px-3 text-sm',
    md: 'h-10 rounded-md px-4 text-base',
    lg: 'h-12 rounded-lg px-6 text-lg',
};
const Button = React.forwardRef(({ className, variant = 'primary', size = 'md', isLoading, children, ...props }, ref) => (_jsx("button", { ref: ref, className: cn('inline-flex items-center justify-center font-medium transition-colors disabled:pointer-events-none disabled:opacity-50', variantClasses[variant], sizeClasses[size], className), disabled: isLoading || props.disabled, ...props, children: isLoading ? (_jsxs(_Fragment, { children: [_jsxs("svg", { className: "-ml-1 mr-2 h-4 w-4 animate-spin text-current", xmlns: "http://www.w3.org/2000/svg", fill: "none", viewBox: "0 0 24 24", "aria-hidden": true, children: [_jsx("circle", { className: "opacity-25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "opacity-75", fill: "currentColor", d: "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" })] }), "En cours..."] })) : (children) })));
Button.displayName = 'Button';
export { Button };
