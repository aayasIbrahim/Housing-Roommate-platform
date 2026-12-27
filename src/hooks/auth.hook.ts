import {
  changePassword,
  forgotPassword,
  getMe,
  googleOAuth,
  refreshToken,
  resendOtp,
  resetPassword,
  userLogin,
  userLogout,
  userRegistration,
  verifyAccount,
} from "@/api";
import type { ApiResponse, AuthResult, MeUser } from "@/types";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";

export const meQueryKey = ["me"] as const;


function cacheMeFromAuth(
  queryClient: QueryClient,
  response: ApiResponse<AuthResult>,
) {
  queryClient.setQueryData<ApiResponse<MeUser>>(meQueryKey, {
    ...response,
    data: response.data.user as MeUser,
  });
  void queryClient.invalidateQueries({ queryKey: meQueryKey });
}

export function useRegistration() {
  // No session yet: the backend only sends an OTP, login happens after verify-email.
  return useMutation({ mutationFn: userRegistration });
}

export function useVerifyAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: verifyAccount,
    onSuccess: (data) => cacheMeFromAuth(queryClient, data),
  });
}


export function useResendOtp() {
  return useMutation({ mutationFn: resendOtp });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userLogin,
    onSuccess: (data) => cacheMeFromAuth(queryClient, data),
  });
}

export function useGoogleOAuth() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: googleOAuth,
    onSuccess: (data) => cacheMeFromAuth(queryClient, data),
  });
}


export function useRefreshToken() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: refreshToken,
    onSuccess: (data) => cacheMeFromAuth(queryClient, data),
  });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: forgotPassword });
}

export function useResetPassword() {
  // The backend does not log the user in after a reset; go back to login.
  return useMutation({ mutationFn: resetPassword });
}

export function useChangePassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: changePassword,
    // e.g. needPasswordChange flips to false on the server.
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: meQueryKey }),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userLogout,
    onSettled: () => queryClient.removeQueries({ queryKey: meQueryKey }),
  });
}

export function useGetMe(
  options?: Omit<
    UseQueryOptions<ApiResponse<MeUser>, Error>,
    "queryKey" | "queryFn" | "retry"
  >,
) {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: getMe,
    // A 401 here just means "not logged in" — retrying would spam the API.
    retry: false,
    ...options,
  });
}
