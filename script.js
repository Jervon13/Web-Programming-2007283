// =======================================
// IA2 Q2 - CART DATA & LOCAL STORAGE
// =======================================

// Global cart array & storage key
let cart = [];
const CART_STORAGE_KEY = "latestCarCart";

/**
 * IA2 Q2 - Loads cart data from localStorage (if available)
 */
function loadCartFromStorage() {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (storedCart) {
        try {
            cart = JSON.parse(storedCart);
        } catch (e) {
            cart = [];
        }
    } else {
        cart = [];
    }
}

/**
 * IA2 Q2 - Saves current cart data to localStorage
 */
function saveCartToStorage() {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

/**
 * IA2 Q2 - Updates the cart counter in the navbar
 */
function updateCartCount() {
    loadCartFromStorage();

    const cartCountSpan = document.getElementById('cart-count');
    if (!cartCountSpan) return;

    let totalItems = 0;
    cart.forEach(item => {
        totalItems += item.quantity;
    });

    cartCountSpan.textContent = totalItems;
}

/**
 * IA2 Q2 - Adds a car to the cart, or increases quantity if it already exists
 * @param {string} id 
 * @param {string} name 
 * @param {number} price 
 */
function addToCart(id, name, price) {
    // ensure latest data from storage
    loadCartFromStorage();

    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: id,
            name: name,
            price: price,
            quantity: 1
        });
    }

    saveCartToStorage();
    updateCartCount();
    alert(name + " was added to your cart.");
}

/**
 * IA2 Q2 - Handles click events on all 'Add to Cart' buttons
 */
function setupAddToCartButtons() {
    const addButtons = document.querySelectorAll('.add-to-cart');

    if (!addButtons || addButtons.length === 0) {
        return; // not on products page
    }

    addButtons.forEach(button => {
        button.addEventListener('click', function () {
            const id = this.getAttribute('data-id');
            const name = this.getAttribute('data-name');
            const price = Number(this.getAttribute('data-price'));

            addToCart(id, name, price);
        });
    });
}

// ==========================
// IA2 Q2 - LOGIN VALIDATION
// ==========================

/**
 * IA2 Q2 - Validates the login form fields.
 * Checks if username and password are provided
 * and updates the DOM with error messages.
 */
function validateLoginForm(event) {
    // Prevent form from actually submitting (no backend)
    event.preventDefault();

    const usernameInput = document.getElementById('login-username');
    const passwordInput = document.getElementById('login-password');
    const errorDiv = document.getElementById('login-error');

    // If we are not on the login page, just exit
    if (!usernameInput || !passwordInput || !errorDiv) {
        return;
    }

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    let errorMessage = "";

    if (username === "" && password === "") {
        errorMessage = "Please enter your username and password.";
    } else if (username === "") {
        errorMessage = "Please enter your username.";
    } else if (password === "") {
        errorMessage = "Please enter your password.";
    } else if (password.length < 6) {
        errorMessage = "Password should be at least 6 characters long.";
    }

    if (errorMessage !== "") {
        // Update DOM with error message
        errorDiv.textContent = errorMessage;
    } else {
        // Clear error message and show a confirmation
        errorDiv.textContent = "";
        alert("Login successful (demo only – no real authentication).");
        // Example: redirect or reset
        // event.target.reset();
        // window.location.href = "index.html";
    }
}

/**
 * IA2 Q2 - Attaches the submit event listener to the login form.
 */
function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');

    if (loginForm) {
        loginForm.addEventListener('submit', validateLoginForm);
    }
}

// ===============================
// IA2 Q2 - REGISTRATION VALIDATION
// ===============================

/**
 * IA2 Q2 - Basic email format checker
 * Very simple pattern: some text, @, some text, dot, some text
 */
function isValidEmail(email) {
    const emailPattern = /^\S+@\S+\.\S+$/;
    return emailPattern.test(email);
}

/**
 * IA2 Q2 - Validates the registration form fields.
 * Checks for empty fields, email format, password length and match.
 */
function validateRegistrationForm(event) {
    event.preventDefault();

    const fullNameInput = document.getElementById('reg-fullname');
    const dobInput = document.getElementById('reg-dob');
    const emailInput = document.getElementById('reg-email');
    const usernameInput = document.getElementById('reg-username');
    const passwordInput = document.getElementById('reg-password');
    const confirmPasswordInput = document.getElementById('reg-confirm-password');
    const errorDiv = document.getElementById('register-error');

    // If we are not on the registration page, exit quietly
    if (!fullNameInput || !dobInput || !emailInput || !usernameInput || !passwordInput || !confirmPasswordInput || !errorDiv) {
        return;
    }

    const fullName = fullNameInput.value.trim();
    const dob = dobInput.value.trim();
    const email = emailInput.value.trim();
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    const confirmPassword = confirmPasswordInput.value.trim();

    let errorMessage = "";

    if (fullName === "" || dob === "" || email === "" || username === "" || password === "" || confirmPassword === "") {
        errorMessage = "All fields are required. Please fill in the entire form.";
    } else if (!isValidEmail(email)) {
        errorMessage = "Please enter a valid email address.";
    } else if (password.length < 8) {
        errorMessage = "Password must be at least 8 characters long.";
    } else if (password !== confirmPassword) {
        errorMessage = "Password and Confirm Password do not match.";
    }

    if (errorMessage !== "") {
        errorDiv.textContent = errorMessage;
    } else {
        errorDiv.textContent = "";
        alert("Registration successful (demo only – details not saved).");
        // Optionally clear the form or redirect
        // event.target.reset();
        // window.location.href = "login.html";
    }
}

