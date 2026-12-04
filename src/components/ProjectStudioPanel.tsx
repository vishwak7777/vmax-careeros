/**
 * Block 4: AI Project Studio panel displaying recruiter-ready project blueprints
 * and an auto-generated, copyable GitHub README.md preview.
 */
import type { ProjectBlueprint } from '../types/career';

export interface ProjectStudioPanelProps {
  projects: readonly ProjectBlueprint[];
  activeReadme: string;
  onGenerateNewProjectIdea: () => void;
  onSelectReadme: (idx: number) => void;
  onPushProjectToPlan: (idx: number) => void;
  onCopyReadme: () => void;
}

/**
 * Renders Block 4 (Project Studio) with project cards and README blueprint preview.
 *
 * @param props - Project list, active README text, and project interaction handlers.
 * @returns Accessible tabpanel section element.
 */
export function ProjectStudioPanel({
  projects,
  activeReadme,
  onGenerateNewProjectIdea,
  onSelectReadme,
  onPushProjectToPlan,
  onCopyReadme,
}: ProjectStudioPanelProps) {
  return (
    <section
      id="panel-projects"
      role="tabpanel"
      aria-labelledby="tab-projects"
      className="space-y-6"
    >
      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-emerald-400 uppercase">
            Block 4 • Build &amp; Showcase
          </span>
          <h2 className="text-2xl font-extrabold text-white mt-1">AI Project Architect</h2>
          <p className="text-sm text-slate-400 mt-1">
            Stop building generic clones. Generate recruiter-magnet builds with instant GitHub
            READMEs.
          </p>
        </div>
        <button
          type="button"
          onClick={onGenerateNewProjectIdea}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/25 transition cursor-pointer"
        >
          ⚡ Generate Fresh Build Idea
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="glass rounded-2xl p-6 text-center text-sm text-slate-400">
          No project blueprints yet. Click Generate Fresh Build Idea to add one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {projects.map((project, idx) => (
            <div
              key={`${project.title}-${idx}`}
              className="glass-card rounded-2xl p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-emerald-400">{project.difficulty}</span>
                  <button
                    type="button"
                    onClick={() => onSelectReadme(idx)}
                    className="text-xs text-indigo-400 hover:underline cursor-pointer"
                  >
                    View README
                  </button>
                </div>
                <h3 className="font-bold text-lg text-white">{project.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  <strong className="text-slate-100">Why Recruiters Care:</strong> {project.impact}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onPushProjectToPlan(idx)}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-indigo-600 text-white text-xs font-bold border border-slate-700 hover:border-indigo-500 transition cursor-pointer"
              >
                ➕ Push MVP Build Tasks to Weekly Plan
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="glass rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-white font-mono">
            📄 Auto-Generated GitHub README.md Blueprint
          </h3>
          <button
            type="button"
            onClick={onCopyReadme}
            disabled={!activeReadme}
            className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-indigo-300 border border-slate-700 cursor-pointer disabled:opacity-50"
          >
            Copy Markdown
          </button>
        </div>
        <pre className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed whitespace-pre-wrap">
          {activeReadme || 'Select a project above to preview its generated README.md blueprint.'}
        </pre>
      </div>
    </section>
  );
}
