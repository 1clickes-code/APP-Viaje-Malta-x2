console.log('[Historial] Initializing...');
document.addEventListener('DOMContentLoaded', () => {
    const activeTrip = window.Store.getActiveTrip();
    if (!activeTrip) {
        window.location.href = 'configuracion.html';
        return;
    }

    const expenses = window.Store.getExpenses(activeTrip.id);
    const totalSpent = expenses.reduce((acc, exp) => acc + exp.amount, 0);

    // Update Header
    const titleEl = document.querySelector('h2.text-4xl');
    const subtitleP = document.querySelector('.text-on-surface-variant.mt-2.max-w-md');

    if (titleEl) titleEl.textContent = activeTrip.name;
    if (subtitleP) {
        let dateStr = "Dates not configured";
        if (activeTrip.startDate && activeTrip.endDate) {
            const opts = { month: 'short', day: 'numeric', year: 'numeric' };
            const startStr = new Date(activeTrip.startDate).toLocaleDateString(undefined, opts);
            const endStr = new Date(activeTrip.endDate).toLocaleDateString(undefined, opts);
            dateStr = `${startStr} to ${endStr}`;
        }
        subtitleP.innerHTML = `Trip dates: ${dateStr}. Total spent: <span class="font-bold text-primary">${window.Store.formatCurrency(totalSpent, activeTrip.currency)}</span>`;
    }

    // Update Categories Breakdown
    const categoriesSum = {};
    expenses.forEach(e => {
        categoriesSum[e.category] = (categoriesSum[e.category] || 0) + e.amount;
    });

    const categoryCards = document.querySelectorAll('.grid.grid-cols-1.md\\:grid-cols-4.gap-6 > div');
    
    // Food
    const foodCard = categoryCards[0];
    if (foodCard && categoriesSum['FOOD']) {
        foodCard.querySelector('.text-2xl').textContent = window.Store.formatCurrency(categoriesSum['FOOD'], activeTrip.currency);
        foodCard.querySelector('span.text-xs.text-outline').textContent = `${Math.round((categoriesSum['FOOD']/totalSpent)*100)}% of budget`;
    }
    
    // Transport
    const transportCard = Array.from(categoryCards).find(c => c.textContent.includes('Transport'));
    if (transportCard && categoriesSum['TRANSPORT']) {
        transportCard.querySelector('.text-xl').textContent = window.Store.formatCurrency(categoriesSum['TRANSPORT'], activeTrip.currency);
        transportCard.querySelector('.bg-gradient-to-r').style.width = `${Math.round((categoriesSum['TRANSPORT']/totalSpent)*100)}%`;
    }

    // Leisure
    const leisureCard = Array.from(categoryCards).find(c => c.textContent.includes('Leisure'));
    if (leisureCard && categoriesSum['LEISURE']) {
        leisureCard.querySelector('.text-xl').textContent = window.Store.formatCurrency(categoriesSum['LEISURE'], activeTrip.currency);
        leisureCard.querySelector('.bg-tertiary').style.width = `${Math.round((categoriesSum['LEISURE']/totalSpent)*100)}%`;
    }

    // Render Transaction List
    const txContainer = document.querySelector('.space-y-4');
    if (txContainer) {
        if (expenses.length === 0) {
            txContainer.innerHTML = '<p class="text-on-surface-variant text-center p-8">No recent activity.</p>';
        } else {
            let html = '';
            expenses.forEach(exp => {
                const dateRaw = new Date(exp.timestamp);
                const timeStr = dateRaw.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                
                // Construct a generic icon based on category
                const iconName = window.Store.getCategoryIcon(exp.category);
                const colorBg = window.Store.getCategoryColorClass(exp.category, true);
                const colorText = window.Store.getCategoryColorClass(exp.category, false);

                html += `
                <div class="group bg-surface-container-low hover:bg-surface-container-lowest transition-all duration-300 rounded-3xl p-4 flex items-center gap-4 relative">
                    <button class="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-error text-white font-bold opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity" data-delete-id="${exp.id}" title="Delete expense"><span class="material-symbols-outlined text-sm">close</span></button>
                    <div class="w-14 h-14 rounded-2xl ${colorBg.replace('bg-primary', 'bg-primary/20').replace('text-on-surface-variant', 'bg-surface-container-high')} flex items-center justify-center flex-shrink-0">
                        <span class="material-symbols-outlined ${colorText} text-3xl" data-icon="${iconName}">${iconName}</span>
                    </div>
                    <div class="flex-grow">
                        <h5 class="font-bold font-headline text-on-surface">${exp.category}</h5>
                        <p class="text-on-surface-variant text-sm">${exp.note || ('Paid by ' + exp.paidBy)} • ${timeStr}</p>
                    </div>
                    <div class="text-right">
                        <span class="block font-bold font-headline text-lg">${window.Store.formatCurrency(exp.amount, activeTrip.currency)}</span>
                        <span class="text-[0.65rem] font-bold font-label text-outline uppercase tracking-wider">COMPLETED</span>
                    </div>
                </div>`;
            });
            txContainer.innerHTML = html;

            txContainer.querySelectorAll('button[data-delete-id]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    if (confirm('Delete this expense?')) {
                        window.Store.deleteExpense(e.currentTarget.getAttribute('data-delete-id'));
                        window.location.reload();
                    }
                });
            });
        }
    }
});
