import { useState } from "react";
import { Link } from "react-router-dom";

const features = [
    {
        icon: "📋",
        title: "Application Tracking",
        description:
            "Keep all your job applications in one place. Track companies, roles, locations and application status.",
    },
    {
        icon: "📊",
        title: "Visual Kanban Board",
        description:
            "Move applications between stages and get a clear view of your job search progress.",
    },
    {
        icon: "🎯",
        title: "Interview Management",
        description:
            "Organize your interview rounds, meeting links, schedules and important notes.",
    },
    {
        icon: "🔔",
        title: "Smart Reminders",
        description:
            "Create reminders for follow-ups, interviews and other important job-search activities.",
    },
    {
        icon: "📅",
        title: "Calendar View",
        description:
            "See your applications, interviews and reminders together in one convenient calendar.",
    },
    {
        icon: "📈",
        title: "Progress Analytics",
        description:
            "Understand your job search with a dashboard showing application statistics and progress.",
    },
];

const steps = [
    {
        number: "01",
        title: "Add your applications",
        description:
            "Record the companies and positions you apply for. Keep all your job information organized.",
    },
    {
        number: "02",
        title: "Track every stage",
        description:
            "Update application statuses, manage interviews and organize your next steps.",
    },
    {
        number: "03",
        title: "Monitor your progress",
        description:
            "Use your dashboard and calendar to understand your progress and stay organized.",
    },
];

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <nav className="relative z-20 border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

                <Link to="/" className="flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
                        J
                    </div>

                    <span className="text-2xl font-bold tracking-tight text-slate-900">
                        JobTrack
                    </span>
                </Link>

                <div className="hidden items-center gap-8 md:flex">
                    <a
                        href="#features"
                        className="text-sm font-medium text-slate-600 transition hover:text-indigo-600"
                    >
                        Features
                    </a>

                    <a
                        href="#how-it-works"
                        className="text-sm font-medium text-slate-600 transition hover:text-indigo-600"
                    >
                        How it works
                    </a>

                    <Link
                        to="/login"
                        className="text-sm font-semibold text-slate-700 hover:text-indigo-600"
                    >
                        Sign in
                    </Link>

                    <Link
                        to="/register"
                        className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                    >
                        Get Started
                    </Link>
                </div>

                <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="text-2xl text-slate-700 md:hidden"
                    aria-label="Toggle navigation menu"
                >
                    {menuOpen ? "✕" : "☰"}
                </button>
            </div>

            {menuOpen && (
                <div className="flex flex-col gap-4 border-t border-slate-200 bg-white px-6 py-5 md:hidden">
                    <a
                        href="#features"
                        onClick={() => setMenuOpen(false)}
                        className="font-medium text-slate-700"
                    >
                        Features
                    </a>

                    <a
                        href="#how-it-works"
                        onClick={() => setMenuOpen(false)}
                        className="font-medium text-slate-700"
                    >
                        How it works
                    </a>

                    <Link
                        to="/login"
                        onClick={() => setMenuOpen(false)}
                        className="font-medium text-slate-700"
                    >
                        Sign in
                    </Link>

                    <Link
                        to="/register"
                        onClick={() => setMenuOpen(false)}
                        className="rounded-lg bg-indigo-600 px-5 py-3 text-center font-semibold text-white"
                    >
                        Get Started
                    </Link>
                </div>
            )}
        </nav>
    );
}

