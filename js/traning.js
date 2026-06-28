// Training System & Mini-games
const Training = {
    list: [
        { id: 'pushup', name: 'Push-Ups', icon: '🤸', desc: 'Time your reps', color: '#6b8e23', stars: 1, unlockRank: 0, baseXp: 20, baseCoins: 10, stat: 'strength' },
        { id: 'pullup', name: 'Pull-Ups', icon: '🧗', desc: 'Rhythm pull-ups', color: '#4a7c2a', stars: 1, unlockRank: 0, baseXp: 25, baseCoins: 12, stat: 'strength' },
        { id: 'situp', name: 'Sit-Ups', icon: '🧘', desc: 'Core training', color: '#5d8a2a', stars: 1, unlockRank: 0, baseXp: 20, baseCoins: 10, stat: 'endurance' },
        { id: 'sprint', name: 'Sprint', icon: '⚡', desc: 'Rapid tapping', color: '#f5a623', stars: 2, unlockRank: 1, baseXp: 30, baseCoins: 15, stat: 'agility' },
        { id: 'obstacle', name: 'Obstacle Course', icon: '🏃', desc: 'Jump obstacles', color: '#a4d33a', stars: 2, unlockRank: 1, baseXp: 35, baseCoins: 18, stat: 'agility' },
        { id: 'rope', name: 'Rope Climb', icon: '🪢', desc: 'Alternate taps', color: '#8b6f3a', stars: 2, unlockRank: 2, baseXp: 40, baseCoins: 20, stat: 'strength' },
        { id: 'swim', name: 'Swim Test', icon: '🏊', desc: 'Rhythm tapping', color: '#02c8d9', stars: 3, unlockRank: 3, baseXp: 50, baseCoins: 25, stat: 'stamina' },
        { id: 'shoot', name: 'Shooting Range', icon: '🎯', desc: 'Tap targets', color: '#ef4444', stars: 3, unlockRank: 4, baseXp: 55, baseCoins: 28, stat: 'discipline' },
        { id: 'balance', name: 'Balance Bridge', icon: '⚖️', desc: 'Stay centered', color: '#088395', stars: 3, unlockRank: 5, baseXp: 60, baseCoins: 30, stat: 'endurance' },
        { id: 'combat', name: 'Combat Drill', icon: '🥊', desc: 'Reaction speed', color: '#dc2626', stars: 4, unlockRank: 6, baseXp: 80, baseCoins: 40, stat: 'discipline' }
    ],
    
    current: null,
    active: null,
    
    getList() {
        return this.list;
    },
    
    isUnlocked(training, rank) {
        return rank >= training.unlockRank;
    },
    
    start(id) {
        const t = this.list.find(t => t.id === id);
        if (!t) return;
        this.current = t;
        UI.showMinigameScreen(t);
        Audio.startTraining();
    },
    
    beginGame() {
        if (!this.current) return;
        const engine = {
            id: this.current.id,
            score: 0, combo: 0, maxCombo: 0, perfects: 0,
            timeLeft: 30, timerInterval: null, ended: false,
            cleanup: null
        };
        this.active = engine;
        
        const game = MiniGames[this.current.id];
        if (game) game.init(engine);
        
        engine.timerInterval = setInterval(() => {
            engine.timeLeft--;
            const timerEl = document.getElementById('mg-timer');
            if (timerEl) timerEl.textContent = engine.timeLeft;
            if (engine.timeLeft <= 0) this.endGame();
        }, 1000);
        
        Player.setState(this.current.id === 'sprint' ? 'running' :
                        this.current.id === 'pushup' ? 'pushup' :
                        this.current.id === 'pullup' ? 'pullup' :
                        this.current.id === 'situp' ? 'situp' :
                        this.current.id === 'rope' ? 'rope' :
                        this.current.id === 'swim' ? 'swim' : 'idle');
    },
    
    addScore(points, isPerfect = false) {
        const e = this.active;
        if (!e || e.ended) return;
        const comboMult = 1 + e.combo * 0.05;
        e.score += Math.floor(points * comboMult);
        if (isPerfect) {
            e.perfects++;
            e.combo++;
            if (e.combo > e.maxCombo) e.maxCombo = e.combo;
            Audio.perfect();
        } else {
            e.combo++;
            if (e.combo > e.maxCombo) e.maxCombo = e.combo;
            Audio.good();
        }
        UI.updateMinigameStats(e);
        Missions.updateProgress('combo', e.maxCombo);
        Missions.updateProgress('perfects', e.perfects);
    },
    
    breakCombo() {
        const e = this.active;
        if (!e || e.ended) return;
        if (e.combo > 0) { e.combo = 0; UI.updateMinigameStats(e); }
        Audio.miss();
    },
    
    endGame() {
        const e = this.active;
        if (!e || e.ended) return;
        e.ended = true;
        if (e.cleanup) e.cleanup();
        clearInterval(e.timerInterval);
        
        Player.setState('celebrate');
        setTimeout(() => Player.setState('idle'), 2000);
        
        const t = this.current;
        const baseXp = t.baseXp * (1 + Save.state.rank * 0.05);
        const baseCoins = t.baseCoins * (1 + Save.state.rank * 0.05);
        const scoreMult = e.score / 100;
        const xpReward = Math.floor(baseXp * (1 + scoreMult * 0.5));
        const coinReward = Math.floor(baseCoins * (1 + scoreMult * 0.5));
        const statGain = Math.floor(2 + scoreMult);
        
        Save.state.trainings[t.id] = (Save.state.trainings[t.id] || 0) + 1;
        Save.state.totalTrainings++;
        Save.state.totalPerfects += e.perfects;
        if (e.score > (Save.state.bestScores[t.id] || 0)) Save.state.bestScores[t.id] = e.score;
        if (e.maxCombo > Save.state.bestCombo) Save.state.bestCombo = e.maxCombo;
        
        Player.addXp(xpReward);
        Player.addCoins(coinReward);
        Player.addStat(t.stat, statGain);
        Save.state.fitness += Math.floor(e.score * 0.5);
        
        Missions.updateProgress('trainings', 1);
        Missions.updateProgress('xp', xpReward);
        Missions.updateProgress('coins', coinReward);
        
        UI.showResults(e, t, xpReward, coinReward);
        Audio.complete();
    }
};

