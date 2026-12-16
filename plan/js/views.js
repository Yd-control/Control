// سجل الصفحات
import { buildView } from './build.js';
import { goalsView, initiativesView, activitiesView, approvalsView, kpisView, evidenceView, calendarView, opsView, improveView, corrView } from './exec.js';
import { usersView, auditView, settingsView } from './admin.js';
import { reportsView } from './reports.js';
import { evalView } from './eval.js';
export const VIEWS = { build: buildView, goals: goalsView, initiatives: initiativesView, activities: activitiesView, approvals: approvalsView, kpis: kpisView, evidence: evidenceView, calendar: calendarView, ops: opsView, improve: improveView, corr: corrView, reports: reportsView, eval: evalView, users: usersView, audit: auditView, settings: settingsView };
