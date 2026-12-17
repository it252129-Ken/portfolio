
/* =========================
   CHRONICLES OF FOURIA
   モンスター図鑑管理クラス
========================= */

export default class MonsterBookManager {

    constructor() {

        // 発見したモンスターを保存
        this.discoveredMonsters = new Set();

    }


    /* =========================
       モンスターを登録
    ========================= */

    registerMonster(enemy) {

        if (!enemy) return;

        // 通常種と色違いを別々に管理
        const monsterKey = enemy.isShiny
            ? `${enemy.id}_shiny`
            : enemy.id;

        this.discoveredMonsters.add(monsterKey);

        console.log(
            `図鑑登録：${enemy.name}`
        );

    }


    /* =========================
       発見済みか確認
    ========================= */

    isDiscovered(enemy) {

        const monsterKey = enemy.isShiny
            ? `${enemy.id}_shiny`
            : enemy.id;

        return this.discoveredMonsters.has(
            monsterKey
        );

    }


    /* =========================
       登録数を取得
    ========================= */

    getDiscoveredCount() {

        return this.discoveredMonsters.size;

    }

}
