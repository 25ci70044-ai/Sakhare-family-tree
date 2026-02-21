// ============================================
// PASSWORD GATE
// ============================================
(function () {
    const CORRECT_PASSWORD = "Sakhare2024"; // <-- Change your password here
    const SESSION_KEY = "sakhare_family_auth";

    const gate = document.getElementById('password-gate');
    const input = document.getElementById('gate-password');
    const btn = document.getElementById('gate-submit-btn');
    const errorMsg = document.getElementById('gate-error');
    const box = document.querySelector('.password-box');

    // If already authenticated in this session, hide gate immediately
    if (sessionStorage.getItem(SESSION_KEY) === "true") {
        gate.style.display = "none";
    }

    function tryUnlock() {
        if (input.value === CORRECT_PASSWORD) {
            sessionStorage.setItem(SESSION_KEY, "true");
            gate.classList.add('hidden');
            // Remove from DOM after transition
            setTimeout(() => gate.remove(), 700);
        } else {
            errorMsg.textContent = "❌ Incorrect password. Please try again.";
            // Shake the box
            box.classList.remove('gate-shake');
            void box.offsetWidth; // Force reflow to restart animation
            box.classList.add('gate-shake');
            input.value = '';
            input.focus();
            // Clear error after a moment
            setTimeout(() => { errorMsg.textContent = ''; }, 3000);
        }
    }

    btn.addEventListener('click', tryUnlock);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') tryUnlock();
    });
})();

// ============================================
// PERSISTENCE - Save & Load with localStorage
// ============================================
const STORAGE_KEY = "sakhare_family_data";

const DEFAULT_FAMILY_DATA = [
    {
        name: "Grandfather Sakhare",
        role: "Patriarch",
        dates: "1940 - 2020",
        photo: "",
        children: [
            {
                name: "Father Sakhare",
                role: "Son",
                dates: "1970 - Present",
                photo: "",
                children: [
                    {
                        name: "Child 1 Sakhare",
                        role: "Grandchild",
                        dates: "2000 - Present",
                        photo: "",
                        children: []
                    },
                    {
                        name: "Child 2 Sakhare",
                        role: "Grandchild",
                        dates: "2005 - Present",
                        photo: "",
                        children: []
                    }
                ]
            },
            {
                name: "Uncle Sakhare",
                role: "Son",
                dates: "1975 - Present",
                photo: "",
                children: [
                    {
                        name: "Cousin 1",
                        role: "Grandchild",
                        dates: "2008 - Present",
                        photo: "",
                        children: []
                    }
                ]
            }
        ]
    }
];

// Load from localStorage, or use default
function loadFamilyData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            return JSON.parse(saved);
        }
    } catch (e) {
        console.warn("Could not load saved family data:", e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_FAMILY_DATA)); // deep copy
}

// Save current familyData to localStorage
function saveFamilyData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(familyData));
    } catch (e) {
        console.warn("Could not save family data:", e);
    }
}

// familyData is now an ARRAY to support infinite root members
let familyData = loadFamilyData();


function createTreeElement(member) {
    const li = document.createElement('li');

    // Create Card
    const card = document.createElement('div');
    card.className = 'member-card';
    card.setAttribute('data-name', member.name.toLowerCase()); // For search

    // Photo
    const photo = document.createElement('div');
    photo.className = 'member-photo';
    if (member.photo) {
        photo.style.backgroundImage = `url('${member.photo}')`;
    } else {
        photo.innerHTML = '<i class="fa-solid fa-user"></i>';
    }
    card.appendChild(photo);

    // Name
    const name = document.createElement('span');
    name.className = 'member-name';
    name.textContent = member.name;
    card.appendChild(name);

    // Role
    const role = document.createElement('span');
    role.className = 'member-role';
    role.textContent = member.role;
    card.appendChild(role);

    // Dates
    if (member.dates) {
        const dates = document.createElement('span');
        dates.className = 'member-dates';
        dates.textContent = member.dates;
        card.appendChild(dates);
    }

    // Click to open modal
    card.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent bubbling issues
        openModal(member);
    });

    li.appendChild(card);

    // Recursive Children
    if (member.children && member.children.length > 0) {
        const ul = document.createElement('ul');
        member.children.forEach(child => {
            ul.appendChild(createTreeElement(child));
        });
        li.appendChild(ul);
    }

    return li;
}

