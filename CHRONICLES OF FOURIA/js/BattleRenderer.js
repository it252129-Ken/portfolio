
/* =========================
   CHRONICLES OF FOURIA
   戦闘画面描画クラス
========================= */

export default class BattleRenderer {

    constructor() {

        // Canvas取得
        this.canvas = document.getElementById(
           "battle-canvas"
        );

        // Canvas描画コンテキスト
        this.ctx = this.canvas.getContext("2d");

        // Canvasサイズ
        this.width = this.canvas.width;
        this.height = this.canvas.height;


        /* =========================
           背景画像
        ========================= */

        this.backgrounds = {

            grassland:
                "Resource/Maps/Battle背景.png",

            volcano:
                "Resource/Maps/Battle背景2.png",

            snow:
                "Resource/Maps/Battle背景3.png",

            castle:
                "Resource/Maps/Battle背景4.png"
        };


        /* =========================
           キャラクター画像
        ========================= */

        this.characterImages = {

            swordsman:
                "Resource/Characters/勇者.png",

            mage:
                "Resource/Characters/魔法使い.png",

            priest:
                "Resource/Characters/僧侶.png",

            archer:
                "Resource/Characters/弓兵.png"
        };


// 敵キャラクター画像
      

this.enemyImages = {

    // 既存モンスター
    kinoko: "Resource/Monsters/kinoko.png",
    greenSlime: "Resource/Monsters/Greenスライム.png",
    mummy: "Resource/Monsters/mummy.png",
    golem: "Resource/Monsters/golem.png",
    yeti: "Resource/Monsters/yeti.png",
    brown: "Resource/Monsters/brown.png",
    daemon: "Resource/Monsters/Daemon.png",
    dragon: "Resource/Monsters/dragon.png",
    darkKnight: "Resource/Monsters/Darkナイト.png",
    gargoyle: "Resource/Monsters/gargoyle.png",

    // 緑の平原
    hana: "Resource/Monsters/hana.png",
    treant: "Resource/Monsters/treant.png",
    troll: "Resource/Monsters/troll.png",

    // 灼熱の火山
    zombie: "Resource/Monsters/zombie.png",
    skeleton: "Resource/Monsters/skeleton.png",

    // 氷結の雪山
    kaeru: "Resource/Monsters/kaeru .png",
    crystalDragon: "Resource/Monsters/CrystalDoragon.png",
    lamia: "Resource/Monsters/lamia.png",

    // 暗黒の古城
    shinigami: "Resource/Monsters/shinigami.png",
    medusa: "Resource/Monsters/medusa.png",
    mimic: "Resource/Monsters/mimic.png",

    // ボスモンスター
    grassdragon: "Resource/Monsters/Grassdragon.png",
    ruinsMaster: "Resource/Monsters/ruinsMaster.png",
    whiteGhost: "Resource/Monsters/whiteGhost.png",
    dios: "Resource/Monsters/dios.png"
};



/* =========================
   色違いモンスター画像
========================= */

this.enemyShinyImages = {

    // 既存モンスター
    kinoko: "Resource/Monsters/kinoko2.png",
    greenSlime: "Resource/Monsters/Redスライム.png",
    mummy: "Resource/Monsters/mummy2.png",
    golem: "Resource/Monsters/golem2.png",
    yeti: "Resource/Monsters/yeti2.png",
    brown: "Resource/Monsters/brown2.png",
    daemon: "Resource/Monsters/Daemon2.png",
    dragon: "Resource/Monsters/dragon2.png",
    darkKnight: "Resource/Monsters/Darkナイト2.png",
    gargoyle: "Resource/Monsters/gargoyle2.png",

    // 緑の平原
    hana: "Resource/Monsters/hana2.png",
    treant: "Resource/Monsters/treant2.png",
    troll: "Resource/Monsters/troll2.png",

    // 灼熱の火山
    zombie: "Resource/Monsters/zombie2.png",
    skeleton: "Resource/Monsters/skeleton1.png",

    // 氷結の雪山
    kaeru: "Resource/Monsters/kaeru2.png",
    crystalDragon: "Resource/Monsters/CrystalDoragon2.png",
    lamia: "Resource/Monsters/lamia2.png",

    // 暗黒の古城
    shinigami: "Resource/Monsters/shinigami2.png",
    medusa: "Resource/Monsters/medusa2.png",
    mimic: "Resource/Monsters/mimic2.png"
};



        // 読み込んだ画像を保存
        this.images = {};

        // 現在の背景
        this.currentBackground = null;


      // 現在表示する敵の一覧
　        this.currentEnemies = [];

       // ボス登場演出の管理
       this.bossEntrance = {
        active: false,
        enemyId: null,
        startTime: 0,
        duration: 2000
    };


        // 画像読み込み
        this.loadImages();
    }


