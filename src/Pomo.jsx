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

export default function Pomo() {
  const { s } = useTheme();
  const sound = useSound();

  const [activeView, setActiveView] = useState("PLAY");
  const [showFocusPrompt, setShowFocusPrompt] = useState(false);
  const [showCompletionOverlay, setShowCompletionOverlay] = useState(false);
  const [showFullBoard, setShowFullBoard] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState("general");
  const [timerType, setTimerType] = useState("pomodoro");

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
    stopwatch.record({
      projectId: task?.projectId || "general",
      taskText: task?.text || "",
      notes,
    });
  };

  const handleStart = () => {
    sound.ensureAudio();
    if (timer.timerMode === "WORK") {
      const availableTasks = taskState.tasks.todo.length + taskState.tasks.inProgress.length;
      if (availableTasks > 0 && taskState.focusedTaskId === null) {
        setShowFocusPrompt(true);
        return;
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
    timer.recordSession({
      duration: timer.durations.WORK,
      projectId: task?.projectId || "general",
      taskText: task?.text || "",
      notes,
    });
    taskState.completeFocusedTask();
    setShowCompletionOverlay(false);
    const next = timer.determineNextMode();
    timer.switchMode(next);
  };

  const handleCompletionNo = (notes = "") => {
    sound.playClick();
    const task = taskState.getFocusedTask();
    timer.recordSession({
      duration: timer.durations.WORK,
      projectId: task?.projectId || "general",
      taskText: task?.text || "",
      notes,
    });
    setShowCompletionOverlay(false);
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
          duration={timer.durations.WORK}
          onYes={handleCompletionYes}
          onNo={handleCompletionNo}
        />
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
