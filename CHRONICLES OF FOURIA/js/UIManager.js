
/* =========================
   CHRONICLES OF FOURIA
   UI管理クラス
========================= */

export default class UIManager {

    constructor() {

       this.screens = {
    title: document.getElementById("title-screen"),
    map: document.getElementById("map-screen"),
    shop: document.getElementById("shop-screen"),
    monsterBook: document.getElementById("monster-book-screen"),
    travel: document.getElementById("travel-screen"),
    battle: document.getElementById("battle-screen"),
    result: document.getElementById("result-screen")
};

    }


    /* =========================
       画面切り替え
    ========================= */

    showScreen(screenName) {

        // すべての画面を非表示
        Object.values(this.screens).forEach(screen => {

            if (screen) {
                screen.classList.add("hidden");
            }
        });

        // 指定された画面を表示
        const targetScreen = this.screens[screenName];

        if (targetScreen) {
            targetScreen.classList.remove("hidden");
        }
    }


    /* =========================
       タイトル画面
    ========================= */

    showTitleScreen() {

        this.showScreen("title");
    }


    /* =========================
       マップ選択画面
    ========================= */

    showMapScreen() {

        this.showScreen("map");
    }

   /* =========================
   ショップ画面
========================= */

showShopScreen() {

    this.showScreen("shop");
}


   /* =========================
   モンスター図鑑画面
========================= */

showMonsterBookScreen() {

    this.showScreen("monsterBook");
}


   /* =========================
   モンスター図鑑一覧表示
========================= */

renderMonsterBook(monsterBookManager) {

    const list = document.getElementById(
        "monster-book-list"
    );

    if (!list) return;

    // 一覧を初期化
    list.innerHTML = "";

    // モンスター情報を取得
    const monsters =
        monsterBookManager.getMonsterList();

    monsters.forEach(monster => {

    // モンスター項目
    const item = document.createElement("div");

    item.className = "monster-book-item";

    // 通常種
    const normalItem = document.createElement("div");

    normalItem.textContent =
        monster.normalDiscovered
            ? monster.name
            : "？？？";

    // 色違い
    const shinyItem = document.createElement("div");

    shinyItem.textContent =
        monster.shinyDiscovered
            ? `${monster.name}（色違い）`
            : "？？？（色違い）";

    // ボス表示
    if (monster.isBoss) {
        normalItem.textContent += " 【BOSS】";
    }

    item.appendChild(normalItem);
    item.appendChild(shinyItem);

    list.appendChild(item);

  });

}



    /* =========================
       ショップ画面更新
    ========================= */

    updateShop(player, items, message = "いらっしゃいませ！") {

        // 所持ゴールド
        const goldElement = document.getElementById(
            "shop-gold"
        );

        if (goldElement) {
            goldElement.textContent =
                `所持ゴールド：${player.gold} G`;
        }

        // 商品一覧
        const itemList = document.getElementById(
            "shop-item-list"
        );

        if (!itemList) return;

        // 商品を表示
        itemList.innerHTML = items.map(item => {

            return `
                <div class="shop-item">

                    <h3>${this.escapeHTML(item.name)}</h3>

                    <p>${this.escapeHTML(item.description)}</p>

                    <p>価格：${item.price} G</p>

                    <button
                        class="shop-buy-button"
                        data-item-id="${this.escapeHTML(item.id)}"
                    >
                        購入する
                    </button>

                </div>
            `;

        }).join("");

        // ショップメッセージ
        const messageElement = document.getElementById(
            "shop-message"
        );

        if (messageElement) {
            messageElement.textContent = message;
        }
    }


/* =========================
   コース移動演出画面
========================= */

showTravelScreen(mapId) {

    // コースごとの背景画像
    const backgrounds = {
        grassland: "Resource/Maps/Map1.png",
        volcano: "Resource/Maps/Map2.png",
        snow: "Resource/Maps/Map3.png",
        castle: "Resource/Maps/Map4.png"
    };

    const background = document.getElementById(
        "travel-background"
    );

    const effects = document.getElementById(
        "travel-effects"
    );

    const alert = document.getElementById(
        "travel-alert"
    );

    // 背景を設定
    if (background) {
        background.style.backgroundImage =
            `url("${backgrounds[mapId]}")`;
    }

    // 速度エフェクトを表示
    if (effects) {
        effects.style.display = "block";
    }

    // 「！」を最初は非表示
    if (alert) {
        alert.classList.add("hidden");
    }

    // 移動画面を表示
    this.showScreen("travel");
}


/* =========================
   発見マーク表示
========================= */

showTravelAlert() {

    const alert = document.getElementById(
        "travel-alert"
    );

    if (alert) {
        alert.classList.remove("hidden");
    }
}
   



    /* =========================
       戦闘画面
    ========================= */

    showBattleScreen() {

        this.showScreen("battle");
    }


    /* =========================
       結果画面
    ========================= */

    showResultScreen() {

        this.showScreen("result");
    }


    /* =========================
       マップ名表示
    ========================= */

    updateMapName(mapName) {

        const element = document.getElementById(
            "battle-map-name"
        );

        if (element) {
            element.textContent = mapName;
        }
    }


    /* =========================
       パーティー情報更新
    ========================= */

