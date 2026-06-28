// World/Environment System
const World = {
    backgrounds: [
        { name: 'Recruit Camp', sky: '#87CEEB', ground: '#4a6a2a', accent: '#f5a623' },
        { name: 'Training Ground', sky: '#6ab7d4', ground: '#3a5a1a', accent: '#a4d33a' },
        { name: 'Military Academy', sky: '#5a9bc4', ground: '#2a4a0a', accent: '#f5a623' },
        { name: 'Elite Base', sky: '#3a7ba4', ground: '#1a3a0a', accent: '#ef4444' },
        { name: 'Command Center', sky: '#2a5b84', ground: '#0a2a0a', accent: '#a4d33a' },
        { name: 'General HQ', sky: '#1a3b54', ground: '#050b09', accent: '#f5a623' }
    ],
    
    particles: [],
    clouds: [],
    timeOfDay: 0.5,
    transitionAlpha: 0,
    
    init() {
        // Init clouds
        for (let i = 0; i < 5; i++) {
            this.clouds.push({
                x: Math.random() * 1000,
                y: 20 + Math.random() * 100,
                size: 30 + Math.random() * 40,
                speed: 0.1 + Math.random() * 0.2
            });
        }
        // Init particles
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: Math.random() * 1000,
                y: Math.random() * 600,
                vx: (Math.random() - 0.5) * 0.5,
                vy: -0.2 - Math.random() * 0.3,
                size: 1 + Math.random() * 2,
                opacity: 0.3 + Math.random() * 0.3
            });
        }
    },
    
    update(dt) {
        // Update time of day
        this.timeOfDay += dt * 0.01;
        if (this.timeOfDay > 1) this.timeOfDay = 0;
        Save.state.timeOfDay = this.timeOfDay;
        
        // Update clouds
        this.clouds.forEach(c => {
            c.x += c.speed;
            if (c.x > 1100) c.x = -100;
        });
        
        // Update particles
        this.particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < 0) { p.y = 600; p.x = Math.random() * 1000; }
            if (p.x < 0) p.x = 1000;
            if (p.x > 1000) p.x = 0;
        });
    },
    
    draw(ctx, w, h, rank) {
        const bg = this.backgrounds[Math.min(rank, this.backgrounds.length - 1)];
        
        // Sky gradient
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.7);
        skyGrad.addColorStop(0, bg.sky);
        skyGrad.addColorStop(1, this.lightenColor(bg.sky, 20));
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h * 0.7);
        
        // Sun/Moon
        const sunX = w * 0.8;
        const sunY = h * 0.2;
        ctx.save();
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = this.timeOfDay < 0.5 ? '#fff5b8' : '#e8e8f0';
        ctx.beginPath();
        ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 40;
        ctx.fill();
        ctx.restore();
        
        // Distant mountains
        ctx.fillStyle = this.darkenColor(bg.sky, 40);
        ctx.beginPath();
        ctx.moveTo(0, h * 0.5);
        for (let i = 0; i <= 10; i++) {
            const x = (i / 10) * w;
            const y = h * 0.5 - Math.sin(i * 1.3) * 40 - 30;
            ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
        
        // Mid mountains
        ctx.fillStyle = this.darkenColor(bg.sky, 60);
        ctx.beginPath();
        ctx.moveTo(0, h * 0.55);
        for (let i = 0; i <= 8; i++) {
            const x = (i / 8) * w;
            const y = h * 0.55 - Math.sin(i * 1.7 + 1) * 30 - 15;
            ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
        
        // Clouds
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        this.clouds.forEach(c => {
            const cx = (c.x / 1100) * w;
            const cy = (c.y / 600) * h;
            ctx.beginPath();
            ctx.arc(cx, cy, c.size, 0, Math.PI * 2);
            ctx.arc(cx + c.size * 0.6, cy, c.size * 0.8, 0, Math.PI * 2);
            ctx.arc(cx - c.size * 0.6, cy, c.size * 0.8, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // Ground
        const groundGrad = ctx.createLinearGradient(0, h * 0.6, 0, h);
        groundGrad.addColorStop(0, bg.ground);
        groundGrad.addColorStop(1, this.darkenColor(bg.ground, 30));
        ctx.fillStyle = groundGrad;
        ctx.fillRect(0, h * 0.6, w, h * 0.4);
        
        // Ground details (grass/dirt)
        ctx.fillStyle = this.darkenColor(bg.ground, 20);
        for (let i = 0; i < 30; i++) {
            const x = (i * 37) % w;
            const y = h * 0.6 + (i * 23) % (h * 0.4);
            ctx.fillRect(x, y, 4, 2);
        }
        
        // Buildings based on rank
        this.drawBuildings(ctx, w, h, rank);
        
        // Flag pole
        this.drawFlag(ctx, w * 0.2, h * 0.6, rank);
        
        // Particles
        ctx.fillStyle = bg.accent;
        this.particles.forEach(p => {
            const px = (p.x / 1000) * w;
            const py = (p.y / 600) * h;
            ctx.save();
            ctx.globalAlpha = p.opacity;
            ctx.beginPath();
            ctx.arc(px, py, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    },
    
    drawBuildings(ctx, w, h, rank) {
        // Barracks
        ctx.fillStyle = '#3a4a25';
        ctx.fillRect(w * 0.5, h * 0.45, w * 0.25, h * 0.15);
        ctx.fillStyle = '#2a3a15';
        ctx.beginPath();
        ctx.moveTo(w * 0.48, h * 0.45);
        ctx.lineTo(w * 0.625, h * 0.38);
        ctx.lineTo(w * 0.77, h * 0.45);
        ctx.fill();
        // Windows
        ctx.fillStyle = '#f5a623';
        for (let i = 0; i < 3; i++) {
            ctx.fillRect(w * (0.53 + i * 0.07), h * 0.48, w * 0.02, h * 0.03);
        }
        
        // Watchtower (from rank 2)
        if (rank >= 1) {
            ctx.fillStyle = '#4a3a25';
            ctx.fillRect(w * 0.85, h * 0.35, w * 0.05, h * 0.25);
            ctx.fillStyle = '#3a2a15';
            ctx.beginPath();
            ctx.moveTo(w * 0.83, h * 0.35);
            ctx.lineTo(w * 0.875, h * 0.3);
            ctx.lineTo(w * 0.92, h * 0.35);
            ctx.fill();
        }
        
        // Tank/vehicle (from rank 3)
        if (rank >= 2) {
            ctx.fillStyle = '#3a4a25';
            ctx.fillRect(w * 0.1, h * 0.55, w * 0.12, h * 0.05);
            ctx.fillStyle = '#2a3a15';
            ctx.beginPath();
            ctx.arc(w * 0.12, h * 0.6, 6, 0, Math.PI * 2);
            ctx.arc(w * 0.16, h * 0.6, 6, 0, Math.PI * 2);
            ctx.arc(w * 0.2, h * 0.6, 6, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Headquarters building (from rank 4)
        if (rank >= 3) {
            ctx.fillStyle = '#2a3a15';
            ctx.fillRect(w * 0.35, h * 0.4, w * 0.15, h * 0.2);
            ctx.fillStyle = '#1a2a05';
            ctx.fillRect(w * 0.37, h * 0.42, w * 0.04, h * 0.06);
            ctx.fillRect(w * 0.43, h * 0.42, w * 0.04, h * 0.06);
        }
    },
    
    drawFlag(ctx, x, y, rank) {
        // Pole
        ctx.fillStyle = '#888';
        ctx.fillRect(x, y - 80, 3, 80);
        // Flag
        const flagWave = Math.sin(Date.now() * 0.003) * 5;
        ctx.fillStyle = ['#6b8e23', '#5a7a1a', '#3a5a0a', '#2a4a0a', '#1a3a0a', '#0a2a0a'][Math.min(rank, 5)];
        ctx.beginPath();
        ctx.moveTo(x + 3, y - 80);
        ctx.lineTo(x + 33 + flagWave, y - 75);
        ctx.lineTo(x + 33 + flagWave, y - 60);
        ctx.lineTo(x + 3, y - 55);
        ctx.fill();
        // Star on flag
        ctx.fillStyle = '#f5a623';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('★', x + 18, y - 65);
    },
    
    darkenColor(hex, amount) {
        const num = parseInt(hex.slice(1), 16);
        const r = Math.max(0, (num >> 16) - amount);
        const g = Math.max(0, ((num >> 8) & 0x00FF) - amount);
        const b = Math.max(0, (num & 0x0000FF) - amount);
        return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
    },
    
    lightenColor(hex, amount) {
        const num = parseInt(hex.slice(1), 16);
        const r = Math.min(255, (num >> 16) + amount);
        const g = Math.min(255, ((num >> 8) & 0x00FF) + amount);
        const b = Math.min(255, (num & 0x0000FF) + amount);
        return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
    }
};
