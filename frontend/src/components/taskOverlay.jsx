
import { useRef, useState } from "react";
import "./../styles/TaskOverlay.css";

const API_URL =
    "https://hydra.newpaltz.edu/students/tuoheys1/rootedinsights";

function TaskOverlay({ tasks = [], studyId, onClose }) {
    const [currentTask, setCurrentTask] = useState(0);
    const [saving, setSaving] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const [position, setPosition] = useState(null);
    const [dragging, setDragging] = useState(false);

    const overlayRef = useRef(null);
    const dragOffset = useRef({ x: 0, y: 0 });

    const sessionId = sessionStorage.getItem(
        `trackerSessionId_${studyId}`
    );

    function handlePointerDown(event) {
        // Don't start dragging when clicking either header button.
        if (event.target.closest("button")) return;

        const rect = overlayRef.current.getBoundingClientRect();

        dragOffset.current = {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        };

        setPosition({
            left: rect.left,
            top: rect.top
        });

        setDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
    }

    function handlePointerMove(event) {
        if (!dragging || !overlayRef.current) return;

        const width = overlayRef.current.offsetWidth;
        const height = overlayRef.current.offsetHeight;

        const left = Math.max(
            0,
            Math.min(
                event.clientX - dragOffset.current.x,
                window.innerWidth - width
            )
        );

        const top = Math.max(
            0,
            Math.min(
                event.clientY - dragOffset.current.y,
                window.innerHeight - height
            )
        );

        setPosition({ left, top });
    }

    function handlePointerUp(event) {
        setDragging(false);

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    }

    async function recordTaskResult(task, status) {
        if (!studyId || !sessionId) {
            console.error("Missing study or session ID.");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/api/events`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    studyId: Number(studyId),
                    sessionId,
                    type: "TASK_RESULT",
                    url: window.location.href,
                    timestamp: new Date().toISOString(),
                    data: {
                        taskTitle: task.title,
                        taskInstructions: task.instructions,
                        taskIndex: currentTask,
                        status
                    }
                })
            });

            if (!response.ok) {
                throw new Error(await response.text());
            }
        } catch (error) {
            console.error("Error recording task result:", error);
        }
    }

    async function handleTask(status) {
        if (saving) return;

        setSaving(true);

        const task = tasks[currentTask];

        await recordTaskResult(task, status);

        setCurrentTask(previous => previous + 1);
        setSaving(false);
    }

    function handleFeedback() {
        if (!studyId || !sessionId) {
            alert(
                "We couldn't identify your testing session. Please refresh the page."
            );
            return;
        }

        window.location.href =
            `${API_URL}/feedback?studyId=${encodeURIComponent(studyId)}` +
            `&sessionId=${encodeURIComponent(sessionId)}`;
    }

    const isComplete = currentTask >= tasks.length;

    const progress = tasks.length
        ? (currentTask / tasks.length) * 100
        : 0;

    return (
        <div
            id="ux-task-overlay"
            ref={overlayRef}
            className={`
                ${collapsed ? "ux-collapsed" : ""}
                ${dragging ? "ux-dragging" : ""}
            `}
            style={
                position
                    ? {
                        left: `${position.left}px`,
                        top: `${position.top}px`,
                        right: "auto"
                    }
                    : {}
            }
        >
            <div
                className="ux-brand"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
            >
                <img
                    className="ux-logo"
                    src={`${API_URL}/assets/RootedInsights.svg`}
                    alt="Rooted Insights"
                />

                <button
                    id="ux-collapse-overlay"
                    onClick={() => setCollapsed(previous => !previous)}
                    aria-label={
                        collapsed
                            ? "Expand task instructions"
                            : "Minimize task instructions"
                    }
                    title={collapsed ? "Expand" : "Minimize"}
                >
                    {collapsed ? "+" : "−"}
                </button>
            </div>

            {!collapsed && (
                <>
                    {isComplete ? (
                        <div className="ux-complete">
                            <h2>All done!</h2>

                            <p>
                                Thank you for helping us grow! You have reached
                                the end of tasks. Your feedback makes websites
                                easier to use.
                            </p>

                            <button
                                className="ux-button"
                                onClick={handleFeedback}
                            >
                                Share My Feedback
                            </button>
                        </div>
                    ) : (
                        <>
                            <p className="ux-intro">
                                Thank you for participating in this usability
                                study! Please complete each task below as
                                naturally as you can. If you cannot figure out
                                how to complete a task, you can skip the task.
                            </p>

                            <div className="ux-task-panel">
                                <div id="ux-progress">
                                    <span>
                                        Task {currentTask + 1} of {tasks.length}
                                    </span>

                                    <span>
                                        {Math.round(progress)}%
                                    </span>
                                </div>

                                <div className="ux-progress-track">
                                    <div
                                        className="ux-progress-fill"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>

                                <div className="ux-task">
                                    <strong>
                                        {tasks[currentTask].title || "Untitled task"}
                                    </strong>

                                    <p>
                                        {tasks[currentTask].instructions || ""}
                                    </p>

                                    <div className="ux-task-buttons">
                                        <button
                                            className="ux-button"
                                            onClick={() => handleTask("completed")}
                                            disabled={saving}
                                        >
                                            Completed Task
                                        </button>

                                        <button
                                            className="ux-button ux-secondary-button"
                                            onClick={() => handleTask("skipped")}
                                            disabled={saving}
                                        >
                                            Skip Task
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <p className="ux-footer">
                        Powered by Rooted Insights
                    </p>
                </>
            )}
        </div>
    );
}

export default TaskOverlay;
