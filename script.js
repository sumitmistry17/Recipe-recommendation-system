// --- Client-Side JavaScript for Recipe Recommendation System ---

// Check login state on every page load
function checkLoginState() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userEmail = localStorage.getItem('userEmail');
    const profileIcon = document.getElementById('profileIcon');

    if (profileIcon) {
        profileIcon.addEventListener('click', (e) => {
            if (!isLoggedIn) {
                e.preventDefault();
                window.location.href = 'index.html';
            }
        });
    }

    // Redirect to login if trying to access protected pages while not logged in
    const protectedPages = ['profile.html', 'nutrition.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (protectedPages.includes(currentPage) && !isLoggedIn) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Function to show login popup
function showLoginPopup() {
    const loginPopup = document.createElement('div');
    loginPopup.className = 'login-popup show';
    loginPopup.innerHTML = `
        <div class="popup-content">
            <h2>Login Required</h2>
            <p>Please log in to access your nutrition goals and personalized recipe recommendations.</p>
            <div class="popup-buttons">
                <button class="btn btn-primary" id="goToLoginBtn">Log In</button>
                <button class="btn btn-secondary" id="cancelLoginBtn">Cancel</button>
            </div>
        </div>
    `;
    document.body.appendChild(loginPopup);

    // Handle popup buttons
    document.getElementById('goToLoginBtn').addEventListener('click', () => {
        window.location.href = 'index.html';
    });

    document.getElementById('cancelLoginBtn').addEventListener('click', () => {
        loginPopup.remove();
    });
}

document.addEventListener('DOMContentLoaded', () => {
    // Add click handler to My Goals link in navigation
    const myGoalsLinks = document.querySelectorAll('a[href="nutrition.html"]');
    myGoalsLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const isLoggedIn = localStorage.getItem('isLoggedIn');
            if (!isLoggedIn) {
                e.preventDefault();
                showLoginPopup();
            }
            // If logged in, let the default navigation happen
        });
    });

    const page = window.location.pathname;
    
    // Check login state first
    if (!checkLoginState()) return;

    // Router: Decide which function to run based on the current page
    if (page.endsWith('/') || page.endsWith('index.html')) {
        handleIndexPage();
    } else if (page.endsWith('nutrition.html')) {
        handleNutritionPage();
    } else if (page.endsWith('recipes.html')) {
        displayAllRecipes();
    } else if (page.endsWith('recipe-detail.html')) {
        displayRecipeDetails();
    } else if (page.endsWith('profile.html')) {
        handleProfilePage();
    }
});

// --- Page-Specific Logic ---

function handleIndexPage() {
    const loginForm = document.querySelector('.login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const email = document.querySelector('input[type="email"]').value;
            const password = document.querySelector('input[type="password"]').value;

            if (!email || !password) {
                alert('Please enter both email and password.');
                return;
            }
            
            // Store login state and user info
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userEmail', email);
            localStorage.setItem('memberSince', new Date().toISOString());
            
            // Show profile icon and proceed to next page
            const profileIcon = document.getElementById('profileIcon');
            if (profileIcon) {
                profileIcon.style.display = 'block';
            }
            window.location.href = 'nutrition.html';
        });
    }
    // Note: The "Browse" button is a direct link in the HTML, so no JS is needed.
}

async function handleProfilePage() {
    // Show loading state
    const startTime = Date.now();
    const profileContent = document.querySelector('.profile-content');
    
    // Simulate loading delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Hide spinner and show content
    document.querySelector('.loading-spinner').style.display = 'none';
    if (profileContent) {
        profileContent.style.display = 'block';
    }

    // Display user information
    const userEmail = localStorage.getItem('userEmail');
    const memberSince = localStorage.getItem('memberSince');
    
    document.getElementById('userEmail').textContent = userEmail || 'Not available';
    document.getElementById('memberSince').textContent = memberSince ? 
        new Date(memberSince).toLocaleDateString() : 'Not available';

    // Handle contact form submission
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const subject = document.getElementById('subject').value;
            const message = document.getElementById('message').value;
            
            // In a real application, you would send this to a server
            // For now, we'll just simulate a successful submission
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Show success message
            const successMsg = document.getElementById('contactSuccess');
            successMsg.style.display = 'block';
            
            // Clear the form
            contactForm.reset();
            
            // Hide success message after 3 seconds
            setTimeout(() => {
                successMsg.style.display = 'none';
            }, 3000);
        });
    }

    // Handle logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('memberSince');
            window.location.href = 'index.html';
        });
    }
}

