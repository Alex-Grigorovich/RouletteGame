import { _decorator, Component, Label, Button, Node, tween, Vec3, Color, sys, AudioClip, AudioSource } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {
@property(Label) balanceLabel: Label = null!;
@property(Label) betLabel: Label = null!;
@property(Label) resultLabel: Label = null!;
@property(Node) wheelNode: Node = null!;
@property(Button) playButton: Button = null!;
@property(Button) resetButton: Button = null!;
@property(Button) btnPlus10: Button = null!;
@property(Button) btnPlus50: Button = null!;
@property(Button) btnBeige: Button = null!;
@property(Button) btnRed: Button = null!;
@property(Node) circleCheckBeige: Node = null!;
@property(Node) circleCheckRed: Node = null!;

@property(AudioClip) bgmClip: AudioClip = null!;
@property(AudioClip) winClip: AudioClip = null!;
@property(AudioClip) loseClip: AudioClip = null!;
@property(AudioClip) spinClip: AudioClip = null!;
@property(AudioClip) clickClip: AudioClip = null!;

private audioSource: AudioSource = null!;
private bgmSource: AudioSource = null!;

private balance: number = 1000;
private currentBet: number = 10;
private selectedColor: 'beige' | 'red' | null = null;
private isSpinning: boolean = false;

start() {
    this.updateUI();
    this.initAudio();
    
    if (this.circleCheckBeige) this.circleCheckBeige.active = false;
    if (this.circleCheckRed) this.circleCheckRed.active = false;
    
    if (this.resultLabel) {
        this.resultLabel.node.active = true;
        this.resultLabel.string = "Choose color";
        this.resultLabel.color = new Color(255, 255, 255);
    }

    if (this.playButton) this.playButton.node.on('click', this.onPlayClicked, this);
    if (this.resetButton) this.resetButton.node.on('click', this.resetBet, this);

    if (this.btnPlus10) {
        this.btnPlus10.node.on('click', () => {
            this.playClickSound();
            this.addBet(10);
        }, this);
    }
    if (this.btnPlus50) {
        this.btnPlus50.node.on('click', () => {
            this.playClickSound();
            this.addBet(50);
        }, this);
    }

    if (this.btnBeige) {
        this.btnBeige.node.on('click', () => {
            this.playClickSound();
            this.selectColor('beige');
        }, this);
    }
    if (this.btnRed) {
        this.btnRed.node.on('click', () => {
            this.playClickSound();
            this.selectColor('red');
        }, this);
    }
}

private initAudio() {
    this.audioSource = this.addComponent(AudioSource);
    
    const bgmNode = new Node('BGM');
    bgmNode.setParent(this.node);
    this.bgmSource = bgmNode.addComponent(AudioSource);
    this.bgmSource.loop = true;
    this.bgmSource.volume = 0.3;
    
    if (this.bgmClip) {
        this.bgmSource.clip = this.bgmClip;
        this.bgmSource.play();
    }
}

private playSound(clip: AudioClip) {
    if (clip && this.audioSource) {
        this.audioSource.playOneShot(clip);
    }
}

private playClickSound() {
    this.playSound(this.clickClip);
}

private playWinSound() {
    this.playSound(this.winClip);
}

private playLoseSound() {
    this.playSound(this.loseClip);
}

private playSpinSound() {
    this.playSound(this.spinClip);
}

addBet(amount: number) {
    if (this.isSpinning) return;
    if (this.currentBet + amount > this.balance) {
        this.currentBet = this.balance;
    } else {
        this.currentBet += amount;
    }
    this.updateUI();
}

resetBet() {
    if (this.isSpinning) return;
    this.currentBet = 10; 
    this.updateUI();
}

updateUI() {
    if (this.balanceLabel) this.balanceLabel.string = `${this.balance}`;
    if (this.betLabel) this.betLabel.string = `${this.currentBet}`;
}

selectColor(color: 'beige' | 'red') {
    if (this.isSpinning) return;
    this.selectedColor = color;
    this.highlightSelectedColor();
    
    if (this.resultLabel) {
        this.resultLabel.node.active = false;
    }
}

private highlightSelectedColor() {
    if (this.btnBeige) {
        this.btnBeige.node.scale = this.selectedColor === 'beige' 
            ? new Vec3(1.15, 1.15, 1) 
            : new Vec3(1, 1, 1);
    }
    if (this.circleCheckBeige) {
        this.circleCheckBeige.active = (this.selectedColor === 'beige');
    }

    if (this.btnRed) {
        this.btnRed.node.scale = this.selectedColor === 'red' 
            ? new Vec3(1.15, 1.15, 1) 
            : new Vec3(1, 1, 1);
    }
    if (this.circleCheckRed) {
        this.circleCheckRed.active = (this.selectedColor === 'red');
    }
}

onPlayClicked() {
    if (this.isSpinning || this.currentBet <= 0 || this.currentBet > this.balance || !this.selectedColor) {
        if (!this.selectedColor) {
            console.log("Выберите цвет!"); 
        }
        return;
    }

    this.isSpinning = true;
    if (this.playButton) this.playButton.interactable = false;

    this.balance -= this.currentBet;
    this.updateUI();

    if (this.resultLabel) this.resultLabel.string = "    ";
    
    this.playSpinSound();
    this.spinWheel();
}

private spinWheel() {
    const spinTime = 3.0;
    const randomRotations = 1800 + Math.random() * 1800; 
    const finalAngle = this.wheelNode.angle - randomRotations;

    tween(this.wheelNode)
        .to(spinTime, { angle: finalAngle }, { easing: 'quartOut' })
        .call(() => this.showResult(finalAngle))
        .start();
}

private showResult(finalAngle: number) {
    let normalizedAngle = Math.abs(finalAngle % 360);
    
    let resultColor: 'red' | 'beige';
    
    const isRed = 
        (normalizedAngle >= 0 && normalizedAngle <= 22.5) ||
        (normalizedAngle >= 67.5 && normalizedAngle <= 112.5) ||
        (normalizedAngle >= 157.5 && normalizedAngle <= 202.5) ||
        (normalizedAngle >= 247.5 && normalizedAngle <= 292.5) ||
        (normalizedAngle >= 337.5 && normalizedAngle <= 360);

    resultColor = isRed ? 'red' : 'beige';
    
    const playerWon = (resultColor === this.selectedColor);

    if (this.resultLabel) {
        this.resultLabel.node.active = true;

        if (playerWon) {
            const winAmount = this.currentBet * 2;
            this.balance += winAmount;
            
            this.resultLabel.string = `YOU WIN!\n+${winAmount}`;
            this.resultLabel.color = new Color(0, 255, 80);
            
            this.playWinSound();
            this.animateWinBalance(winAmount);
            this.playWinAnimation();
        } else {
            this.resultLabel.string = `YOU LOSE!\n-${this.currentBet}`;
            this.resultLabel.color = new Color(255, 60, 60);
            
            this.playLoseSound();
            this.playLoseAnimation();
        }
    }

    this.updateUI();

    this.scheduleOnce(() => {
        if (this.resultLabel) this.resultLabel.node.active = false;
        this.isSpinning = false;
        if (this.playButton) this.playButton.interactable = true;
    }, 2.5);
}

private animateWinBalance(winAmount: number) {
    const startBalance = this.balance - winAmount;
    tween({ value: startBalance })
        .to(1.6, { value: this.balance }, {
            onUpdate: (target: any) => {
                if (this.balanceLabel) {
                    this.balanceLabel.string = `${Math.floor(target.value)}`;
                }
            },
            onComplete: () => {
                this.updateUI();
            }
        })
        .start();
}

private playWinAnimation() {
    if (!this.resultLabel) return;
    tween(this.resultLabel.node)
        .sequence(
            tween().to(0.12, { scale: new Vec3(1.45, 1.45, 1) }),
            tween().to(0.18, { scale: new Vec3(0.95, 0.95, 1) }),
            tween().to(0.12, { scale: new Vec3(1.2, 1.2, 1) }),
            tween().to(0.15, { scale: new Vec3(1, 1, 1) })
        )
        .start();
}

private playLoseAnimation() {
    if (!this.resultLabel) return;
    tween(this.resultLabel.node)
        .to(0.1, { position: new Vec3(20, 0) })
        .to(0.1, { position: new Vec3(-20, 0) })
        .to(0.1, { position: new Vec3(15, 0) })
        .to(0.1, { position: new Vec3(0, 0) })
        .start();
}
}