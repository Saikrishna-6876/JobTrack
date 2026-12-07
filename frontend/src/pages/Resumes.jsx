import { useEffect, useState } from "react";
import api from "../services/api";

function Resumes() {

    const [resumes, setResumes] = useState([]);
    const [name, setName] = useState("");
    const [file, setFile] = useState(null);

    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [replacingId, setReplacingId] = useState(null);

    const [error, setError] = useState("");

    // Fetch all resumes
    const fetchResumes = async () => {

        try {

            const response = await api.get("api/resumes/");

            setResumes(response.data);

        } catch (error) {

            setError("Unable to load resumes.");

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        fetchResumes();
    }, []);


    // Upload a new resume
    const handleUpload = async (e) => {

        e.preventDefault();

        if (!name.trim() || !file) {
            setError("Please enter a name and select a PDF.");
            return;
        }

        if (file.type !== "application/pdf") {
            setError("Only PDF files are allowed.");
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError("File size cannot exceed 10 MB.");
            return;
        }

        const formData = new FormData();

        formData.append("name", name);
        formData.append("file", file);

        try {

            setUploading(true);
            setError("");

            await api.post("api/resumes/", formData);

            setName("");
            setFile(null);

            document.getElementById("resume-file").value = "";

            await fetchResumes();

        } catch (error) {

            setError(
                error.response?.data?.file?.[0] ||
                error.response?.data?.name?.[0] ||
                "Resume upload failed."
            );

        } finally {

            setUploading(false);

        }
    };


    // Replace an existing resume PDF
    const handleReplace = async (resumeId, selectedFile) => {

        if (!selectedFile) return;

        if (selectedFile.type !== "application/pdf") {
            setError("Only PDF files are allowed.");
            return;
        }

        if (selectedFile.size > 10 * 1024 * 1024) {
            setError("File size cannot exceed 10 MB.");
            return;
        }

        const formData = new FormData();

        formData.append("file", selectedFile);

        try {

            setReplacingId(resumeId);
            setError("");

            await api.patch(
                `api/resumes/${resumeId}/`,
                formData
            );

            await fetchResumes();

            setError("");

        } catch (error) {

            setError(
                error.response?.data?.file?.[0] ||
                "Unable to replace resume."
            );

        } finally {

            setReplacingId(null);

        }
    };


    // Download a resume
    const handleDownload = async (id, resumeName) => {

        try {

            const response = await api.get(
                `api/resumes/${id}/download/`,
                {
                    responseType: "blob"
                }
            );

            const url = window.URL.createObjectURL(response.data);

            const link = document.createElement("a");

            link.href = url;
            link.download = `${resumeName}.pdf`;

            document.body.appendChild(link);

            link.click();

            link.remove();

            window.URL.revokeObjectURL(url);

        } catch (error) {

            setError("Unable to download resume.");

        }
    };


    // Delete a resume
    const handleDelete = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this resume?"
        );

        if (!confirmed) return;

        try {

            await api.delete(`api/resumes/${id}/`);

            setResumes((previous) =>
                previous.filter((resume) => resume.id !== id)
            );

        } catch (error) {

            setError("Unable to delete resume.");

        }
    };


    return (

        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">

            <div className="mx-auto max-w-5xl">

                {/* Page heading */}

                <div className="mb-8">

                    <h1 className="text-3xl font-bold text-slate-900">
                        My Resumes
                    </h1>

                    <p className="mt-2 text-slate-500">
                        Manage your resumes and choose the right one for each application.
                    </p>

                </div>


                {/* Upload section */}

                <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                    <h2 className="mb-5 text-xl font-semibold text-slate-800">
                        Upload a Resume
                    </h2>

                    <form onSubmit={handleUpload} className="space-y-4">

                        <div>

                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Resume Name
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Example: Python Developer Resume"
                                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />

                        </div>


                        <div>

                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Select PDF
                            </label>

                            <input
                                id="resume-file"
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={(e) => setFile(e.target.files[0] || null)}
                                className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                            />

                            <p className="mt-1 text-xs text-slate-500">
                                PDF only · Maximum file size: 10 MB
                            </p>

                        </div>


                        {error && (

                            <p className="text-sm text-red-600">
                                {error}
                            </p>

                        )}


                        <button
                            type="submit"
                            disabled={uploading}
                            className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
                        >

                            {uploading ? "Uploading..." : "Upload Resume"}

                        </button>

                    </form>

                </div>


                {/* Resume list */}

                <div>

                    <h2 className="mb-4 text-xl font-semibold text-slate-800">
                        Your Uploaded Resumes
                    </h2>


                    {loading ? (

                        <p className="text-slate-500">
                            Loading resumes...
                        </p>

                    ) : resumes.length === 0 ? (

                        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">

                            <p className="font-medium text-slate-700">
                                No resumes uploaded yet.
                            </p>

                            <p className="mt-2 text-sm text-slate-500">
                                Upload your first resume to get started.
                            </p>

                        </div>

                    ) : (

                        <div className="space-y-3">

                            {resumes.map((resume) => (

                                <div
                                    key={resume.id}
                                    className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                                >

                                    <div>

                                        <h3 className="font-semibold text-slate-800">
                                            {resume.name}
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Uploaded on{" "}
                                            {new Date(
                                                resume.created_at
                                            ).toLocaleDateString()}
                                        </p>

                                    </div>


                                    <div className="flex flex-wrap gap-2">

                                        {/* Download */}

                                        <button
                                            onClick={() =>
                                                handleDownload(
                                                    resume.id,
                                                    resume.name
                                                )
                                            }
                                            className="rounded-lg bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
                                        >
                                            Download
                                        </button>


                                        {/* Replace */}

                                        <label className={`cursor-pointer rounded-lg bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100 ${replacingId === resume.id ? "pointer-events-none opacity-50" : ""}`}>

                                            {replacingId === resume.id
                                                ? "Replacing..."
                                                : "Replace PDF"}

                                            <input
                                                type="file"
                                                accept=".pdf,application/pdf"
                                                className="hidden"
                                                disabled={replacingId !== null}
                                                onChange={(e) => {

                                                    const selectedFile = e.target.files[0];

                                                    if (selectedFile) {
                                                        handleReplace(
                                                            resume.id,
                                                            selectedFile
                                                        );
                                                    }

                                                    e.target.value = "";

                                                }}
                                            />

                                        </label>


                                        {/* Delete */}

                                        <button
                                            onClick={() =>
                                                handleDelete(resume.id)
                                            }
                                            className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                                        >
                                            Delete
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

            </div>

        </div>

    );

}

export default Resumes;