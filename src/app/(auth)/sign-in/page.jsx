"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth-client";

function getCallbackURL() {
    const requested = new URLSearchParams(window.location.search).get("callbackURL");
    return requested?.startsWith("/") && !requested.startsWith("//") ? requested : "/";
}

export default function SignInPage() {
    const router = useRouter();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function onSubmit(event) {
        event.preventDefault();
        setError("");
        setBusy(true);
        const formData = new FormData(event.currentTarget);
        try {
            const { error: signInError } = await signIn.email({
                email: formData.get("email"),
                password: formData.get("password"),
                callbackURL: getCallbackURL(),
            });
            if (signInError) throw new Error(signInError.message || "Those details did not match our records.");
            router.push(getCallbackURL());
            router.refresh();
        } catch (submitError) {
            setError(submitError.message || "We couldn’t sign you in. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    async function handleGoogleSignIn() {
        setError("");
        setBusy(true);
        try {
            const result = await signIn.social({ provider: "google", callbackURL: getCallbackURL() });
            if (result?.error) throw new Error(result.error.message || "Google sign in could not be started.");
        } catch (signInError) {
            setError(signInError.message || "Google sign in could not be started.");
            setBusy(false);
        }
    }

    return (
        <section className="auth-page">
            <div className="auth-art auth-art-login">
                <div className="auth-art-copy">
                    <p className="eyebrow">Your next chapter</p>
                    <p className="auth-art-quote">“There is no friend as loyal as a book.”</p>
                    <span>— Ernest Hemingway</span>
                </div>
            </div>
            <div className="auth-panel">
                <div className="auth-card">
                    <p className="eyebrow">Welcome back</p>
                    <h1>Ready for something hot?</h1>
                    <p className="auth-subtitle">Sign in to order pizza or manage your kitchen.</p>
                    {error && <p className="form-alert" role="alert">{error}</p>}
                    <form className="auth-form" onSubmit={onSubmit}>
                        <label className="form-field">
                            <span>Email address</span>
                            <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
                        </label>
                        <label className="form-field">
                            <span>Password</span>
                            <input name="password" type="password" autoComplete="current-password" placeholder="Your password" required />
                        </label>
                        <div className="forgot-note">Forgot your password? Password recovery isn’t available yet.</div>
                        <button className="button button-primary auth-submit" type="submit" disabled={busy}>
                            {busy ? "Signing you in…" : "Sign in"} <span aria-hidden="true">→</span>
                        </button>
                    </form>
                    <div className="auth-divider"><span>or continue with</span></div>
                    <button className="button button-google" type="button" onClick={handleGoogleSignIn} disabled={busy}>
                        <span className="google-g" aria-hidden="true">G</span> Continue with Google
                    </button>
                    <p className="auth-switch">New to PizzaHub? <Link href="/sign-up">Create an account</Link></p>
                </div>
            </div>
        </section>
    );
}
