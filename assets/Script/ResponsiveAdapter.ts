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
        console.error("WheelArea не назначен в ResponsiveAdapter!");
        return;
    }

    console.log("ResponsiveAdapter запущен");

    if (this.resultLabel) this.resultLabel.active = false;

    view.on('canvas-resize', this.forceUpdate, this);

    this.scheduleOnce(this.forceUpdate, 0.2);
    this.scheduleOnce(this.forceUpdate, 0.5);
    this.scheduleOnce(this.forceUpdate, 1.0);
}

private forceUpdate = () => {
    const height = view.getVisibleSize().height;
    console.log(`Высота экрана: ${height}`);

    let scale = 0.78;

    if (height <= 340) {
        scale = 0.48;
    } else if (height <= 390) {
        scale = 0.58;
    } else if (height <= 480) {
        scale = 0.68;
    }

    this.wheelArea.setScale(new Vec3(scale, scale, 1));

    const wheelY = height <= 390 ? 45 : 80;
    this.wheelArea.setPosition(0, wheelY, 0);

    this.updateBottomPadding(height <= 390);

    console.log(`Колесо масштабировано до: ${scale.toFixed(2)}`);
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