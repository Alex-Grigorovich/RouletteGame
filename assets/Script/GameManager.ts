import { _decorator, Component, Label, Button, Node, Tween, tween, Vec3, Color, sys } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {

    @property(Label) balanceLabel: Label = null!;
    @property(Label) betLabel: Label = null!;
    @property(Label) resultLabel: Label = null!;
    @property(Node) wheelNode: Node = null!;
    @property(Button) playButton: Button = null!;
    @property(Button) resetButton: Button = null!;

    // ←←← НОВЫЕ СВОЙСТВА ДЛЯ КНОПОК СТАВОК
    @property(Button) btnPlus10: Button = null!;
    @property(Button) btnPlus50: Button = null!;

    // Кнопки цветов
    @property(Button) btnBeige: Button = null!;
    @property(Button) btnRed: Button = null!;

    private balance: number = 1000;
    private currentBet: number = 100;
    private selectedColor: 'beige' | 'red' = 'beige';

    private isSpinning: boolean = false;

    start() {
        this.updateUI();
        this.highlightSelectedColor();

        // Кнопка Play
        this.playButton.node.on('click', this.onPlayClicked, this);
        this.resetButton.node.on('click', this.resetBet, this);

        // ←←← КНОПКИ +10 и +50
        if (this.btnPlus10) {
            this.btnPlus10.node.on('click', () => this.addBet(10), this);
        }
        if (this.btnPlus50) {
            this.btnPlus50.node.on('click', () => this.addBet(50), this);
        }

        // Скрываем результат при старте
        if (this.resultLabel) {
            this.resultLabel.node.active = false;
        }
    }

    // ====================== Ставки ======================
    addBet(amount: number) {
        if (this.isSpinning) return;

        // Не даём ставку больше баланса
        if (this.currentBet + amount > this.balance) {
            this.currentBet = this.balance;
        } else {
            this.currentBet += amount;
        }

        this.updateUI();
    }

    resetBet() {
        if (this.isSpinning) return;
        this.currentBet = 10;        // можно поставить 0, если хочешь полный сброс
        this.updateUI();
    }

    updateUI() {
        this.balanceLabel.string = `Balance: ${this.balance}`;
        this.betLabel.string = `${this.currentBet}`;
    }



    // ====================== Выбор цвета ======================
    selectColor(color: 'beige' | 'red') {
        if (this.isSpinning) return;
        this.selectedColor = color;
        this.highlightSelectedColor();
    }

    // Подсветка выбранной кнопки цвета (увеличиваем масштаб)
    private highlightSelectedColor() {
        if (this.btnBeige) {
            this.btnBeige.node.scale = this.selectedColor === 'beige' 
                ? new Vec3(1.15, 1.15, 1) 
                : new Vec3(1, 1, 1);
        }
        if (this.btnRed) {
            this.btnRed.node.scale = this.selectedColor === 'red' 
                ? new Vec3(1.15, 1.15, 1) 
                : new Vec3(1, 1, 1);
        }
    }

    // ====================== Игра ======================
    onPlayClicked() {
        if (this.isSpinning || this.currentBet <= 0 || this.currentBet > this.balance) return;

        this.isSpinning = true;
        this.playButton.interactable = false;

        // Списываем ставку сразу
        this.balance -= this.currentBet;
        this.updateUI();

        this.resultLabel.string = "";
        this.spinWheel();
    }

    private spinWheel() {
        const spinTime = 2.8;
        const rotations = 1080 + Math.random() * 720;   // 3+ оборота

        tween(this.wheelNode)
            .to(spinTime, { angle: -rotations }, { easing: 'quartOut' })
            .call(() => this.showResult())
            .start();
    }

    private showResult() {
        const isWin = Math.random() < 0.5;
    
        if (this.resultLabel) {
            this.resultLabel.node.active = true;           // показываем только здесь
    
            if (isWin) {
                const winAmount = this.currentBet * 2;
                this.balance += winAmount;
                this.resultLabel.string = `You win!\n${winAmount}`;
                this.resultLabel.color = new Color(0, 255, 80);
                this.animateWinBalance(winAmount);
            } else {
                this.resultLabel.string = "You lose!";
                this.resultLabel.color = new Color(255, 60, 60);
            }
        }
    
        this.updateUI();
    
        this.scheduleOnce(() => {
            if (this.resultLabel) this.resultLabel.node.active = false;
            this.isSpinning = false;
            this.playButton.interactable = true;
        }, 2.2);
    }

    private animateWinBalance(winAmount: number) {
        const start = this.balance - winAmount;
        tween({ value: start })
            .to(1.6, { value: this.balance }, {
                onUpdate: (target: any) => {
                    this.balanceLabel.string = `Balance: ${Math.floor(target.value)}`;
                }
            })
            .start();
    }

    private playWinAnimation() {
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
        tween(this.resultLabel.node)
            .to(0.1, { position: new Vec3(20, 0) })
            .to(0.1, { position: new Vec3(-20, 0) })
            .to(0.1, { position: new Vec3(15, 0) })
            .to(0.1, { position: new Vec3(0, 0) })
            .start();
    }

    private toggleFullscreen() {
        if (sys.isBrowser && !document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
        }
    }
}