// Mini-game implementations
const MiniGames = {};

// 1. Push-Up
MiniGames.pushup = {
    init(e) {
        const html = `
            <div class="timing-bar">
                <div class="timing-zone" id="tz"></div>
                <div class="timing-marker" id="tm"></div>
            </div>
            <button class="mg-action-btn" id="mg-btn">PUSH UP!</button>
            <div class="mg-feedback" id="mf"></div>
        `;
        UI.setMinigameContent(html);
        let pos = 0, dir = 1, speed = 1.2;
        let zoneStart = 35, zoneWidth = 20;
        const setZone = () => {
            zoneStart = 20 + Math.random() * 50;
            zoneWidth = Math.max(8, 20 - e.combo * 0.3);
            document.getElementById('tz').style.left = zoneStart + '%';
            document.getElementById('tz').style.width = zoneWidth + '%';
        };
        setZone();
        const loop = () => {
            if (e.ended) return;
            pos += dir * speed;
            if (pos >= 100) { pos = 100; dir = -1; }
            if (pos <= 0) { pos = 0; dir = 1; }
            document.getElementById('tm').style.left = pos + '%';
            e.animId = requestAnimationFrame(loop);
        };
        loop();
        document.getElementById('mg-btn').onclick = () => {
            if (pos >= zoneStart && pos <= zoneStart + zoneWidth) {
                const center = zoneStart + zoneWidth / 2;
                const perfect = Math.abs(pos - center) < zoneWidth * 0.25;
                Training.addScore(perfect ? 15 : 10, perfect);
                UI.feedback(perfect ? 'PERFECT!' : 'GOOD!', perfect ? '#4ade80' : '#a4d33a');
                speed = Math.min(3, 1.2 + e.combo * 0.05);
                setZone();
            } else {
                Training.breakCombo();
                UI.feedback('MISS!', '#ef4444');
            }
        };
        e.cleanup = () => cancelAnimationFrame(e.animId);
    }
};

