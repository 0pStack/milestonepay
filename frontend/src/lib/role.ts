import type { Project, Role } from "../contract/types";

export function getRole(project: Project, account: string | null): Role | null {
  if (account === null) {
    return null;
  }
  const wallet = account.toLowerCase();
  if (wallet === project.client.toLowerCase()) {
    return "client";
  }
  if (wallet === project.freelancer.toLowerCase()) {
    return "freelancer";
  }
  if (wallet === project.arbiter.toLowerCase()) {
    return "arbiter";
  }
  return null;
}
