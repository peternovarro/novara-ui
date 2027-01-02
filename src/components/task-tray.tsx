"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export interface TaskTools {
  /** Say how far along it is, from 0 to 1. Leave it out if you cannot know. */
  report: (fraction: number) => void;
  /** Aborted when someone presses cancel. Pass it to fetch. */
  signal: AbortSignal;
}

/** Starts a piece of work and follows it in the tray. Trying again runs the same work again. */
export type RunTask = (label: string, work: (tools: TaskTools) => Promise<unknown>) => void;

export interface TaskTrayProviderProps {
  children: React.ReactNode;
  /** Words for the top of the tray. */
  words?: { busy?: (left: number) => string; done?: string; failed?: (count: number) => string };
  /** Shown under a task that failed when its error has no message. */
  failedText?: string;
}

const css = `
.nv-tray { position: fixed; z-index: 112; right: 1rem; bottom: calc(1rem + env(safe-area-inset-bottom, 0px)); box-sizing: border-box; width: min(22rem, calc(100vw - 2rem)); overflow: hidden; border: 1px solid var(--novara-color-borderStrong); border-radius: calc(var(--novara-radius-lg) + 6px); background: var(--novara-color-surface); color: var(--novara-color-text); font: 500 var(--novara-text-sm)/1.45 var(--novara-font-body); box-shadow: 0 24px 44px -22px rgb(0 0 0 / 0.7); transition: transform 380ms var(--novara-ease), opacity 260ms; animation: nv-tray-in 460ms var(--novara-ease); }
.nv-tray[data-gone] { opacity: 0; transform: translateY(1.5rem); pointer-events: none; }
.nv-tray-head { display: flex; align-items: center; gap: 0.75rem; box-sizing: border-box; width: 100%; min-height: 3.5rem; padding: 0.5rem 1rem 0.5rem 0.75rem; border: 0; background: none; color: inherit; font: 700 1rem/1.3 var(--novara-font-body); text-align: left; cursor: pointer; }
.nv-tray-head:hover { background: color-mix(in oklab, currentColor 6%, transparent); }
.nv-tray-head > span { flex: 1; }
.nv-tray :focus-visible { outline: 2px solid var(--novara-color-accent); outline-offset: -3px; }
.nv-tray-ring { flex: none; width: 2.25rem; height: 2.25rem; fill: none; stroke-width: 3; stroke-linecap: round; }
.nv-tray-ring circle { stroke: var(--novara-color-border); }
.nv-tray-ring circle + circle { stroke: var(--tint, var(--novara-color-accent)); stroke-dasharray: 1 1; transform: rotate(-90deg); transform-origin: center; transition: stroke-dashoffset 420ms var(--novara-ease); }
.nv-tray-ring path { stroke: var(--tint); stroke-dasharray: 1; animation: nv-tray-draw 460ms var(--novara-ease); }
.nv-tray[data-state="done"] { --tint: var(--novara-color-success); }
.nv-tray[data-state="failed"] { --tint: var(--novara-color-danger); }
.nv-tray-chevron { flex: none; width: 0.875rem; height: 0.875rem; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; transition: transform 320ms var(--novara-ease); }
.nv-tray-head[aria-expanded="false"] .nv-tray-chevron { transform: rotate(180deg); }
.nv-tray-fold { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 380ms var(--novara-ease); }
.nv-tray-fold[data-shut] { grid-template-rows: 0fr; }
.nv-tray ul { min-height: 0; max-height: min(17rem, 45vh); overflow: auto; overscroll-behavior: contain; margin: 0; padding: 0; list-style: none; }
.nv-tray li { position: relative; display: flex; align-items: center; gap: 0.5rem; min-height: 3.25rem; box-sizing: border-box; padding: 0.375rem 0.5rem 0.375rem 1rem; border-top: 1px solid var(--novara-color-border); }
.nv-tray li > div { flex: 1; min-width: 0; }
.nv-tray li b { display: block; overflow: hidden; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.nv-tray li small { display: block; color: var(--novara-color-textMuted); font-size: 0.8125rem; line-height: 1.4; }
.nv-tray li[data-state="failed"] small { color: var(--novara-color-danger); }
.nv-tray li button { flex: none; min-width: 2.25rem; height: 2.25rem; padding: 0 0.625rem; border: 0; border-radius: var(--novara-radius-md); background: none; color: inherit; font: 700 var(--novara-text-sm)/1 var(--novara-font-body); cursor: pointer; }
.nv-tray li button[data-x] { padding: 0; font-size: 1.5rem; font-weight: 500; }
.nv-tray li button:hover { background: color-mix(in oklab, currentColor 12%, transparent); }
.nv-tray-bar { position: absolute; right: 0; bottom: 0; left: 0; height: 2px; overflow: hidden; }
.nv-tray-bar i { display: block; height: 100%; background: var(--novara-color-accent); transform: scaleX(var(--part)); transform-origin: left; transition: transform 320ms linear; }
.nv-tray-bar[data-unsure] i { width: 35%; transform: none; animation: nv-tray-unsure 1.3s ease-in-out infinite alternate; }
.nv-tray-tick { flex: none; width: 1.125rem; height: 1.125rem; margin-right: 0.625rem; fill: none; stroke: var(--novara-color-success); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; animation: nv-tray-draw 420ms var(--novara-ease); }
.nv-tray-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@keyframes nv-tray-in { from { opacity: 0; transform: translateY(110%); } }
@keyframes nv-tray-draw { from { stroke-dashoffset: 1; } }
@keyframes nv-tray-unsure { to { transform: translateX(186%); } }
@media (prefers-reduced-motion: reduce) { .nv-tray, .nv-tray * { animation: none !important; transition-duration: 1ms !important; } .nv-tray-bar[data-unsure] i { width: 100%; opacity: 0.5; } }`;

