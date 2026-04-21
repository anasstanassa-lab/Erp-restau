import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui';
function ForbiddenPage() {
    return (_jsxs("div", { className: "flex min-h-screen flex-col items-center justify-center bg-muted/40 px-6", children: [_jsx(ShieldAlert, { className: "mb-4 h-16 w-16 text-primary" }), _jsx("h1", { className: "text-2xl font-bold text-foreground", children: "Acc\u00E8s refus\u00E9" }), _jsx("p", { className: "mt-2 max-w-md text-center text-muted-foreground", children: "Vous n'avez pas les droits n\u00E9cessaires pour acc\u00E9der \u00E0 cette application client." }), _jsx(Link, { to: "/", className: "mt-8", children: _jsx(Button, { variant: "outline", children: "Retour \u00E0 l'accueil" }) })] }));
}
export default ForbiddenPage;
