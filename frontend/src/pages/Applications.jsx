import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Applications() {
    const [applications, setApplications] = useState([]);
    const [resumes, setResumes] = useState([]);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const results = await Promise.allSettled([
                api.get("api/applications/"),
                api.get("api/resumes/"),
            ]);

            if (results[0].status === "fulfilled") {
                setApplications(results[0].value.data);
            } else {
                throw results[0].reason;
            }

            if (results[1].status === "fulfilled") {
                setResumes(results[1].value.data);
            } else {
                console.error("Unable to load resumes:", results[1].reason);
            }

        } catch (err) {
            console.error(err);
            setError("Unable to load applications.");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this application?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`api/applications/${id}/`);

            setApplications(previous =>
                previous.filter(app => app.id !== id)
            );
        } catch (err) {
            console.error(err);
            setError("Unable to delete application.");
        }
    };

    const handleDownload = async (resumeId, resumeName) => {
        try {
            const response = await api.get(
                `api/resumes/${resumeId}/download/`,
                { responseType: "blob" }
            );

            const url = window.URL.createObjectURL(response.data);

            const link = document.createElement("a");
            link.href = url;
            link.download = `${resumeName}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);

        } catch (err) {
            console.error(err);
            setError("Unable to download resume.");
        }
    };

    // Find the resume name using its ID
    const getResumeName = (resumeId) => {
        const resume = resumes.find(
            item => item.id === resumeId
        );

        return resume ? resume.name : "Resume unavailable";
    };

    const filteredApplications = applications.filter(app => {
        const searchValue = search.toLowerCase();

        const matchesSearch =
            app.company_name.toLowerCase().includes(searchValue) ||
            app.job_role.toLowerCase().includes(searchValue);

        const matchesStatus =
            statusFilter === "ALL" || app.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    if (loading) {
        return (
            <div className="p-10 text-center text-slate-500">
                Loading applications...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-10">

            <div className="max-w-7xl mx-auto">

                {/* Header */}

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">

                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">
                            My Applications
                        </h1>

                        <p className="text-slate-500 mt-2">
                            Manage and track all your job applications.
                        </p>
                    </div>

                    <Link
                        to="/add-application"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-medium"
                    >
                        + Add Application
                    </Link>

                </div>

                {error && (
                    <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-5">
                        {error}
                    </div>
                )}

                {/* Summary */}

                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm mb-6">

                    <p className="text-sm text-slate-500">
                        Total Applications
                    </p>

                    <h2 className="text-3xl font-bold text-slate-900 mt-2">
                        {applications.length}
                    </h2>

                </div>

                {/* Search and Filter */}

                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm mb-6">

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                        <input
                            type="text"
                            placeholder="Search company or job role..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="ALL">All Statuses</option>
                            <option value="APPLIED">Applied</option>
                            <option value="INTERVIEW">Interview</option>
                            <option value="SELECTED">Selected</option>
                            <option value="REJECTED">Rejected</option>
                        </select>

                        <button
                            onClick={() => {
                                setSearch("");
                                setStatusFilter("ALL");
                            }}
                            className="border border-slate-300 rounded-lg px-4 py-3 hover:bg-slate-50"
                        >
                            Clear Filters
                        </button>

                    </div>

                    <p className="text-sm text-slate-500 mt-4">
                        Showing {filteredApplications.length} of {applications.length} applications
                    </p>

                </div>

                {/* Applications Table */}

                <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

                    {filteredApplications.length === 0 ? (

                        <div className="text-center py-16 px-5">

                            <h2 className="text-xl font-semibold text-slate-800">
                                No applications found
                            </h2>

                            <p className="text-slate-500 mt-2">
                                Try changing your search or filters.
                            </p>

                            {applications.length === 0 && (
                                <Link
                                    to="/add-application"
                                    className="inline-block mt-5 bg-blue-600 text-white px-5 py-3 rounded-lg"
                                >
                                    Add Your First Application
                                </Link>
                            )}

                        </div>

                    ) : (

                        <div className="overflow-x-auto">

                            <table className="w-full text-left">

                                <thead className="bg-slate-50 border-b border-slate-200">

                                    <tr className="text-sm text-slate-500">

                                        <th className="px-6 py-4">Company</th>
                                        <th className="px-6 py-4">Job Role</th>
                                        <th className="px-6 py-4">Location</th>
                                        <th className="px-6 py-4">Job Type</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Applied Date</th>
                                        <th className="px-6 py-4">Resume Used</th>
                                        <th className="px-6 py-4">Actions</th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {filteredApplications.map(app => (

                                        <tr
                                            key={app.id}
                                            className="border-b last:border-0 hover:bg-slate-50"
                                        >

                                            <td className="px-6 py-4 font-semibold text-slate-800">
                                                {app.company_name}
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {app.job_role}
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {app.job_location || "—"}
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {app.job_type.replace("_", " ")}
                                            </td>

                                            <td className="px-6 py-4">
                                                <StatusBadge status={app.status} />
                                            </td>

                                            <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                                                {app.applied_date}
                                            </td>

                                            {/* Resume Used */}

                                            <td className="px-6 py-4">

                                                {app.resume ? (
                                                    <div className="flex flex-col gap-2">

                                                        <span className="text-sm text-slate-700 font-medium">
                                                            {getResumeName(app.resume)}
                                                        </span>

                                                        <button
                                                            onClick={() =>
                                                                handleDownload(
                                                                    app.resume,
                                                                    getResumeName(app.resume)
                                                                )
                                                            }
                                                            className="text-left text-blue-600 hover:underline text-sm"
                                                        >
                                                            Download PDF
                                                        </button>

                                                    </div>
                                                ) : (
                                                    <span className="text-sm text-slate-400">
                                                        Not selected
                                                    </span>
                                                )}

                                            </td>

                                            <td className="px-6 py-4">

                                                <div className="flex items-center gap-3">

                                                    <Link
                                                        to={`/applications/${app.id}/edit`}
                                                        className="text-blue-600 hover:underline text-sm font-medium"
                                                    >
                                                        Edit
                                                    </Link>

                                                    <button
                                                        onClick={() => handleDelete(app.id)}
                                                        className="text-red-600 hover:underline text-sm font-medium"
                                                    >
                                                        Delete
                                                    </button>

                                                </div>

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
        <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${styles[status] || "bg-slate-100 text-slate-700"}`}>
            {labels[status] || status}
        </span>
    );
}

export default Applications;