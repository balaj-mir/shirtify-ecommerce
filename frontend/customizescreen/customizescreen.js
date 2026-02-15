let canvas;
const historyStack = [];
let historyIndex = -1;

// Three.js Variables
let scene, camera, renderer, shirtMesh;
let is3DView = false;

// Image compression utility
function compressImage(file, quality = 0.7, maxWidth = 1024) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            const img = new Image();

            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                // Resize if image is too large
                if (width > maxWidth) {
                    height = (height * maxWidth) / width;
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                // Convert to compressed data URL
                const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
                resolve(compressedDataUrl);
            };

            img.onerror = reject;
            img.src = e.target.result;
        };

        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Initialize Canvas
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Fabric Canvas
    canvas = new fabric.Canvas('main-canvas', {
        backgroundColor: 'transparent',
        width: 300,
        height: 400,
        preserveObjectStacking: true
    });

    // Event listeners
    document.getElementById('font-size-input').addEventListener('change', updateFontSize);
    document.getElementById('fill-color').addEventListener('change', updateColor);
    document.getElementById('color-hex').addEventListener('change', updateColorHex);
    document.getElementById('opacity').addEventListener('input', updateOpacity);
    document.getElementById('pos-x').addEventListener('change', updatePosition);
    document.getElementById('pos-y').addEventListener('change', updatePosition);
    document.getElementById('obj-width').addEventListener('change', updateDimensions);
    document.getElementById('obj-height').addEventListener('change', updateDimensions);

    canvas.on('object:modified', () => { saveHistory(); update3DTexture(); });
    canvas.on('object:added', () => { saveHistory(); update3DTexture(); });
    canvas.on('selection:created', updateProperties);
    canvas.on('selection:updated', updateProperties);

    // Initial load check
    const editDesignId = localStorage.getItem('editDesignId');
    if (editDesignId) {
        loadDesignForEditing(editDesignId);
        localStorage.removeItem('editDesignId'); // Clear after load
    }

    document.getElementById('image-upload').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Compress image before adding to canvas
        compressImage(file, 0.7, 1024).then((compressedDataUrl) => {
            fabric.Image.fromURL(compressedDataUrl, (img) => {
                img.scaleToWidth(150);
                canvas.add(img);
                canvas.setActiveObject(img);
                canvas.renderAll();
                saveHistory();
                update3DTexture();
            }, {}, { crossOrigin: 'anonymous' });
        }).catch((error) => {
            console.error('Image compression failed:', error);
            alert('Failed to load image. Please try a smaller file.');
        });
    });

    init3D();
});

async function loadDesignForEditing(id) {
    try {
        const response = await fetch(`${API_URL}/designs/${id}`);
        const data = await response.json();

        if (data.success) {
            const design = data.design;
            document.getElementById('design-name').value = design.name;
            canvas.loadFromJSON(design.canvasData, () => {
                canvas.renderAll();
                update3DTexture();
                saveHistory();
            });
        }
    } catch (error) {
        console.error('Error loading design:', error);
    }
}

// Three.js Initialization
function init3D() {
    const container = document.getElementById('three-container');
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f5f9);

    camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.z = 5;

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(600, 600);
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(0, 10, 10);
    scene.add(directionalLight);

    // Base Shirt Model (Using a plane for simplicity as placeholder for the front of the shirt)
    const geometry = new THREE.PlaneGeometry(3, 4);
    const texture = new THREE.CanvasTexture(canvas.getElement());
    const material = new THREE.MeshStandardMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide
    });

    shirtMesh = new THREE.Mesh(geometry, material);
    scene.add(shirtMesh);

    // Back of shirt simulation (just for 3D feel)
    const bgGeometry = new THREE.PlaneGeometry(3.2, 4.2);
    const bgMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const bgMesh = new THREE.Mesh(bgGeometry, bgMaterial);
    bgMesh.position.z = -0.05;
    scene.add(bgMesh);

    animate();
}

function animate() {
    requestAnimationFrame(animate);
    if (shirtMesh && is3DView) {
        shirtMesh.rotation.y += 0.01;
        // Keep back mesh aligned
        scene.children.forEach(child => {
            if (child !== shirtMesh && child.type === 'Mesh') {
                child.rotation.y = shirtMesh.rotation.y;
            }
        });
    }
    renderer.render(scene, camera);
}

function update3DTexture() {
    if (shirtMesh && shirtMesh.material.map) {
        shirtMesh.material.map.needsUpdate = true;
    }
}

function toggleView() {
    const canvasWrap = document.getElementById('canvas-wrapper');
    const threeCont = document.getElementById('three-container');
    const btn = document.getElementById('view-toggle');

    is3DView = !is3DView;

    if (is3DView) {
        canvasWrap.classList.add('hidden');
        threeCont.classList.remove('hidden');
        btn.innerHTML = '<i class="fas fa-edit"></i> Edit 2D';
        update3DTexture();
    } else {
        canvasWrap.classList.remove('hidden');
        threeCont.classList.add('hidden');
        btn.innerHTML = '<i class="fas fa-cube"></i> View 3D';
    }
}

// Logic functions
function addText() {
    const text = new fabric.IText('Your Text', {
        left: 100,
        top: 150,
        fontSize: 24,
        fill: '#333333',
        fontFamily: 'Poppins'
    });
    canvas.add(text);
    canvas.setActiveObject(text);
    saveHistory();
    update3DTexture();
}

