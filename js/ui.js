// UI Management
const UI = {
    currentScreen: 'base',
    
    init() {
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.onclick = () => this.showScreen(btn.dataset.screen);
        });
        this.updateHUD();
        this.renderTraining();
        this.renderShop();
        this.renderRank();
        this.renderMap();
        this.updateMissions();
    },
    
    showScreen(name) {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.querySelector(`[data-screen="${name}"]`)?.classList.add('active');
        document.querySelectorAll('.game-screen').forEach(s => s.classList.remove('active'));
        document.getElementById('screen-' + name)?.classList.add('active');
        this.currentScreen = name;
        Audio.click();
    },
    
    showMinigameScreen(training) {
        document.querySelectorAll('.game-screen').forEach(s => s.classList.remove('active'));
        const screen = document.getElementById('screen-minigame');
        screen.classList.add('active');
        screen.innerHTML = `
            <div class="minigame-header">
                <button class="mg-exit" onclick="Training.endGame(); UI.showScreen('training');">✕</button>
                <div class="mg-timer" id="mg-timer">30</div>
            </div>
            <div class="mg-score-bar">
                <div class="mg-score-item"><div class="mg-score-label">Score</div><div class="mg-score-value" id="mg-score">0</div></div>
                <div class="mg-score-item"><div class="mg-score-label">Combo</div><div class="mg-score-value" id="mg-combo">0</div></div>
                <div class="mg-score-item"><div class="mg-score-label">Best</div><div class="mg-score-value" id="mg-best">${Save.state.bestScores[training.id] || 0}</div></div>
            </div>
            <div id="minigame-content" style="position:absolute;inset:0;"></div>
        `;
        this.showTutorial(training);
    },
    
    showTutorial(training) {
        const tutorials = {
            pushup: 'Tap when the marker is in the GREEN zone!',
            pullup: 'Alternate UP and DOWN buttons in rhythm!',
            situp: 'Alternate left and right taps!',
            sprint: 'Tap as FAST as you can!',
            obstacle: 'Tap JUMP to leap over obstacles!',
            rope: 'Alternate L and R buttons rapidly!',
            swim: 'Tap when marker is in the GREEN zone!',
            shoot: 'Tap targets quickly! Smaller = more points!',
            balance: 'Keep the marker centered using L/R!',
            combat: 'Tap the target as FAST as possible when it appears!'
        };
        const content = document.getElementById('minigame-content');
        const box = document.createElement('div');
        box.className = 'tutorial-box';
        box.innerHTML = `
            <div class="tutorial-title">${training.name}</div>
            <div class="tutorial-text">${tutorials[training.id]}</div>
            <button class="tutorial-btn" id="tut-start">START</button>
        `;
        content.appendChild(box);
        document.getElementById('tut-start').onclick = () => {
            box.remove();
            Training.beginGame();
        };
    },
    
    setMinigameContent(html) {
        document.getElementById('minigame-content').innerHTML = html;
    },
    
    updateMinigameStats(e) {
        const s = document.getElementById('mg-score');
        const c = document.getElementById('mg-combo');
        if (s) s.textContent = e.score;
        if (c) c.textContent = e.combo;
    },
    
    feedback(text, color) {
        const fb = document.createElement('div');
        fb.className = 'mg-feedback show';
        fb.textContent = text;
        fb.style.color = color;
        document.getElementById('minigame-content').appendChild(fb);
        setTimeout(() => fb.remove(), 600);
    },
    
    showResults(e, t, xp, coins) {
        const screen = document.getElementById('screen-minigame');
        const results = document.createElement('div');
        results.style.cssText = 'position:absolute;inset:0;background:rgba(0,0,0,0.9);display:flex;align-items:center;justify-content:center;flex-direction:column;z-index:1000;padding:20px;';
        results.innerHTML = `
            <div style="font-family:'Black Ops One';font-size:28px;color:#f5a623;text-transform:uppercase;letter-spacing:2px;margin-bottom:8px;">Training Complete</div>
            <div style="font-size:12px;color:#8a9d8a;text-transform:uppercase;letter-spacing:2px;margin-bottom:30px;">${t.name}</div>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;width:100%;max-width:320px;margin-bottom:30px;">
                <div style="background:rgba(18,38,32,0.6);border:1px solid rgba(164,211,58,0.4);border-radius:12px;padding:14px;text-align:center;"><div style="font-size:10px;color:#8a9d8a;text-transform:uppercase;">Score</div><div style="font-family:'Black Ops One';font-size:22px;color:#4ade80;">${e.score}</div></div>
                <div style="background:rgba(18,38,32,0.6);border:1px solid rgba(164,211,58,0.4);border-radius:12px;padding:14px;text-align:center;"><div style="font-size:10px;color:#8a9d8a;text-transform:uppercase;">Max Combo</div><div style="font-family:'Black Ops One';font-size:22px;color:#f5a623;">${e.maxCombo}x</div></div>
                <div style="background:rgba(18,38,32,0.6);border:1px solid rgba(164,211,58,0.4);border-radius:12px;padding:14px;text-align:center;"><div style="font-size:10px;color:#8a9d8a;text-transform:uppercase;">XP Earned</div><div style="font-family:'Black Ops One';font-size:22px;color:#a4d33a;">+${xp}</div></div>
                <div style="background:rgba(18,38,32,0.6);border:1px solid rgba(164,211,58,0.4);border-radius:12px;padding:14px;text-align:center;"><div style="font-size:10px;color:#8a9d8a;text-transform:uppercase;">Coins Earned</div><div style="font-family:'Black Ops One';font-size:22px;color:#f5a623;">+${coins}</div></div>
            </div>
            <div style="display:flex;gap:12px;">
                <button class="tutorial-btn" style="background:rgba(0,0,0,0.4);border:1px solid rgba(164,211,58,0.4);" onclick="UI.showScreen('training')">Home</button>
                <button class="tutorial-btn" onclick="Training.start('${t.id}')">Retry</button>
            </div>
        `;
        screen.appendChild(results);
    },
    
    renderTraining() {
        const grid = document.querySelector('#screen-training .training-grid') || document.createElement('div');
        grid.className = 'training-grid';
        grid.innerHTML = '';
        Training.getList().forEach(t => {
            const locked = Save.state.rank < t.unlockRank;
            const item = document.createElement('div');
            item.className = 'training-item' + (locked ? ' locked' : '');
            item.style.setProperty('--card-color', t.color + '33');
            item.innerHTML = `
                ${locked ? '<div class="lock-icon">🔒</div>' : ''}
                <div class="training-icon" style="background:linear-gradient(135deg,${t.color},rgba(0,0,0,0.5));">${t.icon}</div>
                <div class="training-name">${t.name}</div>
                <div class="training-stats">
                    <span class="r-xp">⚡${Math.floor(t.baseXp*(1+Save.state.rank*0.05))}</span>
                    <span class="r-coin">🪙${Math.floor(t.baseCoins*(1+Save.state.rank*0.05))}</span>
                </div>
            `;
            if (!locked) item.onclick = () => Training.start(t.id);
            grid.appendChild(item);
        });
        const screen = document.getElementById('screen-training');
        if (!screen.querySelector('.training-grid')) {
            screen.innerHTML = '<div class="screen-title">Training Center</div>';
            screen.appendChild(grid);
        }
    },
    
    renderShop() {
        const screen = document.getElementById('screen-shop');
        screen.innerHTML = '<div class="screen-title">Supply Store</div>';
        const grid = document.createElement('div');
        grid.className = 'shop-grid';
        Shop.getItems().forEach(item => {
            const owned = Save.state.shop[item.id];
            const canAfford = Save.state.coins >= item.cost;
            const div = document.createElement('div');
            div.className = 'shop-item' + (owned ? ' owned' : '');
            div.innerHTML = `
                <div class="shop-icon">${item.icon}</div>
                <div class="shop-name">${item.name}</div>
                <div class="shop-desc">${item.desc}</div>
                <button class="shop-buy-btn" ${owned || !canAfford ? 'disabled' : ''}>
                    ${owned ? 'OWNED' : '🪙 ' + item.cost}
                </button>
            `;
            if (!owned && canAfford) {
                div.querySelector('.shop-buy-btn').onclick = () => {
                    if (Shop.buy(item.id)) {
                        this.renderShop();
                        this.updateHUD();
                        this.notify('Purchase Complete!', item.name, 'fa-shopping-bag');
                    }
                };
            }
            grid.appendChild(div);
        });
        screen.appendChild(grid);
    },
    
    renderRank() {
        const screen = document.getElementById('screen-rank');
        screen.innerHTML = '<div class="screen-title">Rank Progression</div>';
        const list = document.createElement('div');
        list.className = 'rank-list';
        const ranks = ['Recruit','Cadet','Private','Corporal','Sergeant','Staff Sergeant','Lieutenant','Captain','Major','Colonel','General'];
        const xpReq = [0,100,300,600,1000,1500,2500,4000,6000,10000,20000];
        ranks.forEach((name, i) => {
            const div = document.createElement('div');
            let cls = 'rank-item';
            if (i === Save.state.rank) cls += ' current';
            else if (i > Save.state.rank) cls += ' locked';
            div.className = cls;
            const badge = name.slice(0,3).toUpperCase();
            div.innerHTML = `
                <div class="rank-item-badge">${badge}</div>
                <div class="rank-item-info">
                    <div class="rank-item-name">${name}</div>
                    <div class="rank-item-req">${xpReq[i]} XP required</div>
                </div>
                ${i === Save.state.rank ? '<div style="color:#4ade80;font-weight:700;font-size:11px;">CURRENT</div>' : i < Save.state.rank ? '<div style="color:#4ade80;">✓</div>' : '<div style="color:#8a9d8a;font-size:11px;">LOCKED</div>'}
            `;
            list.appendChild(div);
        });
        screen.appendChild(list);
    },
    
    renderMap() {
        const screen = document.getElementById('screen-map');
        screen.innerHTML = '<div class="screen-title">Academy Map</div>';
        const mapArea = document.createElement('div');
        mapArea.className = 'map-area';
        mapArea.style.cssText = 'position:relative;height:500px;';
        
        const nodes = [
            { name: 'Recruit Zone', x: 10, y: 80, rank: 0 },
            { name: 'Training Field', x: 30, y: 40, rank: 1 },
            { name: 'Obstacle Camp', x: 50, y: 70, rank: 2 },
            { name: 'Swimming Center', x: 70, y: 30, rank: 3 },
            { name: 'Firing Range', x: 85, y: 60, rank: 4 },
            { name: 'Mountain Base', x: 60, y: 15, rank: 5 },
            { name: 'Elite Academy', x: 40, y: 20, rank: 6 },
            { name: 'Officer School', x: 15, y: 30, rank: 7 }
        ];
        
        // Draw paths
        for (let i = 0; i < nodes.length - 1; i++) {
            const a = nodes[i], b = nodes[i+1];
            const locked = Save.state.rank < b.rank;
            const path = document.createElement('div');
            path.className = 'map-path' + (locked ? ' locked' : '');
            const dx = b.x - a.x, dy = b.y - a.y;
            const len = Math.sqrt(dx*dx + dy*dy);
            const angle = Math.atan2(dy, dx) * 180 / Math.PI;
            path.style.cssText += `left:${a.x}%;top:${a.y}%;width:${len}%;transform:rotate(${angle}deg);`;
            mapArea.appendChild(path);
        }
        
        // Draw nodes
        nodes.forEach((n, i) => {
            const locked = Save.state.rank < n.rank;
            const current = Save.state.rank === n.rank;
            const node = document.createElement('div');
            node.className = 'map-node' + (locked ? ' locked' : '') + (current ? ' current' : '');
            node.style.cssText += `left:${n.x}%;top:${n.y}%;transform:translate(-50%,-50%);`;
            node.innerHTML = locked ? '🔒' : '📍';
            const label = document.createElement('div');
            label.className = 'map-label';
            label.style.cssText += `left:${n.x}%;top:${n.y + 5}%;transform:translateX(-50%);color:${locked ? '#8a9d8a' : '#a4d33a'};`;
            label.textContent = n.name;
            mapArea.appendChild(label);
            mapArea.appendChild(node);
        });
        
        screen.appendChild(mapArea);
    },
    
    updateMissions() {
        // Update mission UI if on base screen
        const baseScreen = document.getElementById('screen-base');
        let missionPanel = baseScreen.querySelector('.mission-panel');
        if (!missionPanel) {
            missionPanel = document.createElement('div');
            missionPanel.className = 'panel mission-panel';
            missionPanel.style.cssText = 'position:absolute;bottom:90px;left:16px;right:16px;padding:12px;';
            baseScreen.appendChild(missionPanel);
        }
        const daily = Missions.getDaily();
        missionPanel.innerHTML = '<div style="font-family:\'Black Ops One\';font-size:13px;color:#f5a623;margin-bottom:8px;text-transform:uppercase;">Daily Missions</div>';
        daily.forEach(m => {
            const completed = m.progress >= m.target;
            const div = document.createElement('div');
            div.style.cssText = 'display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid rgba(164,211,58,0.1);';
            div.innerHTML = `
                <div style="flex:1;">
                    <div style="font-size:12px;font-weight:700;">${m.name}</div>
                    <div style="height:4px;background:rgba(0,0,0,0.4);border-radius:2px;margin-top:4px;"><div style="height:100%;background:linear-gradient(90deg,#a4d33a,#4ade80);border-radius:2px;width:${(m.progress/m.target*100)}%;"></div></div>
                </div>
                <div style="font-size:10px;font-family:monospace;color:#8a9d8a;">${m.progress}/${m.target}</div>
                ${m.claimed ? '<div style="color:#4ade80;">✓</div>' : completed ? `<button class="shop-buy-btn" style="padding:4px 8px;width:auto;" onclick="Missions.claim('${m.id}')">Claim</button>` : ''}
            `;
            missionPanel.appendChild(div);
        });
    },
    
    updateHUD() {
        document.getElementById('rank-badge').textContent = ['REC','CDT','PVT','CPL','SGT','SSG','LT','CPT','MAJ','COL','GEN'][Save.state.rank];
        document.getElementById('rank-name').textContent = ['Recruit','Cadet','Private','Corporal','Sergeant','Staff Sergeant','Lieutenant','Captain','Major','Colonel','General'][Save.state.rank].toUpperCase();
        document.getElementById('coin-amount').textContent = Save.state.coins;
        document.getElementById('fit-amount').textContent = Save.state.fitness;
        
        const ranks = [0,100,300,600,1000,1500,2500,4000,6000,10000,20000];
        const current = Save.state.rank;
        const curXp = Save.state.xp - ranks[current];
        const nextXp = current < 10 ? ranks[current+1] - ranks[current] : 1;
        const pct = current >= 10 ? 100 : (curXp / nextXp * 100);
        document.getElementById('xp-fill').style.width = pct + '%';
    },
    
    notify(title, desc, icon = 'fa-trophy') {
        const notif = document.createElement('div');
        notif.className = 'notification';
        notif.innerHTML = `<div class="notif-icon"><i class="fas ${icon}"></i></div><div><div class="notif-title">${title}</div><div class="notif-desc">${desc}</div></div>`;
        document.getElementById('notifications').appendChild(notif);
        setTimeout(() => { notif.classList.add('exit'); setTimeout(() => notif.remove(), 300); }, 3500);
    },
    
    showRankUp(rank, name) {
        const overlay = document.getElementById('rank-up-overlay');
        overlay.innerHTML = `
            <div class="rankup-glow"></div>
            <div class="rankup-label">PROMOTION</div>
            <div class="rankup-badge">${['REC','CDT','PVT','CPL','SGT','SSG','LT','CPT','MAJ','COL','GEN'][rank]}</div>
            <div class="rankup-name">${name}</div>
            <button class="rankup-continue" onclick="document.getElementById('rank-up-overlay').classList.remove('show')">Continue</button>
        `;
        overlay.classList.add('show');
        // Confetti
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const c = document.createElement('div');
                c.style.cssText = `position:absolute;width:8px;height:12px;background:${['#f5a623','#ffd54f','#4ade80','#a4d33a'][i%4]};left:${Math.random()*100}%;top:-20px;animation:confettiFall ${2+Math.random()*2}s linear forwards;pointer-events:none;z-index:3500;`;
                document.body.appendChild(c);
                setTimeout(() => c.remove(), 4000);
            }, i * 30);
        }
    }
};

// Confetti animation
const style = document.createElement('style');
style.textContent = `@keyframes confettiFall { to { transform: translateY(110vh) rotate(720deg); opacity: 0; } }`;
document.head.appendChild(style);

// Audio System (Web Audio API)
const Audio = {
    ctx: null,
    init() {
        if (this.ctx) return;
        try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {}
    },
    play(type, freq, dur, vol, sweep) {
        if (!this.ctx || Save.state.muted) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        if (sweep) osc.frequency.exponentialRampToValueAtTime(sweep, t + dur);
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(t); osc.stop(t + dur);
    },
    tap() { this.play('square', 600, 0.05, 0.1); },
    click() { this.play('sine', 800, 0.03, 0.08); },
    good() { this.play('sine', 660, 0.1, 0.15); },
    perfect() { this.play('sine', 880, 0.15, 0.2, 1760); },
    miss() { this.play('sawtooth', 200, 0.2, 0.15, 100); },
    coin() { this.play('square', 1200, 0.12, 0.12, 1800); },
    rankup() { this.play('sine', 440, 0.6, 0.2, 880); },
    complete() { this.play('sine', 660, 0.4, 0.18, 1320); },
    startTraining() { this.play('square', 400, 0.1, 0.1, 800); }
};
