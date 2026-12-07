import { useEffect, useState } from "react";
import api from "../services/api";

import {
    enablePushNotifications,
    disablePushNotifications,
} from "../services/pushNotifications";


const initialForm = {
    title: "",
    description: "",
    remind_at: "",
    priority: "MEDIUM",
    application: "",
    interview: "",
};


function formatDateTimeForInput(value) {
    if (!value) return "";

    const date = new Date(value);
    const offset = date.getTimezoneOffset();

    return new Date(date.getTime() - offset * 60000)
        .toISOString()
        .slice(0, 16);
}


function formatDate(value) {
    if (!value) return "No date";

    return new Date(value).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}


function isOverdue(reminder) {
    return new Date(reminder.remind_at) < new Date();
}


function priorityStyle(priority) {
    const styles = {
        HIGH: "bg-red-100 text-red-700",
        MEDIUM: "bg-amber-100 text-amber-700",
        LOW: "bg-green-100 text-green-700",
    };

    return styles[priority] || "bg-gray-100 text-gray-700";
}


export default function Reminders() {

    const [reminders, setReminders] = useState([]);
    const [applications, setApplications] = useState([]);
    const [interviews, setInterviews] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingReminder, setEditingReminder] = useState(null);

    const [formData, setFormData] = useState(initialForm);

    const [filter, setFilter] = useState("ALL");
    const [search, setSearch] = useState("");

    // Notification states
    const [notificationStatus, setNotificationStatus] = useState("checking");
    const [notificationLoading, setNotificationLoading] = useState(false);


    // Check browser notification status
    const checkNotificationStatus = async () => {

        if (!("Notification" in window) ||
            !("serviceWorker" in navigator) ||
            !("PushManager" in window)) {

            setNotificationStatus("unsupported");
            return;
        }

        if (Notification.permission === "denied") {
            setNotificationStatus("blocked");
            return;
        }

        try {

            const registration =
                await navigator.serviceWorker.getRegistration();

            if (registration) {

                const subscription =
                    await registration.pushManager.getSubscription();

                if (subscription) {
                    setNotificationStatus("enabled");
                    return;
                }
            }

            setNotificationStatus("not-enabled");

        } catch (err) {
            console.error("Notification status check failed:", err);
            setNotificationStatus("not-enabled");
        }
    };


    // Enable notifications
    const handleEnableNotifications = async () => {

        try {

            setNotificationLoading(true);
            setError("");
            setSuccess("");

            await enablePushNotifications();

            setNotificationStatus("enabled");

            setSuccess(
                "Browser notifications enabled successfully!"
            );

        } catch (err) {

            console.error(err);

            setError(
                err.message || "Unable to enable notifications."
            );

            await checkNotificationStatus();

        } finally {

            setNotificationLoading(false);

        }
    };


    // Disable notifications
    const handleDisableNotifications = async () => {

        try {

            setNotificationLoading(true);
            setError("");
            setSuccess("");

            await disablePushNotifications();

            setNotificationStatus("not-enabled");

            setSuccess(
                "Browser notifications disabled successfully."
            );

        } catch (err) {

            console.error(err);

            setError(
                err.response?.data?.error ||
                err.message ||
                "Unable to disable notifications."
            );

            await checkNotificationStatus();

        } finally {

            setNotificationLoading(false);

        }
    };


    // Fetch reminders, applications and interviews
    const fetchData = async () => {

        try {

            setLoading(true);
            setError("");

            const [
                reminderResponse,
                applicationResponse,
                interviewResponse,
            ] = await Promise.all([
                api.get("api/applications/reminders/"),
                api.get("api/applications/"),
                api.get("api/applications/interviews/"),
            ]);

            setReminders(reminderResponse.data);
            setApplications(applicationResponse.data);
            setInterviews(interviewResponse.data);

        } catch (err) {

            console.error(err);
            setError("Unable to load reminders. Please try again.");

        } finally {

            setLoading(false);

        }
    };


    useEffect(() => {

        fetchData();
        checkNotificationStatus();

    }, []);


    // Update form values
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };


    // Open create form
    const handleAdd = () => {

        setEditingReminder(null);
        setFormData(initialForm);

        setError("");
        setSuccess("");

        setShowForm(true);
    };


    // Open edit form
    const handleEdit = (reminder) => {

        setEditingReminder(reminder);

        setFormData({
            title: reminder.title || "",
            description: reminder.description || "",
            remind_at: formatDateTimeForInput(reminder.remind_at),
            priority: reminder.priority,
            application: reminder.application || "",
            interview: reminder.interview || "",
        });

        setError("");
        setSuccess("");

        setShowForm(true);
    };


    // Create or update reminder
    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.title.trim()) {
            setError("Please enter a reminder title.");
            return;
        }

        if (!formData.remind_at) {
            setError("Please select a reminder date and time.");
            return;
        }

        const payload = {
            title: formData.title.trim(),
            description: formData.description,
            priority: formData.priority,

            application: formData.application
                ? Number(formData.application)
                : null,

            interview: formData.interview
                ? Number(formData.interview)
                : null,

            remind_at: new Date(formData.remind_at).toISOString(),
        };

        try {

            setSaving(true);

            if (editingReminder) {

                await api.patch(
                    `api/applications/reminders/${editingReminder.id}/`,
                    payload
                );

                setSuccess("Reminder updated successfully.");

            } else {

                await api.post(
                    "api/applications/reminders/",
                    payload
                );

                setSuccess("Reminder created successfully.");

            }

            setShowForm(false);
            setEditingReminder(null);
            setFormData(initialForm);

            await fetchData();

        } catch (err) {

            console.error(err);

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

                setError("Unable to save reminder.");

            }

        } finally {

            setSaving(false);

        }
    };


    // Delete reminder
    const handleDelete = async (id) => {

        if (!window.confirm("Delete this reminder?")) return;

        try {

            await api.delete(
                `api/applications/reminders/${id}/`
            );

            setReminders((previous) =>
                previous.filter((item) => item.id !== id)
            );

            setSuccess("Reminder deleted successfully.");
            setError("");

        } catch (err) {

            console.error(err);
            setError("Unable to delete reminder.");

        }
    };


    // Statistics
    const total = reminders.length;

    const overdue = reminders.filter(isOverdue).length;

    const upcoming = total - overdue;

    const highPriority = reminders.filter(
        (item) => item.priority === "HIGH"
    ).length;


    // Search and filtering
    const filteredReminders = reminders

        .filter((reminder) => {

            const matchesFilter =
                filter === "ALL" ||
                (filter === "UPCOMING" && !isOverdue(reminder)) ||
                (filter === "OVERDUE" && isOverdue(reminder));

            const matchesSearch =
                reminder.title.toLowerCase().includes(
                    search.toLowerCase()
                ) ||
                (reminder.description || "")
                    .toLowerCase()
                    .includes(search.toLowerCase());

            return matchesFilter && matchesSearch;
        })

        .sort(
            (a, b) =>
                new Date(a.remind_at) - new Date(b.remind_at)
        );


    return (

        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                    <div>

                        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                            Productivity
                        </p>

                        <h1 className="mt-2 text-3xl font-bold text-gray-900">
                            Reminders
                        </h1>

                        <p className="mt-2 text-gray-500">
                            Never miss an important application deadline or interview.
                        </p>

                    </div>

                    <button
                        onClick={handleAdd}
                        className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                    >
                        + Create Reminder
                    </button>

                </div>


                {/* Alerts */}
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


                {/* Push Notification Settings */}
                <div className="mb-8 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">

                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                        <div>

                            <div className="flex items-center gap-2">

                                <span className="text-2xl">
                                    🔔
                                </span>

                                <h2 className="text-lg font-bold text-gray-900">
                                    Push Notifications
                                </h2>

                            </div>

                            <p className="mt-2 text-sm text-gray-500">
                                Receive reminder notifications even when JobTrack is closed.
                            </p>

                            <div className="mt-3">

                                {notificationStatus === "checking" && (
                                    <span className="text-sm text-gray-500">
                                        Checking notification status...
                                    </span>
                                )}

                                {notificationStatus === "enabled" && (
                                    <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                                        <span>●</span>
                                        Notifications Enabled
                                    </span>
                                )}

                                {notificationStatus === "not-enabled" && (
                                    <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                                        <span>●</span>
                                        Notifications Not Enabled
                                    </span>
                                )}

                                {notificationStatus === "blocked" && (
                                    <span className="inline-flex items-center gap-2 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                                        <span>●</span>
                                        Permission Blocked
                                    </span>
                                )}

                                {notificationStatus === "unsupported" && (
                                    <span className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                                        <span>●</span>
                                        Browser Not Supported
                                    </span>
                                )}

                            </div>

                        </div>


                        <div>

                            {notificationStatus === "enabled" ? (

                                <button
                                    onClick={handleDisableNotifications}
                                    disabled={notificationLoading}
                                    className="w-full rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 sm:w-auto"
                                >
                                    {notificationLoading
                                        ? "Disabling..."
                                        : "Disable Notifications"}
                                </button>

                            ) : (

                                <button
                                    onClick={handleEnableNotifications}
                                    disabled={
                                        notificationLoading ||
                                        notificationStatus === "checking" ||
                                        notificationStatus === "blocked" ||
                                        notificationStatus === "unsupported"
                                    }
                                    className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                                >
                                    {notificationLoading
                                        ? "Enabling..."
                                        : "Enable Notifications"}
                                </button>

                            )}

                        </div>

                    </div>

                    {notificationStatus === "blocked" && (
                        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            Notifications are blocked by your browser. Open your browser's site settings for localhost and allow notifications, then refresh JobTrack.
                        </p>
                    )}

                    {notificationStatus === "unsupported" && (
                        <p className="mt-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                            Your current browser does not support the required push notification features. Try a recent version of Chrome or Edge.
                        </p>
                    )}

                </div>


                {/* Statistics */}
                <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                    <StatCard
                        title="Total Reminders"
                        value={total}
                        icon="📋"
                        description="All reminders"
                    />

                    <StatCard
                        title="Upcoming"
                        value={upcoming}
                        icon="⏳"
                        description="Scheduled reminders"
                    />

                    <StatCard
                        title="Overdue"
                        value={overdue}
                        icon="⚠️"
                        description="Past their scheduled time"
                    />

                    <StatCard
                        title="High Priority"
                        value={highPriority}
                        icon="🔴"
                        description="Important reminders"
                    />

                </div>


                {/* Reminder List */}
                <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">

                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">

                        <div>

                            <h2 className="text-lg font-bold text-gray-900">
                                Your Reminders
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Organize your upcoming tasks.
                            </p>

                        </div>


                        <div className="flex flex-col gap-3 sm:flex-row">

                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search reminders..."
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-indigo-500"
                            />

                            <select
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-indigo-500"
                            >
                                <option value="ALL">All</option>
                                <option value="UPCOMING">Upcoming</option>
                                <option value="OVERDUE">Overdue</option>
                            </select>

                        </div>

                    </div>


                    <div className="p-5">

                        {loading ? (

                            <div className="py-12 text-center text-gray-500">
                                Loading reminders...
                            </div>

                        ) : filteredReminders.length === 0 ? (

                            <div className="py-14 text-center">

                                <div className="mb-4 text-5xl">
                                    🔔
                                </div>

                                <h3 className="text-lg font-semibold text-gray-800">
                                    No reminders found
                                </h3>

                                <p className="mt-2 text-sm text-gray-500">
                                    Create a reminder to keep track of your important tasks.
                                </p>

                                {reminders.length === 0 && (
                                    <button
                                        onClick={handleAdd}
                                        className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                                    >
                                        Create your first reminder
                                    </button>
                                )}

                            </div>

                        ) : (

                            <div className="space-y-4">

                                {filteredReminders.map((reminder) => (

                                    <div
                                        key={reminder.id}
                                        className={`rounded-xl border p-5 transition hover:shadow-sm ${
                                            isOverdue(reminder)
                                                ? "border-red-200 bg-red-50/40"
                                                : "border-gray-200 hover:border-indigo-200"
                                        }`}
                                    >

                                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">

                                            <div className="flex-1">

                                                <div className="flex flex-wrap items-center gap-2">

                                                    <h3 className="text-lg font-bold text-gray-900">
                                                        {reminder.title}
                                                    </h3>

                                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyle(reminder.priority)}`}>
                                                        {reminder.priority} PRIORITY
                                                    </span>

                                                    {isOverdue(reminder) && (
                                                        <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                                                            OVERDUE
                                                        </span>
                                                    )}

                                                </div>


                                                {reminder.description && (
                                                    <p className="mt-2 text-sm leading-relaxed text-gray-600">
                                                        {reminder.description}
                                                    </p>
                                                )}


                                                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">

                                                    <InfoItem
                                                        label="Reminder Date"
                                                        value={formatDate(reminder.remind_at)}
                                                    />

                                                    <InfoItem
                                                        label="Priority"
                                                        value={reminder.priority}
                                                    />

                                                </div>


                                                {(reminder.application_company || reminder.interview_round) && (
                                                    <p className="mt-3 text-sm text-gray-600">
                                                        Linked to:{" "}
                                                        {reminder.application_company || reminder.interview_round}
                                                    </p>
                                                )}

                                            </div>


                                            {/* Actions */}
                                            <div className="flex flex-wrap gap-2 lg:flex-col">

                                                <button
                                                    onClick={() => handleEdit(reminder)}
                                                    className="rounded-lg border border-indigo-200 px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(reminder.id)}
                                                    className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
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

            </div>


            {/* Create / Edit Modal */}
            {showForm && (

                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">

                    <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">

                        <div className="flex items-center justify-between border-b border-gray-100 p-6">

                            <div>

                                <h2 className="text-xl font-bold text-gray-900">
                                    {editingReminder
                                        ? "Edit Reminder"
                                        : "Create Reminder"}
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Add details for your reminder.
                                </p>

                            </div>

                            <button
                                onClick={() => setShowForm(false)}
                                className="rounded-lg px-3 py-2 text-xl text-gray-400 hover:bg-gray-100"
                            >
                                ×
                            </button>

                        </div>


                        <form onSubmit={handleSubmit} className="space-y-5 p-6">

                            <FormField label="Reminder Title">

                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Example: Prepare for technical interview"
                                    required
                                    className="form-input"
                                />

                            </FormField>


                            <FormField label="Description">

                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Add additional details..."
                                    className="form-input"
                                />

                            </FormField>


                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <FormField label="Reminder Date & Time">

                                    <input
                                        type="datetime-local"
                                        name="remind_at"
                                        value={formData.remind_at}
                                        onChange={handleChange}
                                        required
                                        className="form-input"
                                    />

                                </FormField>


                                <FormField label="Priority">

                                    <select
                                        name="priority"
                                        value={formData.priority}
                                        onChange={handleChange}
                                        className="form-input"
                                    >
                                        <option value="LOW">Low</option>
                                        <option value="MEDIUM">Medium</option>
                                        <option value="HIGH">High</option>
                                    </select>

                                </FormField>

                            </div>


                            <div className="border-t border-gray-100 pt-5">

                                <h3 className="mb-4 font-semibold text-gray-800">
                                    Link to an Application or Interview
                                </h3>


                                <div className="space-y-4">

                                    <FormField label="Job Application">

                                        <select
                                            name="application"
                                            value={formData.application}
                                            onChange={(e) => {

                                                setFormData((previous) => ({
                                                    ...previous,
                                                    application: e.target.value,
                                                    interview: "",
                                                }));

                                            }}
                                            className="form-input"
                                        >

                                            <option value="">
                                                No application linked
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


                                    <FormField label="Interview">

                                        <select
                                            name="interview"
                                            value={formData.interview}
                                            onChange={handleChange}
                                            className="form-input"
                                        >

                                            <option value="">
                                                No interview linked
                                            </option>

                                            {interviews

                                                .filter((interview) =>
                                                    !formData.application ||
                                                    String(interview.application) === String(formData.application)
                                                )

                                                .map((interview) => (

                                                    <option
                                                        key={interview.id}
                                                        value={interview.id}
                                                    >
                                                        {interview.company_name || "Company"} — {interview.interview_round}
                                                    </option>

                                                ))}

                                        </select>

                                    </FormField>

                                </div>

                            </div>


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
                                        : editingReminder
                                            ? "Update Reminder"
                                            : "Create Reminder"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    );

}


// Statistics card
function StatCard({ title, value, description, icon }) {

    return (

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

                <p className="text-sm font-medium text-gray-500">
                    {title}
                </p>

                <span className="text-2xl">{icon}</span>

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


// Information item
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


// Form field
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