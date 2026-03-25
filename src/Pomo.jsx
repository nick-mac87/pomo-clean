import { useState, useCallback } from "react";
import { useTheme } from "./context/ThemeContext.jsx";
import { useSound } from "./hooks/useSound.js";
import { useTimer } from "./hooks/useTimer.js";
import { useTasks } from "./hooks/useTasks.js";
import { useProjects } from "./hooks/useProjects.js";
import { useStopwatch } from "./hooks/useStopwatch.js";
import { useWeeklyGoals } from "./hooks/useWeeklyGoals.js";
import { generateCsv, downloadCsv } from "./utils/csv.js";

import Header from "./components/Header.jsx";
import QuickStatsBar from "./components/QuickStatsBar.jsx";
import Timer from "./components/Timer.jsx";
import StopwatchTimer from "./components/StopwatchTimer.jsx";
import TimerModeSwitch from "./components/TimerModeSwitch.jsx";
import QuestLog from "./components/QuestLog.jsx";
import KanbanBoard from "./components/KanbanBoard.jsx";
import ReportsView from "./components/ReportsView.jsx";
import WeeklyGoalsPanel from "./components/WeeklyGoalsPanel.jsx";
import ProjectManager from "./components/ProjectManager.jsx";
import TransitionPrompt from "./components/TransitionPrompt.jsx";
import FocusPrompt from "./components/FocusPrompt.jsx";
import CompletionOverlay from "./components/CompletionOverlay.jsx";
import InboxView from "./components/InboxView.jsx";

