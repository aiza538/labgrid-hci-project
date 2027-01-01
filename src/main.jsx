import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const labs = [
  { id: 'cs3', name: 'CS Lab 3', room: 'CS Block, First Floor', total: 24, available: 19, faulty: 3, repair: 2, session: 'Operating Systems Lab' },
  { id: 'cs2', name: 'CS Lab 2', room: 'CS Block, Ground Floor', total: 30, available: 27, faulty: 2, repair: 1, session: 'Database Systems Lab' },
  { id: 'cs5', name: 'CS Lab 5', room: 'CS Block, Second Floor', total: 24, available: 22, faulty: 1, repair: 1, session: 'No class at present' },
];

const statusFor = (n) => {
  if ([7, 16, 21].includes(n)) return 'Faulty';
  if ([12, 19].includes(n)) return 'Under Repair';
  return 'Available';
};

const initialPcs = Array.from({ length: 24 }, (_, i) => {
  const n = i + 1;
  return {
    id: `PC-${String(n).padStart(2, '0')}`,
    asset: `CS3-PC${String(n).padStart(2, '0')}`,
    labId: 'cs3',
    status: statusFor(n),
    row: n <= 8 ? 'Row A' : n <= 16 ? 'Row B' : 'Row C',
    seat: `Seat ${n}`,
    os: n % 3 === 0 ? 'Ubuntu 24.04 LTS' : 'Windows 11 Education',
    ram: n % 4 === 0 ? '16 GB RAM' : '8 GB RAM',
    lastChecked: n % 5 === 0 ? '28 Dec 2026' : '2 Jan 2027',
  };
});

const initialTickets = [
  { id: 'LAB-1041', pcId: 'PC-07', lab: 'CS Lab 3', category: 'Network', fault: 'No internet connection', priority: 'High', status: 'In Progress', reporter: 'Areeba Khan, 2024-CS-118', session: 'Operating Systems Lab', created: '2 Jan 2027, 10:42 AM', note: 'Cable is connected but the network icon shows no connection.', history: [['Open', '2 Jan 2027, 10:42 AM', 'Ticket created by student'], ['In Progress', '2 Jan 2027, 10:55 AM', 'Lab assistant checked the switch port']] },
  { id: 'LAB-1039', pcId: 'PC-16', lab: 'CS Lab 3', category: 'Hardware', fault: 'Mouse not working', priority: 'Medium', status: 'Open', reporter: 'Hamza Tariq, 2024-CS-096', session: 'Operating Systems Lab', created: '2 Jan 2027, 10:18 AM', note: 'Mouse light is on but the cursor does not move.', history: [['Open', '2 Jan 2027, 10:18 AM', 'Ticket created by student']] },
  { id: 'LAB-1036', pcId: 'PC-12', lab: 'CS Lab 3', category: 'Hardware', fault: 'PC does not power on', priority: 'High', status: 'Under Repair', reporter: 'Lab Assistant', session: 'Morning check', created: '1 Jan 2027, 9:05 AM', note: 'Power supply sent for checking.', history: [['Open', '1 Jan 2027, 9:05 AM', 'Ticket created during morning check'], ['Under Repair', '1 Jan 2027, 11:30 AM', 'Power supply removed for testing']] },
];

const faultGroups = {
  Hardware: ['Display not working', 'Mouse not working', 'Keyboard not working', 'PC does not power on', 'Headphones not working'],
  Software: ['Required software not opening', 'Operating system not starting', 'Login problem', 'Slow performance'],
  Network: ['No internet connection', 'Slow internet', 'Shared drive not opening'],
};

const screenNames = { S1: 'Login', S2: 'Dashboard', S3: 'Lab Map', S4: 'PC Details', S5: 'Report Fault', S6: 'Ticket Details' };

function routeFromHash() {
  const match = window.location.hash.match(/s([1-6])/i);
  return match ? `S${match[1]}` : 'S1';
}

function StatusBadge({ status }) {
  const icon = status === 'Available' || status === 'Resolved' ? '✓' : status === 'Faulty' || status === 'Open' ? '!' : '◐';
  return <span className={`badge badge-${status.toLowerCase().replaceAll(' ', '-')}`}><span aria-hidden="true">{icon}</span>{status}</span>;
}

