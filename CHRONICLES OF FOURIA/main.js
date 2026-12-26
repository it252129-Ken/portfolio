/* =========================
   CHRONICLES OF FOURIA
   ゲーム起動・操作管理
========================= */

// ゲーム管理クラス
import GameManager from "./js/GameManager.js";

// ゲーム管理インスタンス
let gameManager = null;

// 現在表示しているスキル一覧
let currentSkillList = [];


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

   setupSkillSelection();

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
   スキル選択画面の設定
========================= */

function setupSkillSelection() {

    const skillList = document.getElementById("skill-list");
    const cancelButton = document.getElementById("skill-cancel-button");
    const skillWindow = document.getElementById("skill-selection");

    if (!skillList || !cancelButton || !skillWindow) {
        console.error("スキル選択画面のHTMLが見つかりません。");
        return;
    }

    // スキルをクリックしたとき
    skillList.addEventListener("click", (event) => {

        const button = event.target.closest(".skill-select-button");

        if (!button) return;

        const index = Number(button.dataset.skillIndex);

        if (!Number.isInteger(index)) return;

        const selectedSkill = currentSkillList[index];

        if (!selectedSkill) return;

        skillWindow.classList.add("hidden");

        executeSelectedSkill(selectedSkill);
    });

    // キャンセルボタン
    cancelButton.addEventListener("click", () => {

        skillWindow.classList.add("hidden");

        gameManager.uiManager.updateBattleMessage(
            "スキル選択をキャンセルしました。"
        );
    });
}


/* =========================
   スキル選択画面を表示
========================= */

function useSkillFromMenu() {

    const battleSystem = gameManager.battleSystem;

    if (!battleSystem || battleSystem.isBattleOver) {
        return;
    }

    const character = battleSystem.getCurrentCharacter();

    if (!character) return;

    const skills = gameManager.skillSystem.getSkills(
        character.id
    );

    if (skills.length === 0) {

        gameManager.uiManager.updateBattleMessage(
            `${character.name}は使用できるスキルがありません。`
        );

        return;
    }

    const skillWindow = document.getElementById("skill-selection");
    const skillList = document.getElementById("skill-list");

    if (!skillWindow || !skillList) return;

    currentSkillList = skills;

    skillList.innerHTML = "";

    skills.forEach((skill, index) => {

        const button = document.createElement("button");

        button.className = "skill-select-button";
        button.dataset.skillIndex = index;

        // キャラクターごとに色を設定
        let colorClass = "";

        if (skill.id === "holyHeal") {
            colorClass = "skill-holy";
        }
        else if (skill.owner === "swordsman") {
            colorClass = "skill-sword";
        }
        else if (skill.owner === "mage") {
            colorClass = "skill-magic";
        }
        else if (skill.owner === "priest") {
            colorClass = "skill-heal";
        }
        else if (skill.owner === "archer") {
            colorClass = "skill-archer";
        }

        button.classList.add(colorClass);

        button.textContent =
            `${skill.name}　(MP ${skill.mpCost})`;

        skillList.appendChild(button);
    });

    skillWindow.classList.remove("hidden");
}


/* =========================
   選択したスキルを実行
========================= */

function executeSelectedSkill(selectedSkill) {

    // 全体回復魔法
    if (selectedSkill.type === "allHeal") {

        gameManager.executeSkill(selectedSkill.id);

        return;
    }

    // 全体攻撃スキル
    if (selectedSkill.type === "allAttack") {

        gameManager.executeSkill(selectedSkill.id);

        return;
    }

    // 回復魔法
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

    // 攻撃魔法・単体攻撃スキル
    if (selectedSkill.type === "attack") {

        gameManager.uiManager.showTargetSelection(
            gameManager.currentEnemies,

            (enemy) => {

                gameManager.executeSkill(
                    selectedSkill.id,
                    null,
                    enemy
                );
            },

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
