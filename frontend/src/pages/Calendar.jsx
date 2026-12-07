import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";

import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import classicThemePlugin from "@fullcalendar/react/themes/classic";

// FullCalendar 7 requires these styles.
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import "@fullcalendar/react/themes/classic/palette.css";

import api from "../services/api";


function Calendar() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedEvent, setSelectedEvent] = useState(null);

    useEffect(() => {
        fetchCalendarEvents();
    }, []);

    const fetchCalendarEvents = async () => {
        try {
            setLoading(true);
            setError("");

            const [applicationsResponse, interviewsResponse, remindersResponse] =
                await Promise.all([
                    api.get("api/applications/"),
                    api.get("api/applications/interviews/"),
                    api.get("api/applications/reminders/"),
                ]);

            const applications = applicationsResponse.data.map((app) => ({
                id: `application-${app.id}`,
                title: `${app.job_role} · ${app.company_name}`,
                start: app.applied_date,
                allDay: true,
                backgroundColor: "#4f46e5",
                borderColor: "#4f46e5",
                extendedProps: {
                    type: "Application",
                    company: app.company_name,
                    role: app.job_role,
                    location: app.job_location,
                    status: app.status,
                },
            }));

            const interviews = interviewsResponse.data.map((interview) => ({
                id: `interview-${interview.id}`,
                title: `Interview · ${interview.job_role} · ${interview.company_name}`,
                start: interview.interview_at,
                backgroundColor: "#0891b2",
                borderColor: "#0891b2",
                extendedProps: {
                    type: "Interview",
                    company: interview.company_name,
                    role: interview.job_role,
                    round: interview.interview_round,
                    mode: interview.interview_mode,
                    status: interview.status,
                    meetingLink: interview.meeting_link,
                },
            }));

            const reminders = remindersResponse.data.map((reminder) => ({
                id: `reminder-${reminder.id}`,
                title: `Reminder · ${reminder.title}`,
                start: reminder.remind_at,
                backgroundColor: "#d97706",
                borderColor: "#d97706",
                extendedProps: {
                    type: "Reminder",
                    description: reminder.description,
                    priority: reminder.priority,
                    status: reminder.status,
                    company: reminder.application_company,
                },
            }));

            setEvents([
                ...applications,
                ...interviews,
                ...reminders,
            ]);

        } catch (err) {
            console.error("Calendar loading error:", err);
            setError("Unable to load calendar events. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleEventClick = (info) => {
        const event = info.event;

        setSelectedEvent({
            title: event.title,
            date: event.start,
            type: event.extendedProps.type,
            ...event.extendedProps,
        });
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
        });
    };

    return (
        <div className="calendar-page">
            <div className="calendar-container">

                <div className="calendar-heading">
                    <div>
                        <span className="calendar-eyebrow">
                            JOB TRACKING
                        </span>

                        <h1>My Calendar</h1>

                        <p>
                            Keep track of applications, interviews and reminders.
                        </p>
                    </div>

                    <button
                        className="calendar-refresh-button"
                        onClick={fetchCalendarEvents}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>
                </div>

                <div className="calendar-legend">
                    <span>
                        <i className="legend-dot application-dot"></i>
                        Applications
                    </span>

                    <span>
                        <i className="legend-dot interview-dot"></i>
                        Interviews
                    </span>

                    <span>
                        <i className="legend-dot reminder-dot"></i>
                        Reminders
                    </span>
                </div>

                {error && (
                    <div className="calendar-error">
                        {error}
                    </div>
                )}

                <div className="calendar-card">

                    {loading ? (
                        <div className="calendar-loading">
                            Loading your calendar...
                        </div>
                    ) : (
                        <FullCalendar
                            plugins={[
                                classicThemePlugin,
                                dayGridPlugin,
                                timeGridPlugin,
                                interactionPlugin,
                            ]}
                            themeSystem="classic"

                            initialView="dayGridMonth"

                            headerToolbar={{
                                left: "prev,next today",
                                center: "title",
                                right: "dayGridMonth,timeGridWeek,timeGridDay",
                            }}

                            buttonText={{
                                today: "Today",
                                month: "Month",
                                week: "Week",
                                day: "Day",
                            }}

                            events={events}

                            eventClick={handleEventClick}

                            height="auto"

                            dayMaxEvents={3}

                            weekends={true}

                            nowIndicator={true}

                            eventDisplay="block"

                            displayEventTime={true}

                            fixedWeekCount={false}

                            dayHeaderFormat={{
                                weekday: "short",
                            }}

                            eventTimeFormat={{
                                hour: "numeric",
                                minute: "2-digit",
                                meridiem: "short",
                            }}
                        />
                    )}

                </div>

                {selectedEvent && (
                    <div className="calendar-details-card">

                        <div className="calendar-details-heading">
                            <div>
                                <span className="calendar-eyebrow">
                                    EVENT DETAILS
                                </span>

                                <h2>{selectedEvent.title}</h2>
                            </div>

                            <button
                                className="calendar-close-button"
                                onClick={() => setSelectedEvent(null)}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="calendar-details-grid">

                            <div>
                                <small>Event Type</small>
                                <strong>{selectedEvent.type}</strong>
                            </div>

                            <div>
                                <small>Date</small>
                                <strong>{formatDate(selectedEvent.date)}</strong>
                            </div>

                            {selectedEvent.company && (
                                <div>
                                    <small>Company</small>
                                    <strong>{selectedEvent.company}</strong>
                                </div>
                            )}

                            {selectedEvent.role && (
                                <div>
                                    <small>Job Role</small>
                                    <strong>{selectedEvent.role}</strong>
                                </div>
                            )}

                            {selectedEvent.location && (
                                <div>
                                    <small>Location</small>
                                    <strong>{selectedEvent.location}</strong>
                                </div>
                            )}

                            {selectedEvent.status && (
                                <div>
                                    <small>Status</small>
                                    <strong>{selectedEvent.status}</strong>
                                </div>
                            )}

                            {selectedEvent.round && (
                                <div>
                                    <small>Interview Round</small>
                                    <strong>{selectedEvent.round}</strong>
                                </div>
                            )}

                            {selectedEvent.mode && (
                                <div>
                                    <small>Interview Mode</small>
                                    <strong>{selectedEvent.mode}</strong>
                                </div>
                            )}

                            {selectedEvent.priority && (
                                <div>
                                    <small>Priority</small>
                                    <strong>{selectedEvent.priority}</strong>
                                </div>
                            )}

                            {selectedEvent.description && (
                                <div className="calendar-detail-full">
                                    <small>Description</small>
                                    <strong>{selectedEvent.description}</strong>
                                </div>
                            )}

                            {selectedEvent.meetingLink && (
                                <div className="calendar-detail-full">
                                    <a
                                        href={selectedEvent.meetingLink}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        Open Meeting Link ↗
                                    </a>
                                </div>
                            )}

                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}

export default Calendar;