// 2. Pull-Up
MiniGames.pullup = {
    init(e) {
        const html = `
            <div style="position:absolute;bottom:200px;left:0;right:0;text-align:center;">
                <div style="font-size:80px;margin-bottom:20px;">🧗</div>
                <div style="display:flex;gap:20px;justify-content:center;">
                    <button class="mg-action-btn" id="btn-down" style="position:static;">⬇️ DOWN</button>
                    <button class="mg-action-btn" id="btn-up" style="position:static;">⬆️ UP</button>
                </div>
            </div>
            <div class="mg-feedback" id="mf"></div>
        `;
        UI.setMinigameContent(html);
        let expected = 'down', lastTap = 0;
        const tap = (dir) => {
            const now = Date.now();
            if (dir === expected) {
                if (expected === 'up') {
                    const interval = now - lastTap;
                    Training.addScore(10, interval < 600);
                    UI.feedback(interval < 600 ? 'PERFECT!' : 'GOOD!', '#4ade80');
                    expected = 'down';
                } else { expected = 'up'; }
                lastTap = now;
            } else {
                Training.breakCombo();
                UI.feedback('WRONG!', '#ef4444');
            }
        };
        document.getElementById('btn-down').onclick = () => tap('down');
        document.getElementById('btn-up').onclick = () => tap('up');
        e.cleanup = () => {};
    }
};

// 3. Sprint
MiniGames.sprint = {
    init(e) {
        const html = `
            <div style="position:absolute;bottom:150px;left:0;right:0;text-align:center;">
                <div style="font-size:60px;margin-bottom:20px;" id="run-fig">🏃</div>
                <div style="background:rgba(0,0,0,0.5);border-radius:10px;padding:4px;margin:0 20px 20px;"><div id="sp-bar" style="height:12px;background:linear-gradient(90deg,#4ade80,#f5a623,#ef4444);border-radius:6px;width:0%;transition:width 0.1s;"></div></div>
                <button class="mg-action-btn" id="sp-tap" style="position:static;">TAP FAST!</button>
            </div>
            <div class="mg-feedback" id="mf"></div>
        `;
        UI.setMinigameContent(html);
        let speed = 0, lastTap = 0;
        const decay = setInterval(() => {
            if (e.ended) return;
            speed = Math.max(0, speed - 0.5);
            document.getElementById('sp-bar').style.width = Math.min(100, speed) + '%';
        }, 100);
        document.getElementById('sp-tap').onclick = () => {
            const now = Date.now();
            const interval = now - lastTap;
            lastTap = now;
            if (interval < 150) { speed = Math.min(100, speed + 8); Training.addScore(5, interval < 100); }
            else if (interval < 300) { speed = Math.min(100, speed + 6); Training.addScore(3, false); }
            else { speed = Math.min(100, speed + 3); Training.addScore(1, false); }
            if (speed >= 95 && Math.random() < 0.1) { e.score += 5; UI.updateMinigameStats(e); }
        };
        e.cleanup = () => clearInterval(decay);
    }
};

