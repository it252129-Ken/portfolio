/* =========================
   CHRONICLES OF FOURIA
   ゲーム起動・操作管理
========================= */

// ゲーム管理クラス
import GameManager from "./js/GameManager.js";

// ゲーム管理インスタンス
let gameManager = null;


/* =========================
   ゲーム初期化
========================= */

function initializeGame() {

    gameManager = new GameManager();

    setupTitleButtons();

    setupMapButtons();

   setupShopButtons();

   setupMonsterBookButtons();

    setupBattleButtons();

    setupResultButtons();

    // タイトル画面を表示
    gameManager.uiManager.showTitleScreen();

    console.log("CHRONICLES OF FOURIA READY!");
}


/* =========================
   タイトル画面のボタン
========================= */

function setupTitleButtons() {

    const startButton = document.getElementById(
        "start-button"
    );

    if (!startButton) return;

    startButton.addEventListener("click", () => {

        gameManager.startGame();

        console.log("GAME START");
    });
}


/* =========================
   マップ選択ボタン
========================= */

function setupMapButtons() {

    // マップカード取得
    const mapCards = document.querySelectorAll(
        ".map-card"
    );

    // 決定ボタン取得
    const decisionButton = document.getElementById(
        "map-decision-button"
    );

    // 戻るボタン取得
    const backButton = document.getElementById(
        "map-back-button"
    );

    // マップ決定ボタンが存在しない場合
    if (!decisionButton) {

        console.error("決定ボタンが見つかりません。");

        return;
    }

    // 最初は決定ボタンを無効化
    decisionButton.disabled = true;

    // 選択中のマップ
    let selectedMapId = null;


    /* =========================
       マップカード選択
    ========================= */

    mapCards.forEach(card => {

        card.addEventListener("click", () => {

            const mapId = card.dataset.map;

            // マップ選択
            const success = gameManager.selectMap(mapId);

            if (!success) return;

            selectedMapId = mapId;

            // 選択状態をリセット
            mapCards.forEach(item => {

                item.classList.remove("selected");
            });

            // 選択したカードを強調
            card.classList.add("selected");

            // 決定ボタンを有効化
            decisionButton.disabled = false;

            console.log("SELECTED MAP:", mapId);
        });
    });


    /* =========================
       マップ決定
    ========================= */

    decisionButton.addEventListener("click", () => {

        if (!selectedMapId) {

            console.log("マップが選択されていません。");

            return;
        }

        console.log("BATTLE START:", selectedMapId);

        gameManager.startBattle();
    });


    /* =========================
       タイトルへ戻る
    ========================= */

    if (backButton) {

        backButton.addEventListener("click", () => {

            gameManager.returnToTitle();
        });
    }
}


/* =========================
   ショップ画面のボタン
========================= */
function setupShopButtons() {

    // ショップを開くボタン
    const shopOpenButton = document.getElementById(
        "shop-open-button"
    );

    // ショップから戻るボタン
    const shopBackButton = document.getElementById(
        "shop-back-button"
    );

    // ショップを開く
    if (shopOpenButton) {

        shopOpenButton.addEventListener("click", () => {

            const success = gameManager.openShop();

            if (success) {

                gameManager.uiManager.updateShop(
                    gameManager.player,
                    gameManager.shopManager.getItems()
                );
            }

            console.log("SHOP OPEN");
        });
    }

    // マップ選択画面へ戻る
    if (shopBackButton) {

        shopBackButton.addEventListener("click", () => {

            gameManager.closeShop();

            console.log("SHOP CLOSE");
        });
    }

    // 購入ボタン
    const itemList = document.getElementById(
        "shop-item-list"
    );

    if (itemList) {

        itemList.addEventListener("click", (event) => {

            const button = event.target.closest(
                ".shop-buy-button"
            );

            if (!button) return;

            const itemId = button.dataset.itemId;

            const result = gameManager.buyShopItem(itemId);

            if (result) {
                console.log(result.message);
            }
        });
    }
}



