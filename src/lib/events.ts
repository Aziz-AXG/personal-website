/** Cross-component signals that don't warrant shared React state. */

export const OPEN_PROJECT_EVENT = "axg:open-project";

export type OpenProjectDetail = { id: string };

/** Ask the project database to open a project's log dialog. */
export function openProject(id: string) {
  window.dispatchEvent(
    new CustomEvent<OpenProjectDetail>(OPEN_PROJECT_EVENT, { detail: { id } }),
  );
}