function DashboardPreview() {
    return (
        <div className="relative mx-auto w-full max-w-xl">

            <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full bg-indigo-300 opacity-30 blur-3xl"></div>

            <div className="absolute -bottom-5 -left-5 h-32 w-32 rounded-full bg-purple-300 opacity-30 blur-3xl"></div>

            <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7">

                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <p className="text-sm text-slate-500">
                            Your workspace
                        </p>

                        <h3 className="mt-1 text-xl font-bold text-slate-900">
                            Job Search Overview
                        </h3>
                    </div>

                    <div className="rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-600">
                        Dashboard
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

                    {[
                        ["Applications", "24", "📁"],
                        ["Interviews", "08", "🎯"],
                        ["Selected", "03", "🏆"],
                        ["Rejected", "05", "📌"],
                    ].map(([label, value, icon]) => (
                        <div
                            key={label}
                            className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                        >
                            <span className="text-xl">{icon}</span>

                            <p className="mt-3 text-xl font-bold text-slate-900">
                                {value}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                {label}
                            </p>
                        </div>
                    ))}

                </div>

                <div className="mt-6 rounded-xl border border-slate-100 p-4">

                    <div className="mb-4 flex items-center justify-between">
                        <h4 className="font-semibold text-slate-800">
                            Recent Applications
                        </h4>

                        <span className="text-xs font-medium text-indigo-600">
                            Overview
                        </span>
                    </div>

                    {[
                        ["Google", "Frontend Developer", "Interview", "bg-amber-100 text-amber-700"],
                        ["Microsoft", "Software Engineer", "Applied", "bg-blue-100 text-blue-700"],
                        ["Amazon", "Graduate Developer", "Selected", "bg-green-100 text-green-700"],
                    ].map(([company, role, status, color]) => (
                        <div
                            key={company}
                            className="flex flex-col justify-between gap-2 border-t border-slate-100 py-3 sm:flex-row sm:items-center"
                        >
                            <div>
                                <p className="text-sm font-semibold text-slate-800">
                                    {company}
                                </p>

                                <p className="text-xs text-slate-500">
                                    {role}
                                </p>
                            </div>

                            <span
                                className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${color}`}
                            >
                                {status}
                            </span>
                        </div>
                    ))}

                </div>

                <div className="mt-5 flex items-center gap-3 rounded-xl bg-indigo-50 p-4">
                    <span className="text-2xl">📈</span>

                    <div>
                        <p className="text-sm font-semibold text-indigo-900">
                            Keep moving forward!
                        </p>

                        <p className="text-xs text-indigo-700">
                            Your job search, organized in one place.
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
}

function FeatureCard({ icon, title, description }) {
    return (
        <div className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl">

            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-50 text-2xl transition group-hover:bg-indigo-100">
                {icon}
            </div>

            <h3 className="mb-3 text-lg font-bold text-slate-900">
                {title}
            </h3>

            <p className="text-sm leading-7 text-slate-600">
                {description}
            </p>

        </div>
    );
}

function Home() {
    return (
        <div className="min-h-screen bg-white text-slate-900">

            <Navbar />

            {/* HERO SECTION */}

            <section className="overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-purple-50">

                <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:grid-cols-2 md:py-28">

                    <div>

                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-sm font-medium text-indigo-700 shadow-sm">
                            <span className="h-2 w-2 rounded-full bg-green-500"></span>
                            Your career journey, organized
                        </div>

                        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                            Take control of your{" "}
                            <span className="text-indigo-600">
                                job search.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                            Managing job applications shouldn't be stressful.
                            Track applications, organize interviews, set reminders
                            and monitor your progress — all in one place.
                        </p>

                        <div className="mt-9 flex flex-col gap-4 sm:flex-row">

                            <Link
                                to="/register"
                                className="rounded-xl bg-indigo-600 px-7 py-4 text-center font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-1 hover:bg-indigo-700"
                            >
                                Get Started Free →
                            </Link>

                            <Link
                                to="/login"
                                className="rounded-xl border border-slate-300 bg-white px-7 py-4 text-center font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                            >
                                Sign In
                            </Link>

                        </div>

                        <div className="mt-8 flex flex-wrap gap-5 text-sm text-slate-500">
                            <span>✓ Organized job search</span>
                            <span>✓ Easy progress tracking</span>
                        </div>

                    </div>

                    <DashboardPreview />

                </div>

            </section>

            {/* FEATURES SECTION */}

            <section id="features" className="px-6 py-24">

                <div className="mx-auto max-w-7xl">

                    <div className="mx-auto mb-14 max-w-2xl text-center">

                        <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                            Features
                        </span>

                        <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                            Everything you need to manage your job search
                        </h2>

                        <p className="mt-5 leading-7 text-slate-600">
                            Stop managing applications across multiple
                            spreadsheets and notes. Keep everything organized
                            in one workspace.
                        </p>

                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                        {features.map((feature) => (
                            <FeatureCard
                                key={feature.title}
                                {...feature}
                            />
                        ))}

                    </div>

                </div>

            </section>

            {/* HOW IT WORKS */}

            <section
                id="how-it-works"
                className="bg-slate-50 px-6 py-24"
            >

                <div className="mx-auto max-w-7xl">

                    <div className="mx-auto mb-14 max-w-2xl text-center">

                        <span className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                            Simple process
                        </span>

                        <h2 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                            How JobTrack works
                        </h2>

                        <p className="mt-5 leading-7 text-slate-600">
                            Three simple steps to bring structure to your
                            job search.
                        </p>

                    </div>

                    <div className="grid gap-8 md:grid-cols-3">

                        {steps.map((step) => (
                            <div
                                key={step.number}
                                className="rounded-2xl border border-slate-200 bg-white p-8"
                            >

                                <span className="text-4xl font-extrabold text-indigo-200">
                                    {step.number}
                                </span>

                                <h3 className="mt-5 text-xl font-bold text-slate-900">
                                    {step.title}
                                </h3>

                                <p className="mt-4 leading-7 text-slate-600">
                                    {step.description}
                                </p>

                            </div>
                        ))}

                    </div>

                </div>

            </section>

            {/* CTA SECTION */}

            <section className="px-6 py-24">

                <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-indigo-600 px-8 py-16 text-center shadow-xl sm:px-16">

                    <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
                        Make your next career move organized.
                    </h2>

                    <p className="mx-auto mt-5 max-w-2xl leading-7 text-indigo-100">
                        Start managing your job applications, interviews
                        and career progress with JobTrack.
                    </p>

                    <Link
                        to="/register"
                        className="mt-8 inline-block rounded-xl bg-white px-8 py-4 font-bold text-indigo-700 shadow-lg transition hover:-translate-y-1 hover:bg-indigo-50"
                    >
                        Create Your Free Account →
                    </Link>

                </div>

            </section>

            {/* FOOTER */}

            <footer className="border-t border-slate-200 bg-white px-6 py-8">

                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">

                    <Link to="/" className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">
                            J
                        </div>

                        <span className="text-lg font-bold text-slate-900">
                            JobTrack
                        </span>
                    </Link>

                    <p className="text-center text-sm text-slate-500">
                        © {new Date().getFullYear()} JobTrack. Built to organize your career journey.
                    </p>

                    <div className="flex gap-5 text-sm font-medium text-slate-600">
                        <Link to="/login" className="hover:text-indigo-600">
                            Sign In
                        </Link>

                        <Link to="/register" className="hover:text-indigo-600">
                            Register
                        </Link>
                    </div>

                </div>

            </footer>

        </div>
    );
}

export default Home;