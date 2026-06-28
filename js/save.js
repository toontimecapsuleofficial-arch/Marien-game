// Save/Load System using LocalStorage
const Save = {
    key: 'marine_rise_v1',
    state: null,
    
    defaultState() {
        return {
            rank: 0,
            xp: 0,
            totalXp: 0,
            coins: 100,
            totalCoinsEarned: 0,
            fitness: 0,
            stats: { strength: 0, stamina: 0, agility: 0, discipline: 0, endurance: 0 },
            trainings: {},
            bestScores: {},
            bestCombo: 0,
            totalTrainings: 0,
            totalPerfects: 0,
            shop: { boots: 0, gloves: 0, uniform: 0, backpack: 0 },
            academy: { gym: 1, track: 1, pool: 1, range: 1 },
            achievements: [],
            lastLogin: 0,
            missions: { daily: {}, lastDailyReset: 0 },
            muted: false,
            timeOfDay: 0.5
        };
    },
    
    load() {
        try {
            const data = localStorage.getItem(this.key);
            if (data) {
                const loaded = JSON.parse(data);
                this.state = { ...this.defaultState(), ...loaded };
                this.state.stats = { ...this.defaultState().stats, ...(loaded.stats || {}) };
                this.state.shop = { ...this.defaultState().shop, ...(loaded.shop || {}) };
                this.state.academy = { ...this.defaultState().academy, ...(loaded.academy || {}) };
                this.state.trainings = { ...(loaded.trainings || {}) };
                this.state.bestScores = { ...(loaded.bestScores || {}) };
            } else {
                this.state = this.defaultState();
            }
        } catch(e) {
            this.state = this.defaultState();
        }
        return this.state;
    },
    
    save() {
        try {
            localStorage.setItem(this.key, JSON.stringify(this.state));
        } catch(e) {}
    },
    
    reset() {
        this.state = this.defaultState();
        this.save();
    }
};

// Auto-save every 30 seconds
setInterval(() => { if (Save.state) Save.save(); }, 30000);
window.addEventListener('beforeunload', () => { if (Save.state) Save.save(); });