/* =========================
   モンスター図鑑のボタン
========================= */

function setupMonsterBookButtons() {

    // 図鑑を開くボタン
    const openButton = document.getElementById(
        "monster-book-button"
    );

    // 図鑑から戻るボタン
    const backButton = document.getElementById(
        "monster-book-back-button"
    );

    // 図鑑を開く
    if (openButton) {

        openButton.addEventListener("click", () => {

            gameManager.openMonsterBook();

            console.log("MONSTER BOOK OPEN");
        });
    }

    // マップ選択画面へ戻る
    if (backButton) {

        backButton.addEventListener("click", () => {

            gameManager.closeMonsterBook();

            console.log("MONSTER BOOK CLOSE");
        });
    }
}



/* =========================
   戦闘ボタン
========================= */

function setupBattleButtons() {


// 通常攻撃
const attackButton = document.getElementById(
    "attack-button"
);

if (attackButton) {

    attackButton.addEventListener("click", () => {

        const battleSystem = gameManager.battleSystem;

        if (
            gameManager.gameState !== "battle" ||
            !battleSystem ||
            battleSystem.isBattleOver
        ) {
            return;
        }

        const character = battleSystem.getCurrentCharacter();

        if (!character) return;

        // 敵の選択画面を表示
        gameManager.uiManager.showTargetSelection(
            gameManager.currentEnemies,

            // 敵を選択したとき
            (enemy) => {

                gameManager.executeAttack(enemy);
            },

            // キャンセルしたとき
            () => {

                gameManager.uiManager.updateBattleMessage(
                    "攻撃をキャンセルしました。"
                );
            }
        );

    });
}

    // スキル
    const skillButton = document.getElementById(
        "skill-button"
    );

    if (skillButton) {

        skillButton.addEventListener("click", () => {

            useSkillFromMenu();
        });
    }


    // 防御
    const defendButton = document.getElementById(
        "defend-button"
    );

    if (defendButton) {

        defendButton.addEventListener("click", () => {

            gameManager.executeDefend();
        });
    }


    
// アイテム
const itemButton = document.getElementById(
    "item-button"
);

if (itemButton) {

    itemButton.addEventListener("click", () => {

        const battleSystem = gameManager.battleSystem;

        if (
            gameManager.gameState !== "battle" ||
            !battleSystem ||
            battleSystem.isBattleOver
        ) {
            return;
        }

        const inventory = gameManager.player.getInventory();

        if (inventory.length === 0) {

            gameManager.uiManager.updateBattleMessage(
                "アイテムを所持していません。"
            );

            return;
        }

        const item = inventory.find(
            item => item.id === "manaPotion"
        );

        if (!item || item.count <= 0) {

            gameManager.uiManager.updateBattleMessage(
                "使用できるアイテムがありません。"
            );

            return;
        }

        const answer = window.prompt(
            `使用するアイテム\n\n1. MP回復薬 ×${item.count}\n\n番号を入力してください。`
        );

        if (answer === null) return;

        if (answer !== "1") {

            gameManager.uiManager.updateBattleMessage(
                "正しいアイテム番号を入力してください。"
            );

            return;
        }

        const party = gameManager.player.getAliveParty();

        const partyMessage = party.map(
            (member, index) => {

                return `${index + 1}. ${member.name} MP ${member.mp}/${member.maxMp}`;
            }
        ).join("\n");

        const targetAnswer = window.prompt(
            `誰にMP回復薬を使いますか？\n\n${partyMessage}\n\n番号を入力してください。`
        );

        if (targetAnswer === null) return;

        const targetIndex = Number(targetAnswer) - 1;

        if (
            !Number.isInteger(targetIndex) ||
            targetIndex < 0 ||
            targetIndex >= party.length
        ) {

            gameManager.uiManager.updateBattleMessage(
                "正しい対象番号を入力してください。"
            );

            return;
        }

       const target = party[targetIndex];

console.log("使用前のMP:", target.mp);

const success = battleSystem.useItem(
    "manaPotion",
    target
);

console.log("使用後のMP:", target.mp);
console.log("アイテム使用結果:", success);

gameManager.uiManager.updateBattleMessage(
    battleSystem.getBattleLog().slice(-1)[0]
);

    });
}

}



