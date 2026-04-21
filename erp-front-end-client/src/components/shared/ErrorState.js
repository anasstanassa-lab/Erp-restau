import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui';
export function ErrorState({ message, onRetry }) {
    return (_jsxs("div", { className: "rounded-2xl border border-red-200 bg-red-50 p-8 text-center", children: [_jsx(AlertCircle, { className: "mx-auto mb-3 h-10 w-10 text-red-500" }), _jsx("p", { className: "text-sm text-red-800", children: message }), onRetry ? (_jsx(Button, { type: "button", variant: "outline", className: "mt-4", onClick: onRetry, children: "R\u00E9essayer" })) : null] }));
}
