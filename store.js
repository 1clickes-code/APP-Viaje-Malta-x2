console.log('[Store] Initializing...');
const STORE_KEY = 'voyager_app_data';

// Initialize structure if empty
if (!localStorage.getItem(STORE_KEY)) {
    const initialState = {
        activeTripId: null,
        trips: [],
        expenses: []
    };
    localStorage.setItem(STORE_KEY, JSON.stringify(initialState));
}

const Store = {
    getState() {
        return JSON.parse(localStorage.getItem(STORE_KEY));
    },
    
    setState(newState) {
        localStorage.setItem(STORE_KEY, JSON.stringify(newState));
    },

    // Trips
    getTrips() {
        return this.getState().trips;
    },
    
    getActiveTrip() {
        const state = this.getState();
        if (!state.activeTripId) return null;
        return state.trips.find(t => t.id === state.activeTripId) || null;
    },

    saveTrip(tripData) {
        const state = this.getState();
        // Check if updating or creating
        if (tripData.id) {
            const index = state.trips.findIndex(t => t.id === tripData.id);
            if (index > -1) {
                state.trips[index] = tripData;
            }
        } else {
            tripData.id = 'trip_' + Date.now();
            state.trips.push(tripData);
            // Auto setActive if it's the first trip
            state.activeTripId = tripData.id;
        }
        this.setState(state);
        return tripData;
    },

    setActiveTrip(tripId) {
        const state = this.getState();
        state.activeTripId = tripId;
        this.setState(state);
    },

    deleteTrip(tripId) {
        const state = this.getState();
        state.trips = state.trips.filter(t => t.id !== tripId);
        state.expenses = state.expenses.filter(e => e.tripId !== tripId);
        if (state.activeTripId === tripId) {
            state.activeTripId = state.trips.length > 0 ? state.trips[0].id : null;
        }
        this.setState(state);
    },

    // Expenses
    getExpenses(tripId) {
        return this.getState().expenses.filter(e => e.tripId === tripId).sort((a,b) => b.timestamp - a.timestamp);
    },

    addExpense(expenseData) {
        const state = this.getState();
        expenseData.id = 'exp_' + Date.now();
        expenseData.timestamp = Date.now();
        state.expenses.push(expenseData);
        this.setState(state);
        return expenseData;
    },
    
    deleteExpense(expenseId) {
        const state = this.getState();
        state.expenses = state.expenses.filter(e => e.id !== expenseId);
        this.setState(state);
    },

    // Utilities
    formatCurrency(amount, currencyCode) {
        try {
            return new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode }).format(amount);
        } catch(e) {
            return `${currencyCode} ${amount.toFixed(2)}`;
        }
    },
    
    getCategoryIcon(category) {
        const map = {
            'FOOD': 'restaurant',
            'TRANSPORT': 'flight',
            'LEISURE': 'beach_access',
            'SHOPPING': 'shopping_bag',
            'OTHER': 'more_horiz'
        };
        return map[category.toUpperCase()] || 'receipt';
    },

    getCategoryColorClass(category, isBg = true) {
        const map = {
            'FOOD': isBg ? 'bg-primary' : 'text-primary',
            'TRANSPORT': isBg ? 'bg-surface-container-highest' : 'text-secondary',
            'LEISURE': isBg ? 'bg-tertiary-container' : 'text-tertiary-container',
            'SHOPPING': isBg ? 'bg-surface-container-highest' : 'text-on-surface-variant',
            'OTHER': isBg ? 'bg-surface-container-highest' : 'text-outline'
        };
        return map[category.toUpperCase()] || map['OTHER'];
    }
};

window.Store = Store;
