"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signUp } from "@/lib/auth-client";

function passwordError(password) {
    if (password.length < 6) return "Use at least 6 characters.";
    if (!/[A-Z]/.test(password)) return "Add at least one uppercase letter.";
    if (!/[a-z]/.test(password)) return "Add at least one lowercase letter.";
    return "";
}

export default function SignUpPage() {
    const router = useRouter();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function onSubmit(event) {
        event.preventDefault();
        setError("");
        const formData = new FormData(event.currentTarget);
        const password = formData.get("password");
        const validationError = passwordError(password);
        if (validationError) {
            setError(validationError);
            return;
        }

        setBusy(true);
        try {
            const { error: signUpError } = await signUp.email({
                name: formData.get("name").trim(),
                email: formData.get("email"),
                image: formData.get("image").trim() || undefined,
                password,
                signupRole: formData.get("role"),
            });
            if (signUpError) throw new Error(signUpError.message || "We couldn’t create your account.");
            router.push("/sign-in?registered=1");
        } catch (submitError) {
            setError(submitError.message || "We couldn’t create your account. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    async function handleGoogleSignIn() {
        setError("");
        setBusy(true);
        try {
            const result = await signIn.social({ provider: "google", callbackURL: "/" });
            if (result?.error) throw new Error(result.error.message || "Google sign in could not be started.");
        } catch (signInError) {
            setError(signInError.message || "Google sign in could not be started.");
            setBusy(false);
        }
    }

    return (
        <section className="auth-page auth-page-register">
            <div className="auth-art auth-art-register">
                <div className="auth-art-copy">
                    <p className="eyebrow">A shelf with your name on it</p>
                    <p className="auth-art-quote">A whole world is waiting between the covers.</p>
                    <span>Make yourself at home.</span>
                </div>
            </div>
            <div className="auth-panel">
                <div className="auth-card">
                    <p className="eyebrow">Join the neighborhood</p>
                    <h1>Make tonight delicious.</h1>
                    <p className="auth-subtitle">Create an account to order or start selling.</p>
                    {error && <p className="form-alert" role="alert">{error}</p>}
                    <form className="auth-form" onSubmit={onSubmit}>
                        <label className="form-field">
                            <span>Your name</span>
                            <input name="name" autoComplete="name" placeholder="How should we call you?" required maxLength={80} />
                        </label>
                        <label className="form-field">
                            <span>Email address</span>
                            <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
                        </label>
                        <label className="form-field">
                            <span>Photo URL <small>optional</small></span>
                            <input name="image" type="url" placeholder="https://…" />
                        </label>
                        <label className="form-field">
                            <span>Password</span>
                            <input name="password" type="password" autoComplete="new-password" placeholder="At least 6 characters" required minLength={6} />
                            <small className="form-hint">At least 6 characters, with an uppercase and a lowercase letter.</small>
                        </label>
                        <fieldset className="role-field">
                            <legend>Account role</legend>
                            <label><input type="radio" name="role" value="customer" defaultChecked /><span><strong>Customer</strong><small>Browse and order pizza</small></span></label>
                            <label><input type="radio" name="role" value="vendor" /><span><strong>Vendor</strong><small>Manage a restaurant</small></span></label>
                        </fieldset>
                        <button className="button button-primary auth-submit" type="submit" disabled={busy}>
                            {busy ? "Creating your account…" : "Create my account"} <span aria-hidden="true">→</span>
                        </button>
                    </form>
                    <div className="auth-divider"><span>or sign up with</span></div>
                    <button className="button button-google" type="button" onClick={handleGoogleSignIn} disabled={busy}>
                        <span className="google-g" aria-hidden="true">G</span> Continue with Google
                    </button>
                    <p className="auth-switch">Already have an account? <Link href="/sign-in">Log in</Link></p>
                </div>
            </div>
        </section>
    );
}
