// EduHeroes 3D Games Universe (Powered by local Three.js - 100% Offline)

class WordOdyssey3D {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = options;
        this.onFinish = options.onFinish || (() => {});
        this.targetLetter = options.targetLetter || "أ";
        this.collected = 0;
        this.totalRequired = 3;
        this.running = false;
        this.init();
    }

    init() {
        this.container.innerHTML = `
            <div class="three-game-wrapper card-3d">
                <div class="three-hud">
                    <div class="hud-item"><span class="hud-label">المهمة 3D:</span> <span class="hud-val">اجمع 3 بلورات لحرف (${this.targetLetter})</span></div>
                    <div class="hud-item"><span class="hud-label">المجموع:</span> <span class="hud-val" id="three-letter-count">0 / ${this.totalRequired}</span></div>
                    <div class="hud-item"><span class="hud-label">التحكم:</span> <span class="hud-val">الأسهم ⬆️ ⬇️ ⬅️ ➡️ أو WASD</span></div>
                </div>
                <div id="threeCanvasHolder" class="three-canvas-holder"></div>
                <div class="touch-dpad" id="touchDpad">
                    <button class="dpad-btn up" id="dpadUp">⬆️</button>
                    <div class="dpad-row">
                        <button class="dpad-btn left" id="dpadLeft">⬅️</button>
                        <button class="dpad-btn down" id="dpadDown">⬇️</button>
                        <button class="dpad-btn right" id="dpadRight">➡️</button>
                    </div>
                </div>
            </div>
        `;

        const holder = document.getElementById("threeCanvasHolder");
        const width = holder.clientWidth || 750;
        const height = 440;

        // Scene, Camera, Renderer
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB); // Sky blue
        this.scene.fog = new THREE.FogExp2(0x87CEEB, 0.025);

        this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
        this.camera.position.set(0, 7, 12);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(width, height);
        this.renderer.shadowMap.enabled = true;
        holder.appendChild(this.renderer.domElement);

        // Lighting
        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
        hemiLight.position.set(0, 20, 0);
        this.scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(10, 20, 10);
        dirLight.castShadow = true;
        this.scene.add(dirLight);

        // Ground Terrain
        const groundGeo = new THREE.PlaneGeometry(80, 80);
        const groundMat = new THREE.MeshLambertMaterial({ color: 0x4CAF50 });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);

        // Trees & Scenery
        this.createEnvironment();

        // Player Character
        this.createPlayer();

        // Floating Letter Crystals
        this.crystals = [];
        this.createCrystals();

        // Chest in center
        this.createChest();

        // Input handling
        this.keys = {};
        window.addEventListener('keydown', (e) => this.keys[e.code] = true);
        window.addEventListener('keyup', (e) => this.keys[e.code] = false);

        this.setupTouchControls();

        this.running = true;
        this.animate();
        window.sounds.speak("استكشف العالم واجمع بلورات حرف " + this.targetLetter);
    }

    createEnvironment() {
        // Low poly trees
        const trunkMat = new THREE.MeshLambertMaterial({ color: 0x8B5A2B });
        const foliageMat = new THREE.MeshLambertMaterial({ color: 0x2E7D32 });

        for (let i = 0; i < 24; i++) {
            const x = (Math.random() - 0.5) * 60;
            const z = (Math.random() - 0.5) * 60;
            if (Math.hypot(x, z) < 6) continue; // Keep center clear

            const tree = new THREE.Group();
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2, 6), trunkMat);
            trunk.position.y = 1;
            trunk.castShadow = true;
            tree.add(trunk);

            const foliage = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3, 6), foliageMat);
            foliage.position.y = 3;
            foliage.castShadow = true;
            tree.add(foliage);

            tree.position.set(x, 0, z);
            this.scene.add(tree);
        }
    }

    createPlayer() {
        this.player = new THREE.Group();

        // Body
        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.5, 0.4, 1.2, 8),
            new THREE.MeshLambertMaterial({ color: 0x3F51B5 })
        );
        body.position.y = 1;
        body.castShadow = true;
        this.player.add(body);

        // Head
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.45, 12, 12),
            new THREE.MeshLambertMaterial({ color: 0xFFD54F })
        );
        head.position.y = 1.9;
        head.castShadow = true;
        this.player.add(head);

        // Cap/Hero Hat
        const cap = new THREE.Mesh(
            new THREE.ConeGeometry(0.48, 0.6, 8),
            new THREE.MeshLambertMaterial({ color: 0xE91E63 })
        );
        cap.position.y = 2.4;
        this.player.add(cap);

        this.scene.add(this.player);
        this.playerSpeed = 0.16;
    }

    createCrystals() {
        const letters = [this.targetLetter, this.targetLetter, this.targetLetter, "ب", "م", "س"];
        const colors = [0xFFD700, 0xFFD700, 0xFFD700, 0x03A9F4, 0x9C27B0, 0xFF5722];

        letters.forEach((letter, i) => {
            const angle = (i / letters.length) * Math.PI * 2;
            const dist = 9 + Math.random() * 8;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;

            const crystalGroup = new THREE.Group();
            const gem = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.8, 0),
                new THREE.MeshStandardMaterial({ 
                    color: colors[i], 
                    emissive: colors[i], 
                    emissiveIntensity: 0.4, 
                    roughness: 0.2, 
                    metalness: 0.8 
                })
            );
            gem.position.y = 1.5;
            gem.castShadow = true;
            crystalGroup.add(gem);

            crystalGroup.position.set(x, 0, z);
            crystalGroup.userData = { letter: letter, isTarget: letter === this.targetLetter, collected: false };
            this.scene.add(crystalGroup);
            this.crystals.push(crystalGroup);
        });
    }

    createChest() {
        this.chest = new THREE.Group();
        const base = new THREE.Mesh(
            new THREE.BoxGeometry(1.8, 1, 1.2),
            new THREE.MeshLambertMaterial({ color: 0x8D6E63 })
        );
        base.position.y = 0.5;
        this.chest.add(base);

        this.chestLid = new THREE.Mesh(
            new THREE.CylinderGeometry(0.6, 0.6, 1.8, 12, 1, false, 0, Math.PI),
            new THREE.MeshLambertMaterial({ color: 0xFFB300 })
        );
        this.chestLid.rotation.z = Math.PI / 2;
        this.chestLid.position.y = 1.0;
        this.chest.add(this.chestLid);

        this.scene.add(this.chest);
    }

    setupTouchControls() {
        const bind = (id, code) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.ontouchstart = (e) => { e.preventDefault(); this.keys[code] = true; };
            btn.ontouchend = (e) => { e.preventDefault(); this.keys[code] = false; };
            btn.onmousedown = () => { this.keys[code] = true; };
            btn.onmouseup = () => { this.keys[code] = false; };
        };
        bind('dpadUp', 'ArrowUp');
        bind('dpadDown', 'ArrowDown');
        bind('dpadLeft', 'ArrowLeft');
        bind('dpadRight', 'ArrowRight');
    }

    animate() {
        if (!this.running) return;
        requestAnimationFrame(() => this.animate());

        // Movement
        let moveX = 0;
        let moveZ = 0;
        if (this.keys['ArrowUp'] || this.keys['KeyW']) moveZ -= 1;
        if (this.keys['ArrowDown'] || this.keys['KeyS']) moveZ += 1;
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) moveX -= 1;
        if (this.keys['ArrowRight'] || this.keys['KeyD']) moveX += 1;

        if (moveX !== 0 || moveZ !== 0) {
            const len = Math.hypot(moveX, moveZ);
            this.player.position.x += (moveX / len) * this.playerSpeed;
            this.player.position.z += (moveZ / len) * this.playerSpeed;
            this.player.rotation.y = Math.atan2(moveX, moveZ);
            // Bobbing animation
            this.player.position.y = Math.abs(Math.sin(Date.now() * 0.008)) * 0.2;
        }

        // Camera follow
        this.camera.position.x = this.player.position.x;
        this.camera.position.z = this.player.position.z + 10;
        this.camera.lookAt(this.player.position.x, 1.5, this.player.position.z);

        // Animate crystals
        for (const c of this.crystals) {
            if (c.userData.collected) continue;
            c.rotation.y += 0.03;
            c.position.y = Math.sin(Date.now() * 0.004 + c.position.x) * 0.2;

            // Distance to player
            const d = this.player.position.distanceTo(c.position);
            if (d < 1.6) {
                if (c.userData.isTarget) {
                    c.userData.collected = true;
                    this.scene.remove(c);
                    this.collected++;
                    window.sounds.playStarCollect();
                    window.sounds.speak("حرف " + this.targetLetter);
                    document.getElementById("three-letter-count").textContent = `${this.collected} / ${this.totalRequired}`;

                    if (this.collected >= this.totalRequired) {
                        this.triggerChestOpen();
                    }
                } else {
                    window.sounds.playError();
                    window.sounds.speak("هذا ليس حرف " + this.targetLetter);
                    // Push player back
                    this.player.position.x -= moveX * 0.6;
                    this.player.position.z -= moveZ * 0.6;
                }
            }
        }

        this.renderer.render(this.scene, this.camera);
    }

    triggerChestOpen() {
        this.running = false;
        window.sounds.playLevelUp();
        // Animate open
        this.chestLid.rotation.x = -Math.PI / 3;

        setTimeout(() => {
            this.container.innerHTML = `
                <div class="game-result-box win-box card-3d">
                    <div class="result-badge">✨ كنز الحروف السحري 3D</div>
                    <h2>مذهل يا بطل! فتحت صندوق كنز حرف (${this.targetLetter})!</h2>
                    <p>أثبتت شجاعة وذكاء في استكشاف العالم ثلاثي الأبعاد.</p>
                    <p>مكافأتك: <strong>100 XP</strong> ووسام المستكشف 3D!</p>
                    <button class="btn-action pulse" id="btn-finish-3d">متابعة الإنجازات 🌟</button>
                </div>
            `;
            document.getElementById("btn-finish-3d").onclick = () => {
                this.onFinish({ score: 100, xp: 100, mistakes: 0 });
            };
        }, 800);
    }
}

