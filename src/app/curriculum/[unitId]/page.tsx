"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useCopilot } from "@/components/CopilotProvider";
import { groupLessonsByWeek } from "@/lib/group-lessons";
import ItemWriter from "@/components/ItemWriter";
import { webUrl } from "@/lib/safe-url";

function LessonCard({ lesson }: { lesson: Lesson }) {
  const { unitId } = useParams<{ unitId: string }>();
  const [expanded, setExpanded] = useState(false);
  const [notes, setNotes] = useState(lesson.teacherNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const activities = (lesson.lessonPlan as { activities?: string[] })
    ?.activities;

  async function saveNotes() {
    setSaving(true);
    setSaveFailed(false);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      // A non-ok response doesn't throw — without this check a failed save
      // looked identical to a successful one and the notes were silently lost.
      if (!res.ok) setSaveFailed(true);
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="rounded-lg border border-zinc-100 dark:border-zinc-800 px-4 py-3 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-800 rounded-md w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
            {lesson.sortOrder}
          </span>
          <div className="min-w-0">
            <div className="text-xs text-zinc-400 mb-0.5">
              Day {lesson.sortOrder}
              {lesson.durationMinutes && ` · ${lesson.durationMinutes} min`}
            </div>
            <div className="text-[13px] font-medium text-zinc-900 dark:text-zinc-50">
              {lesson.title}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {lesson.teacherNotes && !expanded && (
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Has notes" />
          )}
          {lesson.source === "human" && (
            <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-full px-2 py-0.5">from docs</span>
          )}
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            fill="currentColor"
            className={`text-zinc-400 transition-transform duration-200 ${expanded ? "rotate-90" : ""}`}
          >
            <path d="M3 1l5 4-5 4V1z" />
          </svg>
        </div>
      </div>
      {expanded && (
        <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
          <div className="flex justify-end">
            <Link
              href={`/curriculum/${unitId}/sub/${lesson.id}`}
              onClick={(e) => e.stopPropagation()}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              Sub plan →
            </Link>
          </div>
          {lesson.objectives && lesson.objectives.length > 0 && (
            <div>
              <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                Objectives
              </div>
              <ul className="space-y-1">
                {lesson.objectives.map((obj, i) => (
                  <li
                    key={i}
                    className="text-xs text-zinc-600 dark:text-zinc-400 pl-3 relative before:content-['·'] before:absolute before:left-0 before:text-zinc-400"
                  >
                    {obj}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {activities && activities.length > 0 && (
            <div>
              <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                Activities
              </div>
              <ul className="space-y-1">
                {activities.map((act, i) => (
                  <li
                    key={i}
                    className="text-xs text-zinc-600 dark:text-zinc-400 pl-3 relative before:content-['·'] before:absolute before:left-0 before:text-zinc-400"
                  >
                    {act}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {lesson.materials && lesson.materials.length > 0 && (
            <div>
              <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                Materials
              </div>
              <div className="space-y-1">
                {lesson.materials.map((m, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    {m.driveWebUrl ? (
                      <a
                        href={webUrl(m.driveWebUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline truncate"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {m.title}
                      </a>
                    ) : (
                      <span className="text-zinc-600 dark:text-zinc-400 truncate">
                        {m.title}
                      </span>
                    )}
                    <span className="text-zinc-400 dark:text-zinc-500 shrink-0">
                      {m.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div onClick={(e) => e.stopPropagation()}>
            <ItemWriter
              lessonId={lesson.id}
              materials={(lesson.materials ?? [])
                .filter((m) => !!m.materialId)
                .map((m) => ({
                  materialId: m.materialId as string,
                  title: m.title,
                  materialType: m.materialType,
                }))}
            />
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Notes
            </div>
            <textarea
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = e.target.scrollHeight + "px";
              }}
              ref={(el) => {
                if (el) {
                  el.style.height = "auto";
                  el.style.height = el.scrollHeight + "px";
                }
              }}
              onBlur={saveNotes}
              placeholder="Pacing thoughts, what to adjust, student reactions..."
              className="w-full resize-none rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-2.5 py-1.5 text-xs text-zinc-700 dark:text-zinc-300 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-500 overflow-hidden"
            />
            {saving && (
              <span className="text-xs text-zinc-400 mt-0.5">Saving...</span>
            )}
            {saveFailed && !saving && (
              <span className="text-xs text-red-500 mt-0.5">
                Save failed — your notes are not saved. Click away from the box to retry.
              </span>
            )}
          </div>
          {lesson.standards && lesson.standards.length > 0 && (
            <LessonStandardsSection standards={lesson.standards} />
          )}
        </div>
      )}
    </div>
  );
}

function LessonStandardsSection({
  standards,
}: {
  standards: LessonStandard[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
        className="text-xs font-medium text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-400 transition-colors flex items-center gap-1"
      >
        <span className={`transition-transform ${open ? "rotate-90" : ""}`}>
          →
        </span>
        Standards ({standards.length})
      </button>
      {open && (
        <div className="flex flex-wrap gap-1.5 mt-1.5">
          {standards.map((s) => (
            <span
              key={s.id}
              className="inline-flex items-center gap-1 rounded-md bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-xs text-zinc-600 dark:text-zinc-400"
              title={s.coverageType}
            >
              {s.id}
              <span className="text-zinc-400 dark:text-zinc-500">
                {s.coverageType === "introduces"
                  ? "intro"
                  : s.coverageType === "teaches"
                    ? "teach"
                    : s.coverageType === "reinforces"
                      ? "review"
                      : "assess"}
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function WeekGroup({ week }: { week: { week: number; lessons: Lesson[] } }) {
  const [open, setOpen] = useState(false);
  const noteCount = week.lessons.filter((l) => l.teacherNotes).length;

  return (
    <div className="rounded-lg border border-zinc-100 dark:border-zinc-800">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors rounded-lg"
      >
        <div className="flex items-center gap-3">
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            fill="currentColor"
            className={`text-zinc-400 transition-transform duration-200 ${open ? "rotate-90" : ""}`}
          >
            <path d="M3 1l5 4-5 4V1z" />
          </svg>
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Week {week.week}
          </span>
          <span className="text-[11px] text-zinc-400 bg-zinc-100 dark:bg-zinc-800 rounded-full px-2 py-0.5">
            {week.lessons.length === 0 ? "unscheduled" : `${week.lessons.length} lessons`}
          </span>
          {noteCount > 0 && (
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title={`${noteCount} with notes`} />
          )}
        </div>
        <div className="text-xs text-zinc-400/70 dark:text-zinc-500/70 truncate max-w-[50%] text-right">
          {week.lessons.length === 0 ? "\u2014" : week.lessons.map((l) => l.title).join("  /  ")}
        </div>
      </button>
      {open && (
        <div className="px-4 pb-3 space-y-1.5">
          {week.lessons.map((lesson) => (
            <LessonCard key={lesson.id} lesson={lesson} />
          ))}
        </div>
      )}
    </div>
  );
}

function UnitStandardsSection({ standards }: { standards: Standard[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between"
      >
        <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Standards Reference ({standards.length})
        </h2>
        <span
          className={`text-zinc-400 text-xs transition-transform ${open ? "rotate-90" : ""}`}
        >
          →
        </span>
      </button>
      {open && (
        <div className="space-y-2 mt-4">
          {standards.map((s) => (
            <div key={s.id} className="flex gap-3 text-sm">
              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 shrink-0 pt-0.5">
                {s.id}
              </span>
              <span className="text-zinc-600 dark:text-zinc-400">
                {s.description}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Types ───

type Standard = {
  id: string;
  description: string;
  strandCode: string;
  strandName: string;
  emphasis: string;
};

type LessonStandard = {
  id: string;
  coverageType: string;
};

type MaterialLink = {
  // Present on lesson-level attachments so the item writer (#679) can name a
  // specific file as the passage source.
  materialId?: string;
  title: string;
  materialType: string;
  driveWebUrl: string | null;
  role: string;
};

type Lesson = {
  id: string;
  title: string;
  sortOrder: number;
  durationMinutes: number | null;
  objectives: string[] | null;
  lessonPlan: Record<string, unknown>;
  teacherNotes: string | null;
  source: string;
  standards: LessonStandard[];
  materials: MaterialLink[];
};

type UnitDetail = {
  id: string;
  courseId: string;
  title: string;
  grade: number;
  courseTitle: string;
  sortOrder: number;
  quarter: string | null;
  durationWeeks: number;
  summary: string;
  essentialQuestions: string | null;
  anchorTexts: string | null;
  contentWarnings: string | null;
  teacherNotes: string | null;
  aiGenerationContext: { lessonPlanMarkdown?: string } | null;
  source: string;
  lessons: Lesson[];
  standards: Standard[];
  materials: MaterialLink[];
  driveCurriculumUrl: string | null;
  driveQuarterUrl: string | null;
};

// ── Component ───

export default function UnitDetailPage() {
  const { unitId } = useParams<{ unitId: string }>();
  const { setPageContext } = useCopilot();
  const [unit, setUnit] = useState<UnitDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaveFailed, setNotesSaveFailed] = useState(false);
  const [inferring, setInferring] = useState(false);
  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);

  const fetchUnit = useCallback(async () => {
    try {
      const res = await fetch(`/api/units/${unitId}`);
      if (!res.ok) {
        setUnit(null);
        return;
      }
      const data = await res.json();
      setUnit(data.unit);
      setNotes(data.unit.teacherNotes ?? "");
      // Set copilot context
      const u = data.unit;
      const q = u.quarter ?? "Q1";
      setPageContext(
        `Grade ${u.grade}, ${q}, Unit: ${u.title} (${u.durationWeeks} weeks, ${u.lessons.length} lessons, ${u.standards.length} standards)`
      );
    } catch (err) {
      console.error("Failed to load unit", err);
    } finally {
      setLoading(false);
    }
  }, [unitId, setPageContext]);

  useEffect(() => {
    fetchUnit();
  }, [fetchUnit]);

  async function saveNotes() {
    if (!unit) return;
    setSavingNotes(true);
    setNotesSaveFailed(false);
    try {
      const res = await fetch(`/api/units/${unit.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      if (!res.ok) setNotesSaveFailed(true);
    } catch {
      setNotesSaveFailed(true);
    } finally {
      setSavingNotes(false);
    }
  }

  async function inferStandards() {
    if (!unit) return;
    setInferring(true);
    try {
      const res = await fetch(`/api/units/${unit.id}/infer-standards`, {
        method: "POST",
      });
      if (res.ok) {
        await fetchUnit();
      }
    } finally {
      setInferring(false);
    }
  }

  async function linkMaterials() {
    if (!unit) return;
    setLinking(true);
    setLinkError(null);
    try {
      const res = await fetch(`/api/units/${unit.id}/link-materials`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok) {
        await fetchUnit();
      } else {
        setLinkError(data.error || "Failed to link materials");
      }
    } finally {
      setLinking(false);
    }
  }

  const hasLessonMaterials = unit?.lessons.some(
    (l) => l.materials && l.materials.length > 0
  );

  const hasLessonStandards = unit?.lessons.some(
    (l) => l.standards && l.standards.length > 0
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <span className="text-sm text-zinc-400 animate-pulse">
          Loading unit...
        </span>
      </div>
    );
  }

  if (!unit) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <p className="text-sm text-zinc-400">Unit not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* ── Breadcrumb ─── */}
        <nav className="flex items-center gap-1.5 text-xs text-zinc-400">
          <Link
            href="/curriculum"
            className="hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
          >
            Curriculum
          </Link>
          <span>/</span>
          <Link
            href="/curriculum"
            className="hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
          >
            Grade {unit.grade}
          </Link>
          <span>/</span>
          <Link
            href={unit.quarter ? `/curriculum/quarter/${unit.courseId}/${unit.quarter}` : "/curriculum"}
            className="hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
          >
            {unit.quarter ?? "No quarter"}
          </Link>
          <span>/</span>
          <span className="text-zinc-600 dark:text-zinc-300 truncate">
            {unit.title}
          </span>
        </nav>

        {/* ── Unit summary ─── */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs text-zinc-400">
                {unit.durationWeeks} weeks
              </span>
              {unit.source === "human" ? (
                <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-full px-2 py-0.5">
                  from curriculum docs
                </span>
              ) : (
                <span className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 rounded-full px-2 py-0.5">
                  AI generated
                </span>
              )}
              <Link
                href={`/curriculum/edit/${unit.courseId}?unit=${unit.id}`}
                className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-lg px-3 py-1.5 transition-colors shrink-0"
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" className="opacity-60">
                  <path d="M12.146.854a.5.5 0 01.708 0l2.292 2.292a.5.5 0 010 .708L5.854 13.146a.5.5 0 01-.233.131l-4 1a.5.5 0 01-.606-.606l1-4a.5.5 0 01.131-.232L12.146.854z" />
                </svg>
                Edit this unit
              </Link>
            </div>
            <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              {unit.title}
            </h1>
          </div>
          <div>
            <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
              Summary
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {unit.summary}
            </p>
          </div>
          {unit.essentialQuestions && (
            <div>
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Essential questions:
              </span>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                {unit.essentialQuestions}
              </p>
            </div>
          )}
          {unit.anchorTexts && (
            <p className="text-sm">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                Anchor texts:{" "}
              </span>
              <span className="text-zinc-500 dark:text-zinc-400">
                {unit.anchorTexts}
              </span>
            </p>
          )}
          {unit.contentWarnings && (
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-4 py-3 text-sm text-amber-700 dark:text-amber-400">
              Warning: {unit.contentWarnings}
            </div>
          )}
          {unit.driveCurriculumUrl && (
            <a
              href={unit.driveCurriculumUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
            >
              Curriculum files in Drive →
            </a>
          )}
          <div>
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
              Notes
            </div>
            <textarea
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = e.target.scrollHeight + "px";
              }}
              ref={(el) => {
                if (el) {
                  el.style.height = "auto";
                  el.style.height = el.scrollHeight + "px";
                }
              }}
              onBlur={saveNotes}
              placeholder="Pacing issues, what worked, what to change next year..."
              className="w-full resize-none rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-2.5 py-1.5 text-sm text-zinc-700 dark:text-zinc-300 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-500 overflow-hidden"
            />
            {savingNotes && (
              <span className="text-xs text-zinc-400 mt-0.5">Saving...</span>
            )}
            {notesSaveFailed && !savingNotes && (
              <span className="text-xs text-red-500 mt-0.5">
                Save failed — your notes are not saved. Click away from the box to retry.
              </span>
            )}
          </div>
        </div>

        {/* ── Lessons from DB ─── */}
        {unit.lessons.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Lessons ({unit.lessons.length})
              </h2>
              <div className="flex items-center gap-3">
                {!hasLessonMaterials && (
                  <button
                    onClick={linkMaterials}
                    disabled={linking}
                    className="text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors disabled:opacity-40"
                  >
                    {linking
                      ? "Linking materials..."
                      : "Link materials to lessons"}
                  </button>
                )}
                {!hasLessonStandards && unit.standards.length > 0 && (
                  <button
                    onClick={inferStandards}
                    disabled={inferring}
                    className="text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors disabled:opacity-40"
                  >
                    {inferring
                      ? "Mapping standards..."
                      : "Map standards to lessons"}
                  </button>
                )}
              </div>
            </div>
            <div className="space-y-2">
              {groupLessonsByWeek(unit.lessons, unit.durationWeeks).map(
                (week) => (
                  <WeekGroup key={week.week} week={week} />
                )
              )}
            </div>
          </div>
        )}

        {linkError && (
          <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
            {linkError}
          </div>
        )}

        {/* ── Unit-level materials ─── */}
        {unit.materials && unit.materials.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-3">
            <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              Unit Materials
            </h2>
            <div className="space-y-1.5">
              {unit.materials.map((m, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  {m.driveWebUrl ? (
                    <a
                      href={webUrl(m.driveWebUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 dark:text-blue-400 hover:underline truncate"
                    >
                      {m.title}
                    </a>
                  ) : (
                    <span className="text-zinc-600 dark:text-zinc-400 truncate">
                      {m.title}
                    </span>
                  )}
                  <span className="text-xs text-zinc-400 dark:text-zinc-500 shrink-0">
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Standards (collapsible) ─── */}
        {unit.standards.length > 0 && (
          <UnitStandardsSection standards={unit.standards} />
        )}

      </div>
    </div>
  );
}