/* =========================
   スキル選択
========================= */

function useSkillFromMenu() {

    const battleSystem = gameManager.battleSystem;

    if (!battleSystem || battleSystem.isBattleOver) {
        return;
    }

    const character =
        battleSystem.getCurrentCharacter();

    if (!character) return;

    // 使用可能なスキル一覧
    const skills = gameManager.skillSystem.getSkills(
        character.id
    );

    if (skills.length === 0) {

        gameManager.uiManager.updateBattleMessage(
            `${character.name}は使用できるスキルがありません。`
        );

        return;
    }

    // スキル一覧を表示
    const skillMessage = skills.map(
        (skill, index) => {

            return `${index + 1}. ${skill.name} (MP ${skill.mpCost})`;
        }
    ).join("\n");

    const answer = window.prompt(
        `${character.name}のスキル\n\n${skillMessage}\n\n番号を入力してください。`
    );

    // キャンセル
    if (answer === null) return;

    const skillIndex = Number(answer) - 1;

    if (
        !Number.isInteger(skillIndex) ||
        skillIndex < 0 ||
        skillIndex >= skills.length
    ) {

        gameManager.uiManager.updateBattleMessage(
            "正しいスキル番号を入力してください。"
        );

        return;
    }

    const selectedSkill = skills[skillIndex];


   
    // 全体回復魔法の場合
    if (selectedSkill.type === "allHeal") {

        // パーティー全員を対象にしてスキルを使用
        gameManager.executeSkill(
            selectedSkill.id
        );

        return;
    }


   // 全体攻撃スキルの場合
if (selectedSkill.type === "allAttack") {

    // 敵全員を対象にしてスキルを使用
    gameManager.executeSkill(
        selectedSkill.id
    );

    return;
}


    // 回復魔法の場合
    if (selectedSkill.type === "heal") {

        const party = gameManager.player.getParty();

        const partyMessage = party.map(
            (member, index) => {

                return `${index + 1}. ${member.name} HP ${member.hp}/${member.maxHp}`;
            }
        ).join("\n");

        const targetAnswer = window.prompt(
            `${selectedSkill.name}\n\n回復する味方を選択してください。\n\n${partyMessage}\n\n番号を入力してください。`
        );

        if (targetAnswer === null) return;

        const targetIndex = Number(targetAnswer) - 1;

        if (
            !Number.isInteger(targetIndex) ||
            targetIndex < 0 ||
            targetIndex >= party.length
        ) {

            gameManager.uiManager.updateBattleMessage(
                "正しい対象番号を入力してください。"
            );

            return;
        }

        gameManager.executeSkill(
            selectedSkill.id,
            party[targetIndex].id
        );

        return;
    }

    // 攻撃魔法の場合
    if (selectedSkill.type === "attack") {

        gameManager.uiManager.showTargetSelection(
            gameManager.currentEnemies,

            // 敵を選択したとき
            (enemy) => {

                gameManager.executeSkill(
                    selectedSkill.id,
                    null,
                    enemy
                );
            },

            // キャンセルしたとき
            () => {

                gameManager.uiManager.updateBattleMessage(
                    "スキルをキャンセルしました。"
                );
            }
        );

        return;
    }
}



/* =========================
   結果画面のボタン
========================= */


function setupResultButtons() {

    // マップ選択画面へ戻るボタン
    const mapButton = document.getElementById(
        "result-map-button"
    );

    if (mapButton) {

        mapButton.addEventListener("click", () => {

            // 勝利・敗北に関係なくマップ選択画面へ戻る
            gameManager.returnToMap();

        });
    }
}



/* =========================
   ゲーム起動
========================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeGame
);
