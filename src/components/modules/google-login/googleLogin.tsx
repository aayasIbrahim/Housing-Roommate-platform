import { toast } from "@/components/ui/toast";
import { useGoogleOAuth } from "@/hooks";
import { getApiErrorMessage } from "@/lib/api-error";
import { GoogleLogin } from "@react-oauth/google";
import { useRouter, useSearchParams } from "next/navigation";

import { resolvePostLoginPath } from "@/utils";
export function GoogleLoginComponent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutate: googleLogin } = useGoogleOAuth();

  // The GoogleAuthProvider only mounts GoogleOAuthProvider when a client ID
  // is configured; without one there is no context to render GoogleLogin in.
  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
    return null;
  }

  return (
    <GoogleLogin
      width="320"
      onSuccess={(credentialResponse) => {
        if (!credentialResponse.credential) return;
        googleLogin(
          { idToken: credentialResponse.credential },
          {
            onSuccess: (data) => {
              toast.add({
                title: "Login Success",
                description: "Welcome back",
                type: "success",
              });
              router.push(
                resolvePostLoginPath(
                  data.data.user,
                  searchParams.get("redirect"),
                ),
              );
            },
            onError: (err) => {
              toast.add({
                title: "Authorization failure",
                description: getApiErrorMessage(
                  err,
                  "Google login failed. Please try again",
                ),
                type: "error",
              });
            },
          },
        );
      }}
      onError={() => {
        toast.add({
          title: "Authorization failure",
          description: "Google login failed. Please try again",
          type: "error",
        });
      }}
    />
  );
}