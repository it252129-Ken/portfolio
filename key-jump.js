const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");


// =========================
// シーン
// =========================

const Scene = {
    Title: 0,
    GamePlay: 1,
    GameClear: 2,
    HowToPlay: 3,
    CourseSelect: 4,
    CourseEditor: 5
};

let scene = Scene.Title;


// =========================
// マップ
// =========================

const MAP_WIDTH = 48;
const MAP_HEIGHT = 25;

const TILE_SIZE = 40;

const mapData = [];


// =========================
// コースエディター設定
// =========================


const editorGrid = {
    startX: 96,
    startY: 80,
    cellSize: 16,
    columns: 48,
    rows: 25
};

// 配置した足場を保存する配列
let editorPlatforms = [];

// スタート地点
let editorStart = null;

// ゴール地点
let editorGoal = null;

// エディターで配置した敵
let editorEnemies = [];

// 敵配置モード
let editorEnemyMode = false;

// =========================
// プレイヤー
// =========================

const player = {

    position: {
        x: 60,
        y: 850
    },

    width: 30,
    height: 30,

    speed: 300,

    velocityY: 0,

    isGround: false

};


// =========================
// 敵
// =========================

const enemies = [

    {
        position: { x: 360, y: 930 },
        width: 30,
        height: 30,
        speed: 160,
        direction: -1,
        velocityY: 0,
        isGround: true
    },

    {
        position: { x: 900, y: 930 },
        width: 30,
        height: 30,
        speed: 180,
        direction: -1,
        velocityY: 0,
        isGround: true
    },

    {
        position: { x: 1400, y: 570 },
        width: 30,
        height: 30,
        speed: 140,
        direction: 1,
        velocityY: 0,
        isGround: true
    },

    {
        position: { x: 1480, y: 210 },
        width: 30,
        height: 30,
        speed: 140,
        direction: -1,
        velocityY: 0,
        isGround: true
    }

];

// =========================
// キー入力
// =========================

const keys = {};

let spacePressedLastFrame = false;



// =========================
// キー入力（スマホ・PC対応）
// =========================

document.addEventListener("keydown", (event) => {

    // ブラウザのスクロール防止
    if (
        event.code === "Space" ||
        event.code === "ArrowLeft" ||
        event.code === "ArrowRight"
    ) {
        event.preventDefault();
    }

    keys[event.code] = true;

});

document.addEventListener("keyup", (event) => {

    keys[event.code] = false;

});

// =========================
// 別アプリへの切り替えなどで
// 操作が押しっぱなしになるのを防ぐ
// =========================

window.addEventListener("blur", () => {

    for (const key in keys) {

        keys[key] = false;

    }

});

// Eキーを押したとき
window.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() === "e") {
        editorEnemyMode = true;
    }
});

// Eキーを離したとき
window.addEventListener("keyup", (event) => {
    if (event.key.toLowerCase() === "e") {
        editorEnemyMode = false;
    }
});




// =========================
// スマホのタッチ操作
// =========================

const mobileButtons =
    document.querySelectorAll(
        ".mobile-controls button, .mobile-scene-controls button"
    );

mobileButtons.forEach(button => {

    const key = button.dataset.key;

    // タッチ開始
    button.addEventListener("pointerdown", (event) => {

        event.preventDefault();

        button.setPointerCapture(event.pointerId);

        keys[key] = true;

    });

    // タッチ終了
    function releaseKey(event) {

        event.preventDefault();

        keys[key] = false;

    }

    button.addEventListener("pointerup", releaseKey);

    button.addEventListener("pointercancel", releaseKey);

    button.addEventListener("lostpointercapture", () => {

        keys[key] = false;

    });

});



// =========================
// マップ初期化
// =========================

