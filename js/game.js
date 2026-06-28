// Main Game Controller
const Game = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    lastTime: 0,
    
    init() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // Load save
        Save.load();
        
        // Init systems
        World.init();
        Player.x = this.width / 2;
        Player.y = this.height * 0.65;
        Player.targetX = Player.x;
        Player.targetY = Player.y;
        Missions.init();
        UI.init();
        
        // First user interaction for audio
        const initAudio = () => {
            Audio.init();
            if (Audio.ctx && Audio.ctx.state === 'suspended') Audio.ctx.resume();
            document.removeEventListener('click', initAudio);
            document.removeEventListener('touchstart', initAudio);
        };
        document.addEventListener('click', initAudio);
        document.addEventListener('touchstart', initAudio);
        
        // Hide loading
        setTimeout(() => {
            document.getElementById('loading-screen').classList.add('hide');
        }, 1500);
        
        // Start game loop
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    },
    
    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    },
    
    loop(time) {
        const dt = Math.min(0.1, (time - this.lastTime) / 1000);
        this.lastTime = time;
        
        this.update(dt);
        this.draw();
        
        requestAnimationFrame((t) => this.loop(t));
    },
    
    update(dt) {
        World.update(dt);
        Player.update(dt);
    },
    
    draw() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);
        
        // Draw world background
        World.draw(ctx, this.width, this.height, Save.state.rank);
        
        // Draw character on base screen
        if (UI.currentScreen === 'base' || UI.currentScreen === 'minigame') {
            Player.draw(ctx, Player.x, Player.y);
        }
    }
};

// Player helper methods
Player.addXp = function(amount) {
    const oldRank = Save.state.rank;
    Save.state.xp += amount;
    Save.state.totalXp += amount;
    
    const ranks = [0,100,300,600,1000,1500,2500,4000,6000,10000,20000];
    let newRank = 0;
    for (let i = ranks.length - 1; i >= 0; i--) {
        if (Save.state.xp >= ranks[i]) { newRank = i; break; }
    }
    
    if (newRank > oldRank) {
        Save.state.rank = newRank;
        const names = ['Recruit','Cadet','Private','Corporal','Sergeant','Staff Sergeant','Lieutenant','Captain','Major','Colonel','General'];
        UI.showRankUp(newRank, names[newRank]);
        Audio.rankup();
        Player.setState('celebrate');
        UI.renderTraining();
        UI.renderMap();
        UI.renderRank();
        vibrate([100, 50, 100, 50, 200]);
    }
    UI.updateHUD();
    Save.save();
};

Player.addCoins = function(amount) {
    Save.state.coins += amount;
    Save.state.totalCoinsEarned += amount;
    UI.updateHUD();
    Save.save();
};

Player.addStat = function(stat, amount) {
    Save.state.stats[stat] += amount;
    Save.save();
};

function vibrate(pattern) { if (navigator.vibrate) try { navigator.vibrate(pattern); } catch(e) {} }

// Boot
window.addEventListener('load', () => Game.init());
