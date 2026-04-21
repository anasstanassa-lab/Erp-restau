import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, useReducedMotion } from 'framer-motion';
import { UtensilsCrossed } from 'lucide-react';
import { toast } from 'sonner';
import { Button, Input } from '@/components/ui';
import { useLoginMutation, useRegisterMutation } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { handleApiError } from '@/utils';
import { ApiBusinessError } from '@/api/apiEnvelope';
const loginSchema = z.object({
    email: z.string().email('Email invalide'),
    password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
});
const registerSchema = z
    .object({
    fullName: z.string().min(1, 'Le nom complet est requis'),
    email: z.string().email('Email invalide'),
    phone: z.string().optional(),
    password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
    confirmPassword: z.string().min(6, 'Confirmation requise'),
})
    .refine((values) => values.password === values.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
});
function applyValidationFieldErrors(err, setError) {
    if (err instanceof ApiBusinessError && err.code === 'VALIDATION_ERROR' && err.fieldErrors) {
        Object.entries(err.fieldErrors).forEach(([field, msgs]) => {
            const message = msgs[0];
            if (message) {
                setError(field, { message });
            }
        });
        return true;
    }
    return false;
}
function AuthPage() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { isAuthenticated } = useAuthStore();
    const prefersReducedMotion = useReducedMotion();
    const loginMutation = useLoginMutation();
    const registerMutation = useRegisterMutation();
    const mode = useMemo(() => searchParams.get('mode') ?? 'login', [searchParams]);
    const isLogin = mode !== 'register';
    const loginForm = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: '',
            password: '',
        },
    });
    const registerForm = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            fullName: '',
            email: '',
            phone: '',
            password: '',
            confirmPassword: '',
        },
    });
    useEffect(() => {
        if (isAuthenticated) {
            navigate('/menu', { replace: true });
        }
    }, [isAuthenticated, navigate]);
    const switchMode = (nextMode) => {
        setSearchParams({ mode: nextMode });
    };
    const handleLogin = async (values) => {
        try {
            await loginMutation.mutateAsync(values);
            toast.success('Connexion réussie.');
            navigate('/menu', { replace: true });
        }
        catch (error) {
            if (!applyValidationFieldErrors(error, loginForm.setError)) {
                toast.error(handleApiError(error, 'Impossible de se connecter.'));
            }
        }
    };
    const handleRegister = async (values) => {
        try {
            await registerMutation.mutateAsync({
                email: values.email,
                fullName: values.fullName,
                password: values.password,
                phone: values.phone?.trim() || undefined,
            });
            toast.success('Compte créé avec succès.');
            navigate('/menu', { replace: true });
        }
        catch (error) {
            if (!applyValidationFieldErrors(error, registerForm.setError)) {
                toast.error(handleApiError(error, 'Impossible de créer le compte.'));
            }
        }
    };
    return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-gradient-to-b from-accent to-background px-4 py-10", children: _jsxs(motion.div, { initial: prefersReducedMotion ? false : { opacity: 0, y: 12 }, animate: prefersReducedMotion ? undefined : { opacity: 1, y: 0 }, transition: { duration: 0.28 }, className: "w-full max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8", children: [_jsxs("div", { className: "mb-8 text-center", children: [_jsx("div", { className: "mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground", children: _jsx(UtensilsCrossed, { className: "h-6 w-6" }) }), _jsx("h1", { className: "text-2xl font-bold tracking-tight text-foreground", children: "Espace client" }), _jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: isLogin ? 'Connectez-vous à votre compte' : 'Créez votre compte client' })] }), _jsxs("div", { className: "mb-6 flex rounded-xl bg-muted p-1", children: [_jsx("button", { type: "button", className: `flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${isLogin ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground'}`, onClick: () => switchMode('login'), children: "Connexion" }), _jsx("button", { type: "button", className: `flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${!isLogin ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground'}`, onClick: () => switchMode('register'), children: "Inscription" })] }), isLogin ? (_jsxs("form", { className: "space-y-4", onSubmit: loginForm.handleSubmit(handleLogin), children: [_jsx(Input, { label: "Email", type: "email", placeholder: "client@restaurant.local", ...loginForm.register('email'), error: loginForm.formState.errors.email?.message }), _jsx(Input, { label: "Mot de passe", type: "password", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", ...loginForm.register('password'), error: loginForm.formState.errors.password?.message }), _jsx(Button, { type: "submit", className: "w-full rounded-xl", isLoading: loginMutation.isPending, children: "Se connecter" })] })) : (_jsxs("form", { className: "space-y-4", onSubmit: registerForm.handleSubmit(handleRegister), children: [_jsx(Input, { label: "Nom complet", placeholder: "Jean Dupont", ...registerForm.register('fullName'), error: registerForm.formState.errors.fullName?.message }), _jsx(Input, { label: "Email", type: "email", placeholder: "jean@example.com", ...registerForm.register('email'), error: registerForm.formState.errors.email?.message }), _jsx(Input, { label: "T\u00E9l\u00E9phone (optionnel)", type: "tel", placeholder: "+33 6 12 34 56 78", ...registerForm.register('phone'), error: registerForm.formState.errors.phone?.message }), _jsx(Input, { label: "Mot de passe", type: "password", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", ...registerForm.register('password'), error: registerForm.formState.errors.password?.message }), _jsx(Input, { label: "Confirmer le mot de passe", type: "password", placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", ...registerForm.register('confirmPassword'), error: registerForm.formState.errors.confirmPassword?.message }), _jsx(Button, { type: "submit", className: "w-full rounded-xl", isLoading: registerMutation.isPending, children: "S'inscrire" })] })), _jsx("div", { className: "mt-6 border-t border-gray-200 pt-6 text-center text-sm text-gray-600", children: isLogin ? (_jsxs("p", { children: ["Nouveau client ?", ' ', _jsx("button", { type: "button", className: "font-medium text-primary hover:text-primary/90", onClick: () => switchMode('register'), children: "Cr\u00E9er un compte" })] })) : (_jsxs("p", { children: ["D\u00E9j\u00E0 un compte ?", ' ', _jsx("button", { type: "button", className: "font-medium text-primary hover:text-primary/90", onClick: () => switchMode('login'), children: "Se connecter" })] })) })] }, isLogin ? 'login' : 'register') }));
}
export default AuthPage;