function initializeMap() {

    for (let y = 0; y < MAP_HEIGHT; y++) {

        mapData[y] = [];

        for (let x = 0; x < MAP_WIDTH; x++) {

            mapData[y][x] =
                (x === 0 ||
                 x === MAP_WIDTH - 1 ||
                 y === 0)
                    ? 1
                    : 0;

        }

    }


    // ゴール
    mapData[5][46] = 3;


    // 地面
    for (let x = 1; x < MAP_WIDTH - 1; x++) {

        if (
            (x >= 10 && x <= 12) ||
            (x >= 25 && x <= 27) ||
            (x >= 35 && x <= 38)
        ) {

            continue;

        }

        mapData[24][x] = 1;

    }


    // 小さい足場

    mapData[21][41] = 1;
    mapData[21][42] = 1;
    mapData[21][43] = 1;

    mapData[18][41] = 1;
    mapData[18][42] = 1;
    mapData[18][43] = 1;

    mapData[15][41] = 1;
    mapData[15][42] = 1;
    mapData[15][43] = 1;

    mapData[15][35] = 1;
    mapData[15][36] = 1;
    mapData[15][37] = 1;

    mapData[15][12] = 1;
    mapData[15][13] = 1;
    mapData[15][14] = 1;

    mapData[15][18] = 1;
    mapData[15][19] = 1;
    mapData[15][20] = 1;

    mapData[15][24] = 1;
    mapData[15][25] = 1;
    mapData[15][26] = 1;

    mapData[15][29] = 1;
    mapData[15][30] = 1;
    mapData[15][31] = 1;

    mapData[15][7] = 1;
    mapData[15][8] = 1;

    mapData[13][2] = 1;
    mapData[13][3] = 1;
    mapData[13][4] = 1;

    mapData[10][6] = 1;
    mapData[10][7] = 1;
    mapData[10][8] = 1;

    mapData[8][10] = 1;
    mapData[8][11] = 1;
    mapData[8][12] = 1;

    mapData[6][15] = 1;
    mapData[6][16] = 1;
    mapData[6][17] = 1;

    mapData[6][20] = 1;
    mapData[6][21] = 1;
    mapData[6][22] = 1;

    mapData[6][25] = 1;
    mapData[6][26] = 1;
    mapData[6][27] = 1;

    mapData[6][31] = 1;
    mapData[6][32] = 1;
    mapData[6][33] = 1;

    mapData[6][37] = 1;
    mapData[6][38] = 1;
    mapData[6][39] = 1;

    mapData[6][44] = 1;
    mapData[6][45] = 1;
    mapData[6][46] = 1;

}

 // =========================
// エディターのコースをゲームマップに変換
// =========================

function applyEditorCourse() {

    // マップを空にする
    for (let y = 0; y < MAP_HEIGHT; y++) {
        for (let x = 0; x < MAP_WIDTH; x++) {
            mapData[y][x] = 0;
        }
    }

    // 外周の壁
    for (let y = 0; y < MAP_HEIGHT; y++) {
        for (let x = 0; x < MAP_WIDTH; x++) {

            if (
                x === 0 ||
                x === MAP_WIDTH - 1 ||
                y === 0
            ) {
                mapData[y][x] = 1;
            }

        }
    }

    // 足場を反映
    editorPlatforms.forEach(platform => {
        mapData[platform.row][platform.column] = 1;
    });

    // ゴールを反映
    if (editorGoal !== null) {
        mapData[editorGoal.row][editorGoal.column] = 3;
    }

    // 敵を反映
    enemies.length = 0;

    editorEnemies.forEach(editorEnemy => {

        const x = editorEnemy.column * TILE_SIZE + 5;
        const y = editorEnemy.row * TILE_SIZE + 5;

        enemies.push({
            position: { x, y },
            width: 30,
            height: 30,
            speed: 160,
            direction: 1,
            velocityY: 0,
            isGround: false,
            initialPosition: { x, y }
        });

    });

    // スタート地点を反映
    if (editorStart !== null) {

        player.position.x =
            editorStart.column * TILE_SIZE + 5;

        player.position.y =
            editorStart.row * TILE_SIZE + 5;

        player.velocityY = 0;
        player.isGround = false;

    }

}








    // エディターで配置した敵をゲームに反映
    enemies.length = 0;

    editorEnemies.forEach(editorEnemy => {

        const x =
            editorEnemy.column * TILE_SIZE + 5;

        const y =
            editorEnemy.row * TILE_SIZE + 5;

        enemies.push({

            position: {
                x: x,
                y: y
            },

            width: 30,
            height: 30,

            speed: 160,
            direction: 1,

            velocityY: 0,
            isGround: false,

            // リトライ用の初期位置
            initialPosition: {
                x: x,
                y: y
            }

        });

    });



    // スタート地点をプレイヤーに反映
    if (editorStart !== null) {

        player.position.x =
            editorStart.column * TILE_SIZE + 5;

        player.position.y =
            editorStart.row * TILE_SIZE + 5;

        player.velocityY = 0;
        player.isGround = false;

    }




