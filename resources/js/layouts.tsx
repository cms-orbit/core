import { router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ColumnNode, FieldNode, LayoutComponentProps, LayoutNode } from './contract';
import { ChartLayout } from './layouts/chart';
import { EntityTableToolbar, TableFilterTabs, TablePagination, defaultHiddenColumnSlugs, tableFilterFields } from './layouts/entity-table-toolbar';
import { ListenerLayout } from './layouts/listener';
import { LocaleTabsLayout } from './layouts/locale-tabs';
import { ModalLayout } from './layouts/modal';
import { SelectionLayout } from './layouts/selection';
import { DesignSettingsLayout } from './layouts/design-settings';
import { BrandingSettingsLayout } from './layouts/branding-settings';
import { SeoSettingsLayout } from './layouts/seo-settings';
import { SettingsHubLayout } from './layouts/settings-hub';
import { SortableLayout } from './layouts/sortable';
import { SELECTED_MODELS, useOptionalOrbitForm } from './form-context';
import { useStoredPreference, writeStoredPreference } from './lib/browser-preferences';
import { cn } from './lib/cn';
import { useT } from './lib/i18n';
import type { LayoutComponent } from './registry';
import {
    ActionRenderer,
    FieldRenderer,
    LayoutChildren,
    LayoutNodeRenderer,
} from './screen-renderer';
import { Card, CardBody, CardHeader } from './ui/card';
import { EmptyState, SkeletonRows } from './ui/empty-state';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from './ui/table';

function asFields(value: unknown): FieldNode[] {
    return Array.isArray(value) ? (value as FieldNode[]) : [];
}

function asColumns(value: unknown): ColumnNode[] {
    return Array.isArray(value) ? (value as ColumnNode[]) : [];
}

function getByPath(data: Record<string, unknown>, path: string | undefined): unknown {
    if (!path) {
        return undefined;
    }

    return path.split('.').reduce<unknown>((current, segment) => {
        if (!current || typeof current !== 'object') {
            return undefined;
        }

        return (current as Record<string, unknown>)[segment];
    }, data);
}

/** Resolve a row collection from a repository target (array or paginator). */
function asRows(content: unknown): Record<string, unknown>[] {
    if (Array.isArray(content)) {
        return content as Record<string, unknown>[];
    }

    if (content && typeof content === 'object' && Array.isArray((content as { data?: unknown }).data)) {
        return (content as { data: Record<string, unknown>[] }).data;
    }

    return [];
}

function columnAlign(align?: ColumnNode['align']): 'left' | 'center' | 'right' {
    if (align === 'center') {
        return 'center';
    }

    if (align === 'end') {
        return 'right';
    }

    return 'left';
}

function renderedCell(row: Record<string, unknown>, column: ColumnNode): string | null {
    const cell = cellPayload(row, column);

    return typeof cell?.rendered === 'string' ? cell.rendered : null;
}

function fieldCell(row: Record<string, unknown>, column: ColumnNode): FieldNode | null {
    const cell = cellPayload(row, column);

    return cell?.field && typeof cell.field === 'object' ? (cell.field as FieldNode) : null;
}

function actionCell(row: Record<string, unknown>, column: ColumnNode): FieldNode[] {
    const cell = cellPayload(row, column);

    return Array.isArray(cell?.actions) ? (cell.actions as FieldNode[]) : [];
}

function cellPayload(row: Record<string, unknown>, column: ColumnNode): {
    rendered?: unknown;
    field?: unknown;
    actions?: unknown;
} | null {
    const cells = row._cells;

    if (!cells || typeof cells !== 'object') {
        return null;
    }

    const cell = (cells as Record<string, unknown>)[column.slug];

    return cell && typeof cell === 'object'
        ? (cell as { rendered?: unknown; field?: unknown; actions?: unknown })
        : null;
}

function TableRowActions({
    actions,
    data,
    screen,
}: {
    actions: FieldNode[];
    data: Record<string, unknown>;
    screen?: LayoutComponentProps['screen'];
}) {
    if (actions.length === 0) {
        return null;
    }

    return (
        <div className="flex items-center justify-end gap-0.5">
            {actions.map((action, index) => (
                <ActionRenderer key={action.name ?? `${action.component}-${index}`} node={action} data={data} screen={screen} />
            ))}
        </div>
    );
}

