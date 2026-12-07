import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Login() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Update form values
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Login user
    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");

        if (!formData.email.trim() || !formData.password) {
            setError("Please enter your email and password.");
            return;
        }

        try {

            setLoading(true);

            const response = await api.post(
                "api/auth/login/",
                {
                    email: formData.email.trim(),
                    password: formData.password,
                }
            );

            // Store JWT tokens
            localStorage.setItem("access", response.data.access);
            localStorage.setItem("refresh", response.data.refresh);

            // Navigate to dashboard
            navigate("/dashboard", { replace: true });

        } catch (err) {

            console.error(err);

            if (err.response?.status === 401) {
                setError("Incorrect email or password.");
            } else if (err.response?.data?.detail) {
                setError(err.response.data.detail);
            } else {
                setError("Unable to login. Please try again.");
            }

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="flex min-h-screen bg-white">

            {/* Left side - Branding */}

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
                        🚀
                    </div>

                    <h1 className="text-5xl font-bold leading-tight">
                        Your next opportunity starts here.
                    </h1>

                    <p className="mt-6 text-lg leading-relaxed text-indigo-100">
                        Manage job applications, track interview progress,
                        organize reminders and stay focused on your career goals.
                    </p>


                    <div className="mt-10 space-y-5">

                        <Feature text="Track all your job applications in one place." />

                        <Feature text="Organize interviews and important deadlines." />

                        <Feature text="Visualize your career progress." />

                    </div>

                </div>


                <div className="relative z-10 text-sm text-indigo-200">
                    © 2026 JobTrack. All rights reserved.
                </div>

            </div>


            {/* Right side - Login form */}

            <div className="flex w-full items-center justify-center px-5 py-12 lg:w-1/2 lg:px-12">

                <div className="w-full max-w-md">

                    {/* Mobile branding */}

                    <Link
                        to="/"
                        className="mb-10 block text-center text-3xl font-extrabold text-indigo-700 lg:hidden"
                    >
                        JobTrack.
                    </Link>


                    <div className="mb-8">

                        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                            Welcome Back
                        </p>

                        <h2 className="mt-3 text-3xl font-bold text-gray-900">
                            Sign in to your account
                        </h2>

                        <p className="mt-3 text-gray-500">
                            Enter your details to continue your career journey.
                        </p>

                    </div>


                    {/* Error message */}

                    {error && (

                        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>

                    )}


                    <form onSubmit={handleSubmit} className="space-y-6">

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
                                className="w-full rounded-xl border border-gray-300 px-4 py-3.5 outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                            />

                        </div>


                        {/* Password */}

                        <div>

                            <div className="mb-2 flex items-center justify-between">

                                <label className="text-sm font-semibold text-gray-700">
                                    Password
                                </label>

                            </div>


                            <div className="relative">

                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className="w-full rounded-xl border border-gray-300 px-4 py-3.5 pr-20 outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                />


                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>

                            </div>

                        </div>


                        {/* Submit */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl bg-indigo-600 py-3.5 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? "Signing in..." : "Sign In"}
                        </button>

                    </form>


                    {/* Register link */}

                    <p className="mt-8 text-center text-sm text-gray-600">

                        Don't have an account?

                        <Link
                            to="/register"
                            className="ml-1 font-bold text-indigo-600 hover:text-indigo-800"
                        >
                            Create account
                        </Link>

                    </p>


                    <div className="mt-10 border-t border-gray-100 pt-6 text-center text-xs text-gray-400">

                        By continuing, you agree to use JobTrack responsibly.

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