// 4. Obstacle Course
MiniGames.obstacle = {
    init(e) {
        const html = `
            <div style="position:absolute;bottom:150px;left:0;right:0;height:300px;overflow:hidden;" id="ob-area">
                <div id="ob-runner" style="position:absolute;bottom:0;left:50px;font-size:40px;transition:bottom 0.3s;">🏃</div>
            </div>
            <button class="mg-action-btn" id="ob-jump">JUMP</button>
            <div class="mg-feedback" id="mf"></div>
        `;
        UI.setMinigameContent(html);
        const area = document.getElementById('ob-area');
        const runner = document.getElementById('ob-runner');
        let obstacles = [], isJumping = false, speed = 3, lastSpawn = 0;
        const loop = () => {
            if (e.ended) return;
            const now = Date.now();
            if (now - lastSpawn > 1500 - Math.min(800, e.combo * 20)) {
                const ob = document.createElement('div');
                ob.style.cssText = 'position:absolute;bottom:0;right:0;font-size:36px;';
                ob.textContent = ['🪵','🛢️','📦'][Math.floor(Math.random()*3)];
                area.appendChild(ob);
                obstacles.push({el: ob, x: area.offsetWidth, hit: false, scored: false});
                lastSpawn = now;
            }
            obstacles.forEach((o, i) => {
                o.x -= speed;
                o.el.style.right = (area.offsetWidth - o.x) + 'px';
                if (!o.hit && o.x < 100 && o.x > 50 && !isJumping) {
                    o.hit = true;
                    Training.breakCombo();
                    UI.feedback('HIT!', '#ef4444');
                    o.el.style.opacity = '0.3';
                }
                if (!o.hit && o.x < 50 && !o.scored) {
                    o.scored = true;
                    Training.addScore(10, false);
                }
                if (o.x < -50) { o.el.remove(); obstacles.splice(i, 1); }
            });
            e.animId = requestAnimationFrame(loop);
        };
        loop();
        document.getElementById('ob-jump').onclick = () => {
            if (isJumping) return;
            isJumping = true;
            runner.style.bottom = '120px';
            setTimeout(() => { runner.style.bottom = '0'; isJumping = false; }, 500);
        };
        e.cleanup = () => cancelAnimationFrame(e.animId);
    }
};

// 5. Rope Climb
MiniGames.rope = {
    init(e) {
        const html = `
            <div style="position:absolute;bottom:150px;left:0;right:0;text-align:center;">
                <div style="font-size:80px;margin-bottom:20px;" id="ro-fig">🧗</div>
                <div style="display:flex;gap:20px;justify-content:center;">
                    <button class="mg-action-btn" id="ro-l" style="position:static;">⬅️ L</button>
                    <button class="mg-action-btn" id="ro-r" style="position:static;">➡️ R</button>
                </div>
            </div>
            <div class="mg-feedback" id="mf"></div>
        `;
        UI.setMinigameContent(html);
        let expected = 'l', lastTap = 0, height = 0;
        const tap = (dir) => {
            const now = Date.now();
            if (dir === expected) {
                const interval = now - lastTap;
                const points = interval < 400 ? 15 : interval < 700 ? 10 : 7;
                Training.addScore(points, interval < 400);
                UI.feedback(interval < 400 ? 'FAST!' : 'GOOD!', '#4ade80');
                height = Math.min(80, height + 3);
                if (height >= 80) {
                    e.score += 50; UI.updateMinigameStats(e);
                    UI.feedback('TOP!', '#f5a623');
                    height = 0;
                }
                expected = expected === 'l' ? 'r' : 'l';
                lastTap = now;
            } else {
                Training.breakCombo();
                UI.feedback('MISS!', '#ef4444');
            }
        };
        document.getElementById('ro-l').onclick = () => tap('l');
        document.getElementById('ro-r').onclick = () => tap('r');
        e.cleanup = () => {};
    }
};