    /* =========================
       画像読み込み
    ========================= */

    loadImages() {

        // 背景画像読み込み
        Object.entries(this.backgrounds).forEach(
            ([key, path]) => {

                this.loadImage(
                    `background_${key}`,
                    path
                );
            }
        );


        // キャラクター画像読み込み
        Object.entries(this.characterImages).forEach(
            ([key, path]) => {

                this.loadImage(
                    `character_${key}`,
                    path
                );
            }
        );

       
// 通常の敵画像を読み込み
Object.entries(this.enemyImages).forEach(([key, path]) => {

    this.loadImage(`enemy_${key}`, path);

});

// 色違いの敵画像を読み込み
Object.entries(this.enemyShinyImages).forEach(([key, path]) => {

    this.loadImage(`enemy_${key}_shiny`, path);

});

    }

  loadImage(name, path) {

    const image = new Image();

    image.onload = () => {

        console.log("IMAGE LOADED:", name);

        // 背景画像が読み込まれた場合
        if (this.currentBackground === image) {
            this.drawBackground();
        }

      // 敵画像が読み込まれた場合
if (name.startsWith("enemy_")) {

    const isCurrentEnemy = this.currentEnemies.some(
    enemy =>
        name === `enemy_${enemy.id}` ||
        name === `enemy_${enemy.id}_shiny`
);

    if (isCurrentEnemy) {
        this.drawEnemies(this.currentEnemies);
    }
　}
};

    image.onerror = () => {

        console.error(
            "IMAGE LOAD FAILED:",
            path
        );
    };

    image.src = path;

    this.images[name] = image;
}


    /* =========================
       背景切り替え
    ========================= */

    setBackground(mapId) {

        const background =
            this.images[`background_${mapId}`];

        if (!background || !background.complete) {

            console.warn(
                "背景画像がまだ読み込まれていません:",
                mapId
            );

            return false;
        }

        this.currentBackground = background;

        this.drawBackground();

        return true;
    }


   /* =========================
   背景描画
========================= */

drawBackground() {

    if (!this.currentBackground) {
        return;
    }

    if (
        !this.currentBackground.complete ||
        this.currentBackground.naturalWidth === 0
    ) {
        return;
    }

    this.ctx.drawImage(
        this.currentBackground,
        0,
        0,
        this.width,
        this.height
    );
}


    /* =========================
       Canvasクリア
    ========================= */

    clear() {

        this.ctx.clearRect(
            0,
            0,
            this.width,
            this.height
        );
    }


   // ボス登場演出を開始
startBossEntrance(enemy) {

    // グラスドラゴン以外は対象外
    if (!enemy || enemy.id !== "grassdragon") {
        return false;
    }

    // 登場演出の情報を設定
    this.currentEnemies = [enemy];

    this.bossEntrance.active = true;
    this.bossEntrance.enemyId = enemy.id;
    this.bossEntrance.startTime = performance.now();

    // アニメーション開始
    this.drawBossEntranceFrame();

    return true;
}

   // ホワイトゴーストの登場演出を開始
startGhostEntrance(enemy) {

    // ホワイトゴースト以外は対象外
    if (!enemy || enemy.id !== "whiteGhost") {
        return false;
    }

    // 登場演出の情報を設定
    this.currentEnemies = [enemy];

    this.bossEntrance.active = true;
    this.bossEntrance.enemyId = enemy.id;
    this.bossEntrance.startTime = performance.now();

    // アニメーション開始
    this.drawGhostEntranceFrame();

    return true;
}

