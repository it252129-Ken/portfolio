
/* =========================
   CHRONICLES OF FOURIA
   音楽管理クラス
========================= */

export default class AudioManager {

    constructor() {

        // 音楽ファイルの登録
        this.music = {
            title: "Resource/Music/TitleBGM.mp3",
            victory: "Resource/Music/勝利.mp3",
            defeat: "Resource/Music/負け.mp3",
            grassland: "Resource/Music/平原.mp3",
            desert: "Resource/Music/砂漠.mp3",
            snow: "Resource/Music/氷結.mp3",
            castle: "Resource/Music/古城.mp3",

           // ボス専用BGM
           grasslandBoss: "Resource/Music/平原ボス.mp3",
           volcanoBoss: "Resource/Music/砂漠ボス.mp3",
           snowBoss: "Resource/Music/雪山戦.mp3",
           castleBoss: "Resource/Music/ディオス戦.mp3"
        };

       // =========================
       // 効果音ファイルの登録
       // =========================

       this.se = {
      slash: "Resource/Music/スラッシュ.mp3",
    heal: "Resource/Music/ヒール.mp3",
    fire: "Resource/Music/ファイア.mp3",
    flameBurst: "Resource/Music/フレイムバースト.mp3",
    holyHeal: "Resource/Music/ホリーヒール.mp3",
    arrow: "Resource/Music/矢を放つ.mp3",
   mpError: "Resource/Music/Mpなし.mp3",

             // 職業別の通常攻撃
   swordsmanAttack: "Resource/Music/勇者通常.mp3",
    mageAttack: "Resource/Music/魔法通常.mp3",
    archerAttack: "Resource/Music/弓通常.mp3",
    priestAttack: "Resource/Music/僧侶通常.mp3",
   stageSelect: "Resource/Music/さあ、いくぞ！.mp3",
   walk: "Resource/Music/歩く.mp3",
   surprise: "Resource/Music/驚き.mp3"
        };


// =========================
// キャラクターボイス
// =========================

this.voices = {
    swordsman: [
        "Resource/Music/勇者1.mp3",
        "Resource/Music/勇者2.mp3",
        "Resource/Music/勇者3.mp3"
    ],

    mage: [
        "Resource/Music/魔法使い1.mp3",
        "Resource/Music/魔法使い2.mp3",
        "Resource/Music/魔法使い3.mp3"
    ],

    priest: [
        "Resource/Music/僧侶1.mp3",
        "Resource/Music/僧侶2.mp3",
        "Resource/Music/僧侶3.mp3"
    ],

    archer: [
        "Resource/Music/弓兵1.mp3",
        "Resource/Music/弓兵2.mp3",
        "Resource/Music/弓兵3.mp3"
    ]
};

        // 音楽再生用オブジェクト
        this.audio = new Audio();

        // 音量
        this.audio.volume = 0.4;

        // 現在再生している曲
        this.currentMusic = null;

       // 移動中の足音
       this.walkAudio = null;
    }


    // BGM再生
    playBGM(musicName, loop = true) {

        const musicPath = this.music[musicName];

        if (!musicPath) {
            console.error("音楽が見つかりません:", musicName);
            return;
        }

        // 同じ曲が再生中なら再スタートしない
        if (this.currentMusic === musicName &&
            !this.audio.paused) {
            return;
        }

        this.audio.pause();

        this.audio.src = musicPath;
        this.audio.loop = loop;
        this.currentMusic = musicName;

        this.audio.currentTime = 0;

        this.audio.play().catch(error => {
            console.log("音楽を再生できませんでした:", error);
        });
    }

   // =========================
// 効果音再生
// =========================

playSE(seName) {

    // 効果音ファイルを取得
    const sePath = this.se[seName];

    if (!sePath) {
        console.error("効果音が見つかりません:", seName);
        return;
    }

    // 効果音を再生
    const seAudio = new Audio(sePath);

    // 効果音の音量
    seAudio.volume = 0.6;

    seAudio.play().catch(error => {
        console.log("効果音を再生できませんでした:", error);
    });
}

   // =========================
// キャラクターボイス再生
// =========================

playCharacterVoice(characterId) {

    const voiceList = this.voices[characterId];

    if (!voiceList || voiceList.length === 0) {
        console.error("キャラクターボイスが見つかりません:", characterId);
        return;
    }

    // 3種類からランダムに選択
    const randomIndex = Math.floor(Math.random() * voiceList.length);

    const voicePath = voiceList[randomIndex];

    // ボイスを再生
    const voiceAudio = new Audio(voicePath);
    voiceAudio.volume = 0.8;

    voiceAudio.play().catch(error => {
        console.log("ボイスを再生できませんでした:", error);
    });
}

   /* =========================
   足音のループ再生
========================= */

playWalkSE() {

    // すでに再生中なら何もしない
    if (this.walkAudio && !this.walkAudio.paused) {
        return;
    }

    this.walkAudio = new Audio(this.se.walk);

    // 繰り返し再生
    this.walkAudio.loop = true;

    // 音量
    this.walkAudio.volume = 0.6;

    this.walkAudio.play().catch(error => {
        console.log("足音を再生できませんでした:", error);
    });
}


/* =========================
   足音の停止
========================= */

stopWalkSE() {

    if (!this.walkAudio) return;

    this.walkAudio.pause();
    this.walkAudio.currentTime = 0;
    this.walkAudio = null;
}



    // 音楽停止
    stopBGM() {

        this.audio.pause();
        this.audio.currentTime = 0;
        this.currentMusic = null;
    }
}

