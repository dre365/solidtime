import { trans } from 'laravel-vue-i18n';
import type { ImportType } from '@/packages/api/src';
import type { Component } from 'vue';
import ClockifyFormatPreview from './ClockifyFormatPreview.vue';
import ClockifyProjectExportPreview from './ClockifyProjectExportPreview.vue';
import ClockifyProjectsTablePreview from './ClockifyProjectsTablePreview.vue';
import ClockifyTimezonePreview from './ClockifyTimezonePreview.vue';
import HarvestClientsExportPreview from './HarvestClientsExportPreview.vue';
import HarvestProjectsExportPreview from './HarvestProjectsExportPreview.vue';
import HarvestProjectsPagePreview from './HarvestProjectsPagePreview.vue';
import HarvestTimeExportPreview from './HarvestTimeExportPreview.vue';
import TogglDataExportPreview from './TogglDataExportPreview.vue';
import TogglTimeEntriesExportPreview from './TogglTimeEntriesExportPreview.vue';
import TogglTimezonePreview from './TogglTimezonePreview.vue';

export type ImportSourceId = 'toggl' | 'clockify' | 'harvest' | 'solidtime' | 'generic' | 'other';

export interface ImportSourceStep {
    // Importer key of the backend, see ImporterProvider
    importer: string;
    title: string;
    format: 'ZIP' | 'CSV' | 'File';
    // What is missing in solidtime if the step is skipped, replaces the general text of the skip confirmation
    skipWarning?: string;
    // The source exports one file per year, several files can be imported in this step
    repeat?: boolean;
    note: string;
    instructions: (string | ImportListItem)[];
}

export interface ImportListItem {
    // Text wrapped in ** is shown bold
    text: string;
    link?: { href: string; label: string };
    // Recreation of the setting in the source tool, shown below the text
    preview?: Component;
}

export interface ImportSource {
    id: ImportSourceId;
    name: string;
    blurb: string;
    prerequisites: (string | ImportListItem)[];
    steps: ImportSourceStep[];
}

const TOGGL_DATA_EXPORT_LINK = {
    href: 'https://track.toggl.com/settings/export',
    label: trans('Open Toggl data export'),
};

const CLOCKIFY_PREFERENCES_LINK = {
    href: 'https://app.clockify.me/user/preferences',
    label: trans('Open Clockify preferences'),
};

/**
 * Known import sources with their exports in the order they have to be imported.
 * Files that contain the organization structure (clients, projects, ...) come before the time entries,
 * since they contain details (billable rates, estimates, ...) that the time entry exports do not contain.
 */