// 6. Swimming
MiniGames.swim = {
    init(e) {
        const html = `
            <div style="position:absolute;bottom:200px;left:0;right:0;text-align:center;">
                <div style="font-size:60px;margin-bottom:20px;">🏊</div>
            </div>
            <div class="timing-bar">
                <div class="timing-zone" id="sz"></div>
                <div class="timing-marker" id="sm"></div>
            </div>
            <button class="mg-action-btn" id="sw-btn">STROKE!</button>
            <div class="mg-feedback" id="mf"></div>
        `;
        UI.setMinigameContent(html);
        let pos = 0, dir = 1, speed = 1.5;
        document.getElementById('sz').style.left = '40%';
        document.getElementById('sz').style.width = '20%';
        const loop = () => {
            if (e.ended) return;
            pos += dir * speed;
            if (pos >= 100) { pos = 100; dir = -1; }
            if (pos <= 0) { pos = 0; dir = 1; }
            document.getElementById('sm').style.left = pos + '%';
            e.animId = requestAnimationFrame(loop);
        };
        loop();
        document.getElementById('sw-btn').onclick = () => {
            if (pos >= 40 && pos <= 60) {
                const perfect = pos >= 45 && pos <= 55;
                Training.addScore(perfect ? 15 : 10, perfect);
                UI.feedback(perfect ? 'PERFECT!' : 'GOOD!', perfect ? '#4ade80' : '#02c8d9');
                speed = Math.min(4, 1.5 + e.combo * 0.08);
            } else {
                Training.breakCombo();
                UI.feedback('MISS!', '#ef4444');
            }
        };
        e.cleanup = () => cancelAnimationFrame(e.animId);
    }
};

// 7. Shooting Range
MiniGames.shoot = {
    init(e) {
        const html = `
            <div style="position:absolute;top:180px;bottom:150px;left:0;right:0;" id="sh-area"></div>
            <div class="mg-feedback" id="mf"></div>
        `;
        UI.setMinigameContent(html);
        const area = document.getElementById('sh-area');
        let targets = [];
        const spawn = () => {
            if (e.ended || targets.length > 4) return;
            const t = document.createElement('div');
            const size = 40 + Math.random() * 40;
            t.style.cssText = `position:absolute;width:${size}px;height:${size}px;border-radius:50%;background:radial-gradient(circle,#fff 20%,#ef4444 22%,#fff 40%,#ef4444 42%,#fff 60%,#ef4444 62%,#fff 80%,#ef4444 82%);border:2px solid #000;cursor:pointer;left:${10+Math.random()*80}%;top:${10+Math.random()*70}%;`;
            const points = Math.floor(20 - (size - 40) / 4);
            t.onclick = () => {
                if (t.dataset.hit) return;
                t.dataset.hit = '1';
                t.style.transform = 'scale(2)';
                t.style.opacity = '0';
                Training.addScore(points, size < 50);
                UI.feedback(size < 50 ? 'BULLSEYE!' : 'HIT!', '#f5a623');
                setTimeout(() => { t.remove(); targets = targets.filter(x => x !== t); }, 300);
            };
            area.appendChild(t);
            targets.push(t);
            setTimeout(() => {
                if (!t.dataset.hit && t.parentNode) {
                    t.style.opacity = '0';
                    setTimeout(() => { t.remove(); targets = targets.filter(x => x !== t); }, 300);
                }
            }, 2000);
        };
        e.spawnInterval = setInterval(spawn, 800);
        spawn();
        e.cleanup = () => clearInterval(e.spawnInterval);
    }
};

