import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    DndContext,
    closestCenter,
    useDraggable,
    useDroppable,
} from "@dnd-kit/core";

import api from "../services/api";

const columns = [
    {
        id: "APPLIED",
        title: "Applied",
        color: "border-blue-500",
        badge: "bg-blue-100 text-blue-700",
    },
    {
        id: "INTERVIEW",
        title: "Interview",
        color: "border-amber-500",
        badge: "bg-amber-100 text-amber-700",
    },
    {
        id: "SELECTED",
        title: "Selected",
        color: "border-green-500",
        badge: "bg-green-100 text-green-700",
    },
    {
        id: "REJECTED",
        title: "Rejected",
        color: "border-red-500",
        badge: "bg-red-100 text-red-700",
    },
];

function Kanban() {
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
            setError("Unable to load applications.");
        } finally {
            setLoading(false);
        }
    };

    const handleDragEnd = async (event) => {
        const { active, over } = event;

        if (!over) return;

        const applicationId = active.id;
        const newStatus = over.id;

        const application = applications.find(
            app => String(app.id) === String(applicationId)
        );

        if (!application || application.status === newStatus) {
            return;
        }

        const previousApplications = [...applications];

        // Update the board immediately.
        setApplications(previous =>
            previous.map(app =>
                app.id === application.id
                    ? { ...app, status: newStatus }
                    : app
            )
        );

        try {
            // Save the new status in Django.
            await api.patch(
                `api/applications/${application.id}/`,
                { status: newStatus }
            );

            setError("");

        } catch (err) {
            console.error(err);

            // Restore the previous board if the request fails.
            setApplications(previousApplications);

            setError(
                "Unable to update application status. Please try again."
            );
        }
    };

    if (loading) {
        return (
            <div className="p-10 text-center text-slate-500">
                Loading Kanban board...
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
                            Application Board
                        </h1>

                        <p className="text-slate-500 mt-2">
                            Drag and drop applications to update their progress.
                        </p>
                    </div>

                    <Link
                        to="/add-application"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg"
                    >
                        + Add Application
                    </Link>

                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                {/* Summary */}

                <div className="bg-white border border-slate-200 rounded-xl p-5 mb-8 shadow-sm">

                    <p className="text-sm text-slate-500">
                        Total Applications
                    </p>

                    <h2 className="text-3xl font-bold text-slate-900 mt-2">
                        {applications.length}
                    </h2>

                </div>

                {/* Kanban Board */}

                <DndContext
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                >

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 items-start">

                        {columns.map(column => {

                            const columnApplications = applications.filter(
                                app => app.status === column.id
                            );

                            return (
                                <KanbanColumn
                                    key={column.id}
                                    column={column}
                                    applications={columnApplications}
                                />
                            );
                        })}

                    </div>

                </DndContext>

            </div>

        </div>
    );
}


// Individual Kanban column

function KanbanColumn({ column, applications }) {

    const { setNodeRef, isOver } = useDroppable({
        id: column.id,
    });

    return (
        <div
            ref={setNodeRef}
            className={`bg-slate-100 rounded-xl p-4 border-t-4 ${column.color} min-h-80 transition ${
                isOver ? "bg-blue-50 ring-2 ring-blue-300" : ""
            }`}
        >

            {/* Column Header */}

            <div className="flex justify-between items-center mb-5">

                <h2 className="font-semibold text-slate-800">
                    {column.title}
                </h2>

                <span className={`text-xs font-bold px-3 py-1 rounded-full ${column.badge}`}>
                    {applications.length}
                </span>

            </div>

            {/* Application Cards */}

            <div className="space-y-4">

                {applications.map(application => (
                    <ApplicationCard
                        key={application.id}
                        application={application}
                    />
                ))}

                {applications.length === 0 && (
                    <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center text-sm text-slate-400">
                        Drop applications here
                    </div>
                )}

            </div>

        </div>
    );
}


// Individual draggable application card

function ApplicationCard({ application }) {

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        isDragging,
    } = useDraggable({
        id: String(application.id),
    });

    const style = transform
        ? {
            transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        }
        : undefined;

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            className={`bg-white p-4 rounded-lg border border-slate-200 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition ${
                isDragging ? "opacity-40 shadow-lg" : ""
            }`}
        >

            <h3 className="font-semibold text-slate-900">
                {application.company_name}
            </h3>

            <p className="text-sm text-slate-600 mt-1">
                {application.job_role}
            </p>

            <div className="border-t border-slate-100 mt-4 pt-3 space-y-2">

                <p className="text-xs text-slate-500">
                    📍 {application.job_location || "Location not specified"}
                </p>

                <p className="text-xs text-slate-500">
                    💼 {application.job_type.replace("_", " ")}
                </p>

                <p className="text-xs text-slate-500">
                    📅 Applied: {application.applied_date}
                </p>

            </div>

            <div className="mt-4">

                <Link
                    to={`/applications/${application.id}/edit`}
                    onPointerDown={event => event.stopPropagation()}
                    onClick={event => event.stopPropagation()}
                    className="text-blue-600 text-xs font-semibold hover:underline"
                >
                    View / Edit Application
                </Link>

            </div>

        </div>
    );
}

export default Kanban;