// =========================
// 初期化
// =========================

initializeMap();


//=============================
// Title
//==============================
function updateTitle() {

    // Qキー：ゲーム開始
    if (keys["KeyQ"]) {

        scene = Scene.GamePlay;

        keys["KeyQ"] = false;

        return;
    }

    // Eキー：説明書を開く
    if (keys["KeyE"]) {

        scene = Scene.HowToPlay;

        keys["KeyE"] = false;

        return;
    }

    // Cキー：コースエディターを開く
if (keys["KeyC"]) {

    scene = Scene.CourseEditor;

    keys["KeyC"] = false;

    return;

}

}



/* =========================
   説明書画面の更新
========================= */

function updateHowToPlay() {

    // Tキー：タイトルに戻る
    if (keys["KeyT"]) {

        scene = Scene.Title;

        keys["KeyT"] = false;

        return;
    }

}



/* =========================
   コースエディター更新
========================= */

// =========================
// コースエディター更新
// =========================

function updateCourseEditor() {

    // Tキーでタイトルへ戻る
    if (keys["KeyT"]) {

        scene = Scene.Title;
        keys["KeyT"] = false;

        return;

    }

    // Pキーでプレイテスト
    if (keys["KeyP"]) {

        // スタートとゴールが配置されているか確認
        if (editorStart === null || editorGoal === null) {

            console.log("スタートとゴールを配置してください！");

        }
        else {

            // 作成したコースをゲームに反映
            applyEditorCourse();

            // ゲーム開始
            scene = Scene.GamePlay;

             // プレイヤーの状態をリセット
            resetPlayer();

            spacePressedLastFrame = false;

        }

        keys["KeyP"] = false;

        return;

    }

}



function placeEditorPlatform(event) {

    const rect = canvas.getBoundingClientRect();

    const canvasX =
        (event.clientX - rect.left) *
        (canvas.width / rect.width);

    const canvasY =
        (event.clientY - rect.top) *
        (canvas.height / rect.height);

    const column = Math.floor(
        (canvasX - editorGrid.startX) /
        editorGrid.cellSize
    );

    const row = Math.floor(
        (canvasY - editorGrid.startY) /
        editorGrid.cellSize
    );

    // グリッドの範囲外なら何もしない
    if (
        column < 0 ||
        column >= editorGrid.columns ||
        row < 0 ||
        row >= editorGrid.rows
    ) {
        return;
    }

    // 同じマスに足場があるか確認
    const existingPlatform = editorPlatforms.some(
        platform =>
            platform.column === column &&
            platform.row === row
    );

    if (existingPlatform) {

        // 足場を削除
        editorPlatforms = editorPlatforms.filter(
            platform =>
                platform.column !== column ||
                platform.row !== row
        );

    } else {

        // 足場を配置
        editorPlatforms.push({
            column: column,
            row: row
        });

    }
}



// =========================
// スタート地点の配置
// =========================

function placeEditorStart(event) {

    const rect = canvas.getBoundingClientRect();

    const canvasX =
        (event.clientX - rect.left) *
        (canvas.width / rect.width);

    const canvasY =
        (event.clientY - rect.top) *
        (canvas.height / rect.height);

    const column = Math.floor(
        (canvasX - editorGrid.startX) /
        editorGrid.cellSize
    );

    const row = Math.floor(
        (canvasY - editorGrid.startY) /
        editorGrid.cellSize
    );

    // グリッドの範囲外なら何もしない
    if (
        column < 0 ||
        column >= editorGrid.columns ||
        row < 0 ||
        row >= editorGrid.rows
    ) {
        return;
    }

    // スタート地点を設定
    editorStart = {
        column: column,
        row: row
    };

}


// =========================
// ゴール地点の配置
// =========================

function placeEditorGoal(event) {

    const rect = canvas.getBoundingClientRect();

    const canvasX =
        (event.clientX - rect.left) *
        (canvas.width / rect.width);

    const canvasY =
        (event.clientY - rect.top) *
        (canvas.height / rect.height);

    const column = Math.floor(
        (canvasX - editorGrid.startX) /
        editorGrid.cellSize
    );

    const row = Math.floor(
        (canvasY - editorGrid.startY) /
        editorGrid.cellSize
    );

    // グリッドの範囲外なら何もしない
    if (
        column < 0 ||
        column >= editorGrid.columns ||
        row < 0 ||
        row >= editorGrid.rows
    ) {
        return;
    }

    // ゴール地点を設定
    editorGoal = {
        column: column,
        row: row
    };

}




