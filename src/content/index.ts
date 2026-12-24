import { parseProjects } from "@/services";
import { Article, Profile, Project } from "@/types";
import type { ProjectRowWithDomains } from "@/services/supabase-service";
import snapshot from "./snapshot.json";

// Build-time copy of the Supabase content (scripts/snapshot-content.mjs).
// Screens render from it immediately and refresh from Supabase afterwards.
const snapshotProjects: Project[] = parseProjects(
  snapshot.projects as unknown as ProjectRowWithDomains[],
);
const snapshotProfile = snapshot.profile as unknown as Profile | null;
const snapshotArticles: Article[] = snapshot.articles;

function findProject(projects: Project[], slug: string | undefined) {
  return projects.find((project) => project.slug === slug) ?? null;
}

export { snapshotArticles, snapshotProjects, snapshotProfile, findProject };