async function handleNutritionPage() {
    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    
    if (!isLoggedIn) {
        showLoginPopup();
        return;
    }

    // Show loading state
    const startTime = Date.now();
    const formCard = document.querySelector('.form-card');
    
    // Simulate loading delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Hide spinner and show content
    document.querySelector('.loading-spinner').style.display = 'none';
    if (formCard) {
        formCard.style.display = 'block';
    }

    // If logged in, handle the nutrition form
    const findRecipesBtn = document.getElementById('findRecipesBtn');
    if (findRecipesBtn) {
        findRecipesBtn.addEventListener('click', (event) => {
            event.preventDefault();
            // In a full app, you would save nutrition goals and filter here.
            // For this version, we just redirect to the full list.
            window.location.href = 'recipes.html';
        });
    }
}

async function displayAllRecipes() {
    const recipeGrid = document.getElementById('recipe-grid');
    if (!recipeGrid) return;

    try {
        // Show loading spinner for at least 1 second
        const spinner = document.querySelector('.loading-spinner');
        const startTime = Date.now();
        
        const recipes = await fetchRecipesFromAPI();
        
        // Ensure spinner shows for at least 0.5 seconds
        const elapsedTime = Date.now() - startTime;
        if (elapsedTime < 500) {
            await new Promise(resolve => setTimeout(resolve, 500 - elapsedTime));
        }
        
        recipeGrid.innerHTML = ''; // Clear the loading spinner

        recipes.forEach(recipe => {
            const card = document.createElement('a');
            card.href = `recipe-detail.html?id=${recipe.id}`;
            card.className = 'recipe-card';
            card.innerHTML = `
                <img src="${recipe.imageUrl}" alt="${recipe.name}">
                <h3>${recipe.name}</h3>
            `;
            recipeGrid.appendChild(card);
        });
    } catch (error) {
        recipeGrid.innerHTML = '<p>Could not load recipes. Please try again later.</p>';
        console.error('Error fetching recipes:', error);
    }
}

async function displayRecipeDetails() {
    const contentArea = document.getElementById('recipe-detail-content');
    if (!contentArea) return;

    // Get the recipe ID from the URL (e.g., "?id=1")
    const params = new URLSearchParams(window.location.search);
    const recipeId = params.get('id');

    if (!recipeId) {
        contentArea.innerHTML = '<p>No recipe selected. Please go back to the recipes list.</p>';
        return;
    }

    try {
        const recipes = await fetchRecipesFromAPI();
        const recipe = recipes.find(r => r.id === recipeId);

        if (!recipe) {
            contentArea.innerHTML = '<p>Recipe not found.</p>';
            return;
        }

        // Use the data to build the HTML for the page
        contentArea.innerHTML = `
            <div class="recipe-detail-container">
                <div class="recipe-image-container">
                    <img src="${recipe.imageUrl}" alt="${recipe.name}">
                </div>
                <div class="recipe-info-container">
                    <h1>${recipe.name}</h1>
                    
                    <h2>Ingredients</h2>
                    <ul>
                        ${recipe.ingredients.split(';').map(item => `<li>${item.trim()}</li>`).join('')}
                    </ul>

                    <h2>Instructions</h2>
                    <ol>
                        ${recipe.instructions.split(';').map(item => `<li>${item.trim()}</li>`).join('')}
                    </ol>
                </div>
            </div>
        `;
    } catch (error) {
        contentArea.innerHTML = '<p>Could not load recipe details.</p>';
        console.error('Error fetching recipe detail:', error);
    }
}


// --- Helper Function ---

// Re-usable function to fetch data from our back-end API
async function fetchRecipesFromAPI() {
    const response = await fetch('/api/recipes');
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
}