export function RowsLayout({ node, data, screen }: LayoutComponentProps) {
    const fields = asFields(node.data.fields);
    const title = node.data.title as string | null;
    const wrapped = node.data.wrapped !== false;

    const body = (
        <>
            {fields.map((field, index) => (
                <FieldRenderer
                    key={field.name ?? `${field.component}-${index}`}
                    node={field}
                    data={data}
                    screen={screen}
                />
            ))}
        </>
    );

    if (!wrapped) {
        return (
            <div className="space-y-4">
                {title ? (
                    <h4 className="border-b border-gray-100 pb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:text-gray-400">
                        {title}
                    </h4>
                ) : null}
                {body}
            </div>
        );
    }

    return (
        <Card>
            <CardHeader title={title} />
            <CardBody>{body}</CardBody>
        </Card>
    );
}

export function ColumnsLayout({ node, data, screen }: LayoutComponentProps) {
    return (
        <LayoutChildren
            nodes={node.children}
            data={data}
            screen={screen}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
        />
    );
}

function splitColumnFractions(node: LayoutNode): [number, number] {
    const classes = (node.data.columnClass as string[] | undefined) ?? [];

    if (classes.length >= 2) {
        const spans = classes.map((className) => {
            const match = className.match(/col-md-(\d+)/);

            return match ? Number(match[1]) : 6;
        });

        return [spans[0] ?? 6, spans[1] ?? 6];
    }

    return [5, 7];
}

function splitRatioClass(left: number, right: number): string {
    if (left === 8 && right === 4) {
        return 'lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]';
    }

    if (left === 4 && right === 8) {
        return 'lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]';
    }

    if (left === 3 && right === 9) {
        return 'lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]';
    }

    if (left === 5 && right === 7) {
        return 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]';
    }

    return 'lg:grid-cols-2';
}

export function SplitLayout({ node, data, screen }: LayoutComponentProps) {
    const [left, right] = splitColumnFractions(node);

    return (
        <div className={cn('grid grid-cols-1 items-start gap-6', splitRatioClass(left, right))}>
            {node.children.map((child) => (
                <LayoutNodeRenderer key={child.key} node={child} data={data} screen={screen} />
            ))}
        </div>
    );
}

export function StackLayout({ node, data, screen }: LayoutComponentProps) {
    return <LayoutChildren nodes={node.children} data={data} screen={screen} className="space-y-4" />;
}

export function TabsLayout({ node, data, screen }: LayoutComponentProps) {
    const titles = (node.data.titles as (string | null)[] | undefined) ?? [];
    const [active, setActive] = useState(0);
    const panes = node.children;

    return (
        <Card>
            <div className="flex gap-1 overflow-x-auto border-b border-gray-100 px-3 dark:border-white/10">
                {panes.map((pane, index) => (
                    <button
                        key={pane.key}
                        type="button"
                        onClick={() => setActive(index)}
                        className={cn(
                            'whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition',
                            index === active
                                ? 'border-orbit-primary-600 font-medium text-orbit-primary-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400',
                        )}
                    >
                        {titles[index] ?? (pane.data.title as string | undefined) ?? `Tab ${index + 1}`}
                    </button>
                ))}
            </div>
            <CardBody>
                {panes[active] ? (
                    <LayoutNodeRenderer node={panes[active]} data={data} screen={screen} />
                ) : null}
            </CardBody>
        </Card>
    );
}

export function TabPaneLayout({ node, data, screen }: LayoutComponentProps) {
    return <LayoutChildren nodes={node.children} data={data} screen={screen} className="space-y-4" />;
}