function App() {
  const [screen, setScreen] = useState(routeFromHash);
  const [role, setRole] = useState('Student');
  const [email, setEmail] = useState('aiza.nadeem@student.uet.edu.pk');
  const [password, setPassword] = useState('sample-password');
  const [loginError, setLoginError] = useState('');
  const [selectedLab, setSelectedLab] = useState(labs[0]);
  const [pcs, setPcs] = useState(initialPcs);
  const [selectedPcId, setSelectedPcId] = useState('PC-23');
  const [tickets, setTickets] = useState(initialTickets);
  const [selectedTicketId, setSelectedTicketId] = useState('LAB-1041');
  const [search, setSearch] = useState('');
  const [searchMessage, setSearchMessage] = useState('');
  const [mapFilter, setMapFilter] = useState('All');
  const [mapLoading, setMapLoading] = useState(false);
  const [ticketFilter, setTicketFilter] = useState('All');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ group: 'Hardware', fault: 'Display not working', priority: 'High', session: 'Operating Systems Lab', note: 'The monitor power light is on, but no display appears after restarting.' });
  const [formError, setFormError] = useState('');
  const [duplicateTicket, setDuplicateTicket] = useState(null);

  const selectedPc = pcs.find((pc) => pc.id === selectedPcId) || pcs[22];
  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) || tickets[0];
  const openTickets = tickets.filter((t) => t.status !== 'Resolved');
  const highTickets = openTickets.filter((t) => t.priority === 'High');

  useEffect(() => {
    const onHash = () => setScreen(routeFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => { document.title = `${screen} ${screenNames[screen]} | LabGrid`; }, [screen]);

  const go = (next) => {
    setScreen(next);
    window.location.hash = `/${next.toLowerCase()}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLab = (lab) => {
    setSelectedLab(lab);
    setMapLoading(true);
    go('S3');
    window.setTimeout(() => setMapLoading(false), 750);
  };

  const openPc = (pc) => { setSelectedPcId(pc.id); go('S4'); };
  const reportFor = (pc) => {
    setSelectedPcId(pc.id);
    setDuplicateTicket(null);
    setFormError('');
    go('S5');
  };

  const doSearch = (event) => {
    event.preventDefault();
    const q = search.trim().toUpperCase().replace(/\s/g, '');
    const found = pcs.find((pc) => pc.id.replace('-', '') === q || pc.id === q || pc.asset === q || pc.asset.replace('-', '') === q);
    if (!found) {
      setSearchMessage(`No PC found for “${search}”. Try PC-23 or CS3-PC23.`);
      return;
    }
    setSearchMessage('');
    openPc(found);
  };

  const submitFault = (event) => {
    event.preventDefault();
    if (!form.fault) {
      setFormError('Choose a fault before submitting. The report has not been sent.');
      return;
    }
    const duplicate = tickets.find((t) => t.pcId === selectedPc.id && t.fault === form.fault && t.status !== 'Resolved');
    if (duplicate) {
      setDuplicateTicket(duplicate);
      setFormError('');
      return;
    }
    const nextNumber = 1042 + Math.max(0, tickets.length - initialTickets.length);
    const ticket = {
      id: `LAB-${nextNumber}`,
      pcId: selectedPc.id,
      lab: selectedLab.name,
      category: form.group,
      fault: form.fault,
      priority: form.priority,
      status: 'Open',
      reporter: role === 'Student' ? 'Aiza Nadeem, 2024-CS-144' : 'Lab Assistant',
      session: form.session,
      created: '2 Jan 2027, 11:06 AM',
      note: form.note || 'No extra note added.',
      history: [['Open', '2 Jan 2027, 11:06 AM', 'Ticket created and sent to the lab assistant']],
    };
    setTickets([ticket, ...tickets]);
    setPcs(pcs.map((pc) => pc.id === selectedPc.id ? { ...pc, status: 'Faulty' } : pc));
    setSelectedTicketId(ticket.id);
    setSuccess(`Report saved. Ticket ${ticket.id} is now Open.`);
    setDuplicateTicket(null);
    setFormError('');
    go('S6');
  };

  const updateTicket = (status) => {
    setTickets(tickets.map((t) => t.id === selectedTicket.id ? { ...t, status, history: [...t.history, [status, '2 Jan 2027, 11:20 AM', `Status updated by ${role.toLowerCase()}`]] } : t));
    if (status === 'Resolved') setPcs(pcs.map((pc) => pc.id === selectedTicket.pcId ? { ...pc, status: 'Available' } : pc));
    setSuccess(`Ticket ${selectedTicket.id} is now ${status}.`);
  };

  const filteredPcs = useMemo(() => pcs.filter((pc) => mapFilter === 'All' || pc.status === mapFilter), [pcs, mapFilter]);
  const visibleTickets = tickets.filter((t) => ticketFilter === 'All' || t.status === ticketFilter);

  if (screen === 'S1') {
    return (
      <main className="login-page">
        <section className="login-intro" aria-label="About LabGrid">
          <div className="brand brand-light"><span className="brand-mark">▦</span><span>LabGrid</span></div>
          <p className="eyebrow">S1 · Login</p>
          <h1>Every lab PC, one clear status.</h1>
          <p>See which computers are available, report a fault from the lab map, and follow the ticket until the PC is ready again.</p>
          <div className="login-points">
            <div><strong>CS Lab 3</strong><span>19 of 24 PCs available</span></div>
            <div><strong>3 open tickets</strong><span>2 need urgent attention</span></div>
            <div><strong>PC-23</strong><span>Report a display fault in class</span></div>
          </div>
        </section>
        <section className="login-card" aria-labelledby="login-title">
          <p className="screen-chip">S1 Login</p>
          <h2 id="login-title">Sign in to LabGrid</h2>
          <p className="muted">Use your university account. Sample data is filled for this HCI prototype.</p>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!email.includes('@') || password.length < 6) { setLoginError('Enter a valid university email and a password of at least 6 characters.'); return; }
            setLoginError(''); go('S2');
          }}>
            <fieldset>
              <legend>I am signing in as</legend>
              <div className="segmented" role="group" aria-label="Select role">
                {['Student', 'Lab Assistant'].map((item) => <button type="button" key={item} className={role === item ? 'active' : ''} aria-pressed={role === item} onClick={() => setRole(item)}>{item}</button>)}
              </div>
            </fieldset>
            <label htmlFor="email">University email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            {loginError && <p className="alert alert-error" role="alert"><strong>Sign in failed.</strong> {loginError}</p>}
            <button className="btn btn-primary btn-large" type="submit">Sign in as {role}</button>
            <p className="small muted">Prototype only: no real password is sent or stored.</p>
          </form>
        </section>
      </main>
    );
  }

  const crumbs = {
    S2: ['Home', 'Dashboard'],
    S3: ['Home', 'Labs', selectedLab.name],
    S4: ['Home', 'Labs', selectedLab.name, selectedPc.id],
    S5: ['Home', 'Labs', selectedLab.name, selectedPc.id, 'Report Fault'],
    S6: ['Home', 'Tickets', selectedTicket.id],
  }[screen];

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand"><span className="brand-mark">▦</span><span>LabGrid</span></div>
        <p className="side-caption">Computer lab fault reporting</p>
        <nav>
          <button className={screen === 'S2' ? 'nav-item active' : 'nav-item'} onClick={() => go('S2')}><span>⌂</span>Dashboard <small>S2</small></button>
          <button className={screen === 'S3' || screen === 'S4' ? 'nav-item active' : 'nav-item'} onClick={() => openLab(selectedLab)}><span>▦</span>Lab Map <small>S3</small></button>
          <button className={screen === 'S5' ? 'nav-item active' : 'nav-item'} onClick={() => reportFor(selectedPc)}><span>＋</span>Report Fault <small>S5</small></button>
          <button className={screen === 'S6' ? 'nav-item active' : 'nav-item'} onClick={() => go('S6')}><span>☰</span>Tickets <small>S6</small></button>
        </nav>
        <div className="side-card">
          <strong>Need help in class?</strong>
          <p>Select your PC on the map. You do not need to remember its asset number.</p>
          <button className="btn btn-light" onClick={() => openLab(labs[0])}>Open CS Lab 3</button>
        </div>
        <button className="nav-item logout" onClick={() => go('S1')}><span>↩</span>Sign out <small>S1</small></button>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div>
            <nav className="breadcrumbs" aria-label="Breadcrumb">{crumbs.map((crumb, i) => <span key={`${crumb}-${i}`}>{i > 0 && <span aria-hidden="true"> › </span>}{i === crumbs.length - 1 ? <strong aria-current="page">{crumb}</strong> : crumb}</span>)}</nav>
            <p className="top-context">{screen} · {screenNames[screen]}</p>
          </div>
          <form className="top-search" onSubmit={doSearch} role="search">
            <label className="sr-only" htmlFor="pc-search">Search PC by number</label>
            <input id="pc-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search PC, for example PC-23" />
            <button className="btn btn-secondary" type="submit">Search PC</button>
          </form>
          <div className="user-chip"><span className="avatar" aria-hidden="true">AN</span><span><strong>Aiza Nadeem</strong><small>{role} · Section C</small></span></div>
        </header>
        {searchMessage && <p className="alert alert-error page-alert" role="alert"><strong>PC not found.</strong> {searchMessage}</p>}
        {success && screen !== 'S6' && <p className="alert alert-success page-alert" role="status">{success}</p>}

        {screen === 'S2' && (
          <main className="page">
            <div className="page-heading">
              <div><p className="screen-chip">S2 Dashboard</p><h1>Good morning, Aiza</h1><p>CS Lab 3 is in use for the Operating Systems Lab. High-priority faults are shown first.</p></div>
              <button className="btn btn-primary btn-large" onClick={() => reportFor(selectedPc)}>Report a Fault</button>
            </div>
            <section className="stat-grid" aria-label="Lab summary">
              <article className="stat-card"><span>Available PCs</span><strong>68</strong><small>Across 3 computer labs</small></article>
              <article className="stat-card"><span>Open tickets</span><strong>{openTickets.length}</strong><small>{highTickets.length} high priority</small></article>
              <article className="stat-card"><span>Under repair</span><strong>4</strong><small>PCs not ready for class</small></article>
              <article className="stat-card accent"><span>Your recent lab</span><strong>CS Lab 3</strong><button className="text-btn" onClick={() => openLab(labs[0])}>Open lab map ›</button></article>
            </section>
            <section aria-labelledby="labs-title">
              <div className="section-heading"><h2 id="labs-title">Computer labs</h2><p>Select a lab to see every PC in its room layout.</p></div>
              <div className="lab-grid">
                {labs.map((lab) => (
                  <article className="lab-card" key={lab.id}>
                    <div className="lab-card-top"><div><h3>{lab.name}</h3><p>{lab.room}</p></div><StatusBadge status={lab.faulty ? 'Faulty' : 'Available'} /></div>
                    <p className="session">{lab.session}</p>
                    <div className="mini-stats"><span><strong>{lab.available}</strong> Available</span><span><strong>{lab.faulty}</strong> Faulty</span><span><strong>{lab.repair}</strong> Under Repair</span></div>
                    <button className="btn btn-primary" onClick={() => openLab(lab)}>Open {lab.name} Map</button>
                  </article>
                ))}
              </div>
            </section>
            <section className="panel" aria-labelledby="priority-title">
              <div className="section-heading"><h2 id="priority-title">Needs attention first</h2><p>High-priority open tickets, newest first.</p></div>
              <div className="ticket-list">
                {highTickets.map((ticket) => (
                  <button className="ticket-row" key={ticket.id} onClick={() => { setSelectedTicketId(ticket.id); go('S6'); }}>
                    <span><strong>{ticket.id} · {ticket.pcId}</strong><small>{ticket.fault} · {ticket.lab}</small></span>
                    <StatusBadge status={ticket.status} /><span className="priority priority-high">{ticket.priority} priority</span><span aria-hidden="true">›</span>
                  </button>
                ))}
              </div>
            </section>
          </main>
        )}

        {screen === 'S3' && (
          <main className="page">
            <div className="page-heading">
              <div><p className="screen-chip">S3 Lab Map</p><h1>{selectedLab.name} PC map</h1><p>{selectedLab.room}. Tiles follow the room layout: Row A near the board, Row C near the back.</p></div>
              <button className="btn btn-secondary" onClick={() => go('S2')}>← Back to Dashboard</button>
            </div>
            <div className="legend" aria-label="PC status legend">
              <span><StatusBadge status="Available" /> Ready to use</span>
              <span><StatusBadge status="Faulty" /> Fault reported</span>
              <span><StatusBadge status="Under Repair" /> Do not use</span>
            </div>
            <div className="filter-row" role="group" aria-label="Filter PCs by status">
              {['All', 'Available', 'Faulty', 'Under Repair'].map((item) => <button key={item} className={mapFilter === item ? 'chip active' : 'chip'} aria-pressed={mapFilter === item} onClick={() => setMapFilter(item)}>{item}</button>)}
              <span className="muted">{filteredPcs.length} PCs shown</span>
            </div>
            {mapLoading ? (
              <section className="panel loading-panel" aria-live="polite"><div className="spinner" aria-hidden="true" /><h2>Loading {selectedLab.name} map</h2><p>Checking the latest PC status. This should take a moment.</p><div className="skeleton-grid">{Array.from({ length: 12 }).map((_, i) => <span key={i} />)}</div></section>
            ) : filteredPcs.length === 0 ? (
              <section className="panel empty-panel"><h2>No PCs with this status</h2><p>There are no {mapFilter.toLowerCase()} PCs in {selectedLab.name} at present.</p><button className="btn btn-primary" onClick={() => setMapFilter('All')}>Show All PCs</button></section>
            ) : (
              <section className="map-panel" aria-label={`${selectedLab.name} seating map`}>
                <div className="board">Teacher board and projector</div>
                {['Row A', 'Row B', 'Row C'].map((row) => (
                  <div className="pc-row" key={row}>
                    <h2>{row}</h2>
                    <div className="pc-grid">
                      {filteredPcs.filter((pc) => pc.row === row).map((pc) => (
                        <article className={`pc-tile pc-${pc.status.toLowerCase().replaceAll(' ', '-')}`} key={pc.id}>
                          <button className="pc-main" onClick={() => openPc(pc)} aria-label={`Open details for ${pc.id}, ${pc.status}`}>
                            <span className="monitor" aria-hidden="true">▭</span><strong>{pc.id}</strong><small>{pc.seat}</small><StatusBadge status={pc.status} />
                          </button>
                          <button className="pc-report" onClick={() => reportFor(pc)}>Report fault</button>
                        </article>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            )}
          </main>
        )}

        {screen === 'S4' && (
          <main className="page">
            <div className="page-heading">
              <div><p className="screen-chip">S4 PC Details</p><h1>{selectedPc.id} in {selectedLab.name}</h1><p>{selectedPc.row}, {selectedPc.seat}. Asset number {selectedPc.asset}.</p></div>
              <button className="btn btn-secondary" onClick={() => go('S3')}>← Back to Lab Map</button>
            </div>
            <div className="detail-layout">
              <section className="panel pc-summary">
                <div className="big-monitor" aria-hidden="true">▭</div>
                <h2>{selectedPc.id}</h2>
                <StatusBadge status={selectedPc.status} />
                <p>{selectedPc.status === 'Available' ? 'This PC is ready for class use. If something is wrong, report it now so the lab assistant can see the exact PC.' : 'This PC already needs attention. Check its open ticket before creating another report.'}</p>
                <button className="btn btn-primary btn-large" onClick={() => reportFor(selectedPc)}>Report Fault on {selectedPc.id}</button>
                <button className="btn btn-secondary" onClick={() => go('S3')}>Choose Another PC</button>
              </section>
              <section className="panel">
                <h2>PC information</h2>
                <dl className="details-list">
                  <div><dt>Lab</dt><dd>{selectedLab.name}, {selectedLab.room}</dd></div>
                  <div><dt>Position</dt><dd>{selectedPc.row}, {selectedPc.seat}</dd></div>
                  <div><dt>Asset number</dt><dd>{selectedPc.asset}</dd></div>
                  <div><dt>Operating system</dt><dd>{selectedPc.os}</dd></div>
                  <div><dt>Memory</dt><dd>{selectedPc.ram}</dd></div>
                  <div><dt>Last checked</dt><dd>{selectedPc.lastChecked}</dd></div>
                </dl>
                <h3>Open tickets for this PC</h3>
                {tickets.filter((t) => t.pcId === selectedPc.id && t.status !== 'Resolved').length ? tickets.filter((t) => t.pcId === selectedPc.id && t.status !== 'Resolved').map((ticket) => (
                  <button className="ticket-row" key={ticket.id} onClick={() => { setSelectedTicketId(ticket.id); go('S6'); }}><span><strong>{ticket.id}</strong><small>{ticket.fault}</small></span><StatusBadge status={ticket.status} /><span>›</span></button>
                )) : <p className="empty-inline">No open ticket for {selectedPc.id}. A new fault can be reported from this screen.</p>}
              </section>
            </div>
          </main>
        )}

        {screen === 'S5' && (
          <main className="page">
            <div className="page-heading">
              <div><p className="screen-chip">S5 Report Fault</p><h1>Report fault on {selectedPc.id}</h1><p>{selectedLab.name}, {selectedPc.row}, {selectedPc.seat}. Check the PC before you submit.</p></div>
              <button className="btn btn-secondary" onClick={() => go('S4')}>← Back to PC Details</button>
            </div>
            {duplicateTicket && (
              <section className="alert alert-warning duplicate-box" role="alert">
                <div><strong>This fault is already reported.</strong><p>{duplicateTicket.id} for {duplicateTicket.pcId}: {duplicateTicket.fault}. A duplicate ticket was not created.</p></div>
                <div className="button-row"><button className="btn btn-primary" onClick={() => { setSelectedTicketId(duplicateTicket.id); go('S6'); }}>View Existing Ticket</button><button className="btn btn-secondary" onClick={() => setDuplicateTicket(null)}>Choose a Different Fault</button></div>
              </section>
            )}
            <form className="panel fault-form" onSubmit={submitFault}>
              <div className="selected-pc-strip"><span><strong>Selected PC: {selectedPc.id}</strong><small>{selectedLab.name} · {selectedPc.row} · {selectedPc.seat} · {selectedPc.asset}</small></span><button type="button" className="text-btn" onClick={() => go('S3')}>Change PC</button></div>
              <fieldset>
                <legend>1. What kind of fault is it?</legend>
                <div className="fault-groups">
                  {Object.entries(faultGroups).map(([group, faults]) => (
                    <div className="fault-group" key={group}>
                      <h3>{group}</h3>
                      {faults.map((fault) => (
                        <label className={form.fault === fault ? 'choice-card selected' : 'choice-card'} key={fault}>
                          <input type="radio" name="fault" checked={form.fault === fault} onChange={() => { setForm({ ...form, group, fault }); setDuplicateTicket(null); }} />
                          <span>{fault}</span>
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
              </fieldset>
              <div className="form-grid">
                <fieldset>
                  <legend>2. How urgent is it?</legend>
                  <div className="priority-options">
                    {[['High', 'Class cannot continue'], ['Medium', 'Work is difficult'], ['Low', 'Can wait until later']].map(([value, help]) => (
                      <label className={form.priority === value ? 'choice-card selected' : 'choice-card'} key={value}><input type="radio" name="priority" checked={form.priority === value} onChange={() => setForm({ ...form, priority: value })} /><span><strong>{value} priority</strong><small>{help}</small></span></label>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="session">3. Class or session</label>
                  <select id="session" value={form.session} onChange={(e) => setForm({ ...form, session: e.target.value })}>
                    <option>Operating Systems Lab</option><option>Database Systems Lab</option><option>Programming Fundamentals Lab</option><option>Self study</option><option>Morning check</option>
                  </select>
                  <label htmlFor="note">4. What happened? <span className="muted">(optional)</span></label>
                  <textarea id="note" rows="4" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Example: Monitor light is on, but no display appears." />
                </div>
              </div>
              {formError && <p className="alert alert-error" role="alert"><strong>Report not sent.</strong> {formError}</p>}
              <div className="form-actions">
                <button type="button" className="btn btn-secondary btn-large" onClick={() => go('S4')}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-large">Submit Fault Report</button>
              </div>
              <p className="small muted">After submitting, you will see a ticket number. Keep it for follow-up.</p>
            </form>
          </main>
        )}

        {screen === 'S6' && (
          <main className="page">
            <div className="page-heading">
              <div><p className="screen-chip">S6 Ticket Details</p><h1>{selectedTicket.id}: {selectedTicket.fault}</h1><p>{selectedTicket.pcId} in {selectedTicket.lab}. Reported by {selectedTicket.reporter}.</p></div>
              <button className="btn btn-secondary" onClick={() => go('S2')}>← Back to Dashboard</button>
            </div>
            {success && <p className="alert alert-success" role="status"><strong>Done.</strong> {success}</p>}
            <div className="detail-layout">
              <section className="panel">
                <div className="ticket-head"><div><h2>Ticket summary</h2><p>{selectedTicket.created}</p></div><StatusBadge status={selectedTicket.status} /></div>
                <dl className="details-list">
                  <div><dt>PC</dt><dd>{selectedTicket.pcId}, {selectedTicket.lab}</dd></div>
                  <div><dt>Category</dt><dd>{selectedTicket.category}</dd></div>
                  <div><dt>Fault</dt><dd>{selectedTicket.fault}</dd></div>
                  <div><dt>Priority</dt><dd>{selectedTicket.priority}</dd></div>
                  <div><dt>Session</dt><dd>{selectedTicket.session}</dd></div>
                  <div><dt>Student note</dt><dd>{selectedTicket.note}</dd></div>
                </dl>
                <h3>Update status</h3>
                <p className="muted">Lab assistant controls are shown in this prototype so the full flow can be demonstrated.</p>
                <div className="button-row">
                  <button className="btn btn-secondary" onClick={() => updateTicket('In Progress')}>Mark In Progress</button>
                  <button className="btn btn-secondary" onClick={() => updateTicket('Under Repair')}>Mark Under Repair</button>
                  <button className="btn btn-primary" onClick={() => updateTicket('Resolved')}>Mark Resolved</button>
                </div>
              </section>
              <section className="panel">
                <h2>Status timeline</h2>
                <ol className="timeline">
                  {selectedTicket.history.map(([status, time, note], index) => <li key={`${status}-${index}`}><span className="timeline-dot" aria-hidden="true">{index + 1}</span><div><strong>{status}</strong><small>{time}</small><p>{note}</p></div></li>)}
                </ol>
                <div className="divider" />
                <h3>All tickets</h3>
                <div className="filter-row" role="group" aria-label="Filter tickets">
                  {['All', 'Open', 'In Progress', 'Under Repair', 'Resolved'].map((item) => <button key={item} className={ticketFilter === item ? 'chip active' : 'chip'} onClick={() => setTicketFilter(item)}>{item}</button>)}
                </div>
                {visibleTickets.length ? <div className="ticket-list compact">{visibleTickets.map((ticket) => <button className="ticket-row" key={ticket.id} onClick={() => setSelectedTicketId(ticket.id)}><span><strong>{ticket.id} · {ticket.pcId}</strong><small>{ticket.fault}</small></span><StatusBadge status={ticket.status} /></button>)}</div> : <div className="empty-inline"><strong>No {ticketFilter.toLowerCase()} tickets.</strong><p>Nothing needs action in this list right now.</p><button className="text-btn" onClick={() => setTicketFilter('All')}>Show all tickets</button></div>}
              </section>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
