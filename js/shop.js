// Shop System
const Shop = {
    items: [
        { id: 'boots', name: 'Combat Boots', desc: '+10% XP gain', icon: '🥾', cost: 100, type: 'xp' },
        { id: 'gloves', name: 'Training Gloves', desc: '+10% coins', icon: '🧤', cost: 150, type: 'coin' },
        { id: 'uniform', name: 'Uniform Upgrade', desc: '+10% all rewards', icon: '👕', cost: 300, type: 'all' },
        { id: 'backpack', name: 'Military Backpack', desc: '+15% fitness', icon: '🎒', cost: 250, type: 'fit' }
    ],
    
    getItems() { return this.items; },
    
    buy(id) {
        const item = this.items.find(i => i.id === id);
        if (!item) return false;
        if (Save.state.coins < item.cost) return false;
        if (Save.state.shop[id]) return false;
        Save.state.coins -= item.cost;
        Save.state.shop[id] = 1;
        Save.save();
        return true;
    }
};
