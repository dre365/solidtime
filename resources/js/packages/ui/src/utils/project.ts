import type { Project } from '@/packages/api/src';

type ProjectLike = Pick<Project, 'name'> & { number?: string | null };

/** Label shown when picking a project: "<number> · <name>", or just the name without a number. */
export function projectLabel(project: ProjectLike): string {
    return project.number ? `${project.number} · ${project.name}` : project.name;
}

/** Whether a search term matches the project name or number (case-insensitive). */
export function projectMatchesSearch(project: ProjectLike, searchTerm: string): boolean {
    const term = searchTerm.toLowerCase().trim();
    if (term === '') return true;
    return (
        project.name.toLowerCase().includes(term) ||
        (project.number ?? '').toLowerCase().includes(term)
    );
}
