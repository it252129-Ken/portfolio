
/* =========================
   CHRONICLES OF FOURIA
   ゲーム管理クラス
========================= */

// 各種クラス
import Player from "./Player.js";
import Enemy from "./Enemy.js";
import BattleSystem from "./BattleSystem.js";
import SkillSystem from "./SkillSystem.js";
import MapManager from "./MapManager.js";
import UIManager from "./UIManager.js";
import BattleRenderer from "./BattleRenderer.js";
import AudioManager from "./AudioManager.js";
import ShopManager from "./ShopManager.js";
import MonsterBookManager from "./MonsterBookManager.js";


export default class GameManager {

    constructor() {

        // ゲームの状態
        this.gameState = "title";

        // プレイヤー管理
        this.player = new Player();

       // ショップ管理
       this.shopManager = new ShopManager(this.player);

       // モンスター図鑑管理
       this.monsterBookManager = new MonsterBookManager();

        // マップ管理
        this.mapManager = new MapManager();

        // UI管理
        this.uiManager = new UIManager();

       // 音楽管理
       this.audioManager = new AudioManager();

       // 戦闘画面描画管理
       this.battleRenderer = new BattleRenderer();

        // スキル管理
        this.skillSystem = new SkillSystem(this.audioManager);

        // 戦闘管理
        this.battleSystem = null;

       // 現在の敵一覧
       this.currentEnemies = [];

        // 戦闘結果
        this.battleResult = null;

       // コースごとの通常戦闘勝利回数
this.bossDefeatCounts = {
    grassland: 0,
    volcano: 0,
    snow: 0,
    castle: 0
};

       
// ボス専用データ
this.bossData = {

    grassland: {
        id: "grassdragon",
        name: "グラスドラゴン",
        hp: 800,
        attack: 45,
        defense: 20,
        exp: 500,
        gold: 300
    },

    volcano: {
        id: "ruinsMaster",
        name: "遺跡の主",
        hp: 1400,
        attack: 55,
        defense: 25,
        exp: 700,
        gold: 450
    },

    snow: {
        id: "whiteGhost",
        name: "ホワイトゴースト",
        hp: 1600,
        attack: 65,
        defense: 30,
        exp: 900,
        gold: 600
    },

    castle: {
        id: "dios",
        name: "魔王ディオス",
        hp: 1800,
        attack: 80,
        defense: 35,
        exp: 1500,
        gold: 1000
    }

};

    }


    /* =========================
       ゲーム開始
    ========================= */

    startGame() {

         this.audioManager.playBGM("title");


        this.gameState = "map";

        this.uiManager.showMapScreen();
    }

/* =========================
   ショップを開く
========================= */

openShop() {

    if (this.gameState !== "map") {
        return false;
    }

    this.gameState = "shop";

    this.uiManager.showShopScreen();

    return true;
}


   /* =========================
   モンスター図鑑を開く
========================= */

openMonsterBook() {

    if (this.gameState !== "map") {
        return false;
    }

    this.gameState = "monsterBook";

   // モンスター図鑑一覧を表示
    this.uiManager.renderMonsterBook(
        this.monsterBookManager
    );

    // 図鑑画面を開く
    this.uiManager.showMonsterBookScreen();
   
    return true;
}


/* =========================
   モンスター図鑑を閉じる
========================= */

closeMonsterBook() {

    if (this.gameState !== "monsterBook") {
        return false;
    }

    this.gameState = "map";

    this.uiManager.showMapScreen();

    return true;
}


/* =========================
   ショップを閉じる
========================= */

closeShop() {

    if (this.gameState !== "shop") {
        return false;
    }

    this.gameState = "map";

    this.uiManager.showMapScreen();

    return true;
}


     /* =========================
       ショップで商品を購入
    ========================= */