const knownSources = (appName: string): ImportSource[] => [
    {
        id: 'toggl',
        name: 'Toggl Track',
        blurb: trans('Workspace data, then time entries per year'),
        prerequisites: [
            trans(
                'Sign in to Toggl as an **Admin of the workspace**. Other members can only export their own time entries.'
            ),
            {
                text: `Set the **same timezone in Toggl as in ${appName}**`,
                link: {
                    href: 'https://track.toggl.com/account',
                    label: trans('Open Toggl account settings'),
                },
                preview: TogglTimezonePreview,
            },
        ],
        steps: [
            {
                importer: 'toggl_data_importer',
                title: trans('Workspace data'),
                format: 'ZIP',
                note: trans(
                    'Clients, projects, tasks, tags and members. Time entries are exported in the next step.'
                ),
                instructions: [
                    {
                        text: trans('In Toggl open Admin, then Settings, then Data export'),
                        link: TOGGL_DATA_EXPORT_LINK,
                    },
                    {
                        text: trans(
                            'Under "Data export" select all items and click "Export to email"'
                        ),
                        preview: TogglDataExportPreview,
                    },
                    trans(
                        'Download the ZIP from the email (log in to Toggl first) and add it here'
                    ),
                ],
            },
            {
                importer: 'toggl_time_entries',
                title: 'Time entries',
                format: 'CSV',
                repeat: true,
                note: trans(
                    'Toggl exports one file per year. Import every year you want to bring over.'
                ),
                instructions: [
                    {
                        text: trans('On the same Data export page find "Time entries"'),
                        link: TOGGL_DATA_EXPORT_LINK,
                    },
                    {
                        text: trans('Select a year and click "Export time entries"'),
                        preview: TogglTimeEntriesExportPreview,
                    },
                    trans('Add the file here and repeat for each year'),
                ],
            },
        ],
    },
    {
        id: 'clockify',
        name: 'Clockify',
        blurb: trans('Projects, then time entries per year'),
        prerequisites: [
            {
                text: trans(
                    'Under **General in the Clockify preferences** set the language to **English**, the date format to **MM/DD/YYYY** and the time format to **12-hour**'
                ),
                link: CLOCKIFY_PREFERENCES_LINK,
                preview: ClockifyFormatPreview,
            },
            {
                text: `Set the **same timezone in Clockify as in ${appName}**`,
                link: CLOCKIFY_PREFERENCES_LINK,
                preview: ClockifyTimezonePreview,
            },
            trans('Check that your Clockify plan includes **CSV exports** (Basic or higher)'),
        ],
        steps: [
            {
                importer: 'clockify_projects',
                title: trans('Projects'),
                format: 'CSV',
                note: '',
                skipWarning: `Billable rates, billable status and estimates of the projects are not in the time report and will be missing in ${appName}.`,
                instructions: [
                    {
                        text: trans(
                            'Open Projects in the left navigation, click **Export** at the top right of the projects table, then **Customize...**'
                        ),
                        link: {
                            href: 'https://app.clockify.me/projects',
                            label: trans('Open Clockify projects'),
                        },
                        preview: ClockifyProjectsTablePreview,
                    },
                    {
                        text: trans('Make sure **all columns are selected** and click Save'),
                        preview: ClockifyProjectExportPreview,
                    },
                    trans('Click Export again, then **Save as CSV**, and add the file here'),
                ],
            },
            {
                importer: 'clockify_time_entries',
                title: 'Time entries',
                format: 'CSV',
                repeat: true,
                note: trans(
                    'The detailed report covers at most one year per file. Import one file per year.'
                ),
                instructions: [
                    trans('Open Reports, then Time, then Detailed'),
                    trans('Pick a date range of up to one year (top right)'),
                    trans('Click Export, then Save as CSV, and add the file here'),
                ],
            },
        ],
    },
    {
        id: 'harvest',
        name: 'Harvest',
        blurb: trans('Clients, projects, then all time entries'),
        prerequisites: [
            trans('Sign in to Harvest as an **Administrator**'),
            `Set the **same timezone in Harvest as in ${appName}**`,
        ],
        steps: [
            {
                importer: 'harvest_clients',
                title: trans('Clients'),
                format: 'CSV',
                note: '',
                skipWarning: `Clients that have no projects or time entries will be missing in ${appName}.`,
                instructions: [
                    {
                        text: trans(
                            'Open Clients in the left navigation, click **Import/Export** at the top right, then **Export clients**'
                        ),
                        link: {
                            href: 'https://harvestapp.com/clients',
                            label: trans('Open Harvest clients'),
                        },
                        preview: HarvestClientsExportPreview,
                    },
                    trans('Add the downloaded CSV file here'),
                ],
            },
            {
                importer: 'harvest_projects',
                title: trans('Projects'),
                format: 'CSV',
                note: '',
                skipWarning: `Billable status and estimates of the projects are not in the time entries export and will be missing in ${appName}.`,
                instructions: [
                    {
                        text: trans(
                            'Open Projects in the left navigation and click **Export** at the top right'
                        ),
                        link: {
                            href: 'https://harvestapp.com/projects',
                            label: trans('Open Harvest projects'),
                        },
                        preview: HarvestProjectsPagePreview,
                    },
                    {
                        text: trans(
                            'Select **Active**, choose **CSV** and click **Export projects**. Harvest sends the file by email.'
                        ),
                        preview: HarvestProjectsExportPreview,
                    },
                    trans('Download the file from the email and add it here'),
                ],
            },
            {
                importer: 'harvest_time_entries',
                title: 'Time entries',
                format: 'CSV',
                note: trans('One file with all time entries. Large accounts get it by email.'),
                instructions: [
                    {
                        text: trans(
                            'Open Settings, then **Import/Export**, and click **Export all time** under "Export data"'
                        ),
                        link: {
                            href: 'https://harvestapp.com/company/settings/import_export',
                            label: trans('Open Harvest import/export settings'),
                        },
                        preview: HarvestTimeExportPreview,
                    },
                    trans('Add the downloaded CSV file here'),
                ],
            },
        ],
    },
    {
        id: 'solidtime',
        name: 'solidtime',
        blurb: trans('Another instance or organization'),
        prerequisites: [
            trans(
                'Sign in to the other solidtime as **Admin or Owner** of the organization you export'
            ),
        ],
        steps: [
            {
                importer: 'solidtime',
                title: trans('Organization data'),
                format: 'ZIP',
                note: trans(
                    'Everything in one file: members, clients, projects, tasks, tags and time entries.'
                ),
                instructions: [
                    trans('In the other solidtime instance select the organization (top left)'),
                    trans('Open Import / Export in the navigation'),
                    trans('Click "Export Organization Data" and add the ZIP here'),
                ],
            },
        ],
    },
    {
        id: 'generic',
        name: trans('Generic CSV'),
        blurb: trans('Your own spreadsheet'),
        prerequisites: [
            trans('Save the file **comma separated** and **UTF-8 encoded**'),
            trans('Write all times in **UTC as ISO 8601**, for example 2024-03-04T09:23:00Z'),
        ],
        steps: [
            {
                importer: 'generic_projects',
                title: trans('Projects'),
                format: 'CSV',
                note: trans(
                    'Columns: name, color, billable_rate (in cents), is_public, client, billable_default, estimated_time (in seconds), archived_at.'
                ),
                skipWarning: `Colors, billable rates, visibility, estimates and the archived state of the projects will be missing in ${appName}.`,
                instructions: [
                    {
                        text: trans(
                            'Create a CSV with the columns above, one project per row. The docs describe every column and its format.'
                        ),
                        link: {
                            href: 'https://docs.solidtime.io/user-guide/import#generic-projects-importer',
                            label: trans('Open the docs'),
                        },
                    },
                ],
            },
            {
                importer: 'generic_time_entries',
                title: 'Time entries',
                format: 'CSV',
                note: trans(
                    'Columns: description, billable, client, project, tags, start, end, task, user_name, user_email.'
                ),
                instructions: [
                    {
                        text: trans(
                            'Create a CSV with the columns above, one time entry per row. The docs describe every column and its format.'
                        ),
                        link: {
                            href: 'https://docs.solidtime.io/user-guide/import#generic-time-entries-importer',
                            label: trans('Open the docs'),
                        },
                    },
                ],
            },
        ],
    },
];