function addRect() {
    const rect = new fabric.Rect({
        left: 100,
        top: 150,
        width: 100,
        height: 100,
        fill: document.getElementById('fill-color').value
    });
    canvas.add(rect);
    canvas.setActiveObject(rect);
    saveHistory();
    update3DTexture();
}

function addCircle() {
    const circle = new fabric.Circle({
        left: 100,
        top: 150,
        radius: 50,
        fill: document.getElementById('fill-color').value
    });
    canvas.add(circle);
    canvas.setActiveObject(circle);
    saveHistory();
    update3DTexture();
}

function triggerUpload() { document.getElementById('image-upload').click(); }

function deleteObject() {
    const active = canvas.getActiveObject();
    if (active) {
        canvas.remove(active);
        canvas.renderAll();
        saveHistory();
        update3DTexture();
    }
}

function updateFontSize() {
    const active = canvas.getActiveObject();
    if (active && active.type === 'i-text') {
        active.set('fontSize', parseInt(document.getElementById('font-size-input').value));
        canvas.renderAll();
        update3DTexture();
    }
}

function updateColor() {
    const active = canvas.getActiveObject();
    const color = document.getElementById('fill-color').value;
    if (active) {
        active.set('fill', color);
        document.getElementById('color-hex').value = color;
        canvas.renderAll();
        update3DTexture();
    }
}

function updateColorHex() {
    const active = canvas.getActiveObject();
    const color = document.getElementById('color-hex').value;
    if (active) {
        active.set('fill', color);
        document.getElementById('fill-color').value = color;
        canvas.renderAll();
        update3DTexture();
    }
}

function updateOpacity() {
    const active = canvas.getActiveObject();
    if (active) {
        active.set('opacity', parseFloat(document.getElementById('opacity').value));
        canvas.renderAll();
        update3DTexture();
    }
}

function updatePosition() {
    const active = canvas.getActiveObject();
    if (active) {
        active.set({
            left: parseInt(document.getElementById('pos-x').value),
            top: parseInt(document.getElementById('pos-y').value)
        });
        canvas.setCoords();
        canvas.renderAll();
        update3DTexture();
    }
}

function updateDimensions() {
    const active = canvas.getActiveObject();
    if (active) {
        const w = parseInt(document.getElementById('obj-width').value);
        const h = parseInt(document.getElementById('obj-height').value);
        if (active.type === 'circle') {
            active.set('radius', w / 2);
        } else {
            active.set({ width: w, height: h });
        }
        canvas.setCoords();
        canvas.renderAll();
        update3DTexture();
    }
}

function updateProperties() {
    const active = canvas.getActiveObject();
    if (!active) return;
    document.getElementById('font-size-input').value = active.fontSize || 24;
    document.getElementById('fill-color').value = active.fill || '#000000';
    document.getElementById('color-hex').value = active.fill || '#000000';
    document.getElementById('opacity').value = active.opacity || 1;
    document.getElementById('pos-x').value = Math.round(active.left);
    document.getElementById('pos-y').value = Math.round(active.top);
    document.getElementById('obj-width').value = Math.round(active.getScaledWidth());
    document.getElementById('obj-height').value = Math.round(active.getScaledHeight());
}

function saveHistory() {
    historyIndex++;
    historyStack[historyIndex] = JSON.stringify(canvas.toJSON());
    historyStack.length = historyIndex + 1;
}

function undo() {
    if (historyIndex <= 0) return;
    historyIndex--;
    canvas.loadFromJSON(historyStack[historyIndex], () => {
        canvas.renderAll();
        update3DTexture();
    });
}

function redo() {
    if (historyIndex >= historyStack.length - 1) return;
    historyIndex++;
    canvas.loadFromJSON(historyStack[historyIndex], () => {
        canvas.renderAll();
        update3DTexture();
    });
}

const API_URL = 'http://localhost:5000/api';

async function saveDesign() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        alert('Please login to save your design!');
        window.location.href = '../login/login.html';
        return;
    }

    const designName = document.getElementById('design-name').value;
    const canvasData = canvas.toJSON();
    const previewImage = canvas.toDataURL({ format: 'png', quality: 0.8 });
    const price = parseInt(document.getElementById('product-select').value);
    const baseProduct = document.getElementById('product-select').options[document.getElementById('product-select').selectedIndex].text.split(' - ')[0];

    try {
        const response = await fetch(`${API_URL}/designs`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: user._id,
                name: designName,
                canvasData,
                previewImage,
                baseProduct,
                price
            })
        });

        const data = await response.json();

        if (data.success) {
            alert(`Design "${designName}" saved to your account!`);
        } else {
            alert(data.message || 'Failed to save design');
        }
    } catch (error) {
        console.error('Error saving design:', error);
        alert('Error connecting to server. Please try again.');
    }
}

function addCustomToCart() {
    const designName = document.getElementById('design-name').value;
    const price = document.getElementById('product-select').value;
    const designImage = canvas.toDataURL({ format: 'png', quality: 1 });

    const cartItem = {
        productId: 'custom_' + Date.now(),
        productName: designName,
        price: parseInt(price),
        quantity: 1,
        image: designImage,
        isCustom: true
    };

    let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    cartItems.push(cartItem);
    localStorage.setItem('cartItems', JSON.stringify(cartItems));

    alert('Added to cart!');
    window.location.href = '../addtocart/cart.html';
}