   // ホワイトゴーストの登場アニメーション
drawGhostEntranceFrame() {

    const animation = this.bossEntrance;

    // 演出が終了していたら何もしない
    if (!animation.active) {
        return;
    }

    const image = this.images["enemy_whiteGhost"];

    // 画像がまだ読み込まれていない場合
    if (!image || !image.complete || image.naturalWidth === 0) {
        requestAnimationFrame(() => {
            this.drawGhostEntranceFrame();
        });
        return;
    }

    // アニメーションの経過時間
    const elapsed = performance.now() - animation.startTime;

    // 0～1の進行度
    const progress = Math.min(
        elapsed / animation.duration,
        1
    );

    // 徐々に透明度を上げる
    const opacity = progress;

    // 敵画像のサイズ
    const width = 180;
    const height = 180;

    // 画面中央の位置
    const x = (this.width - width) / 2;
    const y = this.height - height - 90;

   // Canvasを一度クリア
   this.clear();

    // 背景を描画
    this.drawBackground();

    // 透明度を設定してゴーストを描画
    this.ctx.save();

    this.ctx.globalAlpha = opacity;

    this.ctx.drawImage(
        image,
        x,
        y,
        width,
        height
    );

    this.ctx.restore();

    // 演出が終わっていなければ次のフレームへ
    if (progress < 1) {

        requestAnimationFrame(() => {
            this.drawGhostEntranceFrame();
        });

    } else {

        // 登場演出終了
        animation.active = false;

        // 通常の敵描画に戻す
        this.drawEnemies(this.currentEnemies);

       // 魔王ディオスの登場メッセージを表示
       if (this.gameManager) {
       this.gameManager.uiManager.showMessage(
        "魔王ディオスが現れた！"
        );
      }
    }
}


   
// 遺跡の主の登場演出を開始
startDesertEntrance(enemy) {

    // 遺跡の主以外は対象外
    if (!enemy || enemy.id !== "ruinsMaster") {
        return false;
    }

    // 現在の敵一覧を保存
    this.currentEnemies = [enemy];

    // 登場演出の情報を設定
    this.bossEntrance.active = true;
    this.bossEntrance.enemyId = enemy.id;
    this.bossEntrance.startTime = performance.now();
    this.bossEntrance.duration = 2000;

    // アニメーション開始
    this.drawDesertEntranceFrame();

    return true;
}


// 遺跡の主の砂嵐登場アニメーション
drawDesertEntranceFrame() {

    const animation = this.bossEntrance;

    if (!animation.active) {
        return;
    }

    const image = this.images["enemy_ruinsMaster"];

    // 画像がまだ読み込まれていない場合
    if (!image || !image.complete || image.naturalWidth === 0) {
        requestAnimationFrame(() => {
            this.drawDesertEntranceFrame();
        });
        return;
    }

    // 経過時間
    const elapsed = performance.now() - animation.startTime;

    // 進行度
    const progress = Math.min(
        elapsed / animation.duration,
        1
    );

    // なめらかな変化
    const easeOut = 1 - Math.pow(1 - progress, 3);

    // Canvasをクリア
    this.clear();

    // 背景描画
    this.drawBackground();

    // 砂嵐の描画
    const centerX = this.width / 2;
    const centerY = this.height - 170;

    for (let i = 0; i < 45; i++) {

        // 砂粒の回転
        const angle =
            i * 0.7 + elapsed * 0.006;

        // 砂粒が徐々に中央へ集まる
        const radius =
            35 + (i % 10) * 13 + (1 - progress) * 90;

        const x =
            centerX + Math.cos(angle) * radius;

        const y =
            centerY + Math.sin(angle) * radius * 0.65;

        // 砂粒の大きさ
        const size = 2 + (i % 4);

        this.ctx.fillStyle =
            "rgba(225, 174, 76, 0.85)";

        this.ctx.beginPath();

        this.ctx.arc(
            x,
            y,
            size,
            0,
            Math.PI * 2
        );

        this.ctx.fill();
    }

    // ボスの大きさ
    const width = 180 * (0.75 + easeOut * 0.25);
    const height = 180 * (0.75 + easeOut * 0.25);

    // 中央に表示
    const x = (this.width - width) / 2;
    const y = this.height - height - 90;

    // 徐々に姿を現す
    this.ctx.save();

    this.ctx.globalAlpha = Math.min(
        progress * 1.5,
        1
    );

    this.ctx.drawImage(
        image,
        x,
        y,
        width,
        height
    );

    this.ctx.restore();

    // 次のフレーム
    if (progress < 1) {

        requestAnimationFrame(() => {
            this.drawDesertEntranceFrame();
        });

    } else {

        // 登場演出終了
        animation.active = false;

        // 通常の敵描画に戻す
        this.drawEnemies(this.currentEnemies);
    }
}


   // ボスが上から降りてくるアニメーション
drawBossEntranceFrame() {

    const animation = this.bossEntrance;

    // 演出が終了していたら何もしない
    if (!animation.active) {
        return;
    }

    const image = this.images["enemy_grassdragon"];

    // 画像がまだ読み込まれていない場合
    if (!image || !image.complete || image.naturalWidth === 0) {
        requestAnimationFrame(() => {
            this.drawBossEntranceFrame();
        });
        return;
    }

    // アニメーションの経過時間
    const elapsed = performance.now() - animation.startTime;

    // 0～1の進行度
    const progress = Math.min(
        elapsed / animation.duration,
        1
    );

    // 最初は速く、最後はゆっくり降りる
    const easeOut = 1 - Math.pow(1 - progress, 3);

    // 敵画像のサイズ
    const width = 180;
    const height = 180;

    // 画面中央のX座標
    const x = (this.width - width) / 2;

    // 降下開始位置と終了位置
    const startY = -height;
    const endY = this.height - height - 90;

    // 現在のY座標
    const y = startY + (endY - startY) * easeOut;

   // Canvasを一度クリア
   this.clear();

    // 背景を描画
    this.drawBackground();

    // グラスドラゴンを描画
    this.ctx.drawImage(
        image,
        x,
        y,
        width,
        height
    );

    // 演出が終わっていなければ次のフレームへ
    if (progress < 1) {

        requestAnimationFrame(() => {
            this.drawBossEntranceFrame();
        });

    } else {

        // 登場演出終了
        animation.active = false;

        // 通常の敵描画に戻す
        this.drawEnemies(this.currentEnemies);
    }
}