type Task = { id: number; label: string; work: (tools: TaskTools) => Promise<unknown>; state: "busy" | "done" | "failed"; part: number | null; error?: string; stop?: AbortController };
const TaskContext = React.createContext<RunTask | null>(null);

/** Uploads, exports and anything else that takes a while. They can carry on with the page, and each job can be stopped or tried again. */
export function TaskTrayProvider({ children, words, failedText = "That did not work" }: TaskTrayProviderProps) {
  const { busy = (left: number) => `${left} still going`, done = "All done", failed = (count: number) => `${count} did not finish` } = words ?? {};
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [shut, setShut] = React.useState(false);
  const [gone, setGone] = React.useState(false);
  const [resting, setResting] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const count = React.useRef(0);
  const list = React.useId();
  React.useEffect(() => setMounted(true), []);

  const change = React.useCallback((id: number, next: Partial<Task>) => setTasks((now) => now.map((task) => (task.id === id ? { ...task, ...next } : task))), []);
  const start = React.useCallback(async (id: number, work: Task["work"]) => {
    const stop = new AbortController();
    change(id, { state: "busy", part: null, error: undefined, stop });
    try {
      await work({ signal: stop.signal, report: (fraction) => !stop.signal.aborted && change(id, { part: Math.max(0, Math.min(1, fraction)) }) });
      if (!stop.signal.aborted) change(id, { state: "done", part: 1 });
    } catch (error) {
      if (!stop.signal.aborted) change(id, { state: "failed", error: error instanceof Error && error.message ? error.message : failedText });
    }
  }, [change, failedText]);
  const run = React.useCallback<RunTask>((label, work) => {
    const id = ++count.current;
    setGone(false);
    // A tray that has finished starts afresh.
    setTasks((now) => [...(now.some((task) => task.state !== "done") ? now : []), { id, label, work, state: "busy", part: null }]);
    void start(id, work);
  }, [start]);
  const drop = (task: Task) => {
    task.stop?.abort();
    setTasks((now) => now.filter((other) => other.id !== task.id));
  };

  const left = tasks.filter((task) => task.state === "busy").length;
  const lost = tasks.filter((task) => task.state === "failed").length;
  const state = left ? "busy" : lost ? "failed" : "done";
  const whole = tasks.length ? tasks.reduce((sum, task) => sum + (task.part ?? 0), 0) / tasks.length : 0;
  const title = left ? busy(left) : lost ? failed(lost) : done;

  // Finished with nothing wrong: wait for eyes and hands to move away, then leave.
  React.useEffect(() => {
    if (!tasks.length || state !== "done" || resting) return;
    const timer = window.setTimeout(() => (gone ? setTasks([]) : setGone(true)), gone ? 400 : 3200);
    return () => window.clearTimeout(timer);
  }, [tasks.length, state, resting, gone]);

  return (
    <TaskContext.Provider value={run}>
      {children}
      {mounted ? createPortal(
        <>
          <style href="nv-task-tray" precedence="novara">{css}</style>
          <p className="nv-tray-say" role="status">{tasks.length ? title : ""}</p>
          {tasks.length ? (
            <section
              className="nv-tray"
              aria-label={title}
              data-state={state}
              data-gone={gone || undefined}
              onPointerEnter={(event) => event.pointerType === "mouse" && setResting(true)}
              onPointerLeave={(event) => event.pointerType === "mouse" && setResting(false)}
              onFocus={(event) => event.target.matches(":focus-visible") && setResting(true)}
              onBlur={() => setResting(false)}
            >
              <button type="button" className="nv-tray-head" aria-expanded={!shut} aria-controls={list} onClick={() => setShut(!shut)}>
                <svg className="nv-tray-ring" viewBox="0 0 36 36" aria-hidden="true">
                  <circle cx="18" cy="18" r="14" />
                  <circle cx="18" cy="18" r="14" pathLength="1" style={{ strokeDashoffset: 1 - (left ? Math.max(0.02, whole) : 1) }} />
                  {left ? null : <path key={state} pathLength="1" d={state === "done" ? "M12 18.5l4.2 4.2L24.5 14" : "M18 11.5v8M18 24.2v.1"} />}
                </svg>
                <span>{title}</span>
                <svg className="nv-tray-chevron" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 5l5 5 5-5" /></svg>
              </button>
              <div className="nv-tray-fold" data-shut={shut || undefined} id={list} inert={shut}>
                <ul>
                  {tasks.map((task) => (
                    <li key={task.id} data-state={task.state}>
                      <div>
                        <b>{task.label}</b>
                        {task.state === "failed" ? <small>{task.error}</small> : task.state === "busy" && task.part !== null ? <small>{Math.round(task.part * 100)}%</small> : null}
                      </div>
                      {task.state === "failed" ? <button type="button" aria-label={`Try ${task.label} again`} onClick={() => void start(task.id, task.work)}>Try again</button> : null}
                      {task.state === "done" ? <svg className="nv-tray-tick" viewBox="0 0 20 20" role="img" aria-label="Done"><path pathLength="1" d="M4 10.5l4 4L16 6" /></svg> : <button type="button" data-x="" aria-label={`${task.state === "failed" ? "Forget" : "Cancel"} ${task.label}`} onClick={() => drop(task)}>×</button>}
                      {task.state === "busy" ? <span className="nv-tray-bar" data-unsure={task.part === null || undefined} style={{ "--part": task.part ?? 0 } as React.CSSProperties} aria-hidden="true"><i /></span> : null}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}
        </>,
        document.body,
      ) : null}
    </TaskContext.Provider>
  );
}

export function useTask() {
  const run = React.useContext(TaskContext);
  if (!run) throw new Error("useTask needs a <TaskTrayProvider> above it.");
  return run;
}