function placeEditorEnemy(event) {

    const rect = canvas.getBoundingClientRect();

    const mouseX =
        (event.clientX - rect.left) *
        (canvas.width / rect.width);

    const mouseY =
        (event.clientY - rect.top) *
        (canvas.height / rect.height);

    const column = Math.floor(
        (mouseX - editorGrid.startX) /
        editorGrid.cellSize
    );

    const row = Math.floor(
        (mouseY - editorGrid.startY) /
        editorGrid.cellSize
    );

    // グリッド外なら配置しない
    if (
        column < 0 ||
        column >= editorGrid.columns ||
        row < 0 ||
        row >= editorGrid.rows
    ) {
        return;
    }

    // 同じマスに敵がいるか確認
    const existingEnemy = editorEnemies.some(
        enemy =>
            enemy.column === column &&
            enemy.row === row
    );

    if (existingEnemy) {

        // 敵を削除
        editorEnemies = editorEnemies.filter(
            enemy =>
                enemy.column !== column ||
                enemy.row !== row
        );

    } else {

        // 敵を配置
        editorEnemies.push({
            column: column,
            row: row
        });

    }

}





canvas.addEventListener("pointerdown", (event) => {

    if (scene !== Scene.CourseEditor) {
        return;
    }

    // Eキーを押しながら左クリック：敵を配置
    if (event.button === 0 && editorEnemyMode) {

        placeEditorEnemy(event);

    }

    // Shift + 左クリック：ゴール地点を配置
    else if (event.button === 0 && event.shiftKey) {

        placeEditorGoal(event);

    }

    // 通常の左クリック：足場を配置・削除
    else if (event.button === 0) {

        placeEditorPlatform(event);

    }

    // 右クリック：スタート地点を配置
    else if (event.button === 2) {

        placeEditorStart(event);

    }

});




// =========================
// ゲームクリア
// =========================

function updateGameClear() {

    // Tキー：タイトルへ戻る
    if (keys["KeyT"]) {

        resetPlayer();
        resetEnemies();

        spacePressedLastFrame = false;

        scene = Scene.Title;

        keys["KeyT"] = false;

        return;

    }

    // Rキー：同じコースを再挑戦
    if (keys["KeyR"]) {

        resetPlayer();
        resetEnemies();

        spacePressedLastFrame = false;

        scene = Scene.GamePlay;

        keys["KeyR"] = false;

    }

}


// =========================
// 壁判定
// C++版 IsWall() と同じ
// =========================

function isWall(x, y) {

    const tx = Math.floor(x / TILE_SIZE);
    const ty = Math.floor(y / TILE_SIZE);

    // マップ内
    if (
        tx >= 0 &&
        tx < MAP_WIDTH &&
        ty >= 0 &&
        ty < MAP_HEIGHT
    ) {

        return mapData[ty][tx] === 1;

    }

    // マップ下まで行った場合は壁ではない
    if (ty >= MAP_HEIGHT) {

        return false;

    }

    // マップ外は壁
    return true;

}


// =========================
// 安全地帯判定
// C++版 SafeTile() と同じ
// =========================

function isSafeTile(x, y) {

    const tx = Math.floor(x / TILE_SIZE);
    const ty = Math.floor(y / TILE_SIZE);

    if (
        tx >= 0 &&
        tx < MAP_WIDTH &&
        ty >= 0 &&
        ty < MAP_HEIGHT
    ) {

        return mapData[ty][tx] === 3;

    }

    return false;

}


// =========================
// プレイヤーを初期位置へ戻す
// =========================

function resetPlayer() {

    if (editorStart !== null && scene === Scene.GamePlay) {

        player.position.x =
            editorStart.column * TILE_SIZE + 5;

        player.position.y =
            editorStart.row * TILE_SIZE + 5;

    }
    else {

        player.position.x = 60;
        player.position.y = 850;

    }

    player.velocityY = 0;
    player.isGround = false;

}

// =========================
// 敵を初期位置へ戻す
// =========================


function resetEnemies() {

    enemies.forEach(enemy => {

        if (enemy.initialPosition) {

            enemy.position.x = enemy.initialPosition.x;
            enemy.position.y = enemy.initialPosition.y;

        }

        enemy.velocityY = 0;
        enemy.isGround = false;
        enemy.direction = 1;

    });

}



