const API_URL = 'http://localhost:5000/api';
let selectedDesign = null;
let userPhoto = null;
let currentStep = 1;

document.addEventListener('DOMContentLoaded', () => {
    initStep1();
    loadUserDesigns();
});

function initStep1() {
    const dropzone = document.getElementById('photo-dropzone');
    const input = document.getElementById('photo-upload');
    const preview = document.getElementById('user-photo-preview');
    const prompt = document.getElementById('upload-prompt');
    const nextBtn = document.getElementById('to-step-2');

    dropzone.addEventListener('click', () => input.click());

    input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                userPhoto = event.target.result;
                preview.src = userPhoto;
                preview.classList.remove('hidden');
                prompt.classList.add('hidden');

                nextBtn.disabled = false;
                nextBtn.classList.remove('bg-gray-300');
                nextBtn.classList.add('bg-blue-600', 'hover:bg-blue-700', 'shadow-lg');
            };
            reader.readAsDataURL(file);
        }
    });

    nextBtn.addEventListener('click', () => goToStep(2));
}

async function loadUserDesigns() {
    const grid = document.getElementById('designs-grid');

    try {
        // Try to fetch designs from API
        const response = await fetch(`${API_URL}/designs`);
        const data = await response.json();
        const designs = data.success ? (data.designs || data.data || []) : [];

        if (designs.length > 0) {
            grid.innerHTML = designs.map((design) => `
                <div class="design-card bg-white rounded-2xl p-4 border border-gray-100 shadow-sm cursor-pointer transition-all hover:shadow-md" 
                     onclick="selectDesign('${design._id}', '${design.previewImage}', this)">
                    <img src="${design.previewImage}" class="w-full aspect-square object-contain mb-4 rounded-xl bg-slate-50 p-2" alt="${design.name}">
                    <h4 class="font-bold text-gray-900 truncate">${design.name}</h4>
                    <p class="text-xs text-gray-500">${design.baseProduct || 'T-Shirt'}</p>
                </div>
            `).join('');
        } else {
            // Show sample designs
            grid.innerHTML = `
                <div class="design-card bg-white rounded-2xl p-4 border border-gray-100 shadow-sm cursor-pointer transition-all hover:shadow-md" 
                     onclick="selectDesignSample('sample1', '../homescreen/cotton t-shirt.jpg', this)">
                    <img src="../homescreen/cotton t-shirt.jpg" class="w-full aspect-square object-contain mb-4 rounded-xl bg-slate-50 p-2" alt="Classic Cotton">
                    <h4 class="font-bold text-gray-900 truncate">Classic Cotton Tee</h4>
                    <p class="text-xs text-gray-500">Sample Design</p>
                </div>
                <div class="design-card bg-white rounded-2xl p-4 border border-gray-100 shadow-sm cursor-pointer transition-all hover:shadow-md" 
                     onclick="selectDesignSample('sample2', '../homescreen/vintage t-shirt.jpg', this)">
                    <img src="../homescreen/vintage t-shirt.jpg" class="w-full aspect-square object-contain mb-4 rounded-xl bg-slate-50 p-2" alt="Vintage Graphic">
                    <h4 class="font-bold text-gray-900 truncate">Vintage Graphic Shirt</h4>
                    <p class="text-xs text-gray-500">Sample Design</p>
                </div>
                <div class="design-card bg-white rounded-2xl p-4 border border-gray-100 shadow-sm cursor-pointer transition-all hover:shadow-md" 
                     onclick="selectDesignSample('sample3', '../homescreen/minimilistic t- shirt.jpg', this)">
                    <img src="../homescreen/minimilistic t- shirt.jpg" class="w-full aspect-square object-contain mb-4 rounded-xl bg-slate-50 p-2" alt="Minimalist">
                    <h4 class="font-bold text-gray-900 truncate">Minimalist Design Tee</h4>
                    <p class="text-xs text-gray-500">Sample Design</p>
                </div>
                <div class="design-card bg-white rounded-2xl p-4 border border-gray-100 shadow-sm cursor-pointer transition-all hover:shadow-md" 
                     onclick="selectDesignSample('sample4', '../homescreen/premium blend t-shirt.jpg', this)">
                    <img src="../homescreen/premium blend t-shirt.jpg" class="w-full aspect-square object-contain mb-4 rounded-xl bg-slate-50 p-2" alt="Premium Blend">
                    <h4 class="font-bold text-gray-900 truncate">Premium Blend Shirt</h4>
                    <p class="text-xs text-gray-500">Sample Design</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading designs:', error);
        document.getElementById('no-designs').classList.remove('hidden');
    }
}

function selectDesign(id, imageUrl, element) {
    selectedDesign = { id, image: imageUrl };
    updateSelection(element);
}

function selectDesignSample(id, imageUrl, element) {
    selectedDesign = { id, image: imageUrl, isSample: true };
    updateSelection(element);
}

function updateSelection(element) {
    document.querySelectorAll('.design-card').forEach(card => {
        card.classList.remove('design-card-selected', 'border-blue-600');
    });
    element.classList.add('design-card-selected', 'border-blue-600');

    const tryBtn = document.getElementById('to-step-3');
    tryBtn.disabled = false;
    tryBtn.classList.remove('bg-gray-300');
    tryBtn.classList.add('bg-blue-600', 'hover:bg-blue-700', 'shadow-lg');
}

function goToStep(step) {
    currentStep = step;

    document.getElementById('step-1-container').classList.add('hidden');
    document.getElementById('step-2-container').classList.add('hidden');
    document.getElementById('step-3-container').classList.add('hidden');
    document.getElementById(`step-${step}-container`).classList.remove('hidden');

    for (let i = 1; i <= 3; i++) {
        const label = document.getElementById(`step-${i}-label`);
        if (i === step) {
            label.classList.add('step-active');
            label.classList.remove('text-gray-400');
        } else {
            label.classList.remove('step-active');
            label.classList.add('text-gray-400');
        }
    }

    if (step === 3) {
        startAIGeneration();
    }
}

async function startAIGeneration() {
    const processing = document.getElementById('ai-processing');
    const result = document.getElementById('ai-result');
    processing.classList.remove('hidden');
    result.classList.add('hidden');

    try {
        const response = await fetch(`${API_URL}/ai/try-on`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userPhoto: userPhoto,
                designImage: selectedDesign.image,
                productType: 't-shirt'
            })
        });

        const data = await response.json();

        if (data.success) {
            document.getElementById('result-photo').src = data.result.resultImage || userPhoto;
            processing.classList.add('hidden');
            result.classList.remove('hidden');
        } else {
            alert(data.message || 'AI processing failed');
            goToStep(1);
        }
    } catch (error) {
        console.error('AI Error:', error);
        alert('AI server error. Make sure backend is running.');
        goToStep(1);
    }
}

function addToCartFromResult() {
    if (!selectedDesign) return;

    const cartItem = {
        productId: 'custom_' + selectedDesign.id,
        productName: 'AI Try-On Design',
        price: 2500,
        quantity: 1,
        image: selectedDesign.image,
        isCustom: true
    };

    let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    cartItems.push(cartItem);
    localStorage.setItem('cartItems', JSON.stringify(cartItems));

    alert('Design added to cart!');
    window.location.href = '../addtocart/cart.html';
}