   // 魔王ディオスの登場演出を開始
startDiosEntrance(enemy) {

    // 魔王ディオス以外は対象外
    if (!enemy || enemy.id !== "dios") {
        return false;
    }

    // 現在の敵一覧を保存
    this.currentEnemies = [enemy];

    // 登場演出の情報を設定
    this.bossEntrance.active = true;
    this.bossEntrance.enemyId = enemy.id;
    this.bossEntrance.startTime = performance.now();
    this.bossEntrance.duration = 3000;

    // アニメーション開始
    this.drawDiosEntranceFrame();

    return true;
}



   
// 魔王ディオスの登場アニメーション
drawDiosEntranceFrame() {

    const animation = this.bossEntrance;

    // 演出が終了していたら何もしない
    if (!animation.active) {
        return;
    }

    const image = this.images["enemy_dios"];

    // 画像がまだ読み込まれていない場合
    if (!image || !image.complete || image.naturalWidth === 0) {
        requestAnimationFrame(() => {
            this.drawDiosEntranceFrame();
        });
        return;
    }

    // アニメーションの経過時間
    const elapsed = performance.now() - animation.startTime;

    // 0～1の進行度
    const progress = Math.min(
        elapsed / animation.duration,
        1
    );

    // ゆっくり降りてくる動き
    const easeOut = 1 - Math.pow(1 - progress, 3);

    // 敵画像のサイズ
    const width = 180;
    const height = 180;

    // 画面中央のX座標
    const x = (this.width - width) / 2;

    // 降下開始位置と終了位置
    const startY = -height;
    const endY = this.height - height - 90;

    // 現在のY座標
    const y = startY + (endY - startY) * easeOut;

    // Canvasをクリア
    this.clear();

    // 背景を描画
    this.drawBackground();

    // 画面を薄暗くする
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    this.ctx.fillRect(
        0,
        0,
        this.width,
        this.height
    );

    // 魔王ディオスを描画
    this.ctx.drawImage(
        image,
        x,
        y,
        width,
        height
    );

    // 演出が終わっていなければ次のフレームへ
    if (progress < 1) {

        requestAnimationFrame(() => {
            this.drawDiosEntranceFrame();
        });

    } else {

        // 登場演出終了
        animation.active = false;

        // 通常の敵描画に戻す
        this.drawEnemies(this.currentEnemies);

       // 魔王ディオスの登場メッセージを表示
       if (this.onDiosEntranceComplete) {
       this.onDiosEntranceComplete();
      }
    }
}



/* =========================
   敵キャラクター複数描画
========================= */

drawEnemies(enemies) {

    if (!enemies || enemies.length === 0) return;

    // 現在の敵一覧を保存
    this.currentEnemies = enemies;

    // 背景を描画
    this.drawBackground();

    const width = 180;
    const height = 180;

    
// 敵の表示位置
let positions;

// 敵が3体の場合
if (enemies.length >= 3) {

    positions = [
        {
            x: this.width - 775,
            y: this.height - height - 90
        },
        {
            x: this.width - 525,
            y: this.height - height - 90
        },
        {
            x: this.width - 275,
            y: this.height - height - 90
        }
    ];

} else {

    // 敵が2体の場合は従来の位置
    positions = [
        {
            x: this.width - 650,
            y: this.height - height - 90
        },
        {
            x: this.width - 400,
            y: this.height - height - 90
        }
    ];
}


    enemies.forEach((enemy, index) => {

       // 倒された敵は描画されない
       if (!enemy.isAlive()) return;

       // 色違いかどうかで画像を切り替える
const imageKey = enemy.isShiny
    ? `enemy_${enemy.id}_shiny`
    : `enemy_${enemy.id}`;

const image = this.images[imageKey];

        if (
            !image ||
            !image.complete ||
            image.naturalWidth === 0
        ) {
            console.warn("敵画像を読み込み中です:", enemy.id);
            return;
        }

        // ボスが1体の場合は中央に表示
const position = enemies.length === 1
    ? {
        x: (this.width - width) / 2,
        y: this.height - height - 90
    }
    : positions[index];

        if (!position) return;

        this.ctx.drawImage(
            image,
            position.x,
            position.y,
            width,
            height
        );
    });
}
   

}