// =========================
// プレイヤー移動
// =========================

function updatePlayer(deltaTime) {

    // C++版と同じ
    let moveSpeed = player.speed;

    // Wで速度2倍
    if (keys["KeyW"]) {

        moveSpeed *= 2.0;

    }


    // =========================
    // 横移動
    // =========================

    let moveX = 0;

    if (keys["ArrowLeft"]) {

        moveX -= moveSpeed * deltaTime;

    }

    if (keys["ArrowRight"]) {

        moveX += moveSpeed * deltaTime;

    }


    const oldX = player.position.x;

    player.position.x += moveX;


    // プレイヤー4隅で壁判定

    if (
        isWall(player.position.x, player.position.y) ||
        isWall(
            player.position.x + player.width,
            player.position.y
        ) ||
        isWall(
            player.position.x,
            player.position.y + player.height
        ) ||
        isWall(
            player.position.x + player.width,
            player.position.y + player.height
        )
    ) {

        player.position.x = oldX;

    }


    // =========================
    // ジャンプ
    // =========================

    const spacePressed =
        keys["Space"] === true;

    if (
        spacePressed &&
        !spacePressedLastFrame &&
        player.isGround
    ) {

        player.velocityY = -500;

        player.isGround = false;

    }


    spacePressedLastFrame = spacePressed;


    // =========================
    // 重力
    // =========================

    const gravity = 900;

    player.velocityY += gravity * deltaTime;


    const oldY = player.position.y;

    player.position.y +=
        player.velocityY * deltaTime;


    // =========================
    // 縦方向の壁判定
    // =========================

    if (
        isWall(player.position.x, player.position.y) ||
        isWall(
            player.position.x + player.width,
            player.position.y
        ) ||
        isWall(
            player.position.x,
            player.position.y + player.height
        ) ||
        isWall(
            player.position.x + player.width,
            player.position.y + player.height
        )
    ) {

        // 落下中なら地面に着地
        if (player.velocityY > 0) {

            player.isGround = true;

        }

        player.position.y = oldY;

        player.velocityY = 0;

    }
    else {

        player.isGround = false;

    }


    // =========================
    // ゴール判定
    // =========================

    const centerX =
        player.position.x + player.width / 2;

    const centerY =
        player.position.y + player.height / 2;

    if (isSafeTile(centerX, centerY)) {

        scene = Scene.GameClear;

    }


    // =========================
    // 落下判定
    // =========================

    if (player.position.y > 1200) {

        resetPlayer();

    }

}

// =========================
// 敵の更新
// =========================

function updateEnemies(deltaTime) {

    const gravity = 900;

   for (let i = 0; i < enemies.length; i++) {

        const enemy = enemies[i];

        // =========================
        // 横移動
        // =========================

        let nextX =
            enemy.position.x +
            enemy.speed *
            enemy.direction *
            deltaTime;

        // 移動先の壁判定
        const checkX = enemy.direction > 0
            ? nextX + enemy.width - 1
            : nextX;

        const hitWall =
            isWall(checkX, enemy.position.y + 1) ||
            isWall(
                checkX,
                enemy.position.y + enemy.height - 1
            );

        if (hitWall) {

            enemy.direction *= -1;

            nextX =
                enemy.position.x +
                enemy.speed *
                enemy.direction *
                deltaTime;

        }

        // =========================
        // 足場の端の判定
        // =========================

        if (enemy.isGround) {

            const checkFootX = enemy.direction > 0
                ? nextX + enemy.width + 1
                : nextX - 1;

            const checkFootY =
                enemy.position.y + enemy.height + 1;

            // 足場がなければ反転
            if (!isWall(checkFootX, checkFootY)) {

                enemy.direction *= -1;

                nextX =
                    enemy.position.x +
                    enemy.speed *
                    enemy.direction *
                    deltaTime;

            }

        }

        enemy.position.x = nextX;

        // =========================
        // 重力
        // =========================

        enemy.velocityY += gravity * deltaTime;

        const oldY = enemy.position.y;

        enemy.position.y +=
            enemy.velocityY * deltaTime;

        // =========================
        // 着地判定
        // =========================

        if (enemy.velocityY >= 0) {

            const oldBottom = oldY + enemy.height;

            const newBottom =
                enemy.position.y + enemy.height;

            const tileY =
                Math.floor(newBottom / TILE_SIZE);

            const leftTile =
                Math.floor(enemy.position.x / TILE_SIZE);

            const rightTile =
                Math.floor(
                    (enemy.position.x + enemy.width - 1)
                    / TILE_SIZE
                );

            let landed = false;

            for (
                let x = leftTile;
                x <= rightTile;
                x++
            ) {

                if (
                    tileY >= 0 &&
                    tileY < MAP_HEIGHT &&
                    x >= 0 &&
                    x < MAP_WIDTH &&
                    mapData[tileY][x] === 1
                ) {

                    const groundY =
                        tileY * TILE_SIZE;

                    if (
                        oldBottom <= groundY + 2 &&
                        newBottom >= groundY
                    ) {

                        enemy.position.y =
                            groundY - enemy.height;

                        enemy.velocityY = 0;

                        enemy.isGround = true;

                        landed = true;

                        break;

                    }

                }

            }

            if (!landed) {

                enemy.isGround = false;

            }

        }

    }

}




