import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DropDownAction } from '../../resources/js/actions';
import type { FieldNode, LayoutNode } from '../../resources/js/contract';
import { CheckBoxField } from '../../resources/js/fields';
import { FormProvider } from '../../resources/js/form-context';
import { TableLayout } from '../../resources/js/layouts';
import { registerFields } from '../../resources/js/registry';
import { ConfirmProvider } from '../../resources/js/ui/confirm';

registerFields({ 'check-box': CheckBoxField });

const initialData = {};

function button(name: string, action: string, confirm: string | null = null): FieldNode {
    return { component: 'button', name: null, value: null, attributes: { name, action, confirm }, errors: [] };
}

const actions: FieldNode = {
    component: 'drop-down',
    name: null,
    value: null,
    attributes: { name: 'Actions', list: [button('Publish', '/publish'), button('Purge', '/purge', 'Purge the records?')] },
    errors: [],
};

function table(ids: number[]): LayoutNode {
    return {
        type: 'table',
        key: 'records',
        canSee: true,
        children: [],
        data: {
            columns: [
                { name: 'select', column: 'select', title: '', slug: 'select' },
                { name: 'title', column: 'title', title: 'Title', slug: 'title' },
            ],
            rows: ids.map((id) => ({
                id,
                title: `Record ${id}`,
                _cells: {
                    select: {
                        field: { component: 'check-box', name: '_models[]', value: id, attributes: { checked: false }, errors: [] },
                    },
                },
            })),
        },
    };
}

function Fixture() {
    const [ids, setIds] = useState([1, 2, 3]);

    return (
        <ConfirmProvider>
            <FormProvider initialData={initialData} state={null}>
                <DropDownAction node={actions} data={{}} value={null} name={null} attributes={actions.attributes} errors={[]} />
                <TableLayout node={table(ids)} data={{}} />
                <button type="button" onClick={() => setIds([3, 4, 5])}>Next page</button>
            </FormProvider>
        </ConfirmProvider>
    );
}

createRoot(document.getElementById('root')!).render(<Fixture />);
