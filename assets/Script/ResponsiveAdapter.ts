import { _decorator, Component, Node, view, Vec3, Widget, director } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('ResponsiveAdapter')
export class ResponsiveAdapter extends Component {

    @property(Node) wheelArea: Node = null!;
    @property(Node) topPanel: Node = null!;
    @property(Node) bottomPanel: Node = null!;
    @property(Node) resultLabel: Node = null!;

    start() {
        if (!this.wheelArea) {
            console.error("❌ WheelArea не назначен в ResponsiveAdapter!");
            return;
        }

        console.log("✅ ResponsiveAdapter запущен");

        // Скрываем результат при старте
        if (this.resultLabel) this.resultLabel.active = false;

        // Подписываемся на изменение размера
        view.on('canvas-resize', this.forceUpdate, this);

        // Принудительно обновляем несколько раз
        this.scheduleOnce(this.forceUpdate, 0.2);
        this.scheduleOnce(this.forceUpdate, 0.5);
        this.scheduleOnce(this.forceUpdate, 1.0);
    }

    private forceUpdate = () => {
        const height = view.getVisibleSize().height;
        console.log(`📏 Высота экрана: ${height}`);

        let scale = 0.78; // нормальный размер

        if (height <= 340) {
            scale = 0.48;      // очень маленькие экраны (320)
        } else if (height <= 390) {
            scale = 0.58;      // ~375
        } else if (height <= 480) {
            scale = 0.68;
        }

        // Применяем масштаб
        this.wheelArea.setScale(new Vec3(scale, scale, 1));

        // Поднимаем колесо чуть выше на маленьких экранах
        const wheelY = height <= 390 ? 45 : 80;
        this.wheelArea.setPosition(0, wheelY, 0);

        // Отступы кнопок
        this.updateBottomPadding(height <= 390);

        console.log(`🔄 Колесо масштабировано до: ${scale.toFixed(2)}`);
    };

    private updateBottomPadding(isSmallScreen: boolean) {
        const widget = this.bottomPanel?.getComponent(Widget);
        if (widget) {
            widget.bottom = isSmallScreen ? 100 : 155;
            widget.updateAlignment();
        }
    }

    onDestroy() {
        view.off('canvas-resize', this.forceUpdate, this);
    }
}