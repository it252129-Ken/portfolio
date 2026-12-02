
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


export default class GameManager {

    constructor() {

        // ゲームの状態
        this.gameState = "title";

        // プレイヤー管理
        this.player = new Player();

        // マップ管理
        this.mapManager = new MapManager();

        // UI管理
        this.uiManager = new UIManager();

       // 音楽管理
　　　　this.audioManager = new AudioManager();

       // 戦闘画面描画管理
　　　　this.battleRenderer = new BattleRenderer();

        // スキル管理
        this.skillSystem = new SkillSystem();

        // 戦闘管理
        this.battleSystem = null;

        // 現在の敵
        this.currentEnemy = null;

        // 戦闘結果
        this.battleResult = null;
    }


    /* =========================
       ゲーム開始
    ========================= */

    startGame() {

        this.gameState = "map";

        this.uiManager.showMapScreen();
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
       戦闘開始
    ========================= */

    startBattle() {

        const map = this.mapManager.getCurrentMap();

        if (!map) {
            return false;
        }

        if (
            this.gameState !== "map" &&
            this.gameState !== "result"
        ) {
            return false;
        }

        // 前回の戦闘状態を初期化
        this.player.fullRecover();

      // マップに対応した敵を作成
this.currentEnemy = this.createEnemy(map.id);

// 戦闘システムを作成
this.battleSystem = new BattleSystem(
    this.player,
    this
);

// 戦闘開始
this.battleSystem.startBattle(
    this.currentEnemy
);

this.gameState = "battle";

// 戦闘画面を表示
this.uiManager.showBattleScreen();


// マップに対応したBGMを再生
const musicName = {
    grassland: "grassland",
    volcano: "desert",
    snow: "snow",
    castle: "castle"
};

this.audioManager.playBGM(musicName[map.id]);


// 背景を描画
this.battleRenderer.setBackground(map.id);

       // 弓兵を描画
this.battleRenderer.drawArcher();

// 敵画像を描画
this.battleRenderer.drawEnemy(this.currentEnemy);


        // マップ名を表示
        this.uiManager.updateMapName(map.name);

        // 戦闘画面を更新
        this.updateBattleUI();

        this.uiManager.updateBattleMessage(
            `${this.currentEnemy.name}が現れた！`
        );

        return true;
    }




   


   /* =========================
  　　 敵生成
　　========================= */

createEnemy(mapId) {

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
                hp: 650,
                attack: 50,
                defense: 25,
                exp: 350,
                gold: 200
            },
            {
                id: "darkKnight",
                name: "ダークナイト",
                hp: 600,
                attack: 48,
                defense: 30,
                exp: 300,
                gold: 180
            },
            {
                id: "gargoyle",
                name: "ガーゴイル",
                hp: 450,
                attack: 40,
                defense: 20,
                exp: 220,
                gold: 130
            }
        ]

    };

    // コースに対応した敵一覧を取得
    const enemies = enemyData[mapId];

    if (!enemies || enemies.length === 0) {
        console.error("敵データが見つかりません:", mapId);
        return null;
    }

    // 敵をランダム選択
    const data = enemies[
        Math.floor(Math.random() * enemies.length)
    ];

    // 敵を生成
    return new Enemy(
        data.id,
        data.name,
        data.hp,
        0,
        data.attack,
        data.defense,
        data.exp,
        data.gold
    );
}



    /* =========================
       通常攻撃
    ========================= */

    executeAttack() {

        if (this.gameState !== "battle") {
            return false;
        }

        const success = this.battleSystem.attack();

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

    executeSkill(skillId, targetId = null) {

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

        // 攻撃魔法の対象は敵
        let target = null;

        if (skill.type === "attack") {

            target = this.currentEnemy;

        } else {

            // 回復魔法の対象は味方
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

        // 勝敗判定
        if (!this.battleSystem.checkBattleEnd()) {

            // 次のキャラクターへ
            this.battleSystem.nextCharacter();
        }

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

        this.currentEnemy = null;

        this.gameState = "map";

        this.uiManager.showMapScreen();
    }


    /* =========================
       タイトル画面へ戻る
    ========================= */

    returnToTitle() {

        this.gameState = "title";

        this.battleSystem = null;

        this.currentEnemy = null;

        this.battleResult = null;

        this.player = new Player();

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

            enemy:
                this.currentEnemy
                    ? this.currentEnemy.getEnemyStatus()
                    : null,

            battleResult: this.battleResult
        };
    }
}

