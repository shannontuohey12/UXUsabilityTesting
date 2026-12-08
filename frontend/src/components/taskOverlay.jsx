
import { useRef, useState } from "react";
import "./../styles/TaskOverlay.css";

const API_URL =
    "https://hydra.newpaltz.edu/students/tuoheys1/rootedinsights";

function TaskOverlay({ tasks = [], studyId, onClose }) {
    const overlayRef = useRef(null);
    const dragOffset = useRef({ x: 0, y: 0 });

    const sessionId = sessionStorage.getItem(
        `trackerSessionId_${studyId}`
    );

    const storageKey = sessionId
        ? `uxTaskProgress_${studyId}_${sessionId}`
        : null;

    const [savedProgress] = useState(() => {
        if (!storageKey) return null;

        try {
            return JSON.parse(sessionStorage.getItem(storageKey));
        } catch {
            return null;
        }
    });

    const [currentTask, setCurrentTask] = useState(() =>
        savedProgress?.currentTask ?? 0
    );

    const [completedTasks, setCompletedTasks] = useState(() =>
        savedProgress?.completedTasks ?? []
    );

    const [saving, setSaving] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [position, setPosition] = useState(null);

    async function recordTaskResult(task, status, taskIndex) {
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
                        taskIndex,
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
        if (saving || currentTask >= tasks.length) return;

        if (!storageKey) {
            console.error("Cannot save task progress: missing session ID.");
            return;
        }

        setSaving(true);

        const task = tasks[currentTask];
        const taskIndex = currentTask;

        const updatedCompletedTasks = [
            ...completedTasks,
            { taskIndex, status }
        ];

        const nextTask = currentTask + 1;

        const progress = {
            currentTask: nextTask,
            completedTasks: updatedCompletedTasks
        };

        // Save progress before updating the interface
        sessionStorage.setItem(
            storageKey,
            JSON.stringify(progress)
        );

        setCompletedTasks(updatedCompletedTasks);
        setCurrentTask(nextTask);

        await recordTaskResult(task, status, taskIndex);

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

    function handlePointerDown(event) {
        if (event.target.closest("button")) return;

        const rect = overlayRef.current.getBoundingClientRect();

        setPosition({
            left: rect.left,
            top: rect.top
        });

        dragOffset.current = {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        };

        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
    }

    function handlePointerMove(event) {
        if (!dragging) return;

        setPosition({
            left: Math.max(0, event.clientX - dragOffset.current.x),
            top: Math.max(0, event.clientY - dragOffset.current.y)
        });
    }

    function handlePointerUp(event) {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }

        setDragging(false);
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

                <div className="ux-overlay-controls">
                    <button
                        id="ux-collapse-overlay"
                        onClick={() =>
                            setCollapsed(previous => !previous)
                        }
                        aria-label={
                            collapsed ? "Expand task instructions" : "Minimize task instructions"
                        }
                        title={collapsed ? "Expand" : "Minimize"}
                    >
                        {collapsed ? "+" : "−"}
                    </button>

                    <button
                        id="ux-close-overlay"
                        onClick={onClose}
                        aria-label="Close task instructions"
                        title="Close task instructions"
                    >
                        ×
                    </button>
                </div>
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
