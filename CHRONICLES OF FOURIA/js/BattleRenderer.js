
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
            darkKnight: "Resource/Monsters/Darkナイト.png",
            gargoyle: "Resource/Monsters/gargoyle.png"
        };


       


        // 読み込んだ画像を保存
        this.images = {};

        // 現在の背景
        this.currentBackground = null;


// 味方キャラクターの配置
this.partyPositions = {

    swordsman: {
        x: 70,
        y: 260,
        width: 130,
        height: 160
    },

    mage: {
        x: 210,
        y: 300,
        width: 130,
        height: 160
    },

    priest: {
        x: 70,
        y: 80,
        width: 130,
        height: 160
    },

    archer: {
        x: 210,
        y: 100,
        width: 130,
        height: 160
    }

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

        // 敵画像の読み込み
        Object.entries(this.enemyImages).forEach(([key, path]) => {
            this.loadImage(`enemy_${key}`, path);
        }
      );
    }

          


    /* =========================
   個別画像読み込み
========================= */

loadImage(name, path) {

    const image = new Image();

    image.onload = () => {

        console.log(
            "IMAGE LOADED:",
            name
        );

        // 選択中の背景が読み込まれた場合
        if (this.currentBackground === image) {

            this.drawBackground();
        }

       // 弓兵の画像が読み込まれたら描画
    if (name === "character_archer") {

        this.drawArcher();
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
   敵キャラクター描画
　　========================= */

drawEnemy(enemy) {

    if (!enemy) return;

    // 敵IDに対応する画像を取得
    const image = this.images[`enemy_${enemy.id}`];

    if (!image || !image.complete || image.naturalWidth === 0) {
        console.warn("敵画像が読み込まれていません:", enemy.id);
        return;
    }

    // 敵画像の表示サイズ
    const width = 220;
    const height = 220;

    // 画面右側に表示
    const x = this.width - width - 360;
    const y = this.height - height - 60;

    this.ctx.drawImage(
        image,
        x,
        y,
        width,
        height
    );
}



    // 弓兵の描画
    drawArcher() {

        const image = this.images["character_archer"];

        if (!image || !image.complete || image.naturalWidth === 0) {
            return;
        }

        // 弓兵の配置情報
        const position = this.partyPositions.archer;

        // 最初のアニメーション部分から1コマ取得
       const frameWidth = 60;
　　　　const frameHeight = 154;
　　　　const frameX = 180;
       
        this.ctx.drawImage(
            image,
            frameX, 0,
            frameWidth, frameHeight,

            position.x, position.y,
            80, 150
        );
    }



   

}