// =========================
// AABB当たり判定
// =========================

function checkCollision(a, b) {

    return (
        a.position.x <
            b.position.x + b.width &&

        a.position.x + a.width >
            b.position.x &&

        a.position.y <
            b.position.y + b.height &&

        a.position.y + a.height >
            b.position.y
    );

}


// =========================
// プレイヤーと敵
// =========================

function checkEnemyCollision() {

   for (let i = 0; i < enemies.length; i++) {

        const enemy = enemies[i];

        if (checkCollision(player, enemy)) {

            resetPlayer();

            return;

        }

    }

}


// =========================
// ゲーム全体の更新
// =========================

function update(deltaTime) {

    switch (scene) {

        case Scene.Title:

            updateTitle();

            break;


        case Scene.GamePlay:

            updatePlayer(deltaTime);

            updateEnemies(deltaTime);

            checkEnemyCollision();

            break;


        case Scene.GameClear:

            updateGameClear();

            break;

            case Scene.HowToPlay:
            updateHowToPlay();
            break;

            case Scene.CourseEditor:
            updateCourseEditor();
            break;

    }

}


// =========================
// マップ描画
// =========================

function drawMap(scale) {

    for (let y = 0; y < MAP_HEIGHT; y++) {

        for (let x = 0; x < MAP_WIDTH; x++) {

            const tile = mapData[y][x];

            if (tile === 0) {
                continue;
            }


            if (tile === 1) {

                ctx.fillStyle = "#808080";

            }
            else if (tile === 2) {

                ctx.fillStyle = "#ffff00";

            }
            else if (tile === 3) {

                ctx.fillStyle = "#00ff00";

            }


            ctx.fillRect(
                x * TILE_SIZE * scale,
                y * TILE_SIZE * scale,
                TILE_SIZE * scale,
                TILE_SIZE * scale
            );

        }

    }

}


// =========================
// プレイヤー描画
// =========================

function drawPlayer(scale) {

    ctx.fillStyle = "#ffffff";

    ctx.fillRect(
        player.position.x * scale,
        player.position.y * scale,
        player.width * scale,
        player.height * scale
    );

}


// =========================
// 敵描画
// =========================

function drawEnemies(scale) {

    for (let i = 0; i < enemies.length; i++) {

        const enemy = enemies[i];


        if (i === 0) {

            ctx.fillStyle = "#ff0000";

        }
        else if (i === 1) {

            // C++版では透明
            ctx.fillStyle = "rgba(255,255,0,0)";

        }
        else if (i === 2) {

            ctx.fillStyle = "#0000ff";

        }
        else {

            ctx.fillStyle = "#ff00ff";

        }


        ctx.fillRect(
            enemy.position.x * scale,
            enemy.position.y * scale,
            enemy.width * scale,
            enemy.height * scale
        );

    }

}


/* =========================
   タイトル画面
========================= */

