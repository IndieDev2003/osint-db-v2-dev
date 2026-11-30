"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "../ui/button";

function LogoutButton() {
  const router = useRouter();

  return (
    <Button
      variant="destructive"
      onClick={() =>
        authClient.signOut({
          fetchOptions: {
            onSuccess() {
              router.push("/login");
              router.refresh();
            },
          },
        })
      }
    >
      Log Out
    </Button>
  );
}

export default LogoutButton;
