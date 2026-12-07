import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function EditApplication() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        company_name: "",
        job_role: "",
        job_location: "",
        job_type: "FULL_TIME",
        status: "APPLIED",
        job_description: "",
        applied_date: "",
        resume: "",
    });

    const [resumes, setResumes] = useState([]);
    const [resumeLoading, setResumeLoading] = useState(true);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadData = async () => {
            try {
                const response = await api.get(`api/applications/${id}/`);

                setFormData({
                    company_name: response.data.company_name,
                    job_role: response.data.job_role,
                    job_location: response.data.job_location || "",
                    job_type: response.data.job_type,
                    status: response.data.status,
                    job_description: response.data.job_description || "",
                    applied_date: response.data.applied_date,
                    resume: response.data.resume
                        ? String(response.data.resume)
                        : "",
                });
            } catch (err) {
                console.error(err);
                setError("Unable to load this application.");
            } finally {
                setLoading(false);
            }

            try {
                const response = await api.get("api/resumes/");
                setResumes(response.data);
            } catch (err) {
                console.error("Unable to load resumes:", err);
            } finally {
                setResumeLoading(false);
            }
        };

        loadData();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!formData.company_name.trim() || !formData.job_role.trim()) {
            setError("Company name and job role are required.");
            return;
        }

        const today = new Date().toLocaleDateString("en-CA");

        if (formData.applied_date > today) {
            setError("Applied date cannot be in the future.");
            return;
        }

        try {
            setSaving(true);

            await api.patch(`api/applications/${id}/`, {
                ...formData,
                company_name: formData.company_name.trim(),
                job_role: formData.job_role.trim(),
                job_location: formData.job_location.trim(),
                resume: formData.resume || null,
            });

            navigate("/applications");

        } catch (err) {
            console.error(err);

            const responseData = err.response?.data;

            if (responseData && typeof responseData === "object") {
                setError(
                    Object.entries(responseData)
                        .map(([field, messages]) =>
                            `${field}: ${Array.isArray(messages) ? messages.join(", ") : messages}`
                        )
                        .join(" | ")
                );
            } else {
                setError("Unable to update application.");
            }

        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-10 text-center">Loading application...</div>;
    }

    if (error && !formData.company_name) {
        return (
            <div className="p-10 text-center text-red-600">
                {error}
                <div>
                    <Link to="/applications" className="text-blue-600 underline">
                        Back to Applications
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-10">

            <div className="max-w-3xl mx-auto">

                <Link
                    to="/applications"
                    className="text-blue-600 hover:underline text-sm"
                >
                    ← Back to Applications
                </Link>

                <div className="mt-6 mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">
                        Edit Application
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Update your job application details.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 md:p-8"
                >

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        <FormField label="Company Name *">
                            <input
                                name="company_name"
                                value={formData.company_name}
                                onChange={handleChange}
                                required
                                maxLength={200}
                                className="form-input"
                            />
                        </FormField>

                        <FormField label="Job Role *">
                            <input
                                name="job_role"
                                value={formData.job_role}
                                onChange={handleChange}
                                required
                                maxLength={200}
                                className="form-input"
                            />
                        </FormField>

                        <FormField label="Job Location">
                            <input
                                name="job_location"
                                value={formData.job_location}
                                onChange={handleChange}
                                maxLength={200}
                                className="form-input"
                            />
                        </FormField>

                        <FormField label="Job Type">
                            <select
                                name="job_type"
                                value={formData.job_type}
                                onChange={handleChange}
                                className="form-input"
                            >
                                <option value="FULL_TIME">Full Time</option>
                                <option value="PART_TIME">Part Time</option>
                                <option value="INTERNSHIP">Internship</option>
                                <option value="CONTRACT">Contract</option>
                            </select>
                        </FormField>

                        <FormField label="Application Status">
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="form-input"
                            >
                                <option value="APPLIED">Applied</option>
                                <option value="INTERVIEW">Interview</option>
                                <option value="SELECTED">Selected</option>
                                <option value="REJECTED">Rejected</option>
                            </select>
                        </FormField>

                        <FormField label="Applied Date *">
                            <input
                                type="date"
                                name="applied_date"
                                value={formData.applied_date}
                                onChange={handleChange}
                                max={new Date().toLocaleDateString("en-CA")}
                                required
                                className="form-input"
                            />
                        </FormField>

                    </div>

                    <div className="mt-6">
                        <FormField label="Job Description">
                            <textarea
                                name="job_description"
                                value={formData.job_description}
                                onChange={handleChange}
                                rows="5"
                                className="form-input resize-y"
                            />
                        </FormField>
                    </div>

                    {/* Resume Selection */}

                    <div className="mt-6">
                        <FormField label="Resume Used (Optional)">
                            <select
                                name="resume"
                                value={formData.resume}
                                onChange={handleChange}
                                className="form-input"
                                disabled={resumeLoading}
                            >
                                <option value="">
                                    {resumeLoading
                                        ? "Loading resumes..."
                                        : "No resume selected"}
                                </option>

                                {resumes.map(resume => (
                                    <option
                                        key={resume.id}
                                        value={resume.id}
                                    >
                                        {resume.name}
                                    </option>
                                ))}
                            </select>

                            <p className="text-xs text-slate-500 mt-2">
                                Change the resume associated with this application
                                or remove the selection.
                            </p>
                        </FormField>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-end gap-3 mt-8">

                        <Link
                            to="/applications"
                            className="text-center border border-slate-300 px-6 py-3 rounded-lg hover:bg-slate-50"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            disabled={saving}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                        >
                            {saving ? "Updating..." : "Update Application"}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

function FormField({ label, children }) {
    return (
        <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
                {label}
            </label>

            {children}
        </div>
    );
}

export default EditApplication;