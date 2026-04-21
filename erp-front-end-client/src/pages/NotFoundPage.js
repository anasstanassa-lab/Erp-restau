import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import { Button } from '@/components/ui';
function NotFoundPage() {
    return (_jsxs("div", { className: "flex min-h-screen flex-col items-center justify-center bg-muted/40 px-6", children: [_jsx(FileQuestion, { className: "mb-4 h-16 w-16 text-muted-foreground/60" }), _jsx("h1", { className: "text-2xl font-bold text-foreground", children: "Page introuvable" }), _jsx("p", { className: "mt-2 max-w-md text-center text-muted-foreground", children: "La ressource demand\u00E9e n'existe pas ou a \u00E9t\u00E9 d\u00E9plac\u00E9e." }), _jsxs("div", { className: "mt-8 flex flex-wrap justify-center gap-3", children: [_jsx(Link, { to: "/", children: _jsx(Button, { variant: "outline", children: "Accueil" }) }), _jsx(Link, { to: "/menu", children: _jsx(Button, { children: "Voir le menu" }) })] })] }));
}
export default NotFoundPage;
