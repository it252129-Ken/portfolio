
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
                id: "manaPotion",
                name: "MP回復薬",
                description: "MPを30回復する。",
                price: 70,
                type: "consumable"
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
        const item = this.getItem(itemId);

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

}