function drawTitle() {

    // 背景
    ctx.fillStyle = "#174D70";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // タイトル
    ctx.textAlign = "center";

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 76px Arial";

    ctx.fillText(
        "KEY JUMP",
        canvas.width / 2,
        145
    );

    // サブタイトル
    ctx.fillStyle = "#A8E8FF";
    ctx.font = "25px Arial";

    ctx.fillText(
        "キージャンプ",
        canvas.width / 2,
        190
    );

    // GAME START ボタン
    ctx.fillStyle = "#287BA6";
    ctx.fillRect(330, 240, 300, 65);

    ctx.strokeStyle = "#A8E8FF";
    ctx.lineWidth = 2;
    ctx.strokeRect(330, 240, 300, 65);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 30px Arial";

    ctx.fillText(
        "GAME START",
        canvas.width / 2,
        282
    );

    // HOW TO PLAY ボタン
    ctx.fillStyle = "#287BA6";
    ctx.fillRect(330, 330, 300, 65);

    ctx.strokeStyle = "#A8E8FF";
    ctx.strokeRect(330, 330, 300, 65);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 27px Arial";

    ctx.fillText(
        "HOW TO PLAY",
        canvas.width / 2,
        372
    );

    // 操作説明
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "19px Arial";

    ctx.fillText(
        "Q : GAME START     E : HOW TO PLAY",
        canvas.width / 2,
        445
    );


    // COURSE EDIT ボタン
ctx.fillStyle = "#287BA6";
ctx.fillRect(330, 410, 300, 55);

ctx.strokeStyle = "#A8E8FF";
ctx.lineWidth = 2;
ctx.strokeRect(330, 410, 300, 55);

ctx.fillStyle = "#FFFFFF";
ctx.font = "bold 25px Arial";

ctx.fillText(
    "COURSE EDIT",
    canvas.width / 2,
    447
);

}



/* =========================
   説明書画面
========================= */

function drawHowToPlay() {

    // 背景
    ctx.fillStyle = "#174D70";

    ctx.fillRect(
        0, 0,
        canvas.width,
        canvas.height
    );

    ctx.textAlign = "center";

    // タイトル
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 48px Arial";

    ctx.fillText(
        "HOW TO PLAY",
        canvas.width / 2,
        65
    );

    // 区切り線
    ctx.strokeStyle = "#A8E8FF";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(150, 90);
    ctx.lineTo(810, 90);
    ctx.stroke();

    // 操作方法の見出し
    ctx.fillStyle = "#A8E8FF";
    ctx.font = "bold 27px Arial";

    ctx.fillText(
        "操作方法",
        canvas.width / 2,
        135
    );

    // 操作方法
    const controls = [
        "←  →      左右に移動",
        "W           移動速度アップ",
        "SPACE      ジャンプ",
        "Q           ゲームスタート",
        "R           リトライ",
        "T           タイトルに戻る"
    ];

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "23px Arial";

    controls.forEach((text, index) => {

        ctx.fillText(
            text,
            canvas.width / 2,
            180 + index * 38
        );

    });

    // ゲームの目的
    ctx.fillStyle = "#A8E8FF";
    ctx.font = "bold 27px Arial";

    ctx.fillText(
        "ゲームの目的",
        canvas.width / 2,
        425
    );

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "20px Arial";

    ctx.fillText(
        "敵を避けながら進み、ゴールを目指そう！",
        canvas.width / 2,
        460
    );

    // 戻る案内
    ctx.fillStyle = "#A8E8FF";
    ctx.font = "17px Arial";

    ctx.fillText(
        "Tキーでタイトルに戻る",
        canvas.width / 2,
        490
    );

}


/* =========================
   コースエディター描画
========================= */

