console.log('[AddExpense] Initializing...');
document.addEventListener('DOMContentLoaded', () => {
    const activeTrip = window.Store.getActiveTrip();
    if (!activeTrip) {
        window.location.href = 'configuracion.html';
        return;
    }

    // Elements
    const amountDisplay = document.querySelector('.text-6xl.font-extrabold.tracking-tight');
    const currencySym = document.querySelector('.text-3xl.font-bold.text-primary');
    const numpadBtns = document.querySelectorAll('.numpad-btn');
    const categoryBtns = document.querySelectorAll('.grid.grid-cols-4 button');
    const whoPaidContainer = document.querySelector('.flex.gap-4.overflow-x-auto.pb-2');
    const noteInput = document.querySelector('input[placeholder="Add a note or description..."]');
    
    // Save buttons
    const saveBtnTop = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Save');
    const addExpenseBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Add Expense'));

    let currentAmountStr = '0';
    let selectedCategory = 'LEISURE';
    let selectedPayer = activeTrip.travelers[0] || 'ME';

    // Set currency
    if (currencySym) {
        currencySym.textContent = new Intl.NumberFormat('en-US', { style: 'currency', currency: activeTrip.currency }).formatToParts(0).find(p => p.type === 'currency').value;
    }
    
    amountDisplay.textContent = '0';

    // Numpad logic
    numpadBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            let val = e.currentTarget.textContent.trim();
            if (val === 'backspace' || e.currentTarget.querySelector('span[data-icon="backspace"]')) {
                currentAmountStr = currentAmountStr.slice(0, -1);
                if (currentAmountStr === '') currentAmountStr = '0';
            } else {
                if (currentAmountStr === '0' && val !== '.') {
                    currentAmountStr = val;
                } else {
                    // Prevent multiple dots
                    if (val === '.' && currentAmountStr.includes('.')) return;
                    currentAmountStr += val;
                }
            }
            amountDisplay.textContent = currentAmountStr || '0';
        });
    });

    // Category logic
    const categoryMap = ['LEISURE', 'TRANSPORT', 'FOOD', 'SHOPPING'];
    categoryBtns.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
            // Reset visual states
            categoryBtns.forEach(b => {
                b.querySelector('div').className = "w-14 h-14 rounded-2xl bg-surface-container-highest flex items-center justify-center text-on-surface-variant transition-transform group-active:scale-95";
            });
            // Set active visually
            selectedCategory = categoryMap[idx];
            const activeDiv = btn.querySelector('div');
            activeDiv.className = `w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-active:scale-95 ${window.Store.getCategoryColorClass(selectedCategory, true)} ${window.Store.getCategoryColorClass(selectedCategory, false).replace('text-on-surface-variant', 'text-white')}`;
        });
    });

    // Payers Logic
    if (whoPaidContainer) {
        let html = '';
        activeTrip.travelers.forEach((traveler, idx) => {
            const initial = traveler.slice(0, 2).toUpperCase();
            html += `
            <button class="flex flex-col items-center gap-2 group flex-shrink-0 payer-btn" data-name="${traveler}">
                <div class="w-14 h-14 rounded-full flex items-center justify-center transition-transform group-active:scale-95 ${idx === 0 ? 'bg-primary-container text-on-primary-container shadow-lg border-2 border-primary border-active' : 'bg-surface-container-highest text-secondary'}">
                    <span class="text-sm font-bold">${initial}</span>
                </div>
                <span class="text-[10px] font-bold ${idx === 0 ? 'text-primary' : 'text-on-surface-variant'} tracking-wide">${traveler.toUpperCase()}</span>
            </button>
            `;
        });
        whoPaidContainer.innerHTML = html;

        whoPaidContainer.querySelectorAll('.payer-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget;
                selectedPayer = target.getAttribute('data-name');
                
                // Reset all
                whoPaidContainer.querySelectorAll('.payer-btn').forEach(b => {
                    const div = b.querySelector('div');
                    const span = b.querySelectorAll('span')[1];
                    div.className = "w-14 h-14 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary transition-transform group-active:scale-95";
                    span.className = "text-[10px] font-bold text-on-surface-variant tracking-wide";
                });

                // Set active
                const activeDiv = target.querySelector('div');
                const activeSpan = target.querySelectorAll('span')[1];
                activeDiv.className = "w-14 h-14 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container shadow-lg transition-transform group-active:scale-95 border-2 border-primary";
                activeSpan.className = "text-[10px] font-bold text-primary tracking-wide";
            });
        });
    }

    // Save action
    const saveExpense = () => {
        const amount = parseFloat(currentAmountStr);
        if (isNaN(amount) || amount <= 0) {
            alert('Please enter a valid amount.');
            return;
        }
        
        window.Store.addExpense({
            tripId: activeTrip.id,
            amount,
            currency: activeTrip.currency,
            category: selectedCategory,
            paidBy: selectedPayer,
            note: noteInput ? noteInput.value : ''
        });

        window.location.href = 'historial.html';
    };

    if (saveBtnTop) saveBtnTop.addEventListener('click', saveExpense);
    if (addExpenseBtn) addExpenseBtn.addEventListener('click', saveExpense);
});
