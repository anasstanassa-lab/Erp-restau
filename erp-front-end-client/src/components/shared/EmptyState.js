import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui';
export function EmptyState({ icon: Icon, title, description, actionLabel, onAction, actionTo, }) {
    return (_jsxs("div", { className: "rounded-2xl border border-dashed border-border bg-card p-12 text-center text-card-foreground", children: [_jsx(Icon, { className: "mx-auto mb-4 h-12 w-12 text-muted-foreground/60" }), _jsx("h3", { className: "text-lg font-semibold text-foreground", children: title }), _jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: description }), actionLabel && (onAction || actionTo) ? (_jsx("div", { className: "mt-6", children: actionTo ? (_jsx(Link, { to: actionTo, children: _jsx(Button, { type: "button", children: actionLabel }) })) : (_jsx(Button, { type: "button", onClick: onAction, children: actionLabel })) })) : null] }));
}
