// Player Character System
class Player {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.facing = 1;
        this.state = 'idle'; // idle, running, pushup, pullup, situp, rope, swim, celebrate, exhausted
        this.stateTime = 0;
        this.animTime = 0;
        this.bobAmount = 0;
        this.scale = 1.5;
        this.targetScale = 1.5;
        this.alpha = 1;
        this.targetX = 0;
        this.targetY = 0;
    }
    
    setState(state) {
        if (this.state !== state) {
            this.state = state;
            this.stateTime = 0;
        }
    }
    
    update(dt) {
        this.animTime += dt;
        this.stateTime += dt;
        
        // Smooth scale transition
        this.scale += (this.targetScale - this.scale) * 0.1;
        
        // Idle breathing
        if (this.state === 'idle') {
            this.bobAmount = Math.sin(this.animTime * 2) * 2;
        } else if (this.state === 'running') {
            this.bobAmount = Math.abs(Math.sin(this.animTime * 12)) * 4;
        } else if (this.state === 'celebrate') {
            this.bobAmount = Math.abs(Math.sin(this.animTime * 8)) * 10;
        } else if (this.state === 'exhausted') {
            this.bobAmount = Math.sin(this.animTime * 1.5) * 1;
        } else {
            this.bobAmount = 0;
        }
        
        // Smooth move to target
        if (Math.abs(this.x - this.targetX) > 1) {
            this.x += (this.targetX - this.x) * 0.1;
            if (this.state === 'idle') this.setState('running');
        } else {
            if (this.state === 'running') this.setState('idle');
        }
    }
    
    draw(ctx, x, y) {
        ctx.save();
        ctx.translate(x, y + this.bobAmount);
        ctx.scale(this.facing * this.scale, this.scale);
        
        const s = this.state;
        const t = this.animTime;
        
        // Draw based on state
        if (s === 'idle' || s === 'celebrate' || s === 'exhausted') {
            this.drawIdle(ctx, t, s);
        } else if (s === 'running') {
            this.drawRunning(ctx, t);
        } else if (s === 'pushup') {
            this.drawPushup(ctx, t);
        } else if (s === 'pullup') {
            this.drawPullup(ctx, t);
        } else if (s === 'situp') {
            this.drawSitup(ctx, t);
        } else if (s === 'rope') {
            this.drawRope(ctx, t);
        } else if (s === 'swim') {
            this.drawSwim(ctx, t);
        }
        
        ctx.restore();
    }
    
    drawBody(ctx, t, pose = {}) {
        // Default body parts
        const headY = pose.headY || -40;
        const bodyAngle = pose.bodyAngle || 0;
        const armBack = pose.armBack || 0;
        const armFront = pose.armFront || 0;
        const legBack = pose.legBack || 0;
        const legFront = pose.legFront || 0;
        
        const rank = Save.state.rank;
        const uniformColor = rank < 2 ? '#6b8e23' : rank < 5 ? '#5a7a1a' : rank < 8 ? '#3a5a0a' : '#2a4a0a';
        const skinColor = '#e8b87a';
        const bootColor = Save.state.shop.boots > 0 ? '#3a2a1a' : '#1a1a1a';
        
        ctx.save();
        ctx.rotate(bodyAngle);
        
        // Back Leg
        ctx.save();
        ctx.translate(-2, 0);
        ctx.rotate(legBack);
        ctx.fillStyle = uniformColor;
        ctx.fillRect(-4, 0, 8, 20);
        ctx.fillStyle = bootColor;
        ctx.fillRect(-5, 16, 10, 8);
        ctx.restore();
        
        // Back Arm
        ctx.save();
        ctx.translate(-6, -25);
        ctx.rotate(armBack);
        ctx.fillStyle = uniformColor;
        ctx.fillRect(-3, 0, 6, 22);
        ctx.fillStyle = skinColor;
        ctx.beginPath();
        ctx.arc(0, 24, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // Body/Torso
        ctx.fillStyle = uniformColor;
        ctx.beginPath();
        ctx.roundRect(-10, -25, 20, 30, 4);
        ctx.fill();
        
        // Belt
        ctx.fillStyle = '#3a2a1a';
        ctx.fillRect(-10, 2, 20, 4);
        ctx.fillStyle = '#f5a623';
        ctx.fillRect(-2, 2, 4, 4);
        
        // Medals for high ranks
        if (rank >= 5) {
            ctx.fillStyle = '#f5a623';
            ctx.fillRect(-7, -20, 3, 6);
            ctx.fillRect(-3, -20, 3, 6);
            ctx.fillRect(1, -20, 3, 6);
        }
        if (rank >= 8) {
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(5, -20, 3, 6);
        }
        
        // Backpack
        if (Save.state.shop.backpack > 0) {
            ctx.fillStyle = '#4a3a2a';
            ctx.beginPath();
            ctx.roundRect(-8, -22, 16, 20, 3);
            ctx.fill();
            ctx.strokeStyle = '#2a1a0a';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
        
        // Front Leg
        ctx.save();
        ctx.translate(2, 0);
        ctx.rotate(legFront);
        ctx.fillStyle = uniformColor;
        ctx.fillRect(-4, 0, 8, 20);
        ctx.fillStyle = bootColor;
        ctx.fillRect(-5, 16, 10, 8);
        ctx.restore();
        
        // Front Arm
        ctx.save();
        ctx.translate(6, -25);
        ctx.rotate(armFront);
        ctx.fillStyle = uniformColor;
        ctx.fillRect(-3, 0, 6, 22);
        // Glove
        ctx.fillStyle = Save.state.shop.gloves > 0 ? '#4a3a2a' : skinColor;
        ctx.beginPath();
        ctx.arc(0, 24, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        
        // Head
        ctx.save();
        ctx.translate(0, headY);
        // Neck
        ctx.fillStyle = skinColor;
        ctx.fillRect(-3, -2, 6, 6);
        // Face
        ctx.beginPath();
        ctx.arc(0, -8, 10, 0, Math.PI * 2);
        ctx.fill();
        // Helmet/Hat
        ctx.fillStyle = '#3a4a25';
        ctx.beginPath();
        ctx.arc(0, -10, 11, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(-12, -10, 24, 3);
        // Helmet stripe for officers
        if (rank >= 7) {
            ctx.fillStyle = '#f5a623';
            ctx.fillRect(-12, -9, 24, 1);
        }
        // Eyes
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        ctx.arc(-3, -7, 1.5, 0, Math.PI * 2);
        ctx.arc(3, -7, 1.5, 0, Math.PI * 2);
        ctx.fill();
        // Mouth
        ctx.strokeStyle = '#1a1a1a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (this.state === 'celebrate') {
            ctx.arc(0, -4, 3, 0, Math.PI);
        } else if (this.state === 'exhausted') {
            ctx.moveTo(-2, -3);
            ctx.lineTo(2, -3);
        } else {
            ctx.moveTo(-2, -4);
            ctx.lineTo(2, -4);
        }
        ctx.stroke();
        ctx.restore();
        
        ctx.restore();
    }
    
    drawIdle(ctx, t, state) {
        this.drawBody(ctx, t, {});
    }
    
    drawRunning(ctx, t) {
        const phase = Math.sin(t * 12);
        this.drawBody(ctx, t, {
            armBack: -phase * 0.8,
            armFront: phase * 0.8,
            legBack: phase * 0.6,
            legFront: -phase * 0.6,
            bodyAngle: -0.1
        });
    }
    
    drawPushup(ctx, t) {
        const phase = Math.sin(t * 6);
        const down = phase < 0;
        ctx.save();
        ctx.translate(0, 10);
        ctx.rotate(-Math.PI / 2);
        this.drawBody(ctx, t, {
            bodyAngle: down ? 0.3 : 0,
            armBack: down ? -0.5 : 0,
            armFront: down ? -0.5 : 0,
            headY: down ? -35 : -40
        });
        ctx.restore();
    }
    
    drawPullup(ctx, t) {
        const phase = Math.sin(t * 4);
        const up = phase > 0;
        ctx.save();
        ctx.translate(0, up ? -20 : 0);
        this.drawBody(ctx, t, {
            armBack: -2.5,
            armFront: 2.5,
            headY: up ? -45 : -40,
            legBack: -0.3,
            legFront: 0.3
        });
        ctx.restore();
    }
    
    drawSitup(ctx, t) {
        const phase = Math.sin(t * 5);
        const up = phase > 0;
        this.drawBody(ctx, t, {
            bodyAngle: up ? -0.6 : 0,
            headY: up ? -50 : -40,
            armBack: up ? -1.5 : 0,
            armFront: up ? 1.5 : 0
        });
    }
    
    drawRope(ctx, t) {
        const phase = Math.sin(t * 8);
        this.drawBody(ctx, t, {
            armBack: -2.8 + phase * 0.3,
            armFront: 2.8 - phase * 0.3,
            headY: -42,
            legBack: -0.5,
            legFront: 0.5
        });
    }
    
    drawSwim(ctx, t) {
        const phase = Math.sin(t * 4);
        ctx.save();
        ctx.rotate(Math.PI / 2.5);
        this.drawBody(ctx, t, {
            armBack: phase * 1.5,
            armFront: -phase * 1.5,
            legBack: -phase * 0.8,
            legFront: phase * 0.8,
            headY: -42
        });
        ctx.restore();
    }
          }