/**
 * IA2 Q2 - Attaches submit listener to the registration form.
 */
function setupRegistrationForm() {
    const registerForm = document.getElementById('registerForm');

    if (registerForm) {
        registerForm.addEventListener('submit', validateRegistrationForm);
    }
}

// ================================
// IA2 Q2 - CART DISPLAY & TOTALS
// ================================

/**
 * IA2 Q2 - Calculates subtotal, discount, tax, and total for the cart.
 * Discount rule (example): 10% off if subtotal >= 30,000 JMD.
 * Tax: 15% of (subtotal - discount).
 */
function getCartTotals() {
    let subtotal = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });

    let discount = 0;
    if (subtotal >= 30000) {
        discount = subtotal * 0.10; // 10% discount
    }

    const taxableAmount = subtotal - discount;
    const tax = taxableAmount * 0.15; // 15% tax
    const total = taxableAmount + tax;

    return {
        subtotal: subtotal,
        discount: discount,
        tax: tax,
        total: total
    };
}

/**
 * IA2 Q2 - Renders the cart items into the cart table.
 */
function renderCart() {
    const tbody = document.getElementById('cart-body');
    const subtotalSpan = document.getElementById('cart-subtotal');
    const discountSpan = document.getElementById('cart-discount');
    const taxSpan = document.getElementById('cart-tax');
    const totalSpan = document.getElementById('cart-total');

    // If we're not on the cart page, exit quietly
    if (!tbody || !subtotalSpan || !discountSpan || !taxSpan || !totalSpan) {
        return;
    }

    loadCartFromStorage();

    // Clear existing rows
    tbody.innerHTML = "";

    if (cart.length === 0) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 4;
        cell.textContent = "Your cart is empty.";
        row.appendChild(cell);
        tbody.appendChild(row);

        subtotalSpan.textContent = "0";
        discountSpan.textContent = "0";
        taxSpan.textContent = "0";
        totalSpan.textContent = "0";
        return;
    }

    // Build table rows
    cart.forEach(item => {
        const row = document.createElement('tr');

        // Vehicle name
        const nameCell = document.createElement('td');
        nameCell.textContent = item.name;
        row.appendChild(nameCell);

        // Price per day
        const priceCell = document.createElement('td');
        priceCell.textContent = item.price.toFixed(2);
        row.appendChild(priceCell);

        // Quantity / days (editable)
        const qtyCell = document.createElement('td');
        const qtyInput = document.createElement('input');
        qtyInput.type = "number";
        qtyInput.min = "1";
        qtyInput.value = item.quantity;
        qtyInput.classList.add('cart-qty-input');

        // When quantity changes, update cart and re-render totals
        qtyInput.addEventListener('change', function () {
            let newQty = Number(this.value);

            // Basic validation: if NaN or < 1, reset to 1
            if (isNaN(newQty) || newQty < 1) {
                newQty = 1;
                this.value = "1";
            }

            item.quantity = newQty;
            saveCartToStorage();
            updateCartCount();
            renderCart();
        });

        qtyCell.appendChild(qtyInput);
        row.appendChild(qtyCell);

        // Sub-total for that vehicle
        const subTotalCell = document.createElement('td');
        const itemSubTotal = item.price * item.quantity;
        subTotalCell.textContent = itemSubTotal.toFixed(2);
        row.appendChild(subTotalCell);

        tbody.appendChild(row);
    });

    // Update totals
    const totals = getCartTotals();
    subtotalSpan.textContent = totals.subtotal.toFixed(2);
    discountSpan.textContent = "-" + totals.discount.toFixed(2);
    taxSpan.textContent = totals.tax.toFixed(2);
    totalSpan.textContent = totals.total.toFixed(2);
}

/**
 * IA2 Q2 - Sets up buttons on the cart page.
 */
function setupCartPage() {
    const clearBtn = document.getElementById('btn-clear-cart');
    const checkoutBtn = document.getElementById('btn-checkout');
    const closeBtn = document.getElementById('btn-close-cart');

    // Only run on cart.html
    if (!clearBtn || !checkoutBtn || !closeBtn) {
        return;
    }

    clearBtn.addEventListener('click', function () {
        cart = [];
        saveCartToStorage();
        updateCartCount();
        renderCart();
    });

    checkoutBtn.addEventListener('click', function () {
        // Go to checkout page
        window.location.href = "checkout.html";
    });

    closeBtn.addEventListener('click', function () {
        // Go back to home/products
        window.location.href = "index.html";
    });

    // Initial render
    renderCart();
}

