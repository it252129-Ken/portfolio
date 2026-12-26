
/* =========================
   CHRONICLES OF FOURIA
   戦闘管理クラス
========================= */

import Enemy from "./Enemy.js";

export default class BattleSystem {

    constructor(player, gameManager) {

        this.player = player;
        this.gameManager = gameManager;

        // 敵一覧
        this.enemies = [];

        // 現在攻撃する敵
        this.enemy = null;

        this.currentCharacterIndex = 0;
        this.isBattleOver = false;
        this.battleLog = [];
    }


    /* =========================
       戦闘開始
    ========================= */

    startBattle(enemies) {

        this.enemies = enemies;
        this.enemy = this.getCurrentEnemy();

        this.currentCharacterIndex = 0;
        this.isBattleOver = false;
        this.battleLog = [];

        this.addLog(
            `${this.enemies.map(enemy => enemy.name).join("と")}が現れた！`
        );

        this.skipDeadCharacters();

       this.updateActiveCharacter();

        return true;
    }


    /* =========================
       生存している敵を取得
    ========================= */

    getAliveEnemies() {

        return this.enemies.filter(
            enemy => enemy.isAlive()
        );
    }


    /* =========================
       現在の攻撃対象を取得
    ========================= */

    getCurrentEnemy() {

        return this.getAliveEnemies()[0] ?? null;
    }


    /* =========================
       攻撃対象を更新
    ========================= */

    updateCurrentEnemy() {

        this.enemy = this.getCurrentEnemy();

        return this.enemy;
    }


    /* =========================
       現在のキャラクター取得
    ========================= */

    getCurrentCharacter() {

        if (this.isBattleOver) {
            return null;
        }

        const party = this.player.getParty();

        if (party.length === 0) {
            return null;
        }

        return party[this.currentCharacterIndex];
    }



   /* =========================
   行動中キャラクターの表示
========================= */

updateActiveCharacter() {

    const characterElements = document.querySelectorAll(
        ".character-sprite"
    );

    // すべてのキャラクターからactiveを解除
    characterElements.forEach(element => {
        element.classList.remove("active");
    });

    const character = this.getCurrentCharacter();
    if (!character) return;

   // =========================
// ターン開始時のボイス再生
// =========================

if (this.lastVoiceCharacterIndex !== this.currentCharacterIndex) {

    const voiceMap = {
        "剣士": "swordsman",
        "魔法使い": "mage",
        "僧侶": "priest",
        "弓兵": "archer"
    };

    const voiceId = voiceMap[character.name];
   console.log("現在のキャラクター名:", character.name);

    if (voiceId && this.gameManager?.audioManager) {
        this.gameManager.audioManager.playCharacterVoice(voiceId);
    }

    this.lastVoiceCharacterIndex = this.currentCharacterIndex;
}

    // キャラクター名とHTML要素を対応させる
    const characterMap = {
        "剣士": ".swordsman-sprite",
        "魔法使い": ".mage-sprite",
        "僧侶": ".priest-sprite",
        "弓兵": ".archer-sprite"
    };

    const selector = characterMap[character.name];

    if (!selector) return;

    const element = document.querySelector(selector);

    if (element) {
        // アニメーションを再実行できるようにする
        void element.offsetWidth;
        element.classList.add("active");
    }
}


   /* =========================
   行動順を進める
========================= */

nextCharacter() {

    if (this.isBattleOver) return;

    const party = this.player.getParty();

    if (party.length === 0) return;

    this.currentCharacterIndex++;

    // パーティー最後のキャラクターまで行動した場合
    if (this.currentCharacterIndex >= party.length) {

        this.currentCharacterIndex = 0;

        // 敵のターン
        this.enemyTurn();

        if (this.checkBattleEnd()) return;
    }

    // 次のキャラクターを確認
    this.skipDeadCharacters();
}


