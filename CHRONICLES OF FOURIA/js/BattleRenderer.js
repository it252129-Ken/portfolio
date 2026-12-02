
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

    kinoko: "Resource/Monsters/kinoko.png",
    greenSlime: "Resource/Monsters/Greenスライム.png",

    mummy: "Resource/Monsters/mummy.png",
    golem: "Resource/Monsters/golem.png",

    yeti: "Resource/Monsters/yeti.png",
    brown: "Resource/Monsters/brown.png",

    daemon: "Resource/Monsters/Daemon.png",
    dragon: "Resource/Monsters/dragon.png",
    darkKnight: "Resource/Monsters/Dark ナイト.png",
    gargoyle: "Resource/Monsters/ガーゴイル.png"
};


/* =========================
   色違いモンスター画像
========================= */

this.enemyShinyImages = {

    kinoko: "Resource/Monsters/kinoko2.png",
    greenSlime: "Resource/Monsters/Redスライム.png",

    mummy: "Resource/Monsters/mummy2.png",
    golem: "Resource/Monsters/golem2.png",

    yeti: "Resource/Monsters/yeti2.png",
    brown: "Resource/Monsters/brown2.png",

    daemon: "Resource/Monsters/Daemon2.png",
    dragon: "Resource/Monsters/dragon2.png",
    darkKnight: "Resource/Monsters/Dark 2.png",
    gargoyle: "Resource/Monsters/gargoyle2.png"
};


        // 読み込んだ画像を保存
        this.images = {};

        // 現在の背景
        this.currentBackground = null;


      // 現在表示する敵の一覧
　        this.currentEnemies = [];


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
    const positions = [
        {
            x: this.width - 250,
            y: this.height - height - 60
        },
        {
            x: this.width - 470,
            y: this.height - height - 60
        }
    ];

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

        const position = positions[index];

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