    updatePartyStatus(party) {

        if (!party) return;

        party.forEach(character => {

            const hpElement = document.getElementById(
                `${character.id}-hp`
            );

            const mpElement = document.getElementById(
                `${character.id}-mp`
            );

            const statusElement = document.getElementById(
                `${character.id}-status`
            );

            if (hpElement) {

                hpElement.textContent =
                    `${character.hp}/${character.maxHp}`;
            }

            if (mpElement) {

                mpElement.textContent =
                    `${character.mp}/${character.maxMp}`;
            }

            // 戦闘不能の表示
            if (statusElement) {

                statusElement.classList.toggle(
                    "dead",
                    !character.isAlive()
                );
            }
        });
    }


   /* =========================
   敵情報更新
========================= */

updateEnemyStatus(enemies) {

    const element = document.getElementById(
        "enemy-status"
    );

    if (!element || !enemies) return;

    element.innerHTML = enemies.map(enemy => {

        const status = enemy.isAlive()
            ? `HP：${enemy.hp} / ${enemy.maxHp}`
            : "撃破";

        return `
            <div class="enemy-status-item">
                <h3>${this.escapeHTML(enemy.name)}</h3>
                <p>${status}</p>
            </div>
        `;

    }).join("");
}




/* =========================
   ターゲット選択画面
========================= */

showTargetSelection(enemies, onSelect, onCancel) {

    const container = document.getElementById(
        "target-selection"
    );

    const list = document.getElementById(
        "target-list"
    );

    if (!container || !list) return;

    // 選択画面を表示
    container.classList.remove("hidden");

    // 選択肢を初期化
    list.innerHTML = "";

    // 生存している敵だけ表示
    enemies.filter(enemy => enemy.isAlive()).forEach(enemy => {

        const button = document.createElement("button");

        button.className = "target-button";

        button.innerHTML = `
            ${this.escapeHTML(enemy.name)}
            <br>
            HP：${enemy.hp} / ${enemy.maxHp}
        `;

        button.addEventListener("click", () => {

            this.hideTargetSelection();

            onSelect(enemy);
        });

        list.appendChild(button);
    });

    // キャンセルボタン
    const cancelButton = document.getElementById(
        "target-cancel-button"
    );

    if (cancelButton) {

        cancelButton.onclick = () => {

            this.hideTargetSelection();

            if (onCancel) {
                onCancel();
            }
        };
    }
}


/* =========================
   ターゲット選択を閉じる
========================= */

hideTargetSelection() {

    const container = document.getElementById(
        "target-selection"
    );

    if (container) {
        container.classList.add("hidden");
    }
}
   

    /* =========================
       行動キャラクター表示
    ========================= */

    updateCurrentCharacter(character) {

        // 全員の強調表示を解除
        const statusElements = document.querySelectorAll(
            ".character-status"
        );

        statusElements.forEach(element => {

            element.classList.remove("active-turn");
        });

        if (!character) return;

        // 現在行動するキャラクターを強調
        const currentElement = document.getElementById(
            `${character.id}-status`
        );

        if (currentElement) {

            currentElement.classList.add("active-turn");
        }
    }


    /* =========================
       戦闘ログ更新
    ========================= */

    updateBattleLog(logs) {

        const element = document.getElementById(
            "battle-log"
        );

        if (!element || !logs) return;

        element.innerHTML = "";

        logs.forEach(message => {

            const logItem = document.createElement("p");

            logItem.textContent = message;

            element.appendChild(logItem);
        });

        // 最新ログまでスクロール
        element.scrollTop = element.scrollHeight;
    }


    /* =========================
       戦闘メッセージ
    ========================= */

    updateBattleMessage(message) {

    const element = document.getElementById(
        "battle-message"
    );

    if (element) {

        element.textContent = message;

        // メッセージが空なら枠ごと非表示
        element.style.display = message ? "" : "none";
    }
}

    /* =========================
       結果画面更新
    ========================= */

    updateResult(result, mapName) {

        const titleElement = document.getElementById(
            "result-title"
        );

        const descriptionElement = document.getElementById(
            "result-description"
        );

        if (result === "victory") {

            if (titleElement) {
                titleElement.textContent = "VICTORY!";
            }

            if (descriptionElement) {

                descriptionElement.textContent =
                    `${mapName}の戦いに勝利しました！`;
            }

        } else {

            if (titleElement) {
                titleElement.textContent = "GAME OVER";
            }

            if (descriptionElement) {

                descriptionElement.textContent =
                    `${mapName}で敗北しました……`;
            }
        }
    }


    /* =========================
       戦闘画面全体更新
    ========================= */

    updateBattleUI(battleSystem, player) {

        if (!battleSystem || !player) return;

        // パーティー情報
        this.updatePartyStatus(
            player.getParty()
        );

     // 敵情報
this.updateEnemyStatus(
    battleSystem.enemies
);

        // 現在の行動キャラクター
        this.updateCurrentCharacter(
            battleSystem.getCurrentCharacter()
        );

        // 戦闘ログ
        this.updateBattleLog(
            battleSystem.getBattleLog()
        );
    }


    /* =========================
       HTML文字列の安全な表示
    ========================= */

    escapeHTML(value) {

        return String(value).replace(
            /[&<>"']/g,
            character => {

                const entities = {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#039;"
                };

                return entities[character];
            }
        );
    }
}

