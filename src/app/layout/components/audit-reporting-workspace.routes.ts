import { Routes } from '@angular/router';
import { AUDIT_REPORTING_WORKSPACE_ITEMS } from './audit-reporting-workspace.config';

const slug = (value: string) => value.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * The workspace is navigation-only; it redirects aliases to the established
 * feature URLs so guards, bookmarks, and existing CRUD routes stay intact.
 */
export const AUDIT_REPORTING_WORKSPACE_CHILD_ROUTES: Routes = [
    { path: '', pathMatch: 'full', redirectTo: AUDIT_REPORTING_WORKSPACE_ITEMS[0].route },
    ...AUDIT_REPORTING_WORKSPACE_ITEMS.map(item => ({
        path: slug(item.label),
        pathMatch: 'full' as const,
        redirectTo: item.route
    }))
];
