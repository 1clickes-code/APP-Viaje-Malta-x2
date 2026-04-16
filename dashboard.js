console.log('[Dashboard] Initializing...');
document.addEventListener('DOMContentLoaded', () => {
    const activeTrip = window.Store.getActiveTrip();
    
    // Elements
    const tripNameEl = document.querySelector('h3.text-2xl.font-bold');
    const spentEl = document.querySelectorAll('.text-3xl.font-bold.text-on-surface')[0];
    const budgetEl = document.querySelector('.text-xl.font-semibold.text-outline-variant');
    const remainingEl = document.querySelector('h1.text-6xl.font-extrabold');
    const progressTrack = document.querySelector('.bg-gradient-to-r.from-secondary');
    const daysEl = document.querySelector('h2.text-lg.font-bold + span.text-sm.font-semibold.text-primary') || document.querySelectorAll('.text-sm.font-semibold.text-primary')[1];
    const menuBtn = document.querySelector('span[data-icon="menu"]').closest('button');

    if (!activeTrip && window.location.pathname.indexOf('configuracion.html') === -1) {
        // Redirect to settings if no trip is configured
        window.location.href = 'configuracion.html';
        return;
    }

    const expenses = window.Store.getExpenses(activeTrip.id);
    const totalSpent = expenses.reduce((acc, exp) => acc + exp.amount, 0);
    const budget = activeTrip.budget;
    const remaining = budget - totalSpent;

    // Format currencies
    if (tripNameEl) tripNameEl.textContent = activeTrip.name;
    if (spentEl) spentEl.textContent = window.Store.formatCurrency(totalSpent, activeTrip.currency);
    if (budgetEl) budgetEl.textContent = window.Store.formatCurrency(budget, activeTrip.currency);
    if (remainingEl) remainingEl.textContent = window.Store.formatCurrency(Math.max(remaining, 0), activeTrip.currency);

    // Calculate progression
    let percentage = (totalSpent / budget) * 100;
    if (percentage > 100) percentage = 100;
    if (progressTrack) progressTrack.style.width = percentage + '%';

    // Day calculation
    if (activeTrip.startDate && activeTrip.endDate && daysEl) {
        const start = new Date(activeTrip.startDate);
        const end = new Date(activeTrip.endDate);
        const today = new Date();
        const totalDays = Math.ceil((end - start) / (1000 * 3600 * 24));
        let currDay = Math.ceil((today - start) / (1000 * 3600 * 24));
        if (currDay < 1) currDay = 1;
        if (currDay > totalDays) currDay = totalDays;
        
        if (totalDays > 0) {
            daysEl.textContent = `Day ${currDay} of ${totalDays}`;
        } else {
            daysEl.textContent = 'Dates not configured';
        }
    }

    // Daily averages & Projected saved can go here
    const dailyAvgEl = document.querySelectorAll('.text-xl.font-bold')[1];
    const avg = expenses.length ? totalSpent / new Set(expenses.map(e => new Date(e.timestamp).toDateString())).size : 0;
    if (dailyAvgEl && dailyAvgEl.previousElementSibling.textContent.includes('Avg')) {
        dailyAvgEl.textContent = window.Store.formatCurrency(avg, activeTrip.currency);
    }

    // Payer Breakdown
    const payerContainer = document.getElementById('payer-breakdown-container');
    if (payerContainer) {
        const payerSums = {};
        if (activeTrip.travelers) {
            activeTrip.travelers.forEach(t => payerSums[t] = 0);
        }
        expenses.forEach(e => {
            if (payerSums[e.paidBy] !== undefined) {
                payerSums[e.paidBy] += e.amount;
            } else {
                payerSums[e.paidBy] = e.amount;
            }
        });

        let html = '';
        Object.keys(payerSums).forEach(payer => {
            const sum = payerSums[payer];
            const pct = totalSpent > 0 ? Math.round((sum / totalSpent) * 100) : 0;
            html += `
            <div class="mb-3 last:mb-0">
                <div class="flex justify-between text-sm mb-1 font-bold">
                    <span class="text-on-surface uppercase">${payer}</span>
                    <span class="text-primary">${pct}% (${window.Store.formatCurrency(sum, activeTrip.currency)})</span>
                </div>
                <div class="w-full bg-surface-variant rounded-full h-2">
                    <div class="bg-primary rounded-full h-2 shadow-sm" style="width: ${pct}%"></div>
                </div>
            </div>`;
        });
        payerContainer.innerHTML = html || '<p class="text-sm text-outline">No travelers added.</p>';
    }

    // Quick Log Categories Breakdown
    let quickLogBtns = document.querySelectorAll('h2.text-lg.font-bold + div.grid.grid-cols-4.gap-4 button');
    if(quickLogBtns.length === 0) {
        const allGrids = document.querySelectorAll('.grid.grid-cols-4.gap-4');
        if(allGrids.length > 0) quickLogBtns = allGrids[0].querySelectorAll('button');
    }

    const catMapping = {
        'Food': 'FOOD',
        'Transit': 'TRANSPORT',
        'Shop': 'SHOPPING',
        'Other': 'OTHER'
    };

    if (quickLogBtns && quickLogBtns.length > 0) {
        quickLogBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const labelElement = btn.querySelector('span.uppercase');
                if (!labelElement) return;
                const label = labelElement.textContent.trim();
                const categorySearch = catMapping[label] || 'OTHER';

                let overlay = document.getElementById('category-breakdown-overlay');
                if (!overlay) {
                    overlay = document.createElement('div');
                    overlay.id = 'category-breakdown-overlay';
                    overlay.className = 'fixed inset-0 bg-black/60 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-6';
                    document.body.appendChild(overlay);
                }

                const filtered = expenses.filter(e => {
                    if (categorySearch === 'OTHER') {
                        return e.category === 'OTHER' || e.category === 'LEISURE';
                    }
                    return e.category === categorySearch;
                });

                const totalCatSpent = filtered.reduce((acc, exp) => acc + exp.amount, 0);

                let listHtml = '';
                if(filtered.length === 0) {
                    listHtml = '<p class="text-center text-outline p-6">No records here yet.</p>';
                } else {
                    filtered.forEach(exp => {
                        const dateRaw = new Date(exp.timestamp);
                        const timeStr = dateRaw.toLocaleDateString() + ' ' + dateRaw.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                        listHtml += `<div class="flex justify-between items-center py-3 border-b border-outline-variant/20 last:border-0">
                            <div>
                                <h5 class="font-bold text-on-surface">${exp.note || 'Expense'}</h5>
                                <p class="text-xs text-on-surface-variant">Paid by ${exp.paidBy || 'someone'} • ${timeStr}</p>
                            </div>
                            <span class="font-bold text-primary">${window.Store.formatCurrency(exp.amount, activeTrip.currency)}</span>
                        </div>`;
                    });
                }

                overlay.innerHTML = `
                    <div class="w-full max-w-md bg-surface text-on-surface rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[80vh] overflow-hidden transform transition-all">
                        <div class="p-6 bg-surface-container flex justify-between items-center border-b border-outline-variant/10">
                            <div>
                                <h3 class="font-bold text-xl">${label} Breakdown</h3>
                                <p class="text-sm text-outline">Total: ${window.Store.formatCurrency(totalCatSpent, activeTrip.currency)}</p>
                            </div>
                            <button id="close-cat-overlay-btn" class="p-2 rounded-full bg-surface-variant hover:bg-surface-container-highest transition-colors">
                                <span class="material-symbols-outlined text-[1.2rem]">close</span>
                            </button>
                        </div>
                        <div class="p-4 overflow-y-auto">
                            ${listHtml}
                        </div>
                    </div>
                `;

                overlay.style.display = 'flex';

                document.getElementById('close-cat-overlay-btn').addEventListener('click', () => {
                    overlay.style.display = 'none';
                });
                
                overlay.addEventListener('click', (e) => {
                    if(e.target === overlay) overlay.style.display = 'none';
                });
            });
        });
    }

    // Menu sidebar trip selector (Create a simple overlay on the fly)
    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            let overlay = document.getElementById('trip-selector-overlay');
            if (!overlay) {
                overlay = document.createElement('div');
                overlay.id = 'trip-selector-overlay';
                overlay.className = 'fixed inset-0 bg-black/50 z-[100] flex justify-start';
                
                const trips = window.Store.getTrips();
                let tripsHtml = trips.map(t => `<div class="p-4 border-b border-outline-variant/20 hover:bg-surface-container-highest cursor-pointer trip-item" data-id="${t.id}">
                    <h4 class="font-bold font-headline text-on-surface">${t.name}</h4>
                    <p class="text-sm text-outline">${window.Store.formatCurrency(t.budget, t.currency)}</p>
                </div>`).join('');

                overlay.innerHTML = `
                    <div class="w-64 h-full bg-surface shadow-2xl flex flex-col transform transition-transform text-on-surface">
                        <div class="p-4 bg-primary text-on-primary font-bold flex justify-between items-center">
                            <span>Your Trips</span>
                            <button id="close-overlay-btn"><span class="material-symbols-outlined">close</span></button>
                        </div>
                        <div class="flex-grow overflow-y-auto">
                            ${tripsHtml}
                        </div>
                        <div class="p-4 m-4 bg-primary-container text-on-primary-container rounded-xl text-center font-bold cursor-pointer" onclick="window.location.href='configuracion.html'">
                            + New Trip
                        </div>
                    </div>
                `;
                document.body.appendChild(overlay);

                document.getElementById('close-overlay-btn').addEventListener('click', () => {
                    overlay.remove();
                });

                overlay.querySelectorAll('.trip-item').forEach(item => {
                    item.addEventListener('click', (e) => {
                        window.Store.setActiveTrip(e.currentTarget.getAttribute('data-id'));
                        window.location.reload();
                    });
                });
            } else {
                overlay.remove();
            }
        });
    }
});