// Modal Logic & Editing
const modal = document.getElementById('member-modal');
const closeBtn = document.getElementsByClassName('close-modal')[0];
const modalDetails = document.getElementById('modal-details');
let currentMember = null;

function openModal(member) {
    currentMember = member;
    renderReadMode();
    modal.style.display = "block";
}

function renderReadMode() {
    if (!currentMember) return;

    modalDetails.innerHTML = `
        <div style="text-align: center;">
            <div class="member-photo" style="margin: 0 auto 15px; width: 80px; height: 80px; ${currentMember.photo ? `background-image: url('${currentMember.photo}')` : 'background-color: #bdc3c7; display: flex; align-items: center; justify-content: center;'}">
                ${!currentMember.photo ? '<i class="fa-solid fa-user" style="font-size: 2rem; color: #2c3e50;"></i>' : ''}
            </div>
            <h2 style="margin-bottom: 5px;">${currentMember.name}</h2>
            <h4 style="color: #666; margin-bottom: 10px;">${currentMember.role}</h4>
            <p style="font-style: italic; margin-bottom: 15px;">${currentMember.dates}</p>
            <p style="margin-bottom: 20px;">${currentMember.bio || "No biography available."}</p>
            
            <button id="edit-btn" class="action-btn edit-btn"><i class="fa-solid fa-pen"></i> Edit</button>
            <button id="add-child-btn" class="action-btn add-btn"><i class="fa-solid fa-user-plus"></i> Add Child</button>
            <button id="delete-btn" class="action-btn delete-btn"><i class="fa-solid fa-trash"></i> Delete</button>
        </div>
    `;

    document.getElementById('edit-btn').onclick = renderEditMode;
    document.getElementById('add-child-btn').onclick = renderAddChildMode;
    document.getElementById('delete-btn').onclick = deleteMember;
}

function renderEditMode() {
    if (!currentMember) return;

    modalDetails.innerHTML = `
        <div style="text-align: center;">
             <h3>Edit Member</h3>
            <input type="text" id="edit-name" class="modal-input" value="${currentMember.name}" placeholder="Name">
            <input type="text" id="edit-role" class="modal-input" value="${currentMember.role}" placeholder="Role (e.g. Father, Son)">
            <input type="text" id="edit-dates" class="modal-input" value="${currentMember.dates}" placeholder="Dates (e.g. 1980 - Present)">
            <input type="text" id="edit-photo" class="modal-input" value="${currentMember.photo || ''}" placeholder="Photo URL (optional)">
            <textarea id="edit-bio" class="modal-textarea" placeholder="Biography">${currentMember.bio || ''}</textarea>
            
            <div style="margin-top: 10px;">
                <button id="save-btn" class="action-btn save-btn"><i class="fa-solid fa-check"></i> Save</button>
                <button id="cancel-btn" class="action-btn cancel-btn"><i class="fa-solid fa-times"></i> Cancel</button>
            </div>
        </div>
    `;

    document.getElementById('save-btn').onclick = saveChanges;
    document.getElementById('cancel-btn').onclick = renderReadMode;
}

function saveChanges() {
    if (!currentMember) return;

    currentMember.name = document.getElementById('edit-name').value;
    currentMember.role = document.getElementById('edit-role').value;
    currentMember.dates = document.getElementById('edit-dates').value;
    currentMember.photo = document.getElementById('edit-photo').value;
    currentMember.bio = document.getElementById('edit-bio').value;

    saveFamilyData();
    renderTree();
    renderReadMode();
}

