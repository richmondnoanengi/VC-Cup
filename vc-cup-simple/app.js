// Data Storage (using localStorage as database)
let players = JSON.parse(localStorage.getItem('vcup_players')) || [];
let currentUser = JSON.parse(localStorage.getItem('vcup_currentUser')) || null;

// Initialize teams
const teams = Array.from({ length: 16 }, (_, i) => ({
    id: i + 1,
    name: `Team ${i + 1}`,
    players: []
}));

// Save to localStorage
function saveData() {
    localStorage.setItem('vcup_players', JSON.stringify(players));
    localStorage.setItem('vcup_currentUser', JSON.stringify(currentUser));
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    populateTeams();
    updateUI();
    renderTeams();
});

// Populate team dropdown
function populateTeams() {
    const teamSelect = document.getElementById('regTeam');
    teams.forEach(team => {
        const option = document.createElement('option');
        option.value = team.id;
        option.textContent = team.name;
        teamSelect.appendChild(option);
    });
}

// Preview image
function previewImage(input) {
    const preview = document.getElementById('photoPreview');
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.src = e.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// Show modals
function showLogin() {
    document.getElementById('loginModal').style.display = 'block';
}

function showRegister() {
    document.getElementById('registerModal').style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}

// Handle registration
function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const position = document.getElementById('regPosition').value;
    const teamId = document.getElementById('regTeam').value;
    const photoInput = document.getElementById('regPhoto');
    
    // Check if email already exists
    if (players.find(p => p.email === email)) {
        alert('Email already registered!');
        return;
    }
    
    // Handle photo
    let photoData = null;
    if (photoInput.files && photoInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            photoData = e.target.result;
            createPlayer(name, email, password, position, teamId, photoData);
        };
        reader.readAsDataURL(photoInput.files[0]);
    } else {
        createPlayer(name, email, password, position, teamId, null);
    }
}

function createPlayer(name, email, password, position, teamId, photo) {
    const player = {
        id: Date.now(),
        name,
        email,
        password,
        position,
        teamId: parseInt(teamId),
        photo,
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    
    players.push(player);
    saveData();
    
    // Auto-login
    currentUser = { email, role: 'player' };
    saveData();
    
    alert('Registration successful! Your account is pending admin approval.');
    closeModal('registerModal');
    updateUI();
    showDashboard();
}

// Handle login
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Check for admin
    if (email === 'admin@vccup.com' && password === 'admin123') {
        currentUser = { email, role: 'admin' };
        saveData();
        closeModal('loginModal');
        updateUI();
        showAdminDashboard();
        return;
    }
    
    // Check for player
    const player = players.find(p => p.email === email && p.password === password);
    if (player) {
        currentUser = { email, role: 'player' };
        saveData();
        closeModal('loginModal');
        updateUI();
        showDashboard();
    } else {
        alert('Invalid credentials!');
    }
}

// Logout
function logout() {
    currentUser = null;
    saveData();
    updateUI();
    document.getElementById('home').style.display = 'block';
    document.getElementById('dashboard').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'none';
}

// Update UI based on login state
function updateUI() {
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (currentUser) {
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'inline-block';
    } else {
        loginBtn.style.display = 'inline-block';
        logoutBtn.style.display = 'none';
    }
}

// Show dashboard
function showDashboard() {
    document.getElementById('home').style.display = 'none';
    document.getElementById('dashboard').style.display = 'block';
    document.getElementById('adminDashboard').style.display = 'none';
    document.getElementById('teams').style.display = 'none';
    
    const player = players.find(p => p.email === currentUser.email);
    if (player) {
        document.getElementById('dashName').textContent = player.name;
        document.getElementById('dashPosition').textContent = player.position;
        document.getElementById('dashTeam').textContent = `Team ${player.teamId}`;
        
        const statusEl = document.getElementById('dashStatus');
        statusEl.textContent = player.status.charAt(0).toUpperCase() + player.status.slice(1);
        statusEl.className = 'status-badge status-' + player.status;
        
        if (player.photo) {
            document.getElementById('dashPhoto').src = player.photo;
        } else {
            document.getElementById('dashPhoto').src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjY2NjIiBzdHJva2Utd2lkdGg9IjIiPjxjaXJjbGUgY3g9IjEyIiBjeT0iOCIgcj0iNCIvPjxwYXRoIGQ9Ik0yMCAyMWExIDggOCAwIDEtMTYgMCIvPjwvc3ZnPg==';
        }
        
        // Show team members
        const teamMembersDiv = document.getElementById('teamMembers');
        const teammates = players.filter(p => p.teamId === player.teamId && p.status === 'approved');
        
        if (teammates.length === 0) {
            teamMembersDiv.innerHTML = '<p>No approved teammates yet.</p>';
        } else {
            teamMembersDiv.innerHTML = teammates.map(member => `
                <div class="team-member">
                    <img src="${member.photo || 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjY2NjIiBzdHJva2Utd2lkdGg9IjIiPjxjaXJjbGUgY3g9IjEyIiBjeT0iOCIgcj0iNCIvPjxwYXRoIGQ9Ik0yMCAyMWExIDggOCAwIDEtMTYgMCIvPjwvc3ZnPg=='}" alt="${member.name}">
                    <p><strong>${member.name}</strong></p>
                    <p>${member.position}</p>
                </div>
            `).join('');
        }
    }
}