/**
 * Builds the sources for the importers available on this instance. Steps of importers that are not available are
 * removed, importers that are not part of a known source (for example from extensions) are grouped in "Other".
 */
export function buildImportSources(importers: ImportType[], appName: string): ImportSource[] {
    const known = knownSources(appName);
    const available = new Set(importers.map((importer) => importer.key));
    const sources = known
        .map((source) => ({
            ...source,
            steps: source.steps.filter((step) => available.has(step.importer)),
        }))
        .filter((source) => source.steps.length > 0);

    const knownImporters = new Set(
        known.flatMap((source) => source.steps.map((step) => step.importer))
    );
    const otherImporters = importers.filter((importer) => !knownImporters.has(importer.key));
    if (otherImporters.length > 0) {
        sources.push({
            id: 'other',
            name: trans('Other'),
            blurb: trans('More importers'),
            prerequisites: [],
            steps: otherImporters.map((importer) => ({
                importer: importer.key,
                title: importer.name,
                format: 'File',
                note: '',
                instructions: [],
            })),
        });
    }
    return sources;
}

export function findSourceStepForImporter(
    sources: ImportSource[],
    importer: string
): { source: ImportSource; stepIndex: number } | null {
    for (const source of sources) {
        const stepIndex = source.steps.findIndex((step) => step.importer === importer);
        if (stepIndex !== -1) {
            return { source, stepIndex };
        }
    }
    return null;
}
