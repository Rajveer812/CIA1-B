// ==========================================
// 1. Mobile Menu Toggle
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    if (btn && menu) {
        btn.addEventListener('click', () => {
            menu.classList.toggle('hidden');
        });
    }

    // ==========================================
    // 2. Local Storage API: Handle Likes
    // ==========================================
    // Check local storage on page load to set initial state for MediSync
    const medisyncBtn = document.getElementById('like-btn-medisync');
    if (medisyncBtn && localStorage.getItem('liked_medisync') === 'true') {
        medisyncBtn.querySelector('.heart-icon').innerText = "♥";
        medisyncBtn.querySelector('.heart-icon').classList.add('text-red-500');
    }

    // ==========================================
    // 3. Session Storage API: Remember Search
    // ==========================================
    const searchInput = document.getElementById('projectSearch');
    if (searchInput) {
        const savedSearch = sessionStorage.getItem('searchQuery');
        if (savedSearch) {
            searchInput.value = savedSearch;
        }
        searchInput.addEventListener('input', (e) => {
            sessionStorage.setItem('searchQuery', e.target.value);
        });
    }

    // ==========================================
    // 4. Form Validation & Drag & Drop File API
    // ==========================================
    const submitModal = document.getElementById('submitModal');
    const closeModal = document.getElementById('closeModal');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const fileInfo = document.getElementById('fileInfo');
    const projectForm = document.getElementById('projectForm');

    // Attach click event to all "Submit Project" buttons globally
    document.querySelectorAll('button').forEach(btn => {
        if(btn.innerText.trim() === "Submit Project") {
            btn.addEventListener('click', () => {
                if(submitModal) submitModal.classList.remove('hidden');
            });
        }
    });

    if (closeModal) {
        closeModal.addEventListener('click', () => {
            submitModal.classList.add('hidden');
            if(projectForm) projectForm.reset();
            if(fileInfo) fileInfo.classList.add('hidden');
            document.querySelectorAll('.error-msg').forEach(msg => msg.classList.add('hidden'));
            document.querySelectorAll('input, select, textarea').forEach(el => {
                el.classList.remove('border-red-500');
                el.classList.add('border-gray-700');
            });
        });
    }

    if (dropZone && fileInput) {
        dropZone.addEventListener('click', () => fileInput.click());

        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('border-blue-500', 'bg-blue-500/10');
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('border-blue-500', 'bg-blue-500/10');
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('border-blue-500', 'bg-blue-500/10');
            if (e.dataTransfer.files.length > 0) {
                fileInput.files = e.dataTransfer.files;
                handleFile(e.dataTransfer.files[0]);
            }
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) handleFile(e.target.files[0]);
        });
    }

    function handleFile(file) {
        if (file.type.startsWith('image/')) {
            fileInfo.innerText = `Loaded: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`;
            fileInfo.classList.remove('hidden');
        } else {
            alert("Please upload an image file.");
            fileInput.value = '';
            fileInfo.classList.add('hidden');
        }
    }

    // Client-side Form Validation
    if (projectForm) {
        // Real-time validation
        const inputs = projectForm.querySelectorAll('input[required], select[required], textarea[required]');
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                validateField(input);
            });
        });

        projectForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Prevent default submission
            
            let isValid = true;
            inputs.forEach(input => {
                if (!validateField(input)) {
                    isValid = false;
                }
            });

            if (isValid) {
                // Show Success Notification
                if ("Notification" in window && Notification.permission === "granted") {
                    new Notification("InnoVerse: Success!", {
                        body: "Your project has been successfully submitted.",
                        icon: "https://cdn-icons-png.flaticon.com/512/190/190411.png"
                    });
                } else {
                    alert("Your project has been successfully submitted!");
                }

                // Reset and close
                projectForm.reset();
                fileInfo.classList.add('hidden');
                submitModal.classList.add('hidden');
            }
        });
    }

    function validateField(input) {
        const errorMsg = input.nextElementSibling;
        let valid = true;

        if (input.validity.valueMissing) {
            valid = false;
        } else if (input.validity.tooShort) {
            valid = false;
        } else if (input.validity.typeMismatch && input.type === 'url') {
            valid = false;
        }

        if (!valid) {
            input.classList.add('border-red-500');
            input.classList.remove('border-gray-700', 'focus:border-blue-500');
            if (errorMsg && errorMsg.classList.contains('error-msg')) {
                errorMsg.classList.remove('hidden');
            }
            return false;
        } else {
            input.classList.remove('border-red-500');
            input.classList.add('border-gray-700', 'focus:border-blue-500');
            if (errorMsg && errorMsg.classList.contains('error-msg')) {
                errorMsg.classList.add('hidden');
            }
            return true;
        }
    }
});

// ==========================================
// Global Functions (Called directly from HTML)
// ==========================================

// Local Storage API Trigger
function toggleLike(projectId, btnElement) {
    let isLiked = localStorage.getItem(`liked_${projectId}`) === 'true';
    let countSpan = btnElement.querySelector('.like-count');
    let heartIcon = btnElement.querySelector('.heart-icon');
    let currentCount = parseInt(countSpan.innerText);

    if (isLiked) {
        localStorage.removeItem(`liked_${projectId}`);
        countSpan.innerText = currentCount - 1;
        heartIcon.innerText = "♡";
        heartIcon.classList.remove('text-red-500');
    } else {
        localStorage.setItem(`liked_${projectId}`, 'true');
        countSpan.innerText = currentCount + 1;
        heartIcon.innerText = "♥";
        heartIcon.classList.add('text-red-500');
    }
}

// 5. Clipboard API: Copy Link
function shareProject(projectName) {
    const dummyUrl = `https://innoverse.christ.edu/project/${projectName.toLowerCase().replace(/\s+/g, '-')}`;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(dummyUrl).then(() => {
            alert(`Link for ${projectName} copied to clipboard!`);
        }).catch(err => console.error('Failed to copy: ', err));
    } else {
        alert("Clipboard API not supported in this browser.");
    }
}

// 6. Web Notifications API: Application Alert
function applyForRole(roleName) {
    if (!("Notification" in window)) {
        alert("Your application was sent! (Desktop notifications not supported)");
        return;
    }
    if (Notification.permission === "granted") {
        new Notification("InnoVerse: Application Sent!", {
            body: `Your application for ${roleName} has been submitted.`,
            icon: "https://cdn-icons-png.flaticon.com/512/190/190411.png" 
        });
    } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then(permission => {
            if (permission === "granted") {
                new Notification("InnoVerse: Application Sent!", {
                    body: `Your application for ${roleName} has been submitted.`
                });
            }
        });
    }
}