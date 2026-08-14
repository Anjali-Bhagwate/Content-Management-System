import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useApp } from "@/store/AppProvider";
import { cn } from "@/lib/utils";

const ROLES = ["Internal Team", "Client"];

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-[18px]">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.2 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.6c0-1.6-.1-3.2-.4-4.6H24v9.1h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z"
      />
      <path
        fill="#FBBC05"
        d="M10.4 28.7c-.5-1.5-.8-3.1-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.8-6.1z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.5 0 11.9-2.1 15.9-5.9l-7.5-5.8c-2.1 1.4-4.8 2.2-8.4 2.2-6.3 0-11.7-3.7-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  );
}

export default function Login() {
  const { signIn, setRole, user } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [role, setLocalRole] = useState(user.role);

  const handleLogin = () => {
    setLoading(true);
    setRole(role);
    setTimeout(() => {
      signIn();
      navigate({ to: "/dashboard" });
    }, 700);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          <span className="grid size-11 place-items-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
            CM
          </span>
          <h1 className="mt-5 text-xl font-semibold tracking-tight">Sign in to Content Manager</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Use your work Google account to access the content portal.
          </p>
        </div>

        <div className="panel mt-7 p-6">
          <p className="text-xs font-medium text-muted-foreground">Continue as</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {ROLES.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setLocalRole(option)}
                className={cn(
                  "h-10 rounded-lg border text-sm font-medium transition-colors",
                  role === option
                    ? "border-primary/50 bg-primary-soft text-accent-foreground"
                    : "border-input text-muted-foreground hover:bg-muted",
                )}
              >
                {option}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleLogin}
            disabled={loading}
            className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-input bg-surface text-sm font-medium transition-colors hover:bg-muted disabled:opacity-60"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <GoogleMark />}
            Continue with Google
          </button>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            Mock authentication for now — Google OAuth connects later.
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Content Manager · Content Portal
        </p>
      </div>
    </div>
  );
}