    buyShopItem(itemId) {

        if (this.gameState !== "shop") {
            return false;
        }

        // 商品を購入
        const result = this.shopManager.buyItem(itemId);

        // ショップ画面を更新
        this.uiManager.updateShop(
            this.player,
            this.shopManager.getItems(),
            result.message
        );

        return result;
    }

    /* =========================
       マップ選択
    ========================= */

    selectMap(mapId) {

        if (this.gameState !== "map") {
            return false;
        }

        const success = this.mapManager.selectMap(mapId);

        if (!success) {
            return false;
        }

       

        return true;
    }


 
/* =========================
   コース移動演出開始
========================= */

startBattle() {

    const map = this.mapManager.getCurrentMap();

    if (!map) return false;

    if (
        this.gameState !== "map" &&
        this.gameState !== "result"
    ) {
        return false;
    }

    // 移動演出中にする
    this.gameState = "travel";

    // コース開始効果音
    this.audioManager.playSE("stageSelect");

    // 移動画面を表示
    this.uiManager.showTravelScreen(map.id);
   
 // 歩く音をループ再生
this.audioManager.playWalkSE();

    // 5秒後に「！」を表示
    setTimeout(() => {

        if (this.gameState !== "travel") return;

        this.uiManager.showTravelAlert();

       // 驚きの効果音
       this.audioManager.playSE("surprise");

        // 「！」表示後、0.7秒待って戦闘開始
        setTimeout(() => {

            if (this.gameState !== "travel") return;

            this.beginBattle();

        }, 700);

    }, 5000);

    return true;
}


/* =========================
   実際の戦闘開始
========================= */

beginBattle() {

    const map = this.mapManager.getCurrentMap();

    if (!map) return false;

    if (this.gameState !== "travel") {
        return false;
    }

    // プレイヤーを全回復
    this.player.fullRecover();

    // 通常戦闘の勝利回数が5回以上ならボス出現
    const isBossEncounter =
        this.bossDefeatCounts[map.id] >= 5;

    if (isBossEncounter) {

        const boss = this.bossData[map.id];

        if (!boss) {
            console.error("ボスデータがありません:", map.id);
            return false;
        }

        const bossEnemy = new Enemy(
            boss.id,
            boss.name,
            boss.hp,
            0,
            boss.attack,
            boss.defense,
            boss.exp,
            boss.gold
        );

        bossEnemy.isBoss = true;

        this.currentEnemies = [bossEnemy];

        console.log(`BOSS ENCOUNTER! ${boss.name}`);

    } else {

        // 通常モンスターを2体生成
        this.currentEnemies = this.createEnemies(map.id);

        if (this.currentEnemies.length !== 2) {
            console.error("敵を2体生成できませんでした");
            return false;
        }
    }

    // 戦闘システムを作成
    this.battleSystem = new BattleSystem(
        this.player,
        this
    );

   // 足音を停止
this.audioManager.stopWalkSE();

    // 戦闘開始
    this.battleSystem.startBattle(
        this.currentEnemies
    );

    this.gameState = "battle";

    // 戦闘画面を表示
    this.uiManager.showBattleScreen();

    // パーティーと敵の情報を画面に反映
    this.updateBattleUI();

    // 前回の戦闘表示をリセット
    this.uiManager.updateBattleMessage("");
    this.uiManager.updateBattleLog([]);

    // 敵の登場メッセージ
    if (this.currentEnemies[0].id !== "dios") {

        const enemyNames = this.currentEnemies
            .map(enemy => enemy.name)
            .join("、");

        this.uiManager.updateBattleMessage(
            `${enemyNames}が現れた！`
        );

    } else {

        this.uiManager.updateBattleMessage("");
    }

    // 2秒後にメッセージを消す
    setTimeout(() => {
        this.uiManager.updateBattleMessage("");
    }, 2000);

    // マップに対応した通常戦闘BGM
    const musicName = {
        grassland: "grassland",
        volcano: "desert",
        snow: "snow",
        castle: "castle"
    };

    // マップに対応したボス専用BGM
    const bossMusicName = {
        grassland: "grasslandBoss",
        volcano: "volcanoBoss",
        snow: "snowBoss",
        castle: "castleBoss"
    };

    // ボスかどうかでBGMを切り替える
    if (this.currentEnemies[0].isBoss) {

        this.audioManager.playBGM(
            bossMusicName[map.id]
        );

    } else {

        this.audioManager.playBGM(
            musicName[map.id]
        );
    }

    // 背景を描画
    this.battleRenderer.setBackground(map.id);

    // ボス登場演出
    if (this.currentEnemies.length === 1) {

        const boss = this.currentEnemies[0];

        if (boss.id === "grassdragon") {

            this.battleRenderer.startBossEntrance(boss);

        } else if (boss.id === "whiteGhost") {

            this.battleRenderer.startGhostEntrance(boss);

        } else if (boss.id === "ruinsMaster") {

            this.battleRenderer.startDesertEntrance(boss);

        } else if (boss.id === "dios") {

            this.battleRenderer.onDiosEntranceComplete = () => {

                this.uiManager.updateBattleMessage(
                    "魔王ディオスが現れた！"
                );

            };

            this.battleRenderer.startDiosEntrance(boss);

        } else {

            this.battleRenderer.drawEnemies(
                this.currentEnemies
            );
        }

    } else {

        this.battleRenderer.drawEnemies(
            this.currentEnemies
        );
    }

    return true;
}



/* =========================
   敵2体生成
========================= */

createEnemies(mapId) {

    // コースごとの敵データ
    const enemyData = {

        grassland: [
            {
                id: "kinoko",
                name: "キノコ",
                hp: 100,
                attack: 12,
                defense: 5,
                exp: 30,
                gold: 20
            },
            {
                id: "greenSlime",
                name: "グリーンスライム",
                hp: 150,
                attack: 15,
                defense: 5,
                exp: 50,
                gold: 30
            },
           {
                id: "hana",
                name: "フラワーモンスター",
                hp: 130,
                attack: 16,
                defense: 7,
                exp: 40,
                gold: 25
            },
            {
                id: "treant",
                name: "トレント",
                hp: 220,
                attack: 22,
                defense: 14,
                exp: 75,
                gold: 45
            },
            {
                id: "troll",
                name: "トロール",
                hp: 300,
                attack: 30,
                defense: 12,
                exp: 110,
                gold: 70
            }
        ],

        volcano: [
            {
                id: "mummy",
                name: "マミー",
                hp: 250,
                attack: 25,
                defense: 10,
                exp: 100,
                gold: 60
            },
            {
                id: "golem",
                name: "ゴーレム",
                hp: 300,
                attack: 30,
                defense: 15,
                exp: 120,
                gold: 80
            },
            {
                id: "zombie",
                name: "ゾンビ",
                hp: 280,
                attack: 27,
                defense: 12,
                exp: 100,
                gold: 60
            },
            {
                id: "skeleton",
                name: "スケルトン",
                hp: 250,
                attack: 32,
                defense: 9,
                exp: 110,
                gold: 65
            }

        ],

        snow: [
            {
                id: "yeti",
                name: "イエティ",
                hp: 350,
                attack: 35,
                defense: 15,
                exp: 150,
                gold: 100
            },
            {
                id: "brown",
                name: "ブラウンモンスター",
                hp: 400,
                attack: 38,
                defense: 18,
                exp: 180,
                gold: 120
            },
            {
                id: "kaeru",
                name: "キングフロッグ",
                hp: 380,
                attack: 35,
                defense: 18,
                exp: 160,
                gold: 100
            },
            {
                id: "crystalDragon",
                name: "クリスタルドラゴン",
                hp: 500,
                attack: 48,
                defense: 25,
                exp: 300,
                gold: 180
            },
            {
                id: "lamia",
                name: "ラミア",
                hp: 450,
                attack: 42,
                defense: 16,
                exp: 220,
                gold: 130
            }

        ],

       castle: [
    {
        id: "daemon",
        name: "デーモン",
        hp: 500,
        attack: 45,
        defense: 20,
        exp: 250,
        gold: 150
    },
    {
        id: "dragon",
        name: "ドラゴン",
        hp: 600,
        attack: 50,
        defense: 25,
        exp: 350,
        gold: 200
    },
    {
        id: "darkKnight",
        name: "ダークナイト",
        hp: 420,
        attack: 48,
        defense: 22,
        exp: 300,
        gold: 180
    },
    {
        id: "gargoyle",
        name: "ガーゴイル",
        hp: 470,
        attack: 40,
        defense: 18,
        exp: 220,
        gold: 130
    },
    {
        id: "shinigami",
        name: "死神",
        hp: 650,
        attack: 55,
        defense: 22,
        exp: 350,
        gold: 220
    },
    {
        id: "medusa",
        name: "メデューサ",
        hp: 550,
        attack: 48,
        defense: 25,
        exp: 300,
        gold: 180
    },
    {
        id: "mimic",
        name: "ミミック",
        hp: 500,
        attack: 45,
        defense: 30,
        exp: 280,
        gold: 250
    }

]
    };


// コースに対応した敵データを取得
const enemies = enemyData[mapId];

if (!enemies) {
    console.error("敵データがありません:", mapId);
    return [];
}


// マップ内の敵からランダムに2体選択
const shuffledEnemies = [...enemies];

// 敵の順番をランダムに入れ替える
for (let i = shuffledEnemies.length - 1; i > 0; i--) {

    const randomIndex = Math.floor(
        Math.random() * (i + 1)
    );

    [
        shuffledEnemies[i],
        shuffledEnemies[randomIndex]
    ] = [
        shuffledEnemies[randomIndex],
        shuffledEnemies[i]
    ];
}

// 重複なしで2体選択
const selectedEnemies = shuffledEnemies.slice(0, 2);


   
  
// 敵を2体生成
return selectedEnemies.map(data => {

    // 敵を生成
    const enemy = new Enemy(
        data.id,
        data.name,
        data.hp,
        0,
        data.attack,
        data.defense,
        data.exp,
        data.gold
    );

    // 色違いの出現率（5%）
    const shinyRate = 0.05;

    // 色違いかどうかを抽選
    enemy.isShiny = Math.random() < shinyRate;


// 色違いモンスター専用の名前

const shinyNames = {
    kinoko: "ポイズンマッシュ",
    greenSlime: "クリムゾンスライム",
    mummy: "カースドマミー",
    golem: "アダマントゴーレム",
    yeti: "ブリザードイエティ",
    brown: "アースタイラント",
    daemon: "カオスデーモン",
    dragon: "インフェルノドラゴン",
    darkKnight: "ダークロード",
    gargoyle: "ストーンガーゴイル",

    // 新しいモンスター
    hana: "ブラッディフラワー",
    treant: "エンシェントトレント",
    troll: "バーサーカートロール",
    zombie: "デッドゾンビ",
    skeleton: "デススケルトン",
    kaeru: "ポイズンキングフロッグ",
    crystalDragon: "ダイヤモンドドラゴン",
    lamia: "ダークラミア",
    shinigami: "冥界の死神",
    medusa: "ゴルゴン",
    mimic: "ゴールデンミミック"
};


    // 色違いなら名前とHPを変更
    if (enemy.isShiny) {

        enemy.name = shinyNames[enemy.id];

        // HPを1.5倍にする
        enemy.hp = Math.floor(enemy.hp * 1.5);
        enemy.maxHp = enemy.hp;

        // 色違いゴーレムに鉄壁を設定
        if (enemy.id === "golem") {
            enemy.hasIronWall = true;
        }

        console.log(
            `✨ ${enemy.name}が出現しました！ HP：${enemy.hp}`
        );
    }

   

    // 抽選結果をコンソールに表示
    if (enemy.isShiny) {

        console.log(
            `✨ 色違いの${enemy.name}が出現しました！`
        );

    }

    return enemy;

});

}