function renderAddChildMode() {
    if (!currentMember) return;

    modalDetails.innerHTML = `
        <div style="text-align: center;">
            <h3><i class="fa-solid fa-user-plus"></i> Add Child to ${currentMember.name}</h3>
            <input type="text" id="new-name" class="modal-input" placeholder="Full Name *" required>
            <input type="text" id="new-role" class="modal-input" placeholder="Role (e.g. Son, Daughter, Spouse)">
            <input type="text" id="new-dates" class="modal-input" placeholder="Dates (e.g. 2000 - Present)">
            <input type="text" id="new-photo" class="modal-input" placeholder="Photo URL (optional)">
            <textarea id="new-bio" class="modal-textarea" placeholder="Short biography (optional)"></textarea>
            <div style="margin-top: 10px;">
                <button id="confirm-add-btn" class="action-btn save-btn"><i class="fa-solid fa-check"></i> Add Member</button>
                <button id="cancel-add-btn" class="action-btn cancel-btn"><i class="fa-solid fa-times"></i> Cancel</button>
            </div>
        </div>
    `;

    document.getElementById('confirm-add-btn').onclick = addChild;
    document.getElementById('cancel-add-btn').onclick = renderReadMode;
}

function addChild() {
    const name = document.getElementById('new-name').value.trim();
    if (!name) {
        alert('Please enter a name for the new member.');
        return;
    }
    const newMember = {
        name: name,
        role: document.getElementById('new-role').value.trim() || 'Member',
        dates: document.getElementById('new-dates').value.trim() || 'Present',
        photo: document.getElementById('new-photo').value.trim(),
        bio: document.getElementById('new-bio').value.trim(),
        children: []
    };
    if (!currentMember.children) currentMember.children = [];
    currentMember.children.push(newMember);
    saveFamilyData();
    renderTree();
    modal.style.display = 'none';
    showToast(`✅ ${name} added successfully!`);
}

function deleteMember() {
    if (!currentMember) return;
    if (!confirm(`Are you sure you want to delete "${currentMember.name}" and all their descendants?`)) return;

    function removeFromArray(arr, target) {
        const idx = arr.indexOf(target);
        if (idx !== -1) { arr.splice(idx, 1); return true; }
        for (const m of arr) {
            if (m.children && removeFromArray(m.children, target)) return true;
        }
        return false;
    }

    removeFromArray(familyData, currentMember);
    saveFamilyData();
    modal.style.display = 'none';
    renderTree();
    showToast(`🗑️ Member deleted.`);
}

function addRootMember() {
    const name = prompt('Enter the name for the new root family member:');
    if (!name || !name.trim()) return;
    const role = prompt('Enter their role (e.g. Ancestor, Relative):') || 'Member';
    const dates = prompt('Enter dates (e.g. 1960 - Present):') || 'Present';
    const newRoot = {
        name: name.trim(),
        role: role.trim(),
        dates: dates.trim(),
        photo: '',
        children: []
    };
    familyData.push(newRoot);
    saveFamilyData();
    renderTree();
    showToast(`✅ ${name.trim()} added as a root member!`);
}

function showToast(message) {
    let toast = document.getElementById('toast-msg');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-msg';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

closeBtn.onclick = function () {
    modal.style.display = "none";
}

window.onclick = function (event) {
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

// Search Logic
function searchMember() {
    const input = document.getElementById('search-input');
    const filter = input.value.toLowerCase();
    const cards = document.getElementsByClassName('member-card');

    // Remove previous highlights
    for (let i = 0; i < cards.length; i++) {
        cards[i].classList.remove('highlight-match');
    }

    if (filter === "") return;

    let found = false;
    for (let i = 0; i < cards.length; i++) {
        if (cards[i].getAttribute('data-name').includes(filter)) {
            cards[i].classList.add('highlight-match');
            if (!found) {
                cards[i].scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
                found = true;
            }
        }
    }
}

function renderTree() {
    const treeContainer = document.getElementById('family-tree');
    treeContainer.innerHTML = '';

    const rootUl = document.createElement('ul');
    familyData.forEach(rootMember => {
        rootUl.appendChild(createTreeElement(rootMember));
    });
    treeContainer.appendChild(rootUl);
}

document.addEventListener('DOMContentLoaded', () => {
    renderTree();

    document.getElementById('search-btn').addEventListener('click', searchMember);
    document.getElementById('search-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchMember();
    });

    document.getElementById('add-root-btn').addEventListener('click', addRootMember);
});