   /* =========================
   行動不能・戦闘不能キャラクターをスキップ
========================= */

skipDeadCharacters() {

    const party = this.player.getParty();

    if (party.length === 0) return;

    let count = 0;

    while (count < party.length) {

        const character = party[this.currentCharacterIndex];

        // 戦闘不能ならスキップ
        if (!character.isAlive()) {

            this.currentCharacterIndex++;

        }

        // 行動不能ならターンを消費
        else if (character.isUnableToAct) {

            this.addLog(
                `${character.name}は行動できない！`
            );

            character.updateUnableToAct();

            // 行動不能が解除された場合
            if (!character.isUnableToAct) {

                this.addLog(
                    `${character.name}は再び行動できるようになった！`
                );
            }

            this.currentCharacterIndex++;

        }

        // 行動できるキャラクターが見つかった
        else {

            break;
        }

        // 次のキャラクターへ
        if (this.currentCharacterIndex >= party.length) {

            this.currentCharacterIndex = 0;

            this.enemyTurn();

            if (this.checkBattleEnd()) return;
        }

        count++;
    }

    this.checkBattleEnd();
   this.updateActiveCharacter();
}


   
/* =========================
   通常攻撃
========================= */

attack(target) {

    if (this.isBattleOver) return false;

    const character = this.getCurrentCharacter();

    if (!character || !character.isAlive()) {
        return false;
    }

    // 選択された敵が存在し、生存しているか確認
    if (!target || !target.isAlive()) {
        return false;
    }

   // 基本ダメージ
let damage = Math.max(
    1,
    character.attack - target.defense
);

// 鉄壁を持つ敵ならダメージを50%軽減
if (target.hasIronWall) {

    damage = Math.max(
        1,
        Math.floor(damage * 0.5)
    );

    this.addLog(
        `${target.name}は鉄壁で攻撃を防いだ！`
    );
}

    // 選択された敵にダメージ
    target.hp = Math.max(
        0,
        target.hp - damage
    );

    this.addLog(
        `${character.name}の攻撃！ ${target.name}に${damage}ダメージ！`
    );

    // 敵を倒した場合
    if (!target.isAlive()) {

        this.addLog(
            `${target.name}を倒した！`
        );
    }

    // 現在の攻撃対象を更新
    this.updateCurrentEnemy();

    // 勝敗判定
    if (this.checkBattleEnd()) {
        return true;
    }

    // 次のキャラクターへ
    this.nextCharacter();

    return true;
}



    /* =========================
       防御
    ========================= */

    defend() {

        if (this.isBattleOver) return false;

        const character = this.getCurrentCharacter();

        if (!character || !character.isAlive()) {
            return false;
        }

        character.defend();

        this.addLog(
            `${character.name}は防御の構えを取った！`
        );

        this.nextCharacter();

        return true;
    }



   /* =========================
   アイテム使用
========================= */

useItem(itemId, target) {

    if (this.isBattleOver) return false;

    const character = this.getCurrentCharacter();

    if (!character || !character.isAlive()) {
        return false;
    }

    // 対象キャラクターの確認
    if (!target || !target.isAlive()) {
        return false;
    }

    // 所持アイテムを確認
    const inventory = this.player.getInventory();

    const item = inventory.find(
        item => item.id === itemId
    );

    if (!item || item.count <= 0) {

        this.addLog("アイテムを所持していません。");

        return false;
    }

    // MP回復薬
    if (itemId === "manaPotion") {

        const restored = target.restoreMp(30);

        if (restored <= 0) {

            this.addLog(
                `${target.name}のMPは満タンです！`
            );

            return false;
        }

        // アイテムを1個消費
        this.player.removeItem(itemId);

        this.addLog(
            `${target.name}のMPが${restored}回復した！`
        );


        return true;
    }

    return false;
}

    /* =========================
       敵のターン
    ========================= */

    enemyTurn() {

        if (this.isBattleOver) return;

        const aliveEnemies = this.getAliveEnemies();

        const aliveParty = this.player.getAliveParty();

// 呪いのターン数を更新
this.player.getParty().forEach(character => {

    if (!character.isCursed) return;

    character.updateCurse();

    if (!character.isCursed) {

        this.addLog(
            `${character.name}の呪いが解けた！`
        );

    }

});

        if (aliveParty.length === 0) {
            this.checkBattleEnd();
            return;
        }

       // 生存している敵がそれぞれ行動
aliveEnemies.forEach(enemy => {

    if (!enemy.isAlive()) return;

    const targets = this.player.getAliveParty();

    if (targets.length === 0) return;

   
// ボスなら専用技を使用
if (enemy.isBoss) {

    // 魔王ディオスのHPが10％以下なら終焉の審判
    if (
        enemy.id === "dios" &&
        enemy.hp <= enemy.maxHp * 0.1 &&
        !enemy.hasUsedFinalJudgment
    ) {

        this.diosFinalJudgment(enemy);

        return;
    }

    // 通常のボス専用技を抽選
    const usedSkill = this.useBossSkill(enemy);

    if (usedSkill) {
        return;
    }
}


// 色違いモンスターなら専用技を使う可能性がある
if (
    enemy.isShiny &&
    Math.random() < 0.3
) {
    this.useShinySkill(enemy);
    return;
}

    // 通常攻撃
    const target = targets[
        Math.floor(Math.random() * targets.length)
    ];

    const damage = target.takeDamage(
        enemy.attack
    );

    this.addLog(
        `${enemy.name}の攻撃！ ${target.name}に${damage}ダメージ！`
    );
});

        this.checkBattleEnd();
    }


