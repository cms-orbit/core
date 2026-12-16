import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MobileDrawer } from '../../resources/js/shell/mobile-drawer';

function Fixture() {
    const [open, setOpen] = useState(true);

    return (
        <>
            <button type="button" onClick={() => setOpen(true)}>Open</button>
            <output>{open ? 'open' : 'closed'}</output>
            <MobileDrawer open={open} onClose={() => setOpen(false)}>
                <nav data-testid="rail" style={{ width: 64, height: '100%' }}>rail</nav>
                <nav data-testid="panel" style={{ width: 240, height: '100%' }}>panel</nav>
            </MobileDrawer>
        </>
    );
}

createRoot(document.getElementById('root')!).render(<Fixture />);