export default function Pomo() {
  const { s } = useTheme();
  const sound = useSound();

  const [activeView, setActiveView] = useState("PLAY");
  const [showFocusPrompt, setShowFocusPrompt] = useState(false);
  const [showCompletionOverlay, setShowCompletionOverlay] = useState(false);
  const [showFullBoard, setShowFullBoard] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState("general");
  const [timerType, setTimerType] = useState("pomodoro");
  const [showStopwatchCompletion, setShowStopwatchCompletion] = useState(false);
  const [pendingStopwatchNotes, setPendingStopwatchNotes] = useState("");
  const [endEarlyDuration, setEndEarlyDuration] = useState(null);

  const projectState = useProjects();
  const taskState = useTasks();
  const weeklyGoals = useWeeklyGoals();

  const handleTimerComplete = useCallback(
    (type) => {
      sound.playComplete();
      if (type === "work_with_focus") {
        setShowCompletionOverlay(true);
      }
    },
    [sound]
  );

  const focusedTaskForMeta = taskState.getFocusedTask();
  const focusedTaskMeta = focusedTaskForMeta
    ? {
        projectId: focusedTaskForMeta.projectId || "general",
        taskText: focusedTaskForMeta.text || "",
      }
    : null;

  const timer = useTimer({
    focusedTaskId: taskState.focusedTaskId,
    focusedTaskMeta,
    onTimerComplete: handleTimerComplete,
  });

  const handleStopwatchRecord = useCallback(
    ({ duration, projectId, taskText, notes }) => {
      sound.playComplete();
      timer.recordSession({ duration, projectId, taskText, notes });
    },
    [sound, timer]
  );

  const stopwatch = useStopwatch({
    onRecord: handleStopwatchRecord,
  });

  const handleStopwatchRecordWithMeta = (notes = "") => {
    const task = taskState.getFocusedTask();
    if (task) {
      setPendingStopwatchNotes(notes);
      stopwatch.record({
        projectId: task.projectId || "general",
        taskText: task.text || "",
        notes,
      });
      setShowStopwatchCompletion(true);
    } else {
      stopwatch.record({
        projectId: "general",
        taskText: "",
        notes,
      });
    }
  };

  const handleStopwatchCompletionYes = () => {
    sound.playCelebration();
    taskState.completeFocusedTask();
    setShowStopwatchCompletion(false);
    setPendingStopwatchNotes("");
  };

  const handleStopwatchCompletionNo = () => {
    sound.playClick();
    setShowStopwatchCompletion(false);
    setPendingStopwatchNotes("");
  };

  const handleStart = () => {
    sound.ensureAudio();
    if (timer.timerMode === "WORK") {
      const availableTasks = taskState.tasks.todo.length + taskState.tasks.inProgress.length;
      if (availableTasks > 0 && taskState.focusedTaskId === null) {
        setShowFocusPrompt(true);
        return;
      }
      if (taskState.focusedTaskId !== null) {
        taskState.moveToInProgress(taskState.focusedTaskId);
      }
    }
    sound.playStart();
    timer.startTimer();
  };

  const handlePause = () => {
    sound.playClick();
    timer.pauseTimer();
  };

  const handleReset = () => {
    sound.playClick();
    timer.resetTimer();
  };

  const handleEndSession = () => {
    if (timer.timerMode !== "WORK") {
      sound.playClick();
      timer.switchMode("WORK");
      return;
    }

    sound.playComplete();
    const elapsed = timer.durations.WORK * 60 - timer.timeLeft;
    const minutesWorked = Math.max(1, Math.ceil(elapsed / 60));
    timer.pauseTimer();

    if (taskState.focusedTaskId !== null) {
      setEndEarlyDuration(minutesWorked);
      setShowCompletionOverlay(true);
    } else {
      const meta = focusedTaskMeta || {};
      timer.recordSession({
        duration: minutesWorked,
        projectId: meta.projectId || "general",
        taskText: meta.taskText || "",
        notes: "",
      });
      const next = timer.determineNextMode();
      timer.switchMode(next);
    }
  };

  const handleSwitchMode = (mode) => {
    sound.playClick();
    timer.switchMode(mode);
  };

  const handleAdjustDuration = (mode, delta) => {
    sound.playClick();
    timer.adjustDuration(mode, delta);
  };

  const handleAcceptTransition = () => {
    sound.playStart();
    timer.acceptTransition();
  };

  const handleDismissTransition = () => {
    sound.playClick();
    timer.dismissTransition();
  };

  const handleStartAnyway = () => {
    sound.playStart();
    setShowFocusPrompt(false);
    timer.startTimer();
  };

  const handleFocusTask = (taskId) => {
    sound.playClick();
    taskState.focusTask(taskId);
    if (showFocusPrompt && taskState.focusedTaskId !== taskId) {
      taskState.moveToInProgress(taskId);
      setShowFocusPrompt(false);
      sound.playStart();
      timer.startTimer();
    }
  };

  const handleAddTask = () => {
    if (!taskState.newTaskText.trim()) return;
    sound.playClick();
    taskState.addTask(selectedProjectId);
  };

  const handleDeleteTask = (col, id) => {
    sound.playDelete();
    taskState.deleteTask(col, id);
  };

  const handleQuickComplete = (id) => {
    sound.playClick();
    taskState.quickComplete(id);
  };

  const handleMoveTask = (from, to, id) => {
    sound.playClick();
    taskState.moveTask(from, to, id);
  };

  const handleCompletionYes = (notes = "") => {
    sound.playCelebration();
    const task = taskState.getFocusedTask();
    const duration = endEarlyDuration || timer.durations.WORK;
    timer.recordSession({
      duration,
      projectId: task?.projectId || "general",
      taskText: task?.text || "",
      notes,
    });
    taskState.completeFocusedTask();
    setShowCompletionOverlay(false);
    setEndEarlyDuration(null);
    const next = timer.determineNextMode();
    timer.switchMode(next);
  };

  const handleCompletionNo = (notes = "") => {
    sound.playClick();
    const task = taskState.getFocusedTask();
    const duration = endEarlyDuration || timer.durations.WORK;
    timer.recordSession({
      duration,
      projectId: task?.projectId || "general",
      taskText: task?.text || "",
      notes,
    });
    setShowCompletionOverlay(false);
    setEndEarlyDuration(null);
    const next = timer.determineNextMode();
    timer.switchMode(next);
  };

  const handleToggleBoard = () => {
    sound.playClick();
    setShowFullBoard(!showFullBoard);
  };

  const focusedTask = focusedTaskForMeta;
  const focusedTaskProject = focusedTask
    ? projectState.getProject(focusedTask.projectId)
    : null;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--gradient-bg)",
        fontFamily: "var(--font-primary)",
        padding: 0,
      }}
    >
      <Header
        activeView={activeView}
        setActiveView={setActiveView}
        sessionsCompleted={timer.sessionsCompleted}
        onSound={sound.playClick}
      />

      <QuickStatsBar
        todayCount={timer.todayCount}
        todayMinutes={timer.todayMinutes}
        streak={timer.getStreak()}
        doneTotal={taskState.doneTotal}
        allTotal={taskState.allTotal}
        goalsCompleted={weeklyGoals.getCompletedCount(timer.getWeekSessions())}
      />

      <main style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
        {activeView === "PLAY" && (
          <div style={{ animation: "slideIn 0.3s ease" }}>
            <div
              className="play-layout"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "20px",
              }}
            >
              <div>
                <TimerModeSwitch
                  timerType={timerType}
                  onSwitch={(type) => {
                    sound.playClick();
                    setTimerType(type);
                  }}
                />

                {timerType === "pomodoro" ? (
                  <>
                    {timer.showTransition && (
                      <TransitionPrompt
                        timerMode={timer.timerMode}
                        nextMode={timer.nextMode}
                        TIMER_MODES={timer.TIMER_MODES}
                        onAccept={handleAcceptTransition}
                        onDismiss={handleDismissTransition}
                      />
                    )}

                    {showFocusPrompt && <FocusPrompt onStartAnyway={handleStartAnyway} />}

                    <Timer
                      timerMode={timer.timerMode}
                      timeLeft={timer.timeLeft}
                      isRunning={timer.isRunning}
                      sessionsCompleted={timer.sessionsCompleted}
                      durations={timer.durations}
                      TIMER_MODES={timer.TIMER_MODES}
                      focusedTask={focusedTask}
                      focusedTaskProject={focusedTaskProject}
                      formatTime={timer.formatTime}
                      getTimerProgress={timer.getTimerProgress}
                      onStart={handleStart}
                      onPause={handlePause}
                      onReset={handleReset}
                      onSwitchMode={handleSwitchMode}
                      onAdjustDuration={handleAdjustDuration}
                      onEndSession={handleEndSession}
                    />
                  </>
                ) : (
                  <StopwatchTimer
                    elapsed={stopwatch.elapsed}
                    isRunning={stopwatch.isRunning}
                    focusedTask={focusedTask}
                    focusedTaskProject={focusedTaskProject}
                    formatTime={stopwatch.formatTime}
                    onStart={() => {
                      sound.ensureAudio();
                      if (taskState.focusedTaskId !== null) {
                        taskState.moveToInProgress(taskState.focusedTaskId);
                      }
                      sound.playStart();
                      stopwatch.start();
                    }}
                    onStop={() => {
                      sound.playClick();
                      stopwatch.stop();
                    }}
                    onReset={() => {
                      sound.playClick();
                      stopwatch.reset();
                    }}
                    onRecord={handleStopwatchRecordWithMeta}
                  />
                )}
              </div>

              <QuestLog
                focusedTask={focusedTask}
                focusedTaskId={taskState.focusedTaskId}
                isRunning={timer.isRunning}
                questLogTasks={taskState.questLogTasks}
                doneTasks={taskState.doneTasks}
                newTaskText={taskState.newTaskText}
                setNewTaskText={taskState.setNewTaskText}
                showFullBoard={showFullBoard}
                projects={projectState.projects}
                selectedProjectId={selectedProjectId}
                onSelectProject={setSelectedProjectId}
                getProject={projectState.getProject}
                onAddTask={handleAddTask}
                onFocusTask={handleFocusTask}
                onQuickComplete={handleQuickComplete}
                onToggleBoard={handleToggleBoard}
              />
            </div>

            {showFullBoard && (
              <KanbanBoard
                tasks={taskState.tasks}
                focusedTaskId={taskState.focusedTaskId}
                isRunning={timer.isRunning}
                draggedTask={taskState.draggedTask}
                dragOverColumn={taskState.dragOverColumn}
                getProject={projectState.getProject}
                onMoveTask={handleMoveTask}
                onFocusTask={handleFocusTask}
                onDeleteTask={handleDeleteTask}
                onDragStart={taskState.handleDragStart}
                onDragOver={taskState.handleDragOver}
                onDragLeave={taskState.handleDragLeave}
                onDrop={taskState.handleDrop}
                onDragEnd={taskState.handleDragEnd}
                onClose={() => {
                  sound.playClick();
                  setShowFullBoard(false);
                }}
              />
            )}
          </div>
        )}

        {activeView === "INBOX" && (
          <InboxView
            onAddTask={taskState.addTaskDirect}
            projects={projectState.projects}
            getProject={projectState.getProject}
          />
        )}

        {activeView === "PROJECTS" && (
          <ProjectManager
            projects={projectState.projects}
            PRESET_COLORS={projectState.PRESET_COLORS}
            onAdd={projectState.addProject}
            onUpdate={projectState.updateProject}
            onDelete={projectState.deleteProject}
          />
        )}

        {activeView === "STATS" && (
          <ReportsView
            sessionHistory={timer.sessionHistory}
            projects={projectState.projects}
            getProject={projectState.getProject}
            getSessionsByProject={timer.getSessionsByProject}
            getWeekSessions={timer.getWeekSessions}
            getLast7Days={timer.getLast7Days}
            getToday={timer.getToday}
            todayCount={timer.todayCount}
            todayMinutes={timer.todayMinutes}
            totalSessions={timer.totalSessions}
            totalMinutes={timer.totalMinutes}
            streak={timer.getStreak()}
            weeklyGoalsSection={
              <WeeklyGoalsPanel
                goals={weeklyGoals.goals}
                projects={projectState.projects}
                getProject={projectState.getProject}
                getProgress={weeklyGoals.getProgress}
                weekSessions={timer.getWeekSessions()}
                onAdd={weeklyGoals.addGoal}
                onRemove={weeklyGoals.removeGoal}
              />
            }
            onExportCsv={(sessions) => {
              const csv = generateCsv(sessions, projectState.projects);
              downloadCsv(csv, s.exportFilename);
            }}
          />
        )}
      </main>

      {showCompletionOverlay && (
        <CompletionOverlay
          focusedTask={focusedTask}
          duration={endEarlyDuration || timer.durations.WORK}
          onYes={handleCompletionYes}
          onNo={handleCompletionNo}
        />
      )}

      {showStopwatchCompletion && focusedTask && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "var(--bg-overlay)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10000,
            animation: "slideIn 0.3s ease",
          }}
        >
          <div
            style={{
              background: "var(--bg-primary)",
              border: "1px solid var(--border-primary)",
              borderRadius: "var(--border-radius-lg)",
              padding: "32px 40px",
              textAlign: "center",
              maxWidth: "440px",
              width: "90%",
              boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
            }}
          >
            <div
              style={{
                fontSize: "var(--font-size-lg)",
                color: "var(--accent-success)",
                marginBottom: "16px",
              }}
            >
              {s.sessionComplete}
            </div>
            <div
              style={{
                fontSize: "var(--font-size-sm)",
                color: "var(--accent-longbreak)",
                marginBottom: "16px",
                padding: "8px",
                background: "var(--bg-secondary)",
                border: "1px solid var(--border-primary)",
                borderRadius: "var(--border-radius)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {s.taskLabel}: {focusedTask.text}
            </div>
            <div
              style={{
                fontSize: "var(--font-size-md)",
                color: "var(--accent-focus)",
                marginBottom: "20px",
              }}
            >
              {s.taskComplete}
            </div>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
              <button
                className="clean-btn"
                onClick={handleStopwatchCompletionYes}
                style={{
                  background: "var(--accent-success)",
                  color: "#fff",
                  fontSize: "var(--font-size-base)",
                  padding: "12px 24px",
                }}
              >
                {s.yesBtn}
              </button>
              <button
                className="clean-btn"
                onClick={handleStopwatchCompletionNo}
                style={{
                  background: "var(--accent-muted-btn)",
                  color: "#fff",
                  fontSize: "var(--font-size-base)",
                  padding: "12px 24px",
                }}
              >
                {s.notYetBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer
        style={{
          textAlign: "center",
          padding: "16px",
          fontSize: "var(--font-size-xs)",
          color: "var(--text-dim)",
          borderTop: "1px solid var(--border-primary)",
        }}
      >
        {s.footer}
      </footer>
    </div>
  );
}
