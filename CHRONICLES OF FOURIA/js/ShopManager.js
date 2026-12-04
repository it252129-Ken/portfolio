
/* =========================
   CHRONICLES OF FOURIA
   ショップ管理クラス
========================= */

export default class ShopManager {

    constructor(player) {

        this.player = player;

        // ショップの商品一覧
        this.items = [

            {
                id: "potion",
                name: "回復薬",
                description: "HPを50回復する。",
                price: 50,
                sellPrice: 25,
                type: "consumable"
            },

            {
                id: "manaPotion",
                name: "魔力薬",
                description: "MPを30回復する。",
                price: 70,
                sellPrice: 35,
                type: "consumable"
            },

            {
                id: "ironSword",
                name: "鉄の剣",
                description: "剣士の攻撃力を強化する。",
                price: 300,
                sellPrice: 150,
                type: "weapon"
            },

            {
                id: "ironShield",
                name: "鉄の盾",
                description: "防御力を強化する。",
                price: 250,
                sellPrice: 125,
                type: "armor"
            }
        ];

    }


    // 商品一覧を取得
    getItems() {

        return this.items;

    }

   // 商品情報を取得
getItem(itemId) {

    return this.items.find(
        item => item.id === itemId
    );

}

  // 商品を購入
buyItem(itemId) {

    // 商品を探す
    const item = this.items.find(
        item => item.id === itemId
    );

    // 商品が存在しない場合
    if (!item) {
        return {
            success: false,
            message: "商品が見つかりません。"
        };
    }

    // ゴールドが足りない場合
    if (this.player.gold < item.price) {
        return {
            success: false,
            message: "ゴールドが足りません。"
        };
    }

    // ゴールドを消費
    this.player.spendGold(item.price);

    // 所持アイテムに追加
    this.player.addItem(item.id);

    return {
        success: true,
        message: `${item.name}を購入しました！`
    };
}

   // 商品を売却
sellItem(itemId) {

    // 商品を探す
    const item = this.items.find(
        item => item.id === itemId
    );

    // 商品が存在しない場合
    if (!item) {
        return {
            success: false,
            message: "このアイテムは売却できません。"
        };
    }

    // アイテムを所持しているか確認
    const inventoryItem = this.player.inventory.find(
        inventoryItem => inventoryItem.id === itemId
    );

    if (!inventoryItem || inventoryItem.count <= 0) {
        return {
            success: false,
            message: "売却するアイテムを持っていません。"
        };
    }

    // アイテムを1個削除
    this.player.removeItem(itemId);

    // 売却金額を獲得
    this.player.addGold(item.sellPrice);

    return {
        success: true,
        message: `${item.name}を${item.sellPrice}Gで売却しました！`
    };
}

}