    /* =========================
       勝敗判定
    ========================= */

    checkBattleEnd() {

        if (this.isBattleOver) return true;

        // 敵全滅
        if (this.getAliveEnemies().length === 0) {

            this.isBattleOver = true;

            this.addLog(
                "すべての敵を倒した！"
            );

            this.rewardPlayer();

            if (this.gameManager) {
                this.gameManager.onBattleEnd("victory");
            }

            return true;
        }

        // パーティー全滅
        if (this.player.isPartyDefeated()) {

            this.isBattleOver = true;

            this.addLog(
                "パーティーは全滅した……"
            );

            if (this.gameManager) {
                this.gameManager.onBattleEnd("defeat");
            }

            return true;
        }

        return false;
    }


    /* =========================
       報酬獲得
    ========================= */

    rewardPlayer() {

        let totalExp = 0;
        let totalGold = 0;

        this.enemies.forEach(enemy => {

            const reward = enemy.getReward();

            totalExp += reward.exp;
            totalGold += reward.gold;
        });

        this.player.gainExp(totalExp);
        this.player.addGold(totalGold);

        this.addLog(
            `${totalExp} EXP と ${totalGold} Gを獲得！`
        );
    }


    /* =========================
       戦闘ログ追加
    ========================= */

    addLog(message) {

        this.battleLog.push(message);

        if (this.battleLog.length > 50) {
            this.battleLog.shift();
        }
    }


    /* =========================
       ログ取得
    ========================= */

    getBattleLog() {

        return [...this.battleLog];
    }


    /* =========================
       戦闘状態取得
    ========================= */

    getBattleStatus() {

        return {

            battleOver: this.isBattleOver,

            currentCharacter:
                this.getCurrentCharacter()?.getStatus() ?? null,

            enemies:
                this.enemies.map(
                    enemy => enemy.getEnemyStatus()
                ),

            party:
                this.player.getParty().map(
                    character => character.getStatus()
                ),

            log:
                this.getBattleLog()
        };
    }