// ===================================
// IA2 Q2 - CHECKOUT PAGE LOGIC
// ===================================

/**
 * IA2 Q2 - Renders the checkout summary and item list.
 */
function renderCheckoutSummary() {
    const itemsList = document.getElementById('checkout-items');
    const subtotalSpan = document.getElementById('checkout-subtotal');
    const discountSpan = document.getElementById('checkout-discount');
    const taxSpan = document.getElementById('checkout-tax');
    const totalSpan = document.getElementById('checkout-total');

    // If not on checkout page, exit
    if (!itemsList || !subtotalSpan || !discountSpan || !taxSpan || !totalSpan) {
        return;
    }

    loadCartFromStorage();
    itemsList.innerHTML = "";

    if (cart.length === 0) {
        const li = document.createElement('li');
        li.textContent = "Your cart is empty.";
        itemsList.appendChild(li);

        subtotalSpan.textContent = "0";
        discountSpan.textContent = "0";
        taxSpan.textContent = "0";
        totalSpan.textContent = "0";
        return;
    }

    cart.forEach(item => {
        const li = document.createElement('li');
        const leftSpan = document.createElement('span');
        const rightSpan = document.createElement('span');

        leftSpan.textContent = item.name + " (x" + item.quantity + ")";
        const lineTotal = item.price * item.quantity;
        rightSpan.textContent = lineTotal.toFixed(2);

        li.appendChild(leftSpan);
        li.appendChild(rightSpan);
        itemsList.appendChild(li);
    });

    const totals = getCartTotals();
    subtotalSpan.textContent = totals.subtotal.toFixed(2);
    discountSpan.textContent = "-" + totals.discount.toFixed(2);
    taxSpan.textContent = totals.tax.toFixed(2);
    totalSpan.textContent = totals.total.toFixed(2);
}

/**
 * IA2 Q2 - Validates checkout form fields and compares amount paid to total.
 */
function validateCheckoutForm(event) {
    event.preventDefault();

    const nameInput = document.getElementById('chk-name');
    const addressInput = document.getElementById('chk-address');
    const phoneInput = document.getElementById('chk-phone');
    const locationSelect = document.getElementById('chk-location');
    const amountInput = document.getElementById('chk-amount');
    const errorDiv = document.getElementById('checkout-error');
    const totalSpan = document.getElementById('checkout-total');

    if (!nameInput || !addressInput || !phoneInput || !locationSelect || !amountInput || !errorDiv || !totalSpan) {
        return;
    }

    const name = nameInput.value.trim();
    const address = addressInput.value.trim();
    const phone = phoneInput.value.trim();
    const location = locationSelect.value;
    const amountPaid = Number(amountInput.value);
    const totalDue = Number(totalSpan.textContent);

    let errorMessage = "";

    if (cart.length === 0) {
        errorMessage = "Your cart is empty. Please add a vehicle before checking out.";
    } else if (name === "" || address === "" || phone === "" || location === "" || isNaN(amountPaid)) {
        errorMessage = "Please complete all fields and enter the amount being paid.";
    } else if (amountPaid < totalDue) {
        errorMessage = "The amount being paid cannot be less than the total due.";
    }

    if (errorMessage !== "") {
        errorDiv.textContent = errorMessage;
    } else {
        errorDiv.textContent = "";
        alert("Thank you, " + name + "! Your booking has been confirmed.\n\nPickup: " + location);
        // clear cart after successful checkout
        cart = [];
        saveCartToStorage();
        updateCartCount();
        // redirect back to home
        window.location.href = "index.html";
    }
}

/**
 * IA2 Q2 - Sets up the checkout page (form + cancel button).
 */
function setupCheckoutPage() {
    const checkoutForm = document.getElementById('checkoutForm');
    const cancelBtn = document.getElementById('btn-cancel-checkout');

    if (!checkoutForm || !cancelBtn) {
        return; // not on checkout page
    }

    renderCheckoutSummary();

    checkoutForm.addEventListener('submit', validateCheckoutForm);

    cancelBtn.addEventListener('click', function () {
        // Go back to cart without clearing anything
        window.location.href = "cart.html";
    });
}

// ===================================
// IA2 Q2 - GLOBAL INITIALISATION
// ===================================

document.addEventListener('DOMContentLoaded', function () {
    loadCartFromStorage();   // ensure cart is ready everywhere
    setupAddToCartButtons(); // Products page
    updateCartCount();       // Navbar count
    setupLoginForm();        // Login
    setupRegistrationForm(); // Register
    setupCartPage();         // Cart
    setupCheckoutPage();     // Checkout
});