/** Forget ticked rows once they leave the table, so bulk actions never reach hidden records. */
function useVisibleSelection(rows: Record<string, unknown>[]): void {
    const form = useOptionalOrbitForm();
    const visible = rows
        .flatMap((row) => Object.keys((row._cells as Record<string, unknown> | undefined) ?? {}).map((slug) => fieldCell(row, { slug } as ColumnNode)))
        .filter((field) => field?.name === `${SELECTED_MODELS}[]`)
        .map((field) => String(field?.value));
    const signature = visible.join('\n');
    const previous = useRef(signature);

    useEffect(() => {
        if (previous.current === signature) {
            return;
        }

        previous.current = signature;
        const selected = form?.getValue(SELECTED_MODELS);

        if (Array.isArray(selected)) {
            form?.setValue(SELECTED_MODELS, selected.filter((key) => signature.split('\n').includes(String(key))));
        }
    }, [form, signature]);
}

function cellValue(row: Record<string, unknown>, column: ColumnNode): unknown {
    return row[column.name];
}

export function TableLayout({ node, data, screen }: LayoutComponentProps) {
    const t = useT();
    const columns = asColumns(node.data.columns);
    const target = node.data.target as string | undefined;
    const hasTarget = target != null;
    const raw = hasTarget ? getByPath(data, target) : undefined;
    /** A missing target key means the prop is still deferred (Inertia v3). */
    const hasSerializedRows = Array.isArray(node.data.rows);
    const isDeferred = hasTarget && raw === undefined && !hasSerializedRows;
    const rows = asRows(node.data.rows ?? raw);
    useVisibleSelection(rows);
    const withToolbar = Boolean(node.data.withToolbar);
    const withSearch = Boolean(node.data.withSearch);
    const searchColumn = (node.data.searchColumn as string | null | undefined) ?? null;
    const filterFields = tableFilterFields(node.data.filterFields);
    const inlineFilterFields = tableFilterFields(node.data.inlineFilterFields);
    const storageKey = `orbit.table.columns.${target ?? node.key}`;
    const storedColumns = useStoredPreference(storageKey);
    let hiddenSlugs = defaultHiddenColumnSlugs(columns);

    if (storedColumns !== null) {
        try {
            const parsed: unknown = JSON.parse(storedColumns);

            if (Array.isArray(parsed) && parsed.every((slug) => typeof slug === 'string')) {
                hiddenSlugs = parsed;
            }
        } catch {
            // Ignore invalid stored preferences.
        }
    }

    const visibleColumns = columns.filter((column) => !hiddenSlugs.includes(column.slug));
    const tabFilterColumn = columns.find((column) => column.filterTabs && column.filter) ?? null;
    const { url } = usePage();

    const paginator =
        (node.data.pagination as Record<string, unknown> | null | undefined) ??
        (raw && typeof raw === 'object' && !Array.isArray(raw) && 'current_page' in (raw as Record<string, unknown>)
            ? (raw as Record<string, unknown>)
            : null);
    const perPageOptions = (node.data.perPageOptions as number[] | undefined) ?? [10, 25, 50, 100];
    const paginationStyle = (node.data.paginationStyle as 'full' | 'simple' | undefined) ?? 'full';
    const tableTitle = withToolbar ? null : ((node.data.title as string | null | undefined) ?? null);
    const toolbarTitle = withToolbar ? ((node.data.title as string | null | undefined) ?? null) : null;

    const sortDirection = useCallback((column: ColumnNode): 'asc' | 'desc' | null => {
        if (! column.sort) {
            return null;
        }

        const search = url.includes('?') ? url.split('?')[1] : '';
        const sort = new URLSearchParams(search).get('sort');

        if (sort === column.column) {
            return 'asc';
        }

        if (sort === `-${column.column}`) {
            return 'desc';
        }

        return null;
    }, [url]);

    const toggleColumn = (slug: string) => {
        const next = hiddenSlugs.includes(slug)
            ? hiddenSlugs.filter((value) => value !== slug)
            : [...hiddenSlugs, slug];

        writeStoredPreference(storageKey, JSON.stringify(next));
    };

    return (
        <div className="space-y-3">
            {withToolbar && tabFilterColumn ? (
                <div className="flex justify-center">
                    <TableFilterTabs
                        column={tabFilterColumn}
                        total={paginator ? Number(paginator.total ?? 0) : undefined}
                    />
                </div>
            ) : null}
            {withToolbar ? (
                <EntityTableToolbar
                    title={toolbarTitle}
                    columns={columns}
                    filterFields={filterFields}
                    inlineFilterFields={inlineFilterFields}
                    searchColumn={withSearch ? searchColumn : null}
                    hiddenSlugs={hiddenSlugs}
                    onToggleColumn={toggleColumn}
                />
            ) : null}
            {isDeferred ? (
                <Card className="overflow-hidden">
                    <CardBody>
                        <SkeletonRows rows={5} />
                    </CardBody>
                </Card>
            ) : rows.length === 0 ? (
                <Card className="overflow-hidden">
                    {!withToolbar && tableTitle ? <CardHeader title={tableTitle} /> : null}
                    <EmptyState
                        heading={(node.data.textNotFound as string) ?? t('No records found')}
                        description={node.data.textNotFoundSubtitle as string | undefined}
                    />
                </Card>
            ) : (
                <>
                    <Card className="overflow-hidden">
                        {!withToolbar && tableTitle ? <CardHeader title={tableTitle} /> : null}
                        <Table>
                            <TableHead>
                                <TableRow interactive={false}>
                                    {visibleColumns.map((column) => (
                                        <TableHeaderCell
                                            key={column.slug}
                                            align={columnAlign(column.align)}
                                            sortable={Boolean(column.sort && column.sortUrl)}
                                            sortDirection={sortDirection(column)}
                                            onSort={
                                                column.sortUrl
                                                    ? () =>
                                                          router.get(column.sortUrl!, {}, {
                                                              preserveScroll: true,
                                                              preserveState: true,
                                                          })
                                                    : undefined
                                            }
                                        >
                                            {column.title}
                                        </TableHeaderCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {rows.map((row, rowIndex) => (
                                    <TableRow key={String(row.id ?? row.key ?? rowIndex)}>
                                        {visibleColumns.map((column) => (
                                            <TableCell key={column.slug} align={columnAlign(column.align)}>
                                                {actionCell(row, column).length > 0 ? (
                                                    <TableRowActions actions={actionCell(row, column)} data={row} screen={screen} />
                                                ) : fieldCell(row, column) != null ? (
                                                    <FieldRenderer node={fieldCell(row, column)!} data={row} screen={screen} />
                                                ) : renderedCell(row, column) != null ? (
                                                    <span dangerouslySetInnerHTML={{ __html: renderedCell(row, column) ?? '' }} />
                                                ) : (
                                                    String(cellValue(row, column) ?? '')
                                                )}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Card>
                    {paginator ? (
                        <TablePagination
                            paginator={paginator}
                            perPageOptions={perPageOptions}
                            paginationStyle={paginationStyle}
                        />
                    ) : null}
                </>
            )}
        </div>
    );
}

export function LegendLayout({ node, data }: LayoutComponentProps) {
    const columns = asColumns(node.data.columns);
    const target = node.data.target as string | undefined;
    const source = (target ? getByPath(data, target) : data) as Record<string, unknown>;

    return (
        <Card>
            <CardHeader title={node.data.title as string | null} />
            <CardBody>
                <dl className="divide-y divide-gray-100 dark:divide-gray-800">
                    {columns.map((column) => (
                        <div key={column.slug} className="grid grid-cols-3 gap-4 py-2">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                {column.title}
                            </dt>
                            <dd className="col-span-2 text-sm text-gray-900 dark:text-gray-100">
                                {column.rendered != null ? (
                                    <span dangerouslySetInnerHTML={{ __html: column.rendered }} />
                                ) : (
                                    String(source?.[column.name] ?? '')
                                )}
                            </dd>
                        </div>
                    ))}
                </dl>
            </CardBody>
        </Card>
    );
}

interface MetricEntry {
    label?: string;
    value?: string | number;
    diff?: number;
    detail?: string;
    detailTone?: 'amber' | 'blue' | 'green' | 'slate';
}

const metricDetailToneClass: Record<NonNullable<MetricEntry['detailTone']>, string> = {
    amber: 'text-amber-600 dark:text-amber-400',
    blue: 'text-blue-600 dark:text-blue-400',
    green: 'text-green-600 dark:text-green-400',
    slate: 'text-gray-500 dark:text-gray-400',
};

export function MetricLayout({ node }: LayoutComponentProps) {
    const metrics = (node.data.metrics as MetricEntry[] | undefined) ?? [];
    const title = node.data.title as string | null;

    if (metrics.length === 0) {
        return null;
    }

    return (
        <div className="space-y-2">
            {title ? <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">{title}</h3> : null}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {metrics.map((metric, index) => (
                    <Card key={metric.label ?? index} className="border-gray-200/80 dark:border-white/10">
                        <CardBody className="py-4">
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{metric.label}</p>
                            <p className="mt-1 truncate text-2xl font-semibold tracking-tight text-gray-900 dark:text-gray-50">
                                {metric.value ?? '—'}
                            </p>
                            {metric.detail ? (
                                <p
                                    className={cn(
                                        'mt-1.5 text-xs font-medium',
                                        metric.detailTone ? metricDetailToneClass[metric.detailTone] : 'text-gray-500 dark:text-gray-400',
                                    )}
                                >
                                    {metric.detail}
                                </p>
                            ) : typeof metric.diff === 'number' ? (
                                <p className={cn('mt-1.5 text-xs font-medium', metric.diff >= 0 ? 'text-green-600' : 'text-red-600')}>
                                    {metric.diff >= 0 ? '▲' : '▼'} {Math.abs(metric.diff)}%
                                </p>
                            ) : null}
                        </CardBody>
                    </Card>
                ))}
            </div>
        </div>
    );
}

export function PersonaLayout({ node }: LayoutComponentProps) {
    const title = node.data.title as string | null;
    const subTitle = node.data.subTitle as string | null;
    const image = node.data.image as string | null;
    const url = node.data.url as string | null;

    const content = (
        <div className="flex items-center gap-3">
            {image ? (
                <img src={image} alt={title ?? ''} className="h-10 w-10 rounded-full object-cover" />
            ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orbit-primary/10 text-sm font-semibold text-orbit-primary">
                    {(title ?? '?').slice(0, 1).toUpperCase()}
                </span>
            )}
            <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">{title}</p>
                {subTitle ? <p className="truncate text-xs text-gray-500">{subTitle}</p> : null}
            </div>
        </div>
    );

    return url ? (
        <a href={url} className="block">
            {content}
        </a>
    ) : (
        content
    );
}

export function FacepileLayout({ node }: LayoutComponentProps) {
    const images = (node.data.images as string[] | undefined) ?? [];

    return (
        <div className="flex -space-x-2">
            {images.map((image, index) => (
                <img
                    key={index}
                    src={image}
                    alt=""
                    className="h-8 w-8 rounded-full border-2 border-white object-cover dark:border-gray-800"
                />
            ))}
        </div>
    );
}

interface MenuEntry {
    label: string;
    url?: string;
    active?: boolean;
}

export function SideMenuLayout({ node }: LayoutComponentProps) {
    const items = (node.data.items as MenuEntry[] | undefined) ?? [];

    return (
        <nav className="space-y-0.5">
            {items.map((item, index) => (
                <a
                    key={item.url ?? index}
                    href={item.url ?? '#'}
                    className={cn(
                        'block rounded-md px-3 py-2 text-sm',
                        item.active
                            ? 'bg-orbit-primary/10 font-medium text-orbit-primary'
                            : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800',
                    )}
                >
                    {item.label}
                </a>
            ))}
        </nav>
    );
}

export function TabMenuLayout({ node }: LayoutComponentProps) {
    const items = (node.data.items as MenuEntry[] | undefined) ?? [];

    return (
        <nav className="flex gap-1 border-b border-gray-200 dark:border-gray-700">
            {items.map((item, index) => (
                <a
                    key={item.url ?? index}
                    href={item.url ?? '#'}
                    className={cn(
                        'px-3 py-2 text-sm',
                        item.active
                            ? 'border-b-2 border-orbit-primary font-medium text-orbit-primary'
                            : 'text-gray-500 hover:text-gray-700 dark:text-gray-400',
                    )}
                >
                    {item.label}
                </a>
            ))}
        </nav>
    );
}

export function BrowsingLayout({ node }: LayoutComponentProps) {
    const url = node.data.url as string | undefined;

    if (!url) {
        return null;
    }

    return (
        <Card>
            <iframe
                src={url}
                title={(node.data.title as string) ?? 'Browsing'}
                className="h-[60vh] w-full rounded-xl"
            />
        </Card>
    );
}

export function ContentLayout({ node, data, screen }: LayoutComponentProps) {
    return <LayoutChildren nodes={node.children} data={data} screen={screen} className="space-y-4" />;
}

export function AccordionLayout({ node, data, screen }: LayoutComponentProps) {
    const [openKeys, setOpenKeys] = useState<Record<string, boolean>>({});

    const toggle = (key: string) => {
        setOpenKeys((current) => ({ ...current, [key]: !current[key] }));
    };

    return (
        <Card>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {node.children.map((child, index) => {
                    const open = openKeys[child.key] ?? index === 0;
                    const title = (child.data.title as string | undefined) ?? `Section ${index + 1}`;

                    return (
                        <div key={child.key}>
                            <button
                                type="button"
                                onClick={() => toggle(child.key)}
                                className="flex w-full items-center justify-between px-5 py-3 text-left text-sm font-medium text-gray-900 dark:text-gray-100"
                            >
                                {title}
                                <span className="text-gray-400">{open ? '−' : '+'}</span>
                            </button>
                            {open ? (
                                <div className="px-5 pb-4">
                                    <LayoutNodeRenderer node={child} data={data} screen={screen} />
                                </div>
                            ) : null}
                        </div>
                    );
                })}
            </div>
        </Card>
    );
}

export function BlockLayout({ node, data, screen }: LayoutComponentProps) {
    const title = node.data.title as string | null;
    const description = node.data.description as string | null;

    return (
        <Card>
            {title || description ? (
                <div className="border-b border-gray-100 px-5 py-3 dark:border-gray-700">
                    {title ? (
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
                    ) : null}
                    {description ? (
                        <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{description}</p>
                    ) : null}
                </div>
            ) : null}
            <CardBody>
                <LayoutChildren nodes={node.children} data={data} screen={screen} className="space-y-4" />
            </CardBody>
        </Card>
    );
}

export function CardLayout({ node, data, screen }: LayoutComponentProps) {
    const title = node.data.title as string | null;
    const image = node.data.image as string | null;

    return (
        <Card>
            {image ? <img src={image} alt={title ?? ''} className="h-40 w-full rounded-t-xl object-cover" /> : null}
            <CardHeader title={title} />
            <CardBody>
                {node.data.description ? (
                    <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">{String(node.data.description)}</p>
                ) : null}
                <LayoutChildren nodes={node.children} data={data} screen={screen} className="space-y-4" />
            </CardBody>
        </Card>
    );
}

export function ViewLayout({ node }: LayoutComponentProps) {
    const html = node.data.html as string | undefined;

    if (!html) {
        return null;
    }

    return <div className="orbit-view-layout" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** All layout registry slots. */
export const layoutComponents: Record<string, LayoutComponent> = {
    rows: RowsLayout,
    columns: ColumnsLayout,
    split: SplitLayout,
    blank: StackLayout,
    wrapper: StackLayout,
    block: BlockLayout,
    accordion: AccordionLayout,
    tabs: TabsLayout,
    'tab-pane': TabPaneLayout,
    'locale-tabs': LocaleTabsLayout,
    table: TableLayout,
    legend: LegendLayout,
    modal: ModalLayout,
    selection: SelectionLayout,
    listener: ListenerLayout,
    metric: MetricLayout,
    chart: ChartLayout,
    sortable: SortableLayout,
    persona: PersonaLayout,
    facepile: FacepileLayout,
    'side-menu': SideMenuLayout,
    'tab-menu': TabMenuLayout,
    browsing: BrowsingLayout,
    content: ContentLayout,
    card: CardLayout,
    'settings-hub': SettingsHubLayout,
    'branding-settings': BrandingSettingsLayout,
    'design-settings': DesignSettingsLayout,
    'seo-settings': SeoSettingsLayout,
    view: ViewLayout,
};
