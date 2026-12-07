import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Register() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Update form values
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

    };

    // Register user and automatically log in
    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        const {
            first_name,
            last_name,
            email,
            password,
            confirmPassword,
        } = formData;

        // Basic validation

        if (
            !first_name.trim() ||
            !last_name.trim() ||
            !email.trim() ||
            !password ||
            !confirmPassword
        ) {
            setError("Please fill in all fields.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {

            setLoading(true);

            // STEP 1: Create the user account

            await api.post(
                "api/auth/register/",
                {
                    first_name: first_name.trim(),
                    last_name: last_name.trim(),
                    email: email.trim(),
                    password: password,
                }
            );

            // STEP 2: Automatically log in the new user

            const loginResponse = await api.post(
                "api/auth/login/",
                {
                    email: email.trim(),
                    password: password,
                }
            );

            // STEP 3: Get JWT tokens

            const { access, refresh } = loginResponse.data;

            // STEP 4: Save tokens in browser storage

            localStorage.setItem("access", access);
            localStorage.setItem("refresh", refresh);

            // STEP 5: Redirect to dashboard

            setSuccess("Account created successfully! Redirecting to dashboard...");

            navigate("/dashboard", { replace: true });

        } catch (err) {

            console.error("Registration/Login error:", err);

            const data = err.response?.data;

            if (data) {

                const messages = Object.entries(data).map(
                    ([field, value]) => {

                        const message = Array.isArray(value)
                            ? value.join(" ")
                            : String(value);

                        return `${field}: ${message}`;

                    }
                );

                setError(messages.join(" | "));

            } else {

                setError(
                    "Account creation or automatic login failed. Please try signing in."
                );

            }

        } finally {

            setLoading(false);

        }

    };

    return (

        <div className="flex min-h-screen bg-white">

            {/* Left branding section */}

            <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-indigo-700 p-12 text-white lg:flex">

                <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-500 opacity-30 blur-3xl"></div>

                <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-purple-500 opacity-30 blur-3xl"></div>

                <div className="relative z-10">

                    <Link to="/" className="text-3xl font-extrabold tracking-tight">
                        JobTrack<span className="text-indigo-200">.</span>
                    </Link>

                    <p className="mt-2 text-sm text-indigo-200">
                        Your career journey, organized.
                    </p>

                </div>

                <div className="relative z-10 max-w-lg">

                    <div className="mb-8 inline-flex rounded-2xl bg-white/10 p-5 text-4xl">
                        🎯
                    </div>

                    <h1 className="text-5xl font-bold leading-tight">
                        Take control of your career journey.
                    </h1>

                    <p className="mt-6 text-lg leading-relaxed text-indigo-100">
                        Create your account and bring your job search,
                        interviews and career goals together in one place.
                    </p>

                    <div className="mt-10 space-y-5">

                        <Feature text="Keep your applications organized." />

                        <Feature text="Stay prepared for every interview." />

                        <Feature text="Never miss an important deadline." />

                    </div>

                </div>

                <div className="relative z-10 text-sm text-indigo-200">
                    © 2026 JobTrack. All rights reserved.
                </div>

            </div>

            {/* Registration form */}

            <div className="flex w-full items-center justify-center px-5 py-12 lg:w-1/2 lg:px-12">

                <div className="w-full max-w-md">

                    {/* Mobile branding */}

                    <Link
                        to="/"
                        className="mb-8 block text-center text-3xl font-extrabold text-indigo-700 lg:hidden"
                    >
                        JobTrack.
                    </Link>

                    <div className="mb-7">

                        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                            Get Started
                        </p>

                        <h2 className="mt-3 text-3xl font-bold text-gray-900">
                            Create your account
                        </h2>

                        <p className="mt-3 text-gray-500">
                            Join JobTrack and organize your career journey.
                        </p>

                    </div>

                    {/* Error */}

                    {error && (

                        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>

                    )}

                    {/* Success */}

                    {success && (

                        <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                            {success}
                        </div>

                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* First and last name */}

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                            <div>

                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    First Name
                                </label>

                                <input
                                    type="text"
                                    name="first_name"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                    placeholder="First name"
                                    autoComplete="given-name"
                                    required
                                    className="w-full rounded-xl border border-gray-300 px-4 py-3.5 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />

                            </div>

                            <div>

                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    Last Name
                                </label>

                                <input
                                    type="text"
                                    name="last_name"
                                    value={formData.last_name}
                                    onChange={handleChange}
                                    placeholder="Last name"
                                    autoComplete="family-name"
                                    required
                                    className="w-full rounded-xl border border-gray-300 px-4 py-3.5 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />

                            </div>

                        </div>

                        {/* Email */}

                        <div>

                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Email Address
                            </label>

                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                autoComplete="email"
                                required
                                className="w-full rounded-xl border border-gray-300 px-4 py-3.5 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                            />

                        </div>

                        {/* Password */}

                        <div>

                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Password
                            </label>

                            <div className="relative">

                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Create a password"
                                    autoComplete="new-password"
                                    required
                                    className="w-full rounded-xl border border-gray-300 px-4 py-3.5 pr-20 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-indigo-600"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>

                            </div>

                            <p className="mt-2 text-xs text-gray-400">
                                Use at least 8 characters.
                            </p>

                        </div>

                        {/* Confirm password */}

                        <div>

                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                Confirm Password
                            </label>

                            <div className="relative">

                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Confirm your password"
                                    autoComplete="new-password"
                                    required
                                    className="w-full rounded-xl border border-gray-300 px-4 py-3.5 pr-20 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-indigo-600"
                                >
                                    {showConfirmPassword ? "Hide" : "Show"}
                                </button>

                            </div>

                        </div>

                        {/* Submit */}

                        <button
                            type="submit"
                            disabled={loading || Boolean(success)}
                            className="w-full rounded-xl bg-indigo-600 py-3.5 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? "Creating Account..." : "Create Account"}
                        </button>

                    </form>

                    {/* Login link */}

                    <p className="mt-7 text-center text-sm text-gray-600">

                        Already have an account?

                        <Link
                            to="/login"
                            className="ml-1 font-bold text-indigo-600 hover:text-indigo-800"
                        >
                            Sign In
                        </Link>

                    </p>

                    <div className="mt-8 border-t border-gray-100 pt-6 text-center text-xs text-gray-400">
                        Your career journey starts with one step.
                    </div>

                </div>

            </div>

        </div>

    );

}


// Reusable feature component

function Feature({ text }) {

    return (

        <div className="flex items-center gap-3">

            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm">
                ✓
            </span>

            <p className="text-sm text-indigo-100">
                {text}
            </p>

        </div>

    );

}