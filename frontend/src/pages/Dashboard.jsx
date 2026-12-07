import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

import api from "../services/api";

function Dashboard() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            const response = await api.get("api/applications/");
            setApplications(response.data);
        } catch (err) {
            console.error(err);
            setError("Unable to load dashboard data.");
        } finally {
            setLoading(false);
        }
    };

    const total = applications.length;

    const applied = applications.filter(
        app => app.status === "APPLIED"
    ).length;

    const interviews = applications.filter(
        app => app.status === "INTERVIEW"
    ).length;

    const selected = applications.filter(
        app => app.status === "SELECTED"
    ).length;

    const rejected = applications.filter(
        app => app.status === "REJECTED"
    ).length;

    const successRate = total > 0
        ? ((selected / total) * 100).toFixed(1)
        : 0;

    const chartData = [
        { name: "Applied", value: applied },
        { name: "Interview", value: interviews },
        { name: "Selected", value: selected },
        { name: "Rejected", value: rejected },
    ];

    const COLORS = [
        "#3B82F6",
        "#F59E0B",
        "#10B981",
        "#EF4444",
    ];

    const recentApplications = [...applications]
        .sort(
            (a, b) =>
                new Date(b.created_at) - new Date(a.created_at)
        )
        .slice(0, 5);

    if (loading) {
        return (
            <div className="p-10 text-center text-slate-500">
                Loading dashboard...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-10">

            <div className="max-w-7xl mx-auto">

                {/* Header */}

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">

                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">
                            Dashboard
                        </h1>

                        <p className="text-slate-500 mt-2">
                            Track your job search progress.
                        </p>
                    </div>

                    <Link
                        to="/add-application"
                        className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
                    >
                        + Add Application
                    </Link>

                </div>

                {error && (
                    <p className="text-red-600 mb-5">{error}</p>
                )}

                {/* Statistics */}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

                    <StatCard
                        title="Total Applications"
                        value={total}
                        color="text-blue-600"
                    />

                    <StatCard
                        title="Interviews"
                        value={interviews}
                        color="text-amber-600"
                    />

                    <StatCard
                        title="Selected"
                        value={selected}
                        color="text-green-600"
                    />

                    <StatCard
                        title="Success Rate"
                        value={`${successRate}%`}
                        color="text-purple-600"
                    />

                </div>

                {/* Chart and Status */}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">

                        <h2 className="text-lg font-semibold mb-5">
                            Application Overview
                        </h2>

                        {total === 0 ? (
                            <p className="text-slate-500 py-10 text-center">
                                No applications yet. Add your first application!
                            </p>
                        ) : (
                            <div className="h-72">

                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={chartData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={100}
                                            label
                                        >
                                            {chartData.map((entry, index) => (
                                                <Cell
                                                    key={entry.name}
                                                    fill={COLORS[index]}
                                                />
                                            ))}
                                        </Pie>

                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>

                            </div>
                        )}

                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">

                        <h2 className="text-lg font-semibold mb-5">
                            Application Status
                        </h2>

                        <div className="space-y-5">

                            <StatusRow label="Applied" value={applied} total={total} color="bg-blue-500" />

                            <StatusRow label="Interview" value={interviews} total={total} color="bg-amber-500" />

                            <StatusRow label="Selected" value={selected} total={total} color="bg-green-500" />

                            <StatusRow label="Rejected" value={rejected} total={total} color="bg-red-500" />

                        </div>

                    </div>

                </div>

                {/* Recent Applications */}

                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">

                    <div className="flex justify-between items-center mb-6">

                        <h2 className="text-lg font-semibold">
                            Recent Applications
                        </h2>

                        <Link
                            to="/applications"
                            className="text-blue-600 text-sm hover:underline"
                        >
                            View All
                        </Link>

                    </div>

                    {recentApplications.length === 0 ? (
                        <p className="text-slate-500 py-5">
                            No applications available.
                        </p>
                    ) : (

                        <div className="overflow-x-auto">

                            <table className="w-full text-left">

                                <thead>
                                    <tr className="border-b text-sm text-slate-500">
                                        <th className="py-3">Company</th>
                                        <th>Role</th>
                                        <th>Status</th>
                                        <th>Applied Date</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {recentApplications.map(app => (

                                        <tr
                                            key={app.id}
                                            className="border-b last:border-0 hover:bg-slate-50"
                                        >

                                            <td className="py-4 font-medium">
                                                {app.company_name}
                                            </td>

                                            <td className="text-slate-600">
                                                {app.job_role}
                                            </td>

                                            <td>
                                                <StatusBadge status={app.status} />
                                            </td>

                                            <td className="text-slate-600">
                                                {app.applied_date}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
}

function StatCard({ title, value, color }) {
    return (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">

            <p className="text-sm text-slate-500">
                {title}
            </p>

            <h2 className={`text-3xl font-bold mt-3 ${color}`}>
                {value}
            </h2>

        </div>
    );
}

function StatusRow({ label, value, total, color }) {
    const percentage = total > 0
        ? (value / total) * 100
        : 0;

    return (
        <div>

            <div className="flex justify-between mb-2 text-sm">

                <span className="text-slate-600">
                    {label}
                </span>

                <span className="font-semibold">
                    {value}
                </span>

            </div>

            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">

                <div
                    className={`h-full ${color} rounded-full`}
                    style={{ width: `${percentage}%` }}
                />

            </div>

        </div>
    );
}

function StatusBadge({ status }) {
    const styles = {
        APPLIED: "bg-blue-100 text-blue-700",
        INTERVIEW: "bg-amber-100 text-amber-700",
        SELECTED: "bg-green-100 text-green-700",
        REJECTED: "bg-red-100 text-red-700",
    };

    const labels = {
        APPLIED: "Applied",
        INTERVIEW: "Interview",
        SELECTED: "Selected",
        REJECTED: "Rejected",
    };

    return (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status] || "bg-slate-100 text-slate-700"}`}>
            {labels[status] || status}
        </span>
    );
}

export default Dashboard;