// 8. Balance Bridge
MiniGames.balance = {
    init(e) {
        const html = `
            <div style="position:absolute;bottom:200px;left:0;right:0;text-align:center;">
                <div style="font-size:80px;margin-bottom:20px;" id="bl-fig">🤸</div>
            </div>
            <div class="timing-bar">
                <div class="timing-zone" id="bz" style="left:35%;width:30%;background:rgba(74,222,128,0.4);"></div>
                <div class="timing-marker" id="bm" style="left:50%;"></div>
            </div>
            <div style="display:flex;gap:20px;justify-content:center;position:absolute;bottom:80px;left:0;right:0;">
                <button class="mg-action-btn" id="bl-l" style="position:static;">⬅️</button>
                <button class="mg-action-btn" id="bl-r" style="position:static;">➡️</button>
            </div>
            <div class="mg-feedback" id="mf"></div>
        `;
        UI.setMinigameContent(html);
        let pos = 50, vel = 0, force = 0;
        let lastTick = Date.now(), scoreTick = 0;
        const loop = () => {
            if (e.ended) return;
            const now = Date.now();
            const dt = (now - lastTick) / 1000;
            lastTick = now;
            force += (Math.random() - 0.5) * 8;
            force *= 0.95;
            vel += force * dt;
            vel *= 0.92;
            pos += vel * dt * 10;
            if (pos < 0) { pos = 0; vel = Math.abs(vel) * 0.3; }
            if (pos > 100) { pos = 100; vel = -Math.abs(vel) * 0.3; }
            document.getElementById('bm').style.left = pos + '%';
            document.getElementById('bl-fig').style.transform = `rotate(${(pos-50)*0.5}deg)`;
            if (pos >= 35 && pos <= 65) {
                scoreTick += dt;
                if (scoreTick >= 0.2) {
                    scoreTick = 0;
                    const perfect = pos >= 45 && pos <= 55;
                    Training.addScore(perfect ? 8 : 5, perfect);
                }
            } else if (pos < 20 || pos > 80) {
                if (Math.random() < 0.05) Training.breakCombo();
            }
            e.animId = requestAnimationFrame(loop);
        };
        loop();
        document.getElementById('bl-l').onclick = () => { force -= 25; Audio.tap(); };
        document.getElementById('bl-r').onclick = () => { force += 25; Audio.tap(); };
        e.cleanup = () => cancelAnimationFrame(e.animId);
    }
};

// 9. Combat Drill
MiniGames.combat = {
    init(e) {
        const html = `
            <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);text-align:center;">
                <div id="cb-prompt" style="font-family:'Black Ops One';font-size:24px;margin-bottom:30px;">Get Ready...</div>
                <div id="cb-target" style="width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,#ef4444,#8b0000);border:4px solid #f5a623;display:none;align-items:center;justify-content:center;font-size:60px;cursor:pointer;">🎯</div>
                <div id="cb-react" style="margin-top:20px;font-family:monospace;font-size:18px;color:#f5a623;min-height:30px;"></div>
            </div>
            <div class="mg-feedback" id="mf"></div>
        `;
        UI.setMinigameContent(html);
        let showTime = 0, rounds = 0;
        const nextRound = () => {
            if (e.ended || rounds >= 20) return;
            rounds++;
            document.getElementById('cb-target').style.display = 'none';
            document.getElementById('cb-prompt').textContent = 'Wait...';
            document.getElementById('cb-react').textContent = '';
            const delay = 1000 + Math.random() * 2500;
            setTimeout(() => {
                if (e.ended) return;
                document.getElementById('cb-prompt').textContent = 'TAP NOW!';
                document.getElementById('cb-target').style.display = 'flex';
                showTime = Date.now();
            }, delay);
        };
        document.getElementById('cb-target').onclick = () => {
            const reaction = Date.now() - showTime;
            document.getElementById('cb-target').style.display = 'none';
            let points = 0, fb = '', perfect = false;
            if (reaction < 250) { points = 25; fb = 'LEGENDARY!'; perfect = true; }
            else if (reaction < 400) { points = 18; fb = 'EXCELLENT!'; perfect = true; }
            else if (reaction < 600) { points = 12; fb = 'GOOD!'; }
            else if (reaction < 900) { points = 8; fb = 'OK'; }
            else { points = 5; fb = 'SLOW'; }
            Training.addScore(points, perfect);
            UI.feedback(fb, perfect ? '#f5a623' : '#4ade80');
            document.getElementById('cb-react').textContent = reaction + 'ms';
            setTimeout(nextRound, 800);
        };
        nextRound();
        e.cleanup = () => {};
    }
};
