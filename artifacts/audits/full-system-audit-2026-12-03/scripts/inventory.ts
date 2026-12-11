/**
 * Audit-only inventory generator. Tidak mengubah source aplikasi.
 */
import { readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { canAccessDashboardPath, isKnownDashboardPath } from '../../../../lib/permissions/dashboard-routes';
import { ROLE_PERMISSIONS, type Role } from '../../../../lib/permissions/roles';

const ROOT = process.cwd();
const APP = join(ROOT, 'app');
const OUT = join(ROOT, 'artifacts/audits/full-system-audit-2026-12-03/inventories');

const roles: Role[] = ['SUPER_ADMIN', 'ADMIN', 'THERAPIST', 'STAFF', 'USER'];

function walk(dir: string, acc: string[] = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (/^(page|route|error|global-error|not-found)\.tsx?$/.test(entry)) acc.push(full);
  }
  return acc;
}

function fileToUrl(file: string) {
  let rel = relative(APP, file).split(sep).join('/');
  rel = rel.replace(/\.(tsx|ts)$/, '');
  rel = rel.replace(/\/page$/, '').replace(/^page$/, '');
  rel = rel.replace(/\/route$/, '').replace(/^route$/, '');
  rel = rel.replace(/\/error$/, '').replace(/^error$/, '');
  rel = rel.replace(/\/not-found$/, '').replace(/^not-found$/, '');
  rel = rel.replace(/\/global-error$/, '').replace(/^global-error$/, '');
  rel = rel.replace(/\([^)]*\)\/?/g, '');
  rel = rel.replace(/\/+/g, '/').replace(/\/$/, '');
  return '/' + rel;
}

const files = walk(APP);

const routes = files
  .map((file) => {
    const url = fileToUrl(file);
    const source = relative(ROOT, file).split(sep).join('/');
    const isApi = url.startsWith('/api/');
    const isDashboard = url === '/dashboard' || url.startsWith('/dashboard/');
    const isAuth = /^\/(login|register|forgot-password|reset-password)/.test(url);
    const kind = file.endsWith('route.ts')
      ? 'api'
      : /error\.tsx$/.test(file)
        ? 'error-boundary'
        : /not-found\.tsx$/.test(file)
          ? 'not-found'
          : 'page';
    return {
      url,
      source,
      kind,
      file,
      routeGroup: isDashboard ? 'dashboard' : isAuth ? '(auth)' : isApi ? 'api' : 'public',
      layout: isDashboard ? 'dashboard' : isAuth ? 'auth' : isApi ? 'route-handler' : 'public/standalone',
      authentication: isDashboard || isApi ? 'required (per handler)' : 'not required',
      isDashboard,
      isApi,
      dynamic: url.includes('['),
      knownDashboardRoute: isDashboard ? isKnownDashboardPath(url) : null,
    };
  })
  .sort((a, b) => a.url.localeCompare(b.url))
  .map((route, index) => {
    const prefix = route.kind === 'api' ? 'API' : route.isDashboard ? 'DSH' : route.isApi ? 'API' : route.routeGroup === '(auth)' ? 'AUTH' : 'PUB';
    const accessibleRoles = route.isDashboard
      ? roles.filter((role) => canAccessDashboardPath(role, route.url))
      : route.isApi
        ? ['AUTHENTICATED (per handler)']
        : ['PUBLIC'];
    const { file: _file, isDashboard: _isDashboard, isApi: _isApi, ...rest } = route;
    return {
      routeId: `${prefix}-${String(index).padStart(3, '0')}`,
      ...rest,
      authorizedRoles: accessibleRoles,
    };
  });

const roleInventory = roles.map((role) => ({
  role,
  permissions: ROLE_PERMISSIONS[role],
  dashboardRoutes: routes
    .filter((r) => r.routeGroup === 'dashboard' && r.knownDashboardRoute && canAccessDashboardPath(role, r.url))
    .map((r) => r.url),
}));

const permissions = [...new Set(roles.flatMap((role) => ROLE_PERMISSIONS[role]))].sort();

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'routes.json'), JSON.stringify({ generatedAt: new Date().toISOString(), routes }, null, 2));
writeFileSync(
  join(OUT, 'roles.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), roles: roleInventory, permissions }, null, 2),
);

console.log(`routes=${routes.length} roles=${roleInventory.length} permissions=${permissions.length}`);
