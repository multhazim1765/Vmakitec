"use client";

import { useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";

export interface WorkflowNode {
  id: string;
  step: string;
  title: string;
  detail: string;
  status: "implemented" | "in_development" | "planned";
  branches?: string[];
}

interface ProjectWorkflowProps {
  title?: string;
  subtitle?: string;
  nodes: WorkflowNode[];
}

/**
 * Interactive system workflow diagram on a carbon background.
 * Uses solid connectors for implemented stages and dashed connectors for planned/in-development stages.
 * Clicking any node reveals its technical explanation below.
 */
export function ProjectWorkflow({
  title = "System workflow",
  subtitle = "Click any stage to inspect its role and implementation status.",
  nodes,
}: ProjectWorkflowProps) {
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id || "");
  const selected = nodes.find((n) => n.id === selectedId) || nodes[0];

  const hasPlanned = nodes.some((n) => n.status !== "implemented");

  const statusMeta: Record<WorkflowNode["status"], { label: string; dot: string; border: string }> = {
    implemented: {
      label: "Implemented",
      dot: "bg-lime",
      border: "border-lime/70",
    },
    in_development: {
      label: "In Development",
      dot: "bg-lime/55",
      border: "border-dashed border-lime/50",
    },
    planned: {
      label: "Planned",
      dot: "bg-inverse/40",
      border: "border-dashed border-divider-dark",
    },
  };

  return (
    <section className="bg-carbon-ambient py-16 text-inverse md:py-24">
      <div className="editorial-container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="editorial-label text-lime">ARCHITECTURE / WORKFLOW</p>
            <h2 className="editorial-section-title mt-3 text-inverse">
              {title}
              <span className="text-lime">.</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm text-inverse/65">{subtitle}</p>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] uppercase tracking-[0.06em] text-inverse/70">
            <span className="inline-flex items-center gap-2">
              <span className="h-0.5 w-6 bg-lime" />
              Implemented
            </span>
            {hasPlanned && (
              <span className="inline-flex items-center gap-2">
                <span className="h-0 w-6 border-t-2 border-dashed border-inverse/45" />
                In Dev / Planned
              </span>
            )}
          </div>
        </div>

        {/* Desktop horizontal flow / Mobile vertical flow */}
        <div
          className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5"
          role="list"
          aria-label="Project workflow stages"
        >
          {nodes.map((node, idx) => {
            const isSelected = selected?.id === node.id;
            const meta = statusMeta[node.status];
            const isLast = idx === nodes.length - 1;
            const nextPlanned = !isLast && nodes[idx + 1]?.status !== "implemented";

            return (
              <div key={node.id} className="relative flex flex-col gap-3" role="listitem">
                <button
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  aria-pressed={isSelected}
                  className={`group flex h-full flex-col justify-between rounded-[6px] border p-4 text-left transition-all duration-200 ${
                    isSelected
                      ? "border-lime bg-dark-surface text-inverse"
                      : `${meta.border} bg-graphite/85 text-inverse/90 hover:border-lime/60`
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-lime">
                      {node.step}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full ${meta.dot}`}
                      title={meta.label}
                    />
                  </div>

                  <p className="mt-3 text-[15px] font-medium leading-snug text-inverse">
                    {node.title}
                  </p>

                  {node.branches && node.branches.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-divider-dark pt-2.5">
                      {node.branches.map((b) => (
                        <span
                          key={b}
                          className="rounded-[4px] border border-divider-dark px-2 py-0.5 font-mono text-[10px] text-inverse/70"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  )}

                  <span className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.06em] text-inverse/45">
                    <span>{meta.label}</span>
                    {!isLast && (
                      <span className={nextPlanned ? "text-inverse/45" : "text-lime"}>
                        <ArrowRight className="hidden h-3.5 w-3.5 md:inline" />
                        <ArrowDown className="h-3.5 w-3.5 md:hidden" />
                      </span>
                    )}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Selected Node Explanation Panel */}
        {selected && (
          <div className="mt-8 rounded-[6px] border border-divider-dark bg-graphite p-6 md:flex md:items-start md:justify-between md:gap-8">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-lime">
                Stage {selected.step} · {statusMeta[selected.status].label}
              </p>
              <h3 className="mt-2 text-2xl font-medium tracking-[-0.02em] text-inverse">
                {selected.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-inverse/75">
                {selected.detail}
              </p>
            </div>
            {selected.branches && selected.branches.length > 0 && (
              <div className="mt-5 shrink-0 md:mt-0 md:text-right">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-inverse/50">
                  Branches
                </p>
                <ul className="mt-2 space-y-1 text-sm text-inverse/80">
                  {selected.branches.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
