console.log('[Configuracion] Initializing...');
document.addEventListener('DOMContentLoaded', () => {
    const tripNameInput = document.getElementById('trip-name');
    const startDateInput = document.getElementById('start-date');
    const endDateInput = document.getElementById('end-date');
    const budgetInput = document.getElementById('total-budget');
    const currencySelect = document.getElementById('currency');

    // Select the travelers section
    const travelerListContainer = document.querySelector('.bg-surface-container-low:nth-child(2) .flex.flex-wrap.gap-4');
    const nameInputGroup = Array.from(travelerListContainer.querySelectorAll('div')).find(el => el.querySelector('input[placeholder="Type a name..."]'));
    const nameInput = nameInputGroup ? nameInputGroup.querySelector('input') : document.querySelector('input[placeholder="Type a name..."]');
    
    // Add person button
    const addPersonBtn = document.querySelector('.bg-surface-container-low:nth-child(2) .flex.items-center.justify-between.mb-6 button');

    let travelers = ['Marta', 'Alex'];

    function renderTravelers() {
        if (!travelerListContainer) return;
        // Keep the input part
        const inputHTML = nameInputGroup ? nameInputGroup.outerHTML : '';
        
        let html = '';
        travelers.forEach((t, i) => {
            const initial = t.charAt(0).toUpperCase();
            const colors = ['bg-primary-fixed text-on-primary-fixed', 'bg-secondary-container text-on-secondary-container', 'bg-tertiary-container text-on-tertiary-container', 'bg-surface-container-high text-on-surface'];
            const color = colors[i % colors.length];
            
            html += `
            <div class="flex items-center gap-3 bg-white px-4 py-3 rounded-full border border-outline-variant/30 shadow-sm" data-index="${i}">
                <div class="w-8 h-8 rounded-full ${color} flex items-center justify-center font-bold text-xs">${initial}</div>
                <span class="font-semibold text-on-surface">${t}</span>
                <button class="text-outline hover:text-error transition-colors delete-traveler-btn" data-index="${i}">
                    <span class="material-symbols-outlined text-lg" data-icon="close">close</span>
                </button>
            </div>`;
        });
        
        travelerListContainer.innerHTML = html + inputHTML;
        
        // Re-attach input event
        const newNameInput = travelerListContainer.querySelector('input[placeholder="Type a name..."]');
        if (newNameInput) {
            newNameInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && newNameInput.value.trim()) {
                    e.preventDefault();
                    travelers.push(newNameInput.value.trim());
                    renderTravelers();
                }
            });
        }
        
        // Bind delete buttons
        travelerListContainer.querySelectorAll('.delete-traveler-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.currentTarget.getAttribute('data-index'));
                travelers.splice(idx, 1);
                renderTravelers();
            });
        });
    }

    if (addPersonBtn) {
        addPersonBtn.addEventListener('click', () => {
            const curInput = travelerListContainer.querySelector('input[placeholder="Type a name..."]');
            if (curInput && curInput.value.trim()) {
                travelers.push(curInput.value.trim());
            } else {
                travelers.push(`Traveler ${travelers.length + 1}`);
            }
            renderTravelers();
        });
    }

    renderTravelers();

    // Load active trip if any to populate the form
    const activeTrip = window.Store.getActiveTrip();
    if (activeTrip) {
        tripNameInput.value = activeTrip.name;
        startDateInput.value = activeTrip.startDate;
        endDateInput.value = activeTrip.endDate;
        budgetInput.value = activeTrip.budget;
        currencySelect.value = activeTrip.currency;
        travelers = activeTrip.travelers || ['Marta', 'Alex'];
        renderTravelers();
    }

    // Save Trip Button
    const saveBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Save Trip Details'));
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            if (!tripNameInput.value.trim()) {
                alert("Please enter a trip name");
                return;
            }
            if (!budgetInput.value) {
                alert("Please enter a budget");
                return;
            }

            const tripData = {
                id: activeTrip ? activeTrip.id : null,
                name: tripNameInput.value.trim(),
                startDate: startDateInput.value,
                endDate: endDateInput.value,
                budget: parseFloat(budgetInput.value),
                currency: currencySelect.value,
                travelers: travelers
            };

            const saved = window.Store.saveTrip(tripData);
            alert("Trip saved successfully!");
            window.location.href = 'index.html';
        });
    }
});
