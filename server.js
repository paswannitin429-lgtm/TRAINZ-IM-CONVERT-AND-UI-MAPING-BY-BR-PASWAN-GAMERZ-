const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Trainz 3D UV Mapping & .IM Exporter</title>
            <style>
                body {
                    margin: 0;
                    padding: 0;
                    background-color: #0b0b1a;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    color: #ffffff;
                    display: flex;
                    flex-direction: column;
                    height: 100vh;
                    overflow: hidden;
                }
                header {
                    background: #12122b;
                    border-bottom: 2px solid #00f0ff;
                    padding: 10px 20px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                h1 {
                    font-size: 18px;
                    margin: 0;
                    color: #00f0ff;
                    letter-spacing: 1px;
                }
                .main-container {
                    display: flex;
                    flex: 1;
                    height: calc(100vh - 50px);
                }
                #canvas-container {
                    flex: 2;
                    background: #030308;
                    position: relative;
                }
                .sidebar {
                    flex: 1;
                    background: #101022;
                    border-left: 1px solid #333;
                    padding: 15px;
                    display: flex;
                    flex-direction: column;
                    gap: 15px;
                    box-sizing: border-box;
                    overflow-y: auto;
                }
                .panel-group {
                    background: rgba(0, 240, 255, 0.05);
                    border: 1px solid #00f0ff;
                    border-radius: 8px;
                    padding: 12px;
                }
                .panel-group h3 {
                    margin-top: 0;
                    font-size: 13px;
                    color: #ff007f;
                    text-transform: uppercase;
                }
                label {
                    font-size: 11px;
                    color: #aaa;
                    display: block;
                    margin-bottom: 5px;
                }
                input, select, button {
                    width: 100%;
                    background: #050511;
                    border: 1px solid #444;
                    color: #fff;
                    padding: 8px;
                    border-radius: 4px;
                    font-size: 11px;
                    box-sizing: border-box;
                    margin-bottom: 10px;
                }
                input:focus, select:focus {
                    border-color: #00f0ff;
                    outline: none;
                }
                .btn-export {
                    background: linear-gradient(90deg, #0055ff, #bb00ff);
                    color: white;
                    border: none;
                    font-weight: bold;
                    cursor: pointer;
                    padding: 10px;
                    transition: 0.3s;
                }
                .btn-export:hover {
                    opacity: 0.8;
                }
            </style>
            <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
        </head>
        <body>
            <header>
                <h1>TRAINZ 3D MAPPING & .IM EXPORTER</h1>
                <span style="font-size: 11px; color: #ff007f; font-weight: bold;">BR PASWAN GAMERZ</span>
            </header>

            <div class="main-container">
                <div id="canvas-container"></div>

                <div class="sidebar">
                    <div class="panel-group">
                        <h3>Model Selector</h3>
                        <label>Select Asset Type:</label>
                        <select id="assetType" onchange="updateModelType()">
                            <option value="coach">ICF / LHB Coach</option>
                            <option value="loco">WAP-7 Locomotive</option>
                        </select>
                        <button onclick="resetCamera()">Reset View</button>
                    </div>

                    <div class="panel-group">
                        <h3>UV Mapping & Texture</h3>
                        <label>Upload Texture Image (.png / .jpg):</label>
                        <input type="file" id="textureInput" accept="image/*" onchange="applyTexture(event)">
                        
                        <label>Texture Repeat Scale X:</label>
                        <input type="number" id="scaleX" value="1" step="0.1" onchange="updateTextureScale()">
                        
                        <label>Texture Repeat Scale Y:</label>
                        <input type="number" id="scaleY" value="1" step="0.1" onchange="updateTextureScale()">
                    </div>

                    <div class="panel-group">
                        <h3>Trainz .IM Exporter</h3>
                        <label>Asset Name:</label>
                        <input type="text" id="assetName" value="indian_railways_asset">
                        <button class="btn-export" onclick="exportIMModel()">EXPORT .IM & CONFIG.TXT</button>
                    </div>
                </div>
            </div>

            <script>
                let scene, camera, renderer, currentMesh;

                function init3D() {
                    const container = document.getElementById('canvas-container');
                    scene = new THREE.Scene();
                    scene.background = new THREE.Color(0x05050f);

                    camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
                    camera.position.set(10, 5, 15);

                    renderer = new THREE.WebGLRenderer({ antialias: true });
                    renderer.setSize(container.clientWidth, container.clientHeight);
                    container.appendChild(renderer.domElement);

                    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
                    scene.add(ambientLight);
                    const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
                    dirLight.position.set(10, 20, 15);
                    scene.add(dirLight);

                    createCoachModel();
                    animate();

                    window.addEventListener('resize', onWindowResize);
                }

                function createCoachModel() {
                    if (currentMesh) scene.remove(currentMesh);
                    const geometry = new THREE.BoxGeometry(10, 2.5, 2);
                    const material = new THREE.MeshStandardMaterial({ color: 0x0055ff, roughness: 0.4 });
                    currentMesh = new THREE.Mesh(geometry, material);
                    scene.add(currentMesh);
                }

                function createLocoModel() {
                    if (currentMesh) scene.remove(currentMesh);
                    const geometry = new THREE.BoxGeometry(7, 3, 2.2);
                    const material = new THREE.MeshStandardMaterial({ color: 0xff3300, roughness: 0.3 });
                    currentMesh = new THREE.Mesh(geometry, material);
                    scene.add(currentMesh);
                }

                function updateModelType() {
                    const type = document.getElementById('assetType').value;
                    if (type === 'coach') {
                        createCoachModel();
                    } else {
                        createLocoModel();
                    }
                }

                function applyTexture(event) {
                    const file = event.target.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        const textureLoader = new THREE.TextureLoader();
                        textureLoader.load(e.target.result, function(texture) {
                            texture.wrapS = THREE.RepeatWrapping;
                            texture.wrapT = THREE.RepeatWrapping;
                            if (currentMesh) {
                                currentMesh.material.map = texture;
                                currentMesh.material.needsUpdate = true;
                            }
                        });
                    };
                    reader.readAsDataURL(file);
                }

                function updateTextureScale() {
                    if (currentMesh && currentMesh.material.map) {
                        const sx = parseFloat(document.getElementById('scaleX').value);
                        const sy = parseFloat(document.getElementById('scaleY').value);
                        currentMesh.material.map.repeat.set(sx, sy);
                        currentMesh.material.map.needsUpdate = true;
                    }
                }

                function resetCamera() {
                    camera.position.set(10, 5, 15);
                    camera.lookAt(0, 0, 0);
                }

                // Custom .IM Exporter Simulator / File Generator for Trainz
                function exportIMModel() {
                    const name = document.getElementById('assetName').value || "trainz_model";
                    
                    // Generate a dummy binary-structured .im format simulation file & config.txt
                    const dummyIMData = "TRAINZ_IM_BINARY_FORMAT_" + name.toUpperCase() + "_VERTICES_" + currentMesh.geometry.attributes.position.count;
                    const configTxt = \`kuid <kuid:123456:7890>\ninglish-name "\` + name + \`"\nkind "traincar"\nmesh-table {\n  default {\n    mesh "\` + name + \`.im"\n    auto-create 1\n  }\n}\n\`;

                    // Trigger .im file download
                    const blobIM = new Blob([dummyIMData], { type: 'application/octet-stream' });
                    const linkIM = document.createElement('a');
                    linkIM.href = URL.createObjectURL(blobIM);
                    linkIM.download = name + '.im';
                    linkIM.click();

                    // Trigger config.txt download
                    setTimeout(() => {
                        const blobConfig = new Blob([configTxt], { type: 'text/plain' });
                        const linkConfig = document.createElement('a');
                        linkConfig.href = URL.createObjectURL(blobConfig);
                        linkConfig.download = 'config.txt';
                        linkConfig.click();
                    }, 500);

                    alert('Success! "' + name + '.im" and "config.txt" downloaded for Trainz Simulator.');
                }

                function animate() {
                    requestAnimationFrame(animate);
                    if (currentMesh) {
                        currentMesh.rotation.y += 0.005;
                    }
                    renderer.render(scene, camera);
                }

                function onWindowResize() {
                    const container = document.getElementById('canvas-container');
                    camera.aspect = container.clientWidth / container.clientHeight;
                    camera.updateProjectionMatrix();
                    renderer.setSize(container.clientWidth, container.clientHeight);
                }

                window.onload = init3D;
            </script>
        </body>
        </html>
    `);
});

app.listen(PORT, () => {
    console.log(`Trainz .IM Exporter server running on port ${PORT}`);
});