   /* =========================
   ボス専用技
========================= */

useBossSkill(enemy) {

    const random = Math.random();

    // グラスドラゴン
    if (enemy.id === "grassdragon") {

        if (random < 0.3) {
            this.grassDragonRoar(enemy);
            return true;
        }

        if (random < 0.5) {
            this.grassDragonHeal(enemy);
            return true;
        }
    }

    // 遺跡の主
    if (enemy.id === "ruinsMaster") {

        if (random < 0.25) {
            this.ruinsLaser(enemy);
            return true;
        }

        if (random < 0.5) {
            this.ruinsPress(enemy);
            return true;
        }
    }

    // ホワイトゴースト
    if (enemy.id === "whiteGhost") {

        if (random < 0.25) {
            this.whiteGhostHollow(enemy);
            return true;
        }

        if (random < 0.5) {
            this.whiteGhostCold(enemy);
            return true;
        }
    }

    // 魔王ディオス
    if (enemy.id === "dios") {

        if (random < 0.2) {
            this.diosSummon(enemy);
            return true;
        }

        if (random < 0.5) {
            this.diosBreath(enemy);
            return true;
        }
    }
       // 専用技を使わない場合は通常攻撃
       return false;
    }

/* =========================
   グラスドラゴン専用技
========================= */

// 大地の咆哮：全員に40ダメージ
grassDragonRoar(enemy) {

    const targets = this.player.getAliveParty();

    this.addLog(
        `${enemy.name}の大地の咆哮！`
    );

    targets.forEach(target => {

        const damage = target.takeDamage(40);

        this.addLog(
            `${target.name}は${damage}ダメージを受けた！`
        );

    });
}


// 大樹の再生：自身のHPを50回復
grassDragonHeal(enemy) {

    const healed = enemy.heal(50);

    this.addLog(
        `${enemy.name}の大樹の再生！ HPが${healed}回復した！`
    );

}


/* =========================
   遺跡の主専用技
========================= */

// 熱光線：ランダムな1人に50ダメージ
ruinsLaser(enemy) {

    const targets = this.player.getAliveParty();

    if (targets.length === 0) return;

    const target = targets[
        Math.floor(Math.random() * targets.length)
    ];

    const damage = target.takeDamage(50);

    this.addLog(
        `${enemy.name}の熱光線！`
    );

    this.addLog(
        `${target.name}は${damage}ダメージを受けた！`
    );

}


// プレス：全員に40ダメージ
ruinsPress(enemy) {

    const targets = this.player.getAliveParty();

    this.addLog(
        `${enemy.name}のプレス！`
    );

    targets.forEach(target => {

        const damage = target.takeDamage(40);

        this.addLog(
            `${target.name}は${damage}ダメージを受けた！`
        );

    });

}




/* =========================
   ホワイトゴースト専用技
========================= */

// ホロウ：ランダムな1人を2ターン行動不能にする
whiteGhostHollow(enemy) {

    const targets = this.player.getAliveParty();

    // すでに行動不能のキャラクターは対象から除外
    const availableTargets = targets.filter(
        target => !target.isUnableToAct
    );

    if (availableTargets.length === 0) return;

    const target = availableTargets[
        Math.floor(Math.random() * availableTargets.length)
    ];

    target.applyUnableToAct(2);

    this.addLog(
        `${enemy.name}のホロウ！`
    );

    this.addLog(
        `${target.name}は2ターンの間、行動できなくなった！`
    );

}


// 絶対冷気：全員に40ダメージ
whiteGhostCold(enemy) {

    const targets = this.player.getAliveParty();

    this.addLog(
        `${enemy.name}の絶対冷気！`
    );

    targets.forEach(target => {

        const damage = target.takeDamage(40);

        this.addLog(
            `${target.name}は${damage}ダメージを受けた！`
        );

    });

}



/* =========================
   魔王ディオス専用技
========================= */

// ブレス：全員に50ダメージ
diosBreath(enemy) {

    const targets = this.player.getAliveParty();

    this.addLog(
        `${enemy.name}のブレス！`
    );

    targets.forEach(target => {

        const damage = target.takeDamage(50);

        this.addLog(
            `${target.name}は${damage}ダメージを受けた！`
        );

    });

}


/* =========================
   魔王ディオス専用技
========================= */

// 仲間呼び：暗黒の古城のモンスターを1体召喚
diosSummon(enemy) {


    // 敵がすでに3体いる場合は召喚できない
    if (this.enemies.length >= 3) {

        this.addLog(
            `${enemy.name}は仲間を呼ぼうとしたが、これ以上召喚できない！`
        );

        return;
    }

    // 召喚候補
    const summonData = [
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
    ];

    // ランダムに1体選択
    const data = summonData[
        Math.floor(Math.random() * summonData.length)
    ];

    // 敵を生成
    const summon = new Enemy(
        data.id,
        data.name,
        data.hp,
        0,
        data.attack,
        data.defense,
        data.exp,
        data.gold
    );

    // 敵一覧に追加
    this.enemies.push(summon);

   // 召喚された敵を画面に再描画
if (this.gameManager?.battleRenderer) {
    this.gameManager.battleRenderer.drawEnemies(this.enemies);
}

    this.addLog(
        `${enemy.name}の仲間呼び！ ${summon.name}が現れた！`
    );
}




/* =========================
   魔王ディオス：終焉の審判
========================= */

diosFinalJudgment(enemy) {

    // 生存しているパーティーメンバー
    const targets = this.player.getAliveParty();

    if (targets.length === 0) return;

    // ランダムに1人選択
    const target = targets[
        Math.floor(Math.random() * targets.length)
    ];

    // 999ダメージ
    target.hp = Math.max(
        0,
        target.hp - 999
    );

    // 発動済みにする
    enemy.hasUsedFinalJudgment = true;

    this.addLog(
        `${enemy.name}の終焉の審判！！`
    );

    this.addLog(
        `${target.name}は999ダメージを受けた！！`
    );
}