   /* =========================
   モンスター図鑑への登録
========================= */

registerDefeatedMonster(enemy) {

    if (!enemy) return;

    this.monsterBookManager.registerMonster(enemy);

}


/* =========================
   通常攻撃
========================= */

executeAttack(target) {

    if (this.gameState !== "battle") {
        return false;
    }

    // 攻撃する前に現在のキャラクターを取得
    const character =
        this.battleSystem.getCurrentCharacter();

    const success = this.battleSystem.attack(target);

   // 職業ごとの通常攻撃効果音
   if (success && character) {

    const attackSE = {
        swordsman: "swordsmanAttack",
        mage: "mageAttack",
        archer: "archerAttack",
        priest: "priestAttack"
    };

    const seName = attackSE[character.id];

    if (seName) {
        this.audioManager.playSE(seName);
    }
}

    // 敵を倒した場合は図鑑に登録
    if (success && !target.isAlive()) {
        this.registerDefeatedMonster(target);
    }

    this.battleRenderer.drawEnemies(this.currentEnemies);
    this.updateBattleUI();

    return success;
}

    /* =========================
       防御
    ========================= */

    executeDefend() {

        if (this.gameState !== "battle") {
            return false;
        }

        const success = this.battleSystem.defend();

        this.updateBattleUI();

        return success;
    }


  
/* =========================
   スキル使用
========================= */

executeSkill(skillId, targetId = null, enemyTarget = null) {

    if (this.gameState !== "battle") {
        return false;
    }

    const character =
        this.battleSystem.getCurrentCharacter();

    if (!character) {
        return false;
    }

    const skill = this.skillSystem.getSkill(skillId);

    if (!skill) {
        return false;
    }


       let target = null;

   // 攻撃スキルの場合
if (skill.type === "attack") {

    // 選択された敵を対象にする
    target = enemyTarget;

    if (!target || !target.isAlive()) {
        return false;
    }

}
// 全体攻撃スキルの場合
else if (skill.type === "allAttack") {

    // 生存している敵全員を対象にする
    target = this.currentEnemies.filter(
        enemy => enemy.isAlive()
    );

}
// 全体回復スキルの場合
else if (skill.type === "allHeal") {

    // パーティー全員を対象にする
    target = this.player.getParty();

}
    // 通常の回復スキルの場合
    else {

        target = this.player.getParty().find(
            member => member.id === targetId
        );

        if (!target) {
            target = character;
        }
    }

   
    // スキル使用
    const result = this.skillSystem.useSkill(
        skillId,
        character,
        target
    );

    if (!result.success) {

        this.uiManager.updateBattleMessage(
            result.message
        );

        return false;
    }

    // 戦闘ログに追加
    this.battleSystem.addLog(
        result.message
    );
   

   // =========================
// スキル効果音
// =========================

const seNames = {
     slash: "slash",
    fire: "fire",
    flameBurst: "flameBurst",
    heal: "heal",
    holyHeal: "holyHeal",
   spreadShot: "arrow"
};

// スキルに対応した効果音を再生
if (seNames[skillId]) {
    this.audioManager.playSE(seNames[skillId]);
}

    // 攻撃で倒した敵を図鑑に登録
if (skill.type === "attack") {

    if (!target.isAlive()) {

        this.battleSystem.addLog(
            `${target.name}を倒した！`
        );

        this.registerDefeatedMonster(target);
    }

}

// 全体攻撃で倒した敵を図鑑に登録
else if (skill.type === "allAttack") {

    target.forEach(enemy => {

        if (!enemy.isAlive()) {

            this.battleSystem.addLog(
                `${enemy.name}を倒した！`
            );

            this.registerDefeatedMonster(enemy);
        }

    });

}

    // 現在の攻撃対象を更新
    this.battleSystem.updateCurrentEnemy();

    // 敵の画像を更新
    this.battleRenderer.drawEnemies(
        this.currentEnemies
    );

    // 勝敗判定
    if (!this.battleSystem.checkBattleEnd()) {

        // 次のキャラクターへ
        this.battleSystem.nextCharacter();
    }

    // 戦闘画面を更新
    this.updateBattleUI();

    return true;
}


  
/* =========================
   戦闘終了時の処理
========================= */

onBattleEnd(result) {

    if (this.gameState !== "battle") {
        return;
    }

    this.gameState = "result";

    this.battleResult = result;

    const map = this.mapManager.getCurrentMap();

    // 勝利
    if (result === "victory") {

        this.mapManager.clearCurrentMap();

        // 勝利BGMを再生
        this.audioManager.playBGM("victory", false);

        this.uiManager.updateBattleMessage(
            "VICTORY!"
        );

        // 現在のコースID
        const mapId = map ? map.id : null;

        if (mapId) {

            // ボスを倒した場合
            if (
                this.currentEnemies.some(enemy => enemy.isBoss)
            ) {

                // カウントをリセット
                this.bossDefeatCounts[mapId] = 0;

                console.log(
                    `${map.name}のボス撃破！勝利回数をリセットしました。`
                );

            }

            // 通常モンスターを倒した場合
            else {

                this.bossDefeatCounts[mapId]++;

                console.log(
                    `${map.name}の通常戦闘勝利回数：${this.bossDefeatCounts[mapId]}/5`
                );

            }
        }

    }

    // 敗北
    else {

        // 敗北BGMを再生
        this.audioManager.playBGM("defeat", false);

        this.uiManager.updateBattleMessage(
            "GAME OVER"
        );
    }

    // 結果画面を表示
    this.uiManager.showResultScreen();

    this.uiManager.updateResult(
        result,
        map ? map.name : ""
    );
}



