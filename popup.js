document.addEventListener('DOMContentLoaded', () => {
  const viewList = document.getElementById('view-list');
  const viewAdd = document.getElementById('view-add');
  const profilesList = document.getElementById('profiles-list');
  const btnShowAdd = document.getElementById('btn-show-add');
  const btnBack = document.getElementById('btn-back');
  const configForm = document.getElementById('config-form');
  const formTitle = document.querySelector('#view-add h2');

  let profiles = [];
  let editingId = null; // Track if we are editing

  // Initialize
  loadProfiles();

  // Navigation
  btnShowAdd.addEventListener('click', () => {
    editingId = null;
    formTitle.textContent = "Nouveau Service";
    configForm.reset();
    viewList.classList.add('hidden');
    viewAdd.classList.remove('hidden');
  });

  btnBack.addEventListener('click', () => {
    viewAdd.classList.add('hidden');
    viewList.classList.remove('hidden');
    configForm.reset();
  });

  // Load profiles from storage
  function loadProfiles() {
    chrome.storage.local.get(['nasProfiles'], (data) => {
      profiles = data.nasProfiles || [];
      renderProfiles();
    });
  }

  // Render profiles list
  function renderProfiles() {
    profilesList.innerHTML = '';

    if (profiles.length === 0) {
      profilesList.innerHTML = '<div class="empty-state">Aucun service configuré. Cliquez sur "Ajouter un service".</div>';
      return;
    }

    profiles.forEach((profile, index) => {
      const card = document.createElement('div');
      card.className = 'profile-card';
      card.innerHTML = `
        <div class="profile-info" style="cursor: pointer; flex: 1; overflow: hidden;">
          <div class="profile-name">${profile.name}</div>
          <div class="profile-url">${profile.url}</div>
        </div>
        <div class="card-actions">
          <button class="btn-edit" data-index="${index}" title="Modifier">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </button>
          <button class="btn-delete" data-index="${index}" title="Supprimer">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
          </button>
        </div>
      `;

      // Open URL on click
      card.querySelector('.profile-info').addEventListener('click', () => {
        chrome.tabs.create({ url: profile.url });
      });

      // Edit profile
      card.querySelector('.btn-edit').addEventListener('click', (e) => {
        e.stopPropagation();
        editProfile(index);
      });

      // Delete profile on click
      card.querySelector('.btn-delete').addEventListener('click', (e) => {
        e.stopPropagation();
        deleteProfile(index);
      });

      profilesList.appendChild(card);
    });
  }

  function editProfile(index) {
    const profile = profiles[index];
    editingId = profile.id;
    formTitle.textContent = "Modifier le Service";
    
    document.getElementById('profile-name').value = profile.name;
    document.getElementById('nas-url').value = profile.url;
    document.getElementById('nas-username').value = profile.user;
    document.getElementById('nas-password').value = profile.pass;

    viewList.classList.add('hidden');
    viewAdd.classList.remove('hidden');
  }

  // Save new profile
  configForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const profileData = {
      name: document.getElementById('profile-name').value,
      url: document.getElementById('nas-url').value,
      user: document.getElementById('nas-username').value,
      pass: document.getElementById('nas-password').value
    };

    if (editingId) {
      // Update existing
      const index = profiles.findIndex(p => p.id === editingId);
      if (index !== -1) {
        profiles[index] = { ...profiles[index], ...profileData };
      }
    } else {
      // Add new
      profileData.id = Date.now();
      profiles.push(profileData);
    }
    
    chrome.storage.local.set({ nasProfiles: profiles }, () => {
      configForm.reset();
      editingId = null;
      viewAdd.classList.add('hidden');
      viewList.classList.remove('hidden');
      renderProfiles();
    });
  });

  // Delete profile
  function deleteProfile(index) {
    if (confirm("Voulez-vous vraiment supprimer ce service ?")) {
      profiles.splice(index, 1);
      chrome.storage.local.set({ nasProfiles: profiles }, () => {
        renderProfiles();
      });
    }
  }
});
