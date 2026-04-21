import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useToastStore } from '@/store/toastStore';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
function Toast({ id, message, type, onClose }) {
    const typeClasses = {
        success: 'bg-green-50 text-green-800 border-green-200',
        error: 'bg-red-50 text-red-800 border-red-200',
        info: 'bg-blue-50 text-blue-800 border-blue-200',
        warning: 'bg-yellow-50 text-yellow-800 border-yellow-200',
    };
    const icons = {
        success: _jsx(CheckCircle, { className: "w-5 h-5" }),
        error: _jsx(AlertCircle, { className: "w-5 h-5" }),
        info: _jsx(Info, { className: "w-5 h-5" }),
        warning: _jsx(AlertCircle, { className: "w-5 h-5" }),
    };
    return (_jsxs("div", { className: `flex items-center gap-3 px-4 py-3 border rounded-lg ${typeClasses[type]} animate-fadeInUp`, children: [icons[type], _jsx("span", { className: "flex-1 text-sm font-medium", children: message }), _jsx("button", { onClick: () => onClose(id), className: "text-current hover:opacity-70 transition-opacity", children: _jsx(X, { className: "w-4 h-4" }) })] }));
}
function ToastContainer() {
    const { toasts, removeToast } = useToastStore();
    return (_jsx("div", { className: "fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm", children: toasts.map((toast) => (_jsx(Toast, { id: toast.id, message: toast.message, type: toast.type, onClose: removeToast }, toast.id))) }));
}
export default ToastContainer;