// Show admin dashboard
function showAdminDashboard() {
    document.getElementById('home').style.display = 'none';
    document.getElementById('dashboard').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    document.getElementById('teams').style.display = 'none';
    
    renderAdminStats();
    renderPlayersTable();
}

// Render admin stats
function renderAdminStats() {
    const total = players.length;
    const approved = players.filter(p => p.status === 'approved').length;
    const pending = players.filter(p => p.status === 'pending').length;
    const rejected = players.filter(p => p.status === 'rejected').length;
    
    document.getElementById('totalPlayers').textContent = total;
    document.getElementById('approvedPlayers').textContent = approved;
    document.getElementById('pendingPlayers').textContent = pending;
    document.getElementById('rejectedPlayers').textContent = rejected;
}

// Render players table
function renderPlayersTable() {
    const tbody = document.getElementById('playersTableBody');
    
    if (players.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No players registered yet.</td></tr>';
        return;
    }
    
    tbody.innerHTML = players.map(player => `
        <tr>
            <td>
                <div style="display:flex;align-items:center;">
                    ${player.photo ? 
                        `<img src="${player.photo}" style="width:40px;height:40px;border-radius:50%;margin-right:10px;object-fit:cover;">` :
                        '<div style="width:40px;height:40px;border-radius:50%;background:#ddd;margin-right:10px;display:flex;align-items:center;justify-content:center;">👤</div>'
                    }
                    ${player.name}
                </div>
            </td>
            <td>${player.email}</td>
            <td>${player.position}</td>
            <td>Team ${player.teamId}</td>
            <td>
                <span class="status-badge status-${player.status}">
                    ${player.status.charAt(0).toUpperCase() + player.status.slice(1)}
                </span>
            </td>
            <td>
                ${player.status === 'pending' ? `
                    <button class="action-btn approve-btn" onclick="approvePlayer(${player.id})">Approve</button>
                    <button class="action-btn reject-btn" onclick="rejectPlayer(${player.id})">Reject</button>
                ` : '-'}
            </td>
        </tr>
    `).join('');
}

// Approve player
function approvePlayer(playerId) {
    const player = players.find(p => p.id === playerId);
    if (player) {
        player.status = 'approved';
        saveData();
        renderAdminStats();
        renderPlayersTable();
        alert(`Player ${player.name} approved!`);
    }
}

// Reject player
function rejectPlayer(playerId) {
    const player = players.find(p => p.id === playerId);
    if (player) {
        player.status = 'rejected';
        saveData();
        renderAdminStats();
        renderPlayersTable();
        alert(`Player ${player.name} rejected.`);
    }
}

// Render teams section
function renderTeams() {
    const teamsGrid = document.getElementById('teamsGrid');
    
    teamsGrid.innerHTML = teams.map(team => {
        const teamPlayers = players.filter(p => p.teamId === team.id && p.status === 'approved');
        return `
            <div class="team-box">
                <h3>${team.name}</h3>
                <p class="player-count">${teamPlayers.length} players</p>
                ${teamPlayers.length > 0 ? `
                    <div style="margin-top:15px;display:flex;flex-wrap:wrap;gap:5px;justify-content:center;">
                        ${teamPlayers.slice(0, 5).map(p => `
                            <img src="${p.photo || 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjY2NjIiBzdHJva2Utd2lkdGg9IjIiPjxjaXJjbGUgY3g9IjEyIiBjeT0iOCIgcj0iNCIvPjxwYXRoIGQ9Ik0yMCAyMWExIDggOCAwIDEtMTYgMCIvPjwvc3ZnPg=='}" 
                                 style="width:30px;height:30px;border-radius:50%;object-fit:cover;" 
                                 title="${p.name}">
                        `).join('')}
                        ${teamPlayers.length > 5 ? `<span style="font-size:0.8rem;color:#666;">+${teamPlayers.length - 5}</span>` : ''}
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}