class BioSafari3D {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.onFinish = options.onFinish || (() => {});
        this.scannedCount = 0;
        this.running = false;
        this.init();
    }

    init() {
        this.container.innerHTML = `
            <div class="three-game-wrapper card-3d">
                <div class="three-hud">
                    <div class="hud-item"><span class="hud-label">البيئة:</span> <span class="hud-val">الصحراء المصرية 🐪</span></div>
                    <div class="hud-item"><span class="hud-label">الكائنات المفحوصة:</span> <span class="hud-val" id="safari-scanned">0 / 2</span></div>
                    <button class="btn-action" id="btn-scan-animal" style="padding:6px 14px;">🔍 فحص التكيف</button>
                </div>
                <div id="safariCanvasHolder" class="three-canvas-holder"></div>
                <div class="game-controls-hint">تحرك بالأسهم أو المس المسار للاقتراب من ثعلب الفنك أو الجمل ثم اضغط [فحص التكيف 🔍]</div>
            </div>
        `;

        const holder = document.getElementById("safariCanvasHolder");
        const width = holder.clientWidth || 750;
        const height = 440;

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xF4A460); // Sandy sky
        this.scene.fog = new THREE.FogExp2(0xF4A460, 0.02);

        this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
        this.camera.position.set(0, 6, 14);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(width, height);
        this.renderer.shadowMap.enabled = true;
        holder.appendChild(this.renderer.domElement);

        // Desert Ground
        const groundGeo = new THREE.PlaneGeometry(100, 100, 20, 20);
        const groundMat = new THREE.MeshLambertMaterial({ color: 0xEDC9AF });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);

        // Sunlight
        const sun = new THREE.DirectionalLight(0xFFF8E7, 1.2);
        sun.position.set(20, 30, 20);
        sun.castShadow = true;
        this.scene.add(sun);
        this.scene.add(new THREE.AmbientLight(0xE0A96D, 0.6));

        // Create 3D Fennec Fox
        this.fox = this.createFennecFox( -5, 0, -3 );
        // Create 3D Desert Camel
        this.camel = this.createCamel( 6, 0, -6 );

        // Vehicle / Explorer
        this.createRover();

        this.keys = {};
        window.addEventListener('keydown', (e) => this.keys[e.code] = true);
        window.addEventListener('keyup', (e) => this.keys[e.code] = false);

        document.getElementById("btn-scan-animal").onclick = () => this.tryScan();

        this.running = true;
        this.animate();
        window.sounds.speak("مرحباً بك في محاكي السفاري ثلاثي الأبعاد. اقترب من ثعلب الفنك لفحص تكيفه");
    }

    createFennecFox(x, y, z) {
        const group = new THREE.Group();
        // Body (sand-colored fur)
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(1.6, 0.9, 1.2),
            new THREE.MeshLambertMaterial({ color: 0xD2B48C })
        );
        body.position.y = 0.7;
        body.castShadow = true;
        group.add(body);

        // Head
        const head = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.7, 0.8),
            new THREE.MeshLambertMaterial({ color: 0xD2B48C })
        );
        head.position.set(0.9, 1.1, 0);
        group.add(head);

        // Giant Ears (Key structural adaptation)
        const earMat = new THREE.MeshLambertMaterial({ color: 0xFFB6C1 });
        const leftEar = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.1, 4), earMat);
        leftEar.position.set(0.9, 1.9, 0.35);
        leftEar.rotation.z = -0.15;
        group.add(leftEar);

        const rightEar = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.1, 4), earMat);
        rightEar.position.set(0.9, 1.9, -0.35);
        rightEar.rotation.z = -0.15;
        group.add(rightEar);

        group.position.set(x, y, z);
        group.userData = { 
            name: "ثعلب الفنك", 
            trait: "أذان كبيرة لتبريد الجسم وفراء بني للتخفي", 
            question: "ما نوع تكيف الأذان الكبيرة لثعلب الفنك؟",
            options: ["تكيف تركيبي", "تكيف سلوكي"],
            correct: "تكيف تركيبي",
            scanned: false 
        };
        this.scene.add(group);
        return group;
    }

    createCamel(x, y, z) {
        const group = new THREE.Group();
        // Body
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(2.4, 1.5, 1.4),
            new THREE.MeshLambertMaterial({ color: 0xC19A6B })
        );
        body.position.y = 1.6;
        body.castShadow = true;
        group.add(body);

        // Hump
        const hump = new THREE.Mesh(
            new THREE.ConeGeometry(0.8, 1.0, 8),
            new THREE.MeshLambertMaterial({ color: 0xB08D57 })
        );
        hump.position.set(0, 2.6, 0);
        group.add(hump);

        // Long Neck & Head
        const neck = new THREE.Mesh(
            new THREE.CylinderGeometry(0.3, 0.4, 1.8),
            new THREE.MeshLambertMaterial({ color: 0xC19A6B })
        );
        neck.position.set(1.4, 2.3, 0);
        neck.rotation.z = -0.4;
        group.add(neck);

        group.position.set(x, y, z);
        group.userData = { 
            name: "الجمل (سفينة الصحراء)", 
            trait: "سنام لتخزين الدهون وخف عريض للمشي فوق الرمال", 
            question: "الخف العريض للجمل يمنع غوص أقدامه في الرمال، وهو تكيف:",
            options: ["تركيبي", "سلوكي"],
            correct: "تركيبي",
            scanned: false 
        };
        this.scene.add(group);
        return group;
    }

    createRover() {
        this.rover = new THREE.Group();
        const chassis = new THREE.Mesh(
            new THREE.BoxGeometry(2.2, 0.8, 1.4),
            new THREE.MeshLambertMaterial({ color: 0x009688 })
        );
        chassis.position.y = 0.8;
        chassis.castShadow = true;
        this.rover.add(chassis);

        // Wheels
        const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12);
        const wheelMat = new THREE.MeshLambertMaterial({ color: 0x333333 });
        [[-0.8, -0.8], [-0.8, 0.8], [0.8, -0.8], [0.8, 0.8]].forEach(([wx, wz]) => {
            const w = new THREE.Mesh(wheelGeo, wheelMat);
            w.rotation.x = Math.PI / 2;
            w.position.set(wx, 0.4, wz);
            this.rover.add(w);
        });

        this.scene.add(this.rover);
    }

    animate() {
        if (!this.running) return;
        requestAnimationFrame(() => this.animate());

        let moveX = 0;
        let moveZ = 0;
        if (this.keys['ArrowUp'] || this.keys['KeyW']) moveZ -= 1;
        if (this.keys['ArrowDown'] || this.keys['KeyS']) moveZ += 1;
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) moveX -= 1;
        if (this.keys['ArrowRight'] || this.keys['KeyD']) moveX += 1;

        if (moveX !== 0 || moveZ !== 0) {
            const len = Math.hypot(moveX, moveZ);
            this.rover.position.x += (moveX / len) * 0.15;
            this.rover.position.z += (moveZ / len) * 0.15;
            this.rover.rotation.y = Math.atan2(moveX, moveZ);
        }

        // Camera follow rover
        this.camera.position.x = this.rover.position.x;
        this.camera.position.z = this.rover.position.z + 12;
        this.camera.lookAt(this.rover.position.x, 1.2, this.rover.position.z);

        this.renderer.render(this.scene, this.camera);
    }

    tryScan() {
        const targets = [this.fox, this.camel];
        let found = null;
        for (const t of targets) {
            if (!t.userData.scanned && this.rover.position.distanceTo(t.position) < 5.0) {
                found = t;
                break;
            }
        }

        if (found) {
            window.sounds.playSuccess();
            this.showScanModal(found);
        } else {
            window.sounds.playError();
            alert("اقترب أكثر بمركبة السفاري من الحيوان حتى تتمكن من مسح تكيفه!");
        }
    }

    showScanModal(target) {
        const modal = document.createElement("div");
        modal.className = "modal-overlay animate-fade";
        modal.innerHTML = `
            <div class="modal-card card-3d">
                <div class="modal-header">
                    <h2>🔬 ماسح التكيف البيولوجي: ${target.userData.name}</h2>
                </div>
                <div class="modal-body">
                    <p style="font-size:1.1rem; line-height:1.6; color:#2E7D32;"><strong>الميزة المكتشفة:</strong> ${target.userData.trait}</p>
                    <hr style="margin:15px 0; border:none; border-top:1px solid #E0E0E0;">
                    <h3>❓ سؤال التحقق العلمي:</h3>
                    <p style="font-size:1.15rem; font-weight:bold;">${target.userData.question}</p>
                    <div style="display:flex; gap:12px; margin-top:15px;">
                        ${target.userData.options.map(opt => `
                            <button class="btn-action opt-btn" data-val="${opt}" style="flex:1;">${opt}</button>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.querySelectorAll(".opt-btn").forEach(btn => {
            btn.onclick = () => {
                if (btn.dataset.val === target.userData.correct) {
                    window.sounds.playStarCollect();
                    target.userData.scanned = true;
                    this.scannedCount++;
                    document.getElementById("safari-scanned").textContent = `${this.scannedCount} / 2`;
                    document.body.removeChild(modal);

                    if (this.scannedCount >= 2) {
                        this.running = false;
                        window.sounds.playLevelUp();
                        this.container.innerHTML = `
                            <div class="game-result-box win-box card-3d">
                                <div class="result-badge">🦁 رائد السفاري 3D</div>
                                <h2>اكتمل فحص كائنات الصحراء بنجاح مذهل!</h2>
                                <p>حصلت على <strong>120 XP</strong> ووسام عالم الأحياء الميداني!</p>
                                <button class="btn-action pulse" id="btn-finish-safari">استلام الجوائز 🏆</button>
                            </div>
                        `;
                        document.getElementById("btn-finish-safari").onclick = () => {
                            this.onFinish({ score: 100, xp: 120, mistakes: 0 });
                        };
                    }
                } else {
                    window.sounds.playError();
                    alert("إجابة غير دقيقة. فكر مجدداً: هل هو جزء في جسمه أم تصرف وسلوك؟");
                }
            };
        });
    }
}

window.WordOdyssey3D = WordOdyssey3D;
window.BioSafari3D = BioSafari3D;