       /* =========================
       色違い専用技
    ========================= */

    useShinySkill(enemy) {

        const targets = this.player.getAliveParty();

        if (targets.length === 0) return;

        // モンスターごとの専用技
        switch (enemy.id) {

            case "kinoko":

                this.addLog(
                    `${enemy.name}の毒胞子！`
                );

                targets.forEach(target => {

                    const damage = target.takeDamage(15);

                    this.addLog(
                        `${target.name}は毒胞子で${damage}ダメージを受けた！`
                    );

                });

                break;


                          case "greenSlime":

                // HPが50%以下なら分裂して回復
                if (enemy.hp <= enemy.maxHp * 0.5) {

                    const healAmount = Math.floor(
                        enemy.maxHp * 0.3
                    );

                    enemy.hp = Math.min(
                        enemy.maxHp,
                        enemy.hp + healAmount
                    );

                    this.addLog(
                        `${enemy.name}は分裂した！ HPが${healAmount}回復した！`
                    );

                } else {

                    // HPが50%より多い場合は通常攻撃
                    const target = targets[
                        Math.floor(Math.random() * targets.length)
                    ];

                    const damage = target.takeDamage(
                        enemy.attack
                    );

                    this.addLog(
                        `${enemy.name}の攻撃！ ${target.name}に${damage}ダメージ！`
                    );
                }

                break;


          // カースドマミー：呪い
        case "mummy":

            this.addLog(
                `${enemy.name}の呪い！ パーティー全員の攻撃力が下がった！`
            );

            targets.forEach(target => {
                target.applyCurse();
            });

            break;


                      // ブリザードイエティ：吹雪
        case "yeti":

            this.addLog(
                `${enemy.name}の吹雪！ パーティー全員を凍てつかせる！`
            );

            targets.forEach(target => {

                const damage = target.takeDamage(30);

                this.addLog(
                    `${target.name}は吹雪で${damage}ダメージを受けた！`
                );

            });

            break;
              

                      // アースタイラント：大地の咆哮
        case "brown":

            this.addLog(
                `${enemy.name}の大地の咆哮！`
            );

            targets.forEach(target => {

                const damage = target.takeDamage(40);

                this.addLog(
                    `${target.name}は大地の咆哮で${damage}ダメージを受けた！`
                );

            });

            break;


                      // カオスデーモン：暗黒波
        case "daemon":

            this.addLog(
                `${enemy.name}の暗黒波！ 闇の波動が襲いかかる！`
            );

            targets.forEach(target => {

                const damage = target.takeDamage(60);

                this.addLog(
                    `${target.name}は暗黒波で${damage}ダメージを受けた！`
                );

            });

            break;


                      // インフェルノドラゴン：灼熱のブレス
        case "dragon":

            // 2種類の技からランダムに選択
            if (Math.random() < 0.5) {

                this.addLog(
                    `${enemy.name}の灼熱のブレス！ 炎がパーティーを包み込む！`
                );

                targets.forEach(target => {

                    const damage = target.takeDamage(70);

                    this.addLog(
                        `${target.name}は灼熱のブレスで${damage}ダメージを受けた！`
                    );

                });

            } else {

                this.addLog(
                    `${enemy.name}のテイルアタック！ 巨大な尻尾が襲いかかる！`
                );

                targets.forEach(target => {

                    const damage = target.takeDamage(50);

                    this.addLog(
                        `${target.name}はテイルアタックで${damage}ダメージを受けた！`
                    );

                });

            }

            break;

          // ダークロード：暗黒斬
        case "darkKnight": {

            const target = targets[
                Math.floor(Math.random() * targets.length)
            ];

            this.addLog(
                `${enemy.name}の暗黒斬！ ${target.name}に闇の刃が襲いかかる！`
            );

            const damage = target.takeDamage(100);

            this.addLog(
                `${target.name}は暗黒斬で${damage}ダメージを受けた！`
            );

            break;
        }


        // ストーンガーゴイル：石化の視線
        case "gargoyle": {

            const target = targets[
                Math.floor(Math.random() * targets.length)
            ];

            this.addLog(
                `${enemy.name}の石化の視線！ ${target.name}が石化した！`
            );

            target.isPetrified = true;

            break;
        }

              
        }
    }


}
