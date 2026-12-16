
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

        // 音楽再生用オブジェクト
        this.audio = new Audio();

        // 音量
        this.audio.volume = 0.4;

        // 現在再生している曲
        this.currentMusic = null;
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


    // 音楽停止
    stopBGM() {

        this.audio.pause();
        this.audio.currentTime = 0;
        this.currentMusic = null;
    }
}

