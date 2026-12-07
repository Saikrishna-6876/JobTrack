import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";


const initialForm = {
    application: "",
    interview_round: "TECHNICAL",
    interview_mode: "ONLINE",
    interview_at: "",
    status: "SCHEDULED",
    meeting_link: "",
    location: "",
    notes: "",
};


// Convert backend datetime into a value suitable for datetime-local input
function formatDateTimeForInput(value) {
    if (!value) return "";

    const date = new Date(value);
    const offset = date.getTimezoneOffset();

    return new Date(date.getTime() - offset * 60000)
        .toISOString()
        .slice(0, 16);
}


// Display a readable date and time
function formatDateTime(value) {
    if (!value) return "Not scheduled";

    return new Date(value).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}


// Status badge styling
function getStatusStyle(status) {
    const styles = {
        SCHEDULED: "bg-blue-100 text-blue-700",
        COMPLETED: "bg-green-100 text-green-700",
        CANCELLED: "bg-red-100 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
}


export default function Interviews() {

    const [interviews, setInterviews] = useState([]);
    const [applications, setApplications] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingInterview, setEditingInterview] = useState(null);

    const [formData, setFormData] = useState(initialForm);
    const [saving, setSaving] = useState(false);

    const [filter, setFilter] = useState("ALL");


    // Fetch interviews and applications from Django
    const fetchData = async () => {

        try {
            setLoading(true);
            setError("");

            const [interviewResponse, applicationResponse] =
                await Promise.all([
                    api.get("api/applications/interviews/"),
                    api.get("api/applications/"),
                ]);

            setInterviews(interviewResponse.data);
            setApplications(applicationResponse.data);

        } catch (err) {
            console.error(err);
            setError("Unable to load interviews. Please try again.");

        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        fetchData();
    }, []);


    // Update form fields
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };


    // Open form for creating an interview
    const handleAdd = () => {

        setEditingInterview(null);
        setFormData(initialForm);

        setError("");
        setSuccess("");

        setShowForm(true);
    };


    // Open form with existing interview details
    const handleEdit = (interview) => {

        setEditingInterview(interview);

        setFormData({
            application: interview.application || "",
            interview_round: interview.interview_round,
            interview_mode: interview.interview_mode,
            interview_at: formatDateTimeForInput(interview.interview_at),
            status: interview.status,
            meeting_link: interview.meeting_link || "",
            location: interview.location || "",
            notes: interview.notes || "",
        });

        setError("");
        setSuccess("");

        setShowForm(true);
    };


    // Create or update an interview
    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.application) {
            setError("Please select a job application.");
            return;
        }

        if (!formData.interview_at) {
            setError("Please select the interview date and time.");
            return;
        }

        const payload = {
            ...formData,
            application: Number(formData.application),
            interview_at: new Date(formData.interview_at).toISOString(),
        };

        try {

            setSaving(true);

            if (editingInterview) {

                await api.patch(
                    `api/applications/interviews/${editingInterview.id}/`,
                    payload
                );

                setSuccess("Interview updated successfully.");

            } else {

                await api.post(
                    "api/applications/interviews/",
                    payload
                );

                setSuccess("Interview scheduled successfully.");
            }

            setShowForm(false);
            setEditingInterview(null);
            setFormData(initialForm);

            await fetchData();

        } catch (err) {

            console.error(err);

            const responseData = err.response?.data;

            if (responseData) {
                const messages = Object.entries(responseData)
                    .map(([field, value]) => {
                        const message = Array.isArray(value)
                            ? value.join(" ")
                            : String(value);

                        return `${field}: ${message}`;
                    });

                setError(messages.join(" | "));
            } else {
                setError("Something went wrong. Please try again.");
            }

        } finally {
            setSaving(false);
        }
    };


    // Delete an interview
    const handleDelete = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this interview?"
        );

        if (!confirmed) return;

        try {

            await api.delete(
                `api/applications/interviews/${id}/`
            );

            setInterviews((previous) =>
                previous.filter((item) => item.id !== id)
            );

            setSuccess("Interview deleted successfully.");
            setError("");

        } catch (err) {

            console.error(err);
            setError("Unable to delete this interview.");

        }
    };


    // Filter interviews by status
    const filteredInterviews = interviews.filter((interview) => {

        if (filter === "ALL") return true;

        return interview.status === filter;
    });


    // Dashboard statistics
    const totalInterviews = interviews.length;

    const scheduledInterviews = interviews.filter(
        (item) => item.status === "SCHEDULED"
    ).length;

    const completedInterviews = interviews.filter(
        (item) => item.status === "COMPLETED"
    ).length;

    const cancelledInterviews = interviews.filter(
        (item) => item.status === "CANCELLED"
    ).length;


    return (

        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-7xl">

                {/* Header */}

                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                            Interview Management
                        </p>

                        <h1 className="mt-2 text-3xl font-bold text-gray-900">
                            Your Interviews
                        </h1>

                        <p className="mt-2 text-gray-500">
                            Keep track of your interviews and stay prepared.
                        </p>
                    </div>

                    <button
                        onClick={handleAdd}
                        disabled={applications.length === 0}
                        className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        + Schedule Interview
                    </button>

                </div>


                {/* Messages */}

                {error && (
                    <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                        {success}
                    </div>
                )}


                {/* Statistics */}

                <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                    <StatCard
                        title="Total Interviews"
                        value={totalInterviews}
                        description="All your interviews"
                        icon="📋"
                    />

                    <StatCard
                        title="Scheduled"
                        value={scheduledInterviews}
                        description="Upcoming or pending"
                        icon="📅"
                    />

                    <StatCard
                        title="Completed"
                        value={completedInterviews}
                        description="Finished interviews"
                        icon="✅"
                    />

                    <StatCard
                        title="Cancelled"
                        value={cancelledInterviews}
                        description="Cancelled interviews"
                        icon="✕"
                    />

                </div>


                {/* Interview List */}

                <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">

                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">

                        <div>
                            <h2 className="text-lg font-bold text-gray-900">
                                Interview Schedule
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Manage all your interview rounds.
                            </p>
                        </div>


                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-indigo-500"
                        >
                            <option value="ALL">All Interviews</option>
                            <option value="SCHEDULED">Scheduled</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>

                    </div>


                    <div className="p-5">

                        {loading ? (

                            <div className="py-12 text-center text-gray-500">
                                Loading interviews...
                            </div>

                        ) : filteredInterviews.length === 0 ? (

                            <div className="py-14 text-center">

                                <div className="mb-4 text-5xl">
                                    📅
                                </div>

                                <h3 className="text-lg font-semibold text-gray-800">
                                    No interviews found
                                </h3>

                                <p className="mt-2 text-sm text-gray-500">
                                    Schedule an interview to start tracking your progress.
                                </p>

                                {applications.length > 0 && (
                                    <button
                                        onClick={handleAdd}
                                        className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                                    >
                                        Schedule your first interview
                                    </button>
                                )}

                            </div>

                        ) : (

                            <div className="space-y-4">

                                {filteredInterviews
                                    .slice()
                                    .sort(
                                        (a, b) =>
                                            new Date(a.interview_at) -
                                            new Date(b.interview_at)
                                    )
                                    .map((interview) => (

                                        <div
                                            key={interview.id}
                                            className="rounded-xl border border-gray-200 p-5 transition hover:border-indigo-200 hover:shadow-sm"
                                        >

                                            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">

                                                {/* Interview information */}

                                                <div className="flex-1">

                                                    <div className="flex flex-wrap items-center gap-3">

                                                        <h3 className="text-lg font-bold text-gray-900">
                                                            {interview.company_name || "Company"}
                                                        </h3>

                                                        <span
                                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(interview.status)}`}
                                                        >
                                                            {interview.status}
                                                        </span>

                                                    </div>


                                                    <p className="mt-1 text-sm text-gray-600">
                                                        {interview.job_role || "Job role"}
                                                    </p>


                                                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">

                                                        <InfoItem
                                                            label="Interview Round"
                                                            value={interview.interview_round?.replaceAll("_", " ")}
                                                        />

                                                        <InfoItem
                                                            label="Interview Mode"
                                                            value={interview.interview_mode}
                                                        />

                                                        <InfoItem
                                                            label="Date & Time"
                                                            value={formatDateTime(interview.interview_at)}
                                                        />

                                                        <InfoItem
                                                            label="Location"
                                                            value={interview.location || "Not specified"}
                                                        />

                                                    </div>


                                                    {interview.meeting_link && (

                                                        <a
                                                            href={interview.meeting_link}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="mt-4 inline-flex text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                                                        >
                                                            Join Meeting ↗
                                                        </a>

                                                    )}


                                                    {interview.notes && (

                                                        <p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                                                            <span className="font-semibold text-gray-800">
                                                                Notes:{" "}
                                                            </span>

                                                            {interview.notes}
                                                        </p>

                                                    )}

                                                </div>


                                                {/* Actions */}

                                                <div className="flex gap-2 lg:flex-col">

                                                    <button
                                                        onClick={() => handleEdit(interview)}
                                                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        onClick={() => handleDelete(interview.id)}
                                                        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                                                    >
                                                        Delete
                                                    </button>

                                                </div>

                                            </div>

                                        </div>

                                    ))}

                            </div>

                        )}

                    </div>

                </div>


                {/* No applications warning */}

                {applications.length === 0 && !loading && (

                    <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">

                        You need to add a job application before scheduling an interview.

                        <Link
                            to="/add-application"
                            className="ml-2 font-bold underline"
                        >
                            Add Application
                        </Link>

                    </div>

                )}

            </div>


            {/* Create / Edit Modal */}

            {showForm && (

                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">

                    <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">

                        <div className="flex items-center justify-between border-b border-gray-100 p-6">

                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    {editingInterview
                                        ? "Edit Interview"
                                        : "Schedule Interview"}
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Enter the interview details below.
                                </p>
                            </div>

                            <button
                                onClick={() => setShowForm(false)}
                                className="rounded-lg px-3 py-2 text-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                            >
                                ×
                            </button>

                        </div>


                        <form onSubmit={handleSubmit} className="space-y-5 p-6">

                            {/* Application */}

                            <FormField label="Job Application">

                                <select
                                    name="application"
                                    value={formData.application}
                                    onChange={handleChange}
                                    required
                                    className="form-input"
                                >
                                    <option value="">
                                        Select a job application
                                    </option>

                                    {applications.map((application) => (

                                        <option
                                            key={application.id}
                                            value={application.id}
                                        >
                                            {application.company_name} — {application.job_role}
                                        </option>

                                    ))}

                                </select>

                            </FormField>


                            {/* Round and Mode */}

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <FormField label="Interview Round">

                                    <select
                                        name="interview_round"
                                        value={formData.interview_round}
                                        onChange={handleChange}
                                        className="form-input"
                                    >
                                        <option value="ONLINE_ASSESSMENT">
                                            Online Assessment
                                        </option>

                                        <option value="TECHNICAL">
                                            Technical
                                        </option>

                                        <option value="HR">
                                            HR
                                        </option>

                                        <option value="MANAGERIAL">
                                            Managerial
                                        </option>

                                        <option value="OTHER">
                                            Other
                                        </option>

                                    </select>

                                </FormField>


                                <FormField label="Interview Mode">

                                    <select
                                        name="interview_mode"
                                        value={formData.interview_mode}
                                        onChange={handleChange}
                                        className="form-input"
                                    >
                                        <option value="ONLINE">Online</option>
                                        <option value="OFFLINE">Offline</option>
                                        <option value="PHONE">Phone</option>
                                    </select>

                                </FormField>

                            </div>


                            {/* Date and Status */}

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <FormField label="Date & Time">

                                    <input
                                        type="datetime-local"
                                        name="interview_at"
                                        value={formData.interview_at}
                                        onChange={handleChange}
                                        required
                                        className="form-input"
                                    />

                                </FormField>


                                <FormField label="Status">

                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        className="form-input"
                                    >
                                        <option value="SCHEDULED">
                                            Scheduled
                                        </option>

                                        <option value="COMPLETED">
                                            Completed
                                        </option>

                                        <option value="CANCELLED">
                                            Cancelled
                                        </option>

                                    </select>

                                </FormField>

                            </div>


                            {/* Meeting Link */}

                            <FormField label="Meeting Link">

                                <input
                                    type="url"
                                    name="meeting_link"
                                    value={formData.meeting_link}
                                    onChange={handleChange}
                                    placeholder="https://meet.google.com/..."
                                    className="form-input"
                                />

                            </FormField>


                            {/* Location */}

                            <FormField label="Location">

                                <input
                                    type="text"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="Office address or meeting location"
                                    className="form-input"
                                />

                            </FormField>


                            {/* Notes */}

                            <FormField label="Interview Notes">

                                <textarea
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Add preparation notes or other details..."
                                    className="form-input"
                                />

                            </FormField>


                            {/* Form actions */}

                            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingInterview
                                            ? "Update Interview"
                                            : "Schedule Interview"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    );
}


// Reusable statistics card
function StatCard({ title, value, description, icon }) {

    return (

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

                <p className="text-sm font-medium text-gray-500">
                    {title}
                </p>

                <span className="text-2xl">
                    {icon}
                </span>

            </div>

            <h3 className="mt-3 text-3xl font-bold text-gray-900">
                {value}
            </h3>

            <p className="mt-1 text-xs text-gray-500">
                {description}
            </p>

        </div>

    );
}


// Reusable interview information item
function InfoItem({ label, value }) {

    return (

        <div>

            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                {label}
            </p>

            <p className="mt-1 text-sm font-medium text-gray-700">
                {value || "Not specified"}
            </p>

        </div>

    );

}


// Reusable form field
function FormField({ label, children }) {

    return (

        <div>

            <label className="mb-2 block text-sm font-semibold text-gray-700">
                {label}
            </label>

            {children}

        </div>

    );

}