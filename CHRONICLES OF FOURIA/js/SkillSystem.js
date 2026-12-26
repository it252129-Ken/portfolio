
/* =========================
   CHRONICLES OF FOURIA
   スキル管理クラス
========================= */

export default class SkillSystem {

    constructor(audioManager) {
        this.audioManager = audioManager;

        // スキル情報
        this.skills = {

            // 勇者のスキル
            slash: {
                id: "slash",
                name: "スラッシュ",
                type: "attack",
                owner: "swordsman",
                mpCost: 10,
                power: 30,
                hitCount: 2,
                fixedDamage: true
            },

            // 弓兵のスキル
            spreadShot: {
                id: "spreadShot",
                name: "3連打ち",
                type: "attack",
                owner: "archer",
                mpCost: 15,
                power: 20,
                hitCount: 3,
                fixedDamage: true
            },

             // 勇者の全体攻撃スキル
            braveSlash: {
                id: "braveSlash",
                name: "ブレイブスラッシュ",
                type: "allAttack",
                owner: "swordsman",
                mpCost: 30,
                power: 1.5
            },

            // 弓兵の全体攻撃スキル
            arrowRain: {
                id: "arrowRain",
                name: "アローレイン",
                type: "allAttack",
                owner: "archer",
                mpCost: 35,
                power: 1.2
            },


            // 魔法使いの攻撃魔法
            fire: {
                id: "fire",
                name: "ファイア",
                type: "attack",
                owner: "mage",
                mpCost: 15,
                power: 40
            },

            flameBurst: {
                id: "flameBurst",
                name: "フレイムバースト",
                type: "attack",
                owner: "mage",
                mpCost: 30,
                power: 80
            },

            // 僧侶の回復魔法
            heal: {
                id: "heal",
                name: "ヒール",
                type: "heal",
                owner: "priest",
                mpCost: 15,
                power: 50
            },

            holyHeal: {
                id: "holyHeal",
                name: "ホーリーヒール",
                type: "heal",
                owner: "priest",
                mpCost: 30,
                power: 100
            },
               
            // 僧侶の全体回復魔法
            areaHeal: {
                id: "areaHeal",
                name: "エリアヒール",
                type: "allHeal",
                owner: "priest",
                mpCost: 20,
                power: 30
            }
    
        };
    }


    /* =========================
       スキル一覧取得
    ========================= */

    getSkills(characterId) {

        return Object.values(this.skills).filter(
            skill => skill.owner === characterId
        );
    }


    /* =========================
       スキル取得
    ========================= */

    getSkill(skillId) {

        return this.skills[skillId] ?? null;
    }


    /* =========================
       スキル使用
    ========================= */

    useSkill(skillId, user, target) {

        const skill = this.getSkill(skillId);

        // スキルが存在しない
        if (!skill) {
            return {
                success: false,
                message: "スキルが存在しません。"
            };
        }

        // 使用者が存在しない
        if (!user || !user.isAlive()) {
            return {
                success: false,
                message: "スキルを使用できません。"
            };
        }

        // 使用キャラクターの確認
        if (user.id !== skill.owner) {
            return {
                success: false,
                message: "このキャラクターは使用できません。"
            };
        }

       // MP不足
if (user.mp < skill.mpCost) {

    // MP不足の効果音
    this.audioManager?.playSE("mpError");

    return {
        success: false,
        message: "MPが足りません。"
    };
}
       

        // 攻撃スキル
        if (skill.type === "attack") {

            if (!target || !target.isAlive()) {
                return {
                    success: false,
                    message: "攻撃対象がいません。"
                };
            }

            // MP消費
            user.useMp(skill.mpCost);

            const hitCount = skill.hitCount || 1;

            let totalDamage = 0;
            const hitMessages = [];

            // 複数回攻撃
            for (let i = 0; i < hitCount; i++) {

                // 敵が倒れたら攻撃終了
                if (!target.isAlive()) {
                    break;
                }

                let damage;

                if (skill.fixedDamage) {

                    // 固定ダメージ
                    damage = skill.power;

                } else {

                    // 通常の攻撃魔法
                    damage = Math.max(
                        1,
                        skill.power + user.attack - target.defense
                    );
                }

                // ダメージ適用
                const actualDamage = Math.min(
                    target.hp,
                    damage
                );

                target.hp = Math.max(
                    0,
                    target.hp - damage
                );

                totalDamage += actualDamage;

                hitMessages.push(
                    `${i + 1}回目 ${actualDamage}ダメージ`
                );
            }

            return {
                success: true,
                skill: skill.name,
                damage: totalDamage,
                heal: 0,
                message:
                    `${user.name}は${skill.name}を使用！ ` +
                    `${target.name}に${totalDamage}ダメージ！ ` +
                    `(${hitMessages.join(" / ")})`
            };
        }
       
        // 全体攻撃スキル
        if (skill.type === "allAttack") {

            if (!Array.isArray(target)) {
                return {
                    success: false,
                    message: "攻撃対象がいません。"
                };
            }

            // 生存している敵がいるか確認
            const aliveEnemies = target.filter(
                enemy => enemy && enemy.isAlive()
            );

            if (aliveEnemies.length === 0) {
                return {
                    success: false,
                    message: "攻撃対象がいません。"
                };
            }

            // MP消費
            user.useMp(skill.mpCost);

            let totalDamage = 0;
            const attackMessages = [];

            // 敵全員に攻撃
            aliveEnemies.forEach(enemy => {

                // 攻撃力 × スキル倍率 - 敵の防御力
                const damage = Math.max(
                    1,
                    Math.floor(
                        user.attack * skill.power -
                        enemy.defense
                    )
                );

                const actualDamage = Math.min(
                    enemy.hp,
                    damage
                );

                enemy.hp = Math.max(
                    0,
                    enemy.hp - damage
                );

                totalDamage += actualDamage;

                attackMessages.push(
                    `${enemy.name}に${actualDamage}ダメージ！`
                );

            });

            return {
                success: true,
                skill: skill.name,
                damage: totalDamage,
                heal: 0,
                message:
                    `${user.name}は${skill.name}を使用！ ` +
                    attackMessages.join(" ")
            };
        }

               // 全体回復魔法
        if (skill.type === "allHeal") {

            if (!Array.isArray(target)) {
                return {
                    success: false,
                    message: "回復対象がいません。"
                };
            }

            // 生存している味方全員を回復
            const healMessages = [];

            // MP消費
            user.useMp(skill.mpCost);

            let totalHeal = 0;

            target.forEach(member => {

                if (!member || !member.isAlive()) {
                    return;
                }

                const actualHeal = member.heal(
                    skill.power
                );

                totalHeal += actualHeal;

                healMessages.push(
                    `${member.name}のHPが${actualHeal}回復！`
                );
            });

            return {
                success: true,
                skill: skill.name,
                damage: 0,
                heal: totalHeal,
                message:
                    `${user.name}は${skill.name}を使用！ ` +
                    healMessages.join(" ")
            };
        }


        // 回復魔法
        if (skill.type === "heal") {

            if (!target || !target.isAlive()) {
                return {
                    success: false,
                    message: "回復対象がいません。"
                };
            }

            // MP消費
            user.useMp(skill.mpCost);

            const actualHeal = target.heal(
                skill.power
            );

            return {
                success: true,
                skill: skill.name,
                damage: 0,
                heal: actualHeal,
                message:
                    `${user.name}は${skill.name}を使用！ ` +
                    `${target.name}のHPが${actualHeal}回復！`
            };
        }


        return {
            success: false,
            message: "スキルを使用できません。"
        };
    }
}