    /* =========================
       次のマップへ
    ========================= */

    goToNextMap() {

        if (
            this.gameState !== "result" ||
            this.battleResult !== "victory"
        ) {
            return false;
        }

        const nextMap = this.mapManager.getNextMap();

        if (!nextMap) {

            this.uiManager.updateResult(
                "victory",
                "すべての冒険"
            );

            return false;
        }

        this.mapManager.selectMap(nextMap.id);

        this.startBattle();

        return true;
    }


    /* =========================
       マップ選択画面へ戻る
    ========================= */

    returnToMap() {

        if (this.gameState !== "result") {
            return;
        }

        this.battleSystem = null;

       this.currentEnemies = [];

        this.gameState = "map";

        this.uiManager.showMapScreen();
    }


    /* =========================
       タイトル画面へ戻る
    ========================= */

    returnToTitle() {

        this.gameState = "title";

        this.battleSystem = null;

        this.currentEnemies = [];

        this.battleResult = null;

        this.player = new Player();

       this.shopManager = new ShopManager(this.player);

        this.mapManager = new MapManager();

        this.uiManager.showTitleScreen();
    }


    /* =========================
       戦闘画面更新
    ========================= */

    updateBattleUI() {

        if (!this.battleSystem) {
            return;
        }

        this.uiManager.updateBattleUI(
            this.battleSystem,
            this.player
        );
    }


  /* =========================
   ゲーム情報取得
========================= */

getGameStatus() {

    return {

        gameState: this.gameState,

        player: this.player.getStatus(),

        currentMap:
            this.mapManager.getCurrentMap(),

        // 現在の敵一覧
        enemies: this.currentEnemies.map(enemy =>
            enemy.getEnemyStatus()
        ),

        battleResult: this.battleResult
    };
}

   
}

