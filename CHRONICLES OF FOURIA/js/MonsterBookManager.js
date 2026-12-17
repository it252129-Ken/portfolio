
/* =========================
   CHRONICLES OF FOURIA
   モンスター図鑑管理クラス
========================= */

export default class MonsterBookManager {

    constructor() {

        // 発見したモンスターを保存
        this.discoveredMonsters = new Set();

        // モンスター一覧
        this.monsters = [

            // 緑の平原
            { id: "kinoko", name: "キノコ" },
            { id: "greenSlime", name: "グリーンスライム" },
            { id: "hana", name: "フラワーモンスター" },
            { id: "treant", name: "トレント" },
            { id: "troll", name: "トロール" },

            // 灼熱の火山
            { id: "mummy", name: "マミー" },
            { id: "golem", name: "ゴーレム" },
            { id: "zombie", name: "ゾンビ" },
            { id: "skeleton", name: "スケルトン" },

            // 氷結の雪山
            { id: "yeti", name: "イエティ" },
            { id: "brown", name: "ブラウンモンスター" },
            { id: "kaeru", name: "キングフロッグ" },
            { id: "crystalDragon", name: "クリスタルドラゴン" },
            { id: "lamia", name: "ラミア" },

            // 暗黒の古城
            { id: "daemon", name: "デーモン" },
            { id: "dragon", name: "ドラゴン" },
            { id: "darkKnight", name: "ダークナイト" },
            { id: "gargoyle", name: "ガーゴイル" },
            { id: "shinigami", name: "死神" },
            { id: "medusa", name: "メデューサ" },
            { id: "mimic", name: "ミミック" },

            // ボスモンスター
            { id: "grassdragon", name: "グラスドラゴン", isBoss: true },
            { id: "ruinsMaster", name: "遺跡の主", isBoss: true },
            { id: "whiteGhost", name: "ホワイトゴースト", isBoss: true },
            { id: "dios", name: "魔王ディオス", isBoss: true }

        ];

    }


    /* =========================
       モンスターを登録
    ========================= */

    registerMonster(enemy) {

        if (!enemy) return;

        const monsterKey = enemy.isShiny
            ? `${enemy.id}_shiny`
            : enemy.id;

        this.discoveredMonsters.add(monsterKey);

        console.log(`図鑑登録：${enemy.name}`);

    }


    /* =========================
       発見済みか確認
    ========================= */

    isDiscovered(enemy) {

        const monsterKey = enemy.isShiny
            ? `${enemy.id}_shiny`
            : enemy.id;

        return this.discoveredMonsters.has(monsterKey);

    }


    /* =========================
       登録数を取得
    ========================= */

    getDiscoveredCount() {

        return this.discoveredMonsters.size;

    }

   /* =========================
   図鑑一覧を取得
========================= */

getMonsterList() {

    return this.monsters.map(monster => {

        const normalDiscovered =
            this.discoveredMonsters.has(monster.id);

        const shinyDiscovered =
            this.discoveredMonsters.has(
                `${monster.id}_shiny`
            );

        return {
            ...monster,
            normalDiscovered,
            shinyDiscovered
        };

    });

}

}
