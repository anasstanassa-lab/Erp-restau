import { useMutation, useQuery } from '@tanstack/react-query';
import { authService } from '@/api/authService';
import { profileService } from '@/api/profileService';
import { getPersistedAuthToken } from '@/api/axiosInstance';
import { useAuthStore } from '@/store/authStore';
export const useLogin = () => {
    const loginFn = useAuthStore((s) => s.login);
    return useMutation({
        mutationFn: authService.login,
        onSuccess: (data) => {
            loginFn(data.token, data.user);
        },
    });
};
export const useRegister = () => {
    const loginFn = useAuthStore((s) => s.login);
    return useMutation({
        mutationFn: authService.register,
        onSuccess: (data) => {
            loginFn(data.token, data.user);
        },
    });
};
export const useLogout = () => {
    const logoutFn = useAuthStore((s) => s.logout);
    return useMutation({
        mutationFn: authService.logout,
        onSuccess: () => {
            logoutFn();
        },
        onError: () => {
            logoutFn();
        },
    });
};
/** Profil client pour valider la session (remplace /auth/me) */
export const useClientSummaryQuery = () => {
    return useQuery({
        queryKey: ['clientSummary'],
        queryFn: () => profileService.getSummary(),
        enabled: Boolean(getPersistedAuthToken()),
        retry: 1,
    });
};
export const useLoginMutation = useLogin;
export const useRegisterMutation = useRegister;
export const useLogoutMutation = useLogout;
export const useCurrentUserQuery = useClientSummaryQuery;
