import { useState } from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    Navigate,
    useNavigate,
    useLocation,
} from "react-router-dom";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Applications from "./pages/Applications";
import AddApplication from "./pages/AddApplication";
import EditApplication from "./pages/EditApplication";
import Kanban from "./pages/Kanban";
import Interviews from "./pages/Interviews";
import Reminders from "./pages/Reminders";
import Calendar from "./pages/Calendar";
import Resumes from "./pages/Resumes";

const navigationLinks = [
    { name: "Dashboard", path: "/dashboard", icon: "📊" },
    { name: "Applications", path: "/applications", icon: "📋" },
    { name: "Kanban", path: "/kanban", icon: "🗂️" },
    { name: "Interviews", path: "/interviews", icon: "🎯" },
    { name: "Reminders", path: "/reminders", icon: "🔔" },
    { name: "Calendar", path: "/calendar", icon: "📅" },
    { name: "Resumes", path: "/resumes", icon: "📄" },
];

// Protect pages that require login
function ProtectedRoute({ children }) {
    const accessToken = localStorage.getItem("access");

    if (!accessToken) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

// Navigation for logged-in users
function AppNavbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();

    function handleLogout() {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");

        navigate("/login", { replace: true });
    }

    return (
        <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">

            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">

                {/* Logo */}

                <Link
                    to="/dashboard"
                    className="flex shrink-0 items-center gap-2"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
                        J
                    </div>

                    <span className="text-xl font-bold text-slate-900">
                        JobTrack
                    </span>
                </Link>

                {/* Desktop navigation */}

                <div className="hidden items-center gap-1 xl:flex">

                    {navigationLinks.map((item) => {
                        const isActive =
                            location.pathname === item.path ||
                            (
                                item.path === "/applications" &&
                                location.pathname.startsWith("/applications/")
                            );

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                                    isActive
                                        ? "bg-indigo-50 text-indigo-700"
                                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                }`}
                            >
                                <span className="mr-1">
                                    {item.icon}
                                </span>

                                {item.name}
                            </Link>
                        );
                    })}

                </div>

                {/* Logout button */}

                <div className="hidden xl:block">
                    <button
                        onClick={handleLogout}
                        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                        Logout
                    </button>
                </div>

                {/* Mobile menu button */}

                <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="text-2xl text-slate-700 xl:hidden"
                    aria-label="Toggle navigation"
                >
                    {menuOpen ? "✕" : "☰"}
                </button>

            </div>

            {/* Mobile navigation */}

            {menuOpen && (
                <div className="border-t border-slate-200 bg-white px-5 py-4 xl:hidden">

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">

                        {navigationLinks.map((item) => {
                            const isActive =
                                location.pathname === item.path ||
                                (
                                    item.path === "/applications" &&
                                    location.pathname.startsWith("/applications/")
                                );

                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setMenuOpen(false)}
                                    className={`rounded-lg px-3 py-3 text-sm font-medium ${
                                        isActive
                                            ? "bg-indigo-50 text-indigo-700"
                                            : "text-slate-600 hover:bg-slate-100"
                                    }`}
                                >
                                    {item.icon} {item.name}
                                </Link>
                            );
                        })}

                    </div>

                    <button
                        onClick={handleLogout}
                        className="mt-4 w-full rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100"
                    >
                        Logout
                    </button>

                </div>
            )}

        </nav>
    );
}

// Main application layout
function AppContent() {
    const location = useLocation();

    const isAuthenticated = Boolean(
        localStorage.getItem("access")
    );

    const publicPages = ["/", "/login", "/register"];

    const showNavbar =
        isAuthenticated &&
        !publicPages.includes(location.pathname);

    return (
        <div className="min-h-screen bg-slate-50">

            {showNavbar && <AppNavbar />}

            <Routes>

                {/* Public pages */}

                <Route path="/" element={<Home />} />

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                {/* Protected pages */}

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/applications"
                    element={
                        <ProtectedRoute>
                            <Applications />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/add-application"
                    element={
                        <ProtectedRoute>
                            <AddApplication />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/applications/:id/edit"
                    element={
                        <ProtectedRoute>
                            <EditApplication />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/kanban"
                    element={
                        <ProtectedRoute>
                            <Kanban />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/interviews"
                    element={
                        <ProtectedRoute>
                            <Interviews />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/reminders"
                    element={
                        <ProtectedRoute>
                            <Reminders />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/calendar"
                    element={
                        <ProtectedRoute>
                            <Calendar />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/resumes"
                    element={
                        <ProtectedRoute>
                            <Resumes />
                        </ProtectedRoute>
                    }
                />

                {/* Unknown URL */}

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </div>
    );
}

// Root component
function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    );
}

export default App;