function drawCourseEditor() {

    // 背景
    ctx.fillStyle = "#101827";

    ctx.fillRect(
        0, 0,
        canvas.width,
        canvas.height
    );

    // タイトル
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.font = "bold 35px Arial";

    ctx.fillText(
        "COURSE EDITOR",
        canvas.width / 2,
        50
    );

    
// 編集エリア
const startX = editorGrid.startX;
const startY = editorGrid.startY;

const cellSize = editorGrid.cellSize;

const columns = editorGrid.columns;
const rows = editorGrid.rows;


    // マス目
    ctx.strokeStyle = "#40516B";
    ctx.lineWidth = 1;

    for (let x = 0; x <= columns; x++) {

        ctx.beginPath();

        ctx.moveTo(
            startX + x * cellSize,
            startY
        );

        ctx.lineTo(
            startX + x * cellSize,
            startY + rows * cellSize
        );

        ctx.stroke();

    }

    for (let y = 0; y <= rows; y++) {

        ctx.beginPath();

        ctx.moveTo(
            startX,
            startY + y * cellSize
        );

        ctx.lineTo(
            startX + columns * cellSize,
            startY + y * cellSize
        );

        ctx.stroke();

    }


    // =========================
    // 配置した足場を描画
    // =========================

    editorPlatforms.forEach(platform => {

        const x =
            editorGrid.startX +
            platform.column * editorGrid.cellSize;

        const y =
            editorGrid.startY +
            platform.row * editorGrid.cellSize;

        // 足場の色
        ctx.fillStyle = "#58A6FF";

        // 足場を描画
        ctx.fillRect(
            x,
            y,
            editorGrid.cellSize,
            editorGrid.cellSize
        );

    });


// =========================
// 配置した敵を描画
// =========================
editorEnemies.forEach(enemy => {

    const x = editorGrid.startX +
        enemy.column * editorGrid.cellSize;

    const y = editorGrid.startY +
        enemy.row * editorGrid.cellSize;

    // 敵の仮表示
    ctx.fillStyle = "#9B59B6";

    ctx.fillRect(
        x + 3,
        y + 3,
        editorGrid.cellSize - 6,
        editorGrid.cellSize - 6
    );

    // 敵の目
    ctx.fillStyle = "#FFFFFF";

    ctx.fillRect(x + 8, y + 9, 5, 5);
    ctx.fillRect(x + 18, y + 9, 5, 5);
});


    // =========================
// スタート地点を描画
// =========================

if (editorStart !== null) {

    const x =
        editorGrid.startX +
        editorStart.column * editorGrid.cellSize;

    const y =
        editorGrid.startY +
        editorStart.row * editorGrid.cellSize;

    ctx.fillStyle = "#00FF66";

    ctx.fillRect(
        x,
        y,
        editorGrid.cellSize,
        editorGrid.cellSize
    );

}


    // =========================
// ゴール地点を描画
// =========================

if (editorGoal !== null) {

    const x =
        editorGrid.startX +
        editorGoal.column * editorGrid.cellSize;

    const y =
        editorGrid.startY +
        editorGoal.row * editorGrid.cellSize;

    ctx.fillStyle = "#FF5555";

    ctx.fillRect(
        x,
        y,
        editorGrid.cellSize,
        editorGrid.cellSize
    );

}
    

// 説明
ctx.fillStyle = "#A8E8FF";
ctx.font = "18px Arial";

ctx.fillText(
    "P : PLAY TEST",
    canvas.width / 2,
    470
);

ctx.fillStyle = "#FFFFFF";
ctx.font = "16px Arial";

ctx.fillText(
    "T : TITLE",
    canvas.width / 2,
    490
);
    

}


// =========================
// クリア画面
// =========================

function drawGameClear() {

    // 背景
    ctx.fillStyle = "#000000";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // CLEAR
    ctx.fillStyle = "#ffff00";

    ctx.textAlign = "center";

    ctx.font = "bold 80px Arial";

    ctx.fillText(
        "CLEAR",
        canvas.width / 2,
        200
    );

    // RETRY
    ctx.font = "bold 45px Arial";

    ctx.fillText(
        "RETRY",
        canvas.width / 2,
        310
    );

    ctx.font = "bold 35px Arial";

    ctx.fillText(
        "R",
        canvas.width / 2,
        370
    );

    ctx.font = "20px Arial";

    ctx.fillText(
        "Rキーで再挑戦",
        canvas.width / 2,
        430
    );

    ctx.fillText(
        "Tキーでタイトルへ",
        canvas.width / 2,
        465
    );

}



// =========================
// 描画
// =========================


function render() {

    const scale = 0.5;

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    if (scene === Scene.Title) {

        drawTitle();

    }
    else if (scene === Scene.GamePlay) {

        ctx.fillStyle = "#000000";

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        drawMap(scale);
        drawPlayer(scale);
        drawEnemies(scale);

    }
    else if (scene === Scene.GameClear) {

        drawGameClear();

    }
    else if (scene === Scene.HowToPlay) {

        drawHowToPlay();

    }

    else if (scene === Scene.CourseEditor) {

    drawCourseEditor();

    }

}

// =========================
// ゲームループ
// =========================

let lastTime = performance.now();


function gameLoop(currentTime) {

    let deltaTime =
        (currentTime - lastTime) / 1000;

    lastTime = currentTime;


    // 暴走防止
    if (deltaTime > 0.05) {

        deltaTime = 0.05;

    }


    update(deltaTime);

    render();


    requestAnimationFrame(gameLoop);

}


requestAnimationFrame(gameLoop);
