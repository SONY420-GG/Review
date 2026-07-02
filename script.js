const staffDB = {
    "S001": { name: "ທ້າວ ສົມພອນ", role: "Service Advisor", img: "https://i.pravatar.cc/150?u=1" },
    "S002": { name: "ນາງ ຈັນທະນາ", role: "Technical Support", img: "https://i.pravatar.cc/150?u=2" },
    "S003": { name: "ທ້າວ ບຸນມີ", role: "Sales Consultant", img: "https://i.pravatar.cc/150?u=3" }
};

const feedbackOptions = {
    negative: ["ລໍຖ້າດົນເກີນໄປ", "ພະນັກງານບໍ່ຍິ້ມແຍ້ມ", "ຂໍ້ມູນບໍ່ຊັດເຈນ", "ແກ້ໄຂບັນຫາບໍ່ໄດ້"],
    positive: ["ບໍລິການໄວທັນໃຈ", "ມາລະຍາດດີຢ້ຽມ", "ໃຫ້ຂໍ້ມູນຊັດເຈນ", "ແກ້ໄຂບັນຫາຕົງຈຸດ", "ສະຖານທີ່ສະອາດ"]
};

let html5QrCode = new Html5Qrcode("reader");
const previewImg = document.getElementById('file-preview');
const readerDiv = document.getElementById('reader');
const scanOverlay = document.getElementById('scanOverlay');

// --- ຟັງຊັນຂໍອະນຸຍາດ ແລະ ເປີດກ້ອງ ---
async function startCamera() {
    previewImg.style.display = 'none';
    readerDiv.style.opacity = '1';
    scanOverlay.style.display = 'flex';

    try {
        // ຂໍອະນຸຍາດກ້ອງຖ່າຍຮູບ (Browser ຈະຂຶ້ນ Popup ໃຫ້ມືຖືທັນທີ)
        const config = { 
            fps: 15, 
            qrbox: { width: 220, height: 220 } // ໃຫ້ຕົງກັບຂະໜາດກອບ CSS
        };

        await html5QrCode.start(
            { facingMode: "environment" }, 
            config, 
            (decodedText) => {
                // ເມື່ອສະແກນຕິດ
                html5QrCode.stop().then(() => processEntry(decodedText));
            }
        );
    } catch (err) {
        console.error(err);
        alert("ກະລຸນາອະນຸຍາດໃຫ້ເຂົ້າເຖິງກ້ອງຖ່າຍຮູບ ແລະ ໃຊ້ຜ່ານ HTTPS ເທົ່ານັ້ນ");
    }
}

document.getElementById('btnStartCam').onclick = startCamera;

// ສະແກນຈາກໄຟລ໌
document.getElementById('qr-file').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        previewImg.src = event.target.result;
        previewImg.style.display = 'block';
        readerDiv.style.opacity = '0';
        scanOverlay.style.display = 'none'; // ຊ່ອນກອບເວລາຍັດຮູບ
    };
    reader.readAsDataURL(file);

    html5QrCode.scanFile(file, true)
        .then(text => setTimeout(() => processEntry(text), 600))
        .catch(err => {
            alert("ບໍ່ສາມາດອ່ານ QR Code ໄດ້: ກະລຸນາລອງໃໝ່");
            previewImg.style.display = 'none';
            readerDiv.style.opacity = '1';
        });
};

document.getElementById('btnManualCheck').onclick = () => {
    const code = document.getElementById('staffIdInput').value.trim().toUpperCase();
    if (code) processEntry(code);
    else alert("ກະລຸນາປ້ອນລະຫັດພະນັກງານ");
};

// --- Rating & Feedback Logic ---
let selectedRating = 0;
const starBtns = document.querySelectorAll('.star-btn');
const caption = document.getElementById('rateCaption');

function processEntry(code) {
    const staff = staffDB[code];
    if (staff) {
        document.getElementById('staffImg').src = staff.img;
        document.getElementById('staffName').textContent = staff.name;
        document.getElementById('staffRole').textContent = staff.role;
        document.getElementById('displayStaffId').textContent = "ID: " + code;
        showScreen('screenRate');
    } else {
        alert("ບໍ່ພົບຂໍ້ມູນພະນັກງານລະຫັດ: " + code);
        location.reload();
    }
}

starBtns.forEach(btn => {
    btn.onclick = () => {
        selectedRating = parseInt(btn.dataset.v);
        starBtns.forEach(s => s.classList.toggle('on', parseInt(s.dataset.v) <= selectedRating));
        caption.textContent = { 1: "ປັບປຸງດ່ວນ ❌", 2: "ພໍໃຊ້ໄດ້ ⚠️", 3: "ດີສົມຄວນ 👍", 4: "ດີຫຼາຍ 😊", 5: "ດີຢ້ຽມທີ່ສຸດ! 🌟" }[selectedRating];
        
        document.getElementById('tagsArea').style.display = 'block';
        document.getElementById('submitBtn').disabled = false;
        
        const grid = document.getElementById('tagGrid');
        grid.innerHTML = '';
        let tags = (selectedRating <= 3) ? feedbackOptions.negative : feedbackOptions.positive;
        document.getElementById('tagLabel').textContent = (selectedRating <= 3) ? "ມີຫຍັງທີ່ພວກເຮົາຄວນປັບປຸງ?" : "ທ່ານປະທັບໃຈດ້ານໃດແດ່?";
        
        tags.forEach(text => {
            const div = document.createElement('div');
            div.className = 'tag';
            div.textContent = text;
            div.onclick = () => div.classList.toggle('sel');
            grid.appendChild(div);
        });
    };
});

function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

// --- ຟັງຊັນດອກໄມ້ໄຟ ---
function launchFireworks() {
    const duration = 3 * 1000;
    const end = Date.now() + duration;
    (function frame() {
        confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#eb2556', '#fbbf24'] });
        confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#eb2556', '#fbbf24'] });
        if (Date.now() < end) requestAnimationFrame(frame);
    }());
}

document.getElementById('submitBtn').onclick = () => {
    showScreen('screenThanks');
    launchFireworks();
};

document.getElementById('btnReload').onclick = () => location.reload();