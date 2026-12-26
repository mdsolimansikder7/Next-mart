"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ mode, redirectTo }: { mode: "login" | "register"; redirectTo: string }) {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [formError, setFormError] = useState("");

  const isRegister = mode === "register";
  const safeRedirect = redirectTo.startsWith("/") && !redirectTo.startsWith("//") ? redirectTo : "/profile";

  function roleDashboardPath(userRole?: string) {
    if (userRole === "admin") return "/dashboard/admin";
    if (userRole === "seller") return "/dashboard/seller";
    return "/dashboard/buyer";
  }

  useEffect(() => {
    if (!sessionPending && session) {
      const target = safeRedirect === "/profile" ? roleDashboardPath(session.user.role) : safeRedirect;
      router.replace(target);
    }
  }, [router, safeRedirect, session, sessionPending]);

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasMinLength = password.length >= 6;

  async function uploadPhoto(file: File) {
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      toast.error("Photo upload isn't configured yet. You can paste a public image URL instead.");
      return;
    }

    setUploadingPhoto(true);
    try {
      const body = new FormData();
      body.set("key", apiKey);
      body.set("image", file);
      const response = await fetch("https://api.imgbb.com/1/upload", { method: "POST", body });
      const result: unknown = await response.json();
      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        !("data" in result) ||
        typeof result.data !== "object" ||
        result.data === null ||
        !("url" in result.data) ||
        typeof result.data.url !== "string"
      ) {
        throw new Error("The image host could not upload this photo.");
      }
      setPhoto(result.data.url);
      toast.success("Your profile photo is ready.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The image upload failed.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setFormError("");

    if (isRegister && (!hasUpper || !hasLower || !hasMinLength)) {
      const msg = "Use at least 6 characters, including an uppercase and lowercase letter.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    setBusy(true);
    try {
      const result = isRegister
        ? await authClient.signUp.email({
            name: name.trim(),
            email: email.trim(),
            password,
            image: photo.trim() || undefined,
          })
        : await authClient.signIn.email({ email: email.trim(), password });

      if (result.error) {
        const msg = result.error.message || "We couldn't complete that request.";
        setFormError(msg);
        toast.error(msg);
        return;
      }

      toast.success(isRegister ? "Your Nextmart account is ready." : "Welcome back.");
      const nextRole = result.data?.user?.role;
      router.push(safeRedirect === "/profile" ? roleDashboardPath(nextRole) : safeRedirect);
    } catch {
      const msg = "We couldn't reach the sign-in service. Check your connection and try again.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    setBusy(true);
    try {
      const callbackURL = !isRegister && safeRedirect === "/profile" ? "/dashboard" : safeRedirect;
      const result = await authClient.signIn.social({ provider: "google", callbackURL });
      if (result.error) {
        toast.error(result.error.message || "Google sign-in isn't available right now.");
        setBusy(false);
      }
    } catch {
      toast.error("We couldn't reach the sign-in service. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-form-wrap">
        <header className="auth-header">
          <h1>{isRegister ? "Create an Account" : "Welcome Back"}</h1>
          <p className="auth-subtitle">
            {isRegister ? "Join the Nextmart community." : "Login to your Nextmart account."}
          </p>
        </header>

        <form className="auth-form" onSubmit={submit}>
          {isRegister && (
            <label className="auth-field">
              <span>Name</span>
              <input
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your full name"
              />
            </label>
          )}

          <label className="auth-field">
            <span>Email</span>
            <input
              autoComplete="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </label>

          {isRegister && (
            <div className="auth-photo-field">
              <div className="auth-field-row">
                <label htmlFor="auth-photo-url">Photo URL</label>
                <label className="photo-upload-label">
                  <Upload size={13} />
                  {uploadingPhoto ? "Uploading..." : "Upload"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={uploadingPhoto}
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0];
                      if (file) void uploadPhoto(file);
                      event.currentTarget.value = "";
                    }}
                  />
                </label>
              </div>
              <input
                id="auth-photo-url"
                type="url"
                value={photo}
                onChange={(event) => setPhoto(event.target.value)}
                placeholder="https://example.com/photo.jpg"
              />
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="auth-password">Password</label>
            <div className="password-input">
              <input
                id="auth-password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={isRegister ? "Create a password" : "Your password"}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {isRegister && (
              <ul className="password-rules" aria-label="Password requirements">
                <li className={hasUpper ? "rule-met" : undefined}>
                  <span className="rule-dot" aria-hidden="true">
                    {hasUpper ? <Check size={10} strokeWidth={3} /> : null}
                  </span>
                  At least one uppercase letter
                </li>
                <li className={hasLower ? "rule-met" : undefined}>
                  <span className="rule-dot" aria-hidden="true">
                    {hasLower ? <Check size={10} strokeWidth={3} /> : null}
                  </span>
                  At least one lowercase letter
                </li>
                <li className={hasMinLength ? "rule-met" : undefined}>
                  <span className="rule-dot" aria-hidden="true">
                    {hasMinLength ? <Check size={10} strokeWidth={3} /> : null}
                  </span>
                  At least 6 characters
                </li>
              </ul>
            )}
          </div>

          {formError && (
            <p className="auth-error-banner" role="alert">
              {formError}
            </p>
          )}

          <div className="auth-actions">
            <button className="button button-primary auth-submit" type="submit" disabled={busy}>
              {busy ? (isRegister ? "Creating account..." : "Logging in...") : isRegister ? "Register" : "Login"}
            </button>
            <button className="google-button" type="button" onClick={signInWithGoogle} disabled={busy}>
              <GoogleMark />
              Continue with Google
            </button>
          </div>
        </form>

        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
          <Link href={isRegister ? "/login" : "/register"}>{isRegister ? "Login" : "Register"}</Link>
        </p>
      </div>
    </section>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.43 37.97 46.98 31.9 46.98 24.55Z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59a14.39 14.39 0 0 1 0-9.18l-7.98-6.19a23.96 23.96 0 0 0 0 21.56l7.98-6.19Z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.15 1.45-4.91 2.3-8.17 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
      />
    </svg>
  );
}
