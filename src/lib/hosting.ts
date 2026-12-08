import { prisma } from "./db";

export function baseDomain(): string {
  return process.env.HOSTING_BASE_DOMAIN || "ezwebsite.app";
}

export function fullHostname(subdomain: string): string {
  return `${subdomain}.${baseDomain()}`;
}

export function slugifySubdomain(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "site";
}

// Pick a free subdomain derived from the business name. In production this is where
// you'd also create the DNS record / reverse-proxy route. Here we just reserve it in the DB.
export async function reserveSubdomain(preferred: string): Promise<string> {
  const base = slugifySubdomain(preferred);
  let candidate = base;
  let n = 1;
  // Loop until we find an unused subdomain.
  // (Small scale; fine to do sequentially.)
  while (await prisma.project.findUnique({ where: { subdomain: candidate } })) {
    n += 1;
    candidate = `${base}-${n}`;
  }
  return candidate;
}
