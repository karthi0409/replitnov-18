// Restaurant Chatbot Application JavaScript

class RestaurantApp {
    constructor() {
        this.cart = [];
        this.menu = null;
        this.currentOrder = null;
        
        // Bind methods
        this.loadMenu = this.loadMenu.bind(this);
        this.renderMenu = this.renderMenu.bind(this);
        this.addToCart = this.addToCart.bind(this);
        this.removeFromCart = this.removeFromCart.bind(this);
        this.updateCart = this.updateCart.bind(this);
        this.checkout = this.checkout.bind(this);
        this.placeOrder = this.placeOrder.bind(this);
        this.sendToWhatsApp = this.sendToWhatsApp.bind(this);
        this.increaseQuantity = this.increaseQuantity.bind(this);
        this.decreaseQuantity = this.decreaseQuantity.bind(this);
    }

    // Initialize the application  
    init() {
        console.log('Initializing Restaurant App...');
        console.log('DOM ready state:', document.readyState);
        
        // Force load menu after a short delay to ensure DOM is ready
        setTimeout(() => {
            this.loadMenu();
        }, 100);
    }

    // Helper method to find button element
    findButtonElement(target) {
        while (target && target !== document) {
            if (target.tagName === 'BUTTON') {
                return target;
            }
            target = target.parentElement;
        }
        return null;
    }

    // Load menu from API
    async loadMenu() {
        try {
            this.showLoading(true);
            const response = await fetch('/menu');
            const data = await response.json();

            if (data.success) {
                this.menu = data.menu;
                this.renderMenu();
            } else {
                this.showAlert('Failed to load menu: ' + data.error, 'danger');
            }
        } catch (error) {
            console.error('Error loading menu:', error);
            this.showAlert('Network error loading menu. Please try again.', 'danger');
        } finally {
            this.showLoading(false);
        }
    }

    // Render menu in the DOM
    renderMenu() {
        const menuContainer = document.getElementById('menu-categories');
        if (!menuContainer) {
            console.error('Menu container #menu-categories not found!');
            return;
        }
        
        if (!this.menu || !this.menu.categories) {
            console.error('Menu data is missing or invalid:', this.menu);
            return;
        }

        console.log('Rendering menu with', this.menu.categories.length, 'categories');
        menuContainer.innerHTML = '';

        this.menu.categories.forEach((category, index) => {
            console.log(`Rendering category ${index + 1}: ${category.name} with ${category.items.length} items`);
            const categoryElement = this.createCategoryElement(category);
            menuContainer.appendChild(categoryElement);
        });

        menuContainer.classList.add('fade-in');
        menuContainer.style.display = 'block'; // Force display
        console.log('Menu successfully rendered and displayed');
        
        // Setup event listeners after menu is rendered
        setTimeout(() => {
            this.setupAllEventListeners();
        }, 200);
    }

    // Setup all event listeners directly on buttons
    setupAllEventListeners() {
        console.log('Setting up all event listeners...');
        
        // Quantity increase buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('.increase-btn, .quantity-btn[data-action="increase"]') || 
                e.target.closest('.increase-btn, .quantity-btn[data-action="increase"]')) {
                e.preventDefault();
                console.log('Increase button clicked');
                const btn = e.target.closest('.increase-btn, .quantity-btn[data-action="increase"]');
                const input = btn.parentElement.querySelector('.quantity-input');
                if (input) this.increaseQuantity(input);
            }
        });

        // Quantity decrease buttons  
        document.addEventListener('click', (e) => {
            if (e.target.matches('.decrease-btn, .quantity-btn[data-action="decrease"]') || 
                e.target.closest('.decrease-btn, .quantity-btn[data-action="decrease"]')) {
                e.preventDefault();
                console.log('Decrease button clicked');
                const btn = e.target.closest('.decrease-btn, .quantity-btn[data-action="decrease"]');
                const input = btn.parentElement.querySelector('.quantity-input');
                if (input) this.decreaseQuantity(input);
            }
        });

        // Add to cart buttons - use separate handler for better reliability
        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Add to cart button clicked directly');
                
                if (!btn.disabled) {
                    const menuItem = btn.closest('.menu-item');
                    if (menuItem) {
                        const itemId = menuItem.getAttribute('data-item-id');
                        console.log('Adding item to cart:', itemId);
                        this.addToCart(itemId, btn);
                    } else {
                        console.error('Menu item not found for button');
                    }
                } else {
                    console.log('Button is disabled');
                }
            });
        });

        // Also keep the delegation as backup
        document.addEventListener('click', (e) => {
            if (e.target.matches('.add-to-cart-btn') || e.target.closest('.add-to-cart-btn')) {
                e.preventDefault();
                console.log('Add to cart button clicked via delegation');
                const btn = e.target.closest('.add-to-cart-btn');
                if (!btn.disabled) {
                    const menuItem = btn.closest('.menu-item');
                    if (menuItem) {
                        const itemId = menuItem.getAttribute('data-item-id');
                        console.log('Adding item via delegation:', itemId);
                        this.addToCart(itemId, btn);
                    }
                }
            }
        });

        // Checkout button
        document.addEventListener('click', (e) => {
            if (e.target.matches('#checkout-btn') || e.target.closest('#checkout-btn')) {
                e.preventDefault();
                console.log('Checkout button clicked');
                this.checkout();
            }
        });

        // Place order button
        document.addEventListener('click', (e) => {
            if (e.target.matches('#place-order-btn') || e.target.closest('#place-order-btn')) {
                e.preventDefault();
                console.log('Place order button clicked');
                this.placeOrder();
            }
        });

        // Send to WhatsApp button
        document.addEventListener('click', (e) => {
            if (e.target.matches('#send-to-whatsapp-btn') || e.target.closest('#send-to-whatsapp-btn')) {
                e.preventDefault();
                console.log('Send to WhatsApp button clicked');
                this.sendToWhatsApp();
            }
        });

        // Complete payment button
        document.addEventListener('click', (e) => {
            if (e.target.matches('#complete-payment-btn') || e.target.closest('#complete-payment-btn')) {
                e.preventDefault();
                console.log('Complete payment button clicked');
                this.completePayment();
            }
        });

        // Use cart total button
        document.addEventListener('click', (e) => {
            if (e.target.matches('#use-cart-total-btn') || e.target.closest('#use-cart-total-btn')) {
                e.preventDefault();
                console.log('Use cart total button clicked');
                this.useCartTotal();
            }
        });

        // Custom amount input change
        document.addEventListener('input', (e) => {
            if (e.target.matches('#custom-amount')) {
                console.log('Custom amount changed');
                this.updatePaymentTotal();
            }
        });

        // Payment method change - show/hide card details
        document.addEventListener('change', (e) => {
            if (e.target.matches('input[name="payment-method"]')) {
                console.log('Payment method changed:', e.target.value);
                this.handlePaymentMethodChange(e.target.value);
            }
        });

        // Card number formatting
        document.addEventListener('input', (e) => {
            if (e.target.matches('#card-number')) {
                this.formatCardNumber(e.target);
            }
            if (e.target.matches('#card-expiry')) {
                this.formatExpiryDate(e.target);
            }
            if (e.target.matches('#card-cvv')) {
                this.formatCVV(e.target);
            }
        });

        console.log('All event listeners setup complete');
    }

    // Create category element
    createCategoryElement(category) {
        console.log('Creating category element for:', category.name);
        
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'menu-category mb-4';

        const headerHtml = `
            <div class="category-header">
                <h4 class="mb-0">
                    <i class="fas fa-utensils me-2"></i>${category.name}
                </h4>
            </div>
        `;

        const itemsHtml = category.items.map(item => {
            console.log('Creating item element for:', item.name);
            return this.createItemElement(item);
        }).join('');

        categoryDiv.innerHTML = headerHtml + `<div class="menu-item-card">${itemsHtml}</div>`;

        console.log('Category element created for:', category.name);
        return categoryDiv;
    }

    // Create menu item element
    createItemElement(item) {
        const unavailableClass = !item.available ? 'item-unavailable' : '';
        const buttonText = item.available ? 'Add to Cart' : 'Unavailable';
        const buttonClass = item.available ? 'add-to-cart-btn' : 'add-to-cart-btn';

        return `
            <div class="menu-item ${unavailableClass}" data-item-id="${item.id}">
                <div class="row align-items-center">
                    <div class="col-md-3">
                        <div class="food-image-container">
                            <img src="${item.image}" alt="${item.name}" class="food-image img-fluid">
                        </div>
                    </div>
                    <div class="col-md-6">
                        <h6 class="item-name">${item.name}</h6>
                        <p class="item-description">${item.description}</p>
                        <div class="item-price">₹${item.price.toFixed(2)}</div>
                    </div>
                    <div class="col-md-3">
                        <div class="item-controls">
                            <div class="quantity-controls mb-2">
                                <button type="button" class="quantity-btn decrease-btn" data-action="decrease">
                                    <i class="fas fa-minus"></i>
                                </button>
                                <input type="number" class="quantity-input" value="0" min="0" max="10" step="1" readonly>
                                <button type="button" class="quantity-btn increase-btn" data-action="increase">
                                    <i class="fas fa-plus"></i>
                                </button>
                            </div>
                            <button class="${buttonClass} w-100" ${!item.available ? 'disabled' : ''}>
                                <i class="fas fa-shopping-cart me-1"></i>${buttonText}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Add item to cart
    addToCart(itemId, buttonElement) {
        console.log('=== ADD TO CART CALLED ===');
        console.log('Item ID:', itemId);
        console.log('Button element:', buttonElement);
        console.log('Menu loaded:', !!this.menu);
        
        if (!this.menu || !this.menu.categories) {
            console.error('Menu not loaded or invalid');
            this.showAlert('Menu not loaded. Please refresh the page.', 'error');
            return;
        }

        // Find the item in menu
        let menuItem = null;
        for (const category of this.menu.categories) {
            menuItem = category.items.find(item => item.id === itemId);
            if (menuItem) {
                console.log('Found menu item:', menuItem.name);
                break;
            }
        }

        if (!menuItem) {
            console.error('Menu item not found for ID:', itemId);
            this.showAlert('Item not found', 'error');
            return;
        }

        if (!menuItem.available) {
            console.log('Item not available:', menuItem.name);
            this.showAlert('Item is not available', 'warning');
            return;
        }

        // Get quantity from input
        const itemElement = buttonElement.closest('.menu-item');
        const quantityInput = itemElement ? itemElement.querySelector('.quantity-input') : null;
        let quantity = quantityInput ? parseInt(quantityInput.value) || 0 : 0;
        
        // If quantity is 0, default to 1 for better UX
        if (quantity === 0) {
            quantity = 1;
            if (quantityInput) {
                quantityInput.value = 1;
            }
        }

        console.log('Adding quantity:', quantity, 'of', menuItem.name);

        // Check if item already in cart
        const existingCartItem = this.cart.find(cartItem => cartItem.id === itemId);

        if (existingCartItem) {
            existingCartItem.quantity += quantity;
            console.log('Updated existing cart item. New quantity:', existingCartItem.quantity);
        } else {
            const cartItem = {
                id: menuItem.id,
                name: menuItem.name,
                price: menuItem.price,
                quantity: quantity
            };
            this.cart.push(cartItem);
            console.log('Added new cart item:', cartItem);
        }

        this.updateCart();
        this.showAlert(`${menuItem.name} added to cart!`, 'success');

        // Add visual feedback to button
        if (buttonElement) {
            const originalContent = buttonElement.innerHTML;
            buttonElement.innerHTML = '<i class="fas fa-check me-1"></i>Added!';
            buttonElement.classList.add('btn-success');
            buttonElement.classList.remove('add-to-cart-btn');
            
            // Reset button after 2 seconds
            setTimeout(() => {
                buttonElement.innerHTML = originalContent;
                buttonElement.classList.remove('btn-success');
                buttonElement.classList.add('add-to-cart-btn');
            }, 2000);

            // Reset quantity to 0
            if (quantityInput) {
                quantityInput.value = 0;
            }
        }

        console.log('Current cart:', this.cart);
        console.log('=== ADD TO CART COMPLETED ===');
    }

    // Remove item from cart
    removeFromCart(itemId) {
        this.cart = this.cart.filter(item => item.id !== itemId);
        this.updateCart();
        this.showAlert('Item removed from cart', 'success');
    }

    // Update cart display
    updateCart() {
        const cartItemsContainer = document.getElementById('cart-items');
        const cartCountElement = document.getElementById('cart-count');
        const cartTotalElement = document.getElementById('cart-total');
        const totalAmountElement = document.getElementById('total-amount');
        const checkoutBtn = document.getElementById('checkout-btn');

        if (!cartItemsContainer) return;

        // Update cart count - show total quantity, not just number of items
        if (cartCountElement) {
            const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCountElement.textContent = totalItems;
            
            // Add visual feedback when cart updates
            cartCountElement.classList.add('updated');
            setTimeout(() => cartCountElement.classList.remove('updated'), 500);
            
            // Hide badge if cart is empty
            if (totalItems === 0) {
                cartCountElement.style.display = 'none';
            } else {
                cartCountElement.style.display = 'inline';
            }
        }

        if (this.cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="text-muted text-center py-3">Your cart is empty</p>';
            if (cartTotalElement) cartTotalElement.style.display = 'none';
            if (checkoutBtn) checkoutBtn.disabled = true;
            return;
        }

        // Calculate total
        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        // Render cart items
        cartItemsContainer.innerHTML = this.cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-details">
                    ₹${item.price.toFixed(2)} × ${item.quantity} = ₹${(item.price * item.quantity).toFixed(2)}
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="RestaurantApp.instance.updateItemQuantity('${item.id}', -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="mx-2">${item.quantity}</span>
                        <button class="quantity-btn" onclick="RestaurantApp.instance.updateItemQuantity('${item.id}', 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <button class="remove-item-btn" onclick="RestaurantApp.instance.removeFromCart('${item.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        // Show total
        if (cartTotalElement) {
            cartTotalElement.style.display = 'block';
        }
        if (totalAmountElement) {
            totalAmountElement.textContent = total.toFixed(2);
        }

        // Enable checkout
        if (checkoutBtn) {
            checkoutBtn.disabled = false;
        }
    }

    // Update item quantity in cart
    updateItemQuantity(itemId, change) {
        const cartItem = this.cart.find(item => item.id === itemId);
        if (cartItem) {
            cartItem.quantity += change;
            if (cartItem.quantity <= 0) {
                this.removeFromCart(itemId);
            } else {
                this.updateCart();
            }
        }
    }

    // Proceed to checkout
    checkout() {
        if (this.cart.length === 0) {
            this.showAlert('Your cart is empty', 'warning');
            return;
        }

        // Update checkout summary
        const checkoutSummary = document.getElementById('checkout-summary');
        const checkoutTotal = document.getElementById('checkout-total');

        if (checkoutSummary) {
            const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            checkoutSummary.innerHTML = this.cart.map(item => `
                <div class="d-flex justify-content-between mb-2">
                    <span>${item.name} × ${item.quantity}</span>
                    <span>₹${(item.price * item.quantity).toFixed(2)}</span>
                </div>
            `).join('');

            if (checkoutTotal) {
                checkoutTotal.textContent = total.toFixed(2);
            }
        }

        // Show checkout modal
        const checkoutModal = new bootstrap.Modal(document.getElementById('checkoutModal'));
        checkoutModal.show();
    }

    // Place order (now shows payment modal)
    async placeOrder() {
        const customerName = document.getElementById('customer-name').value.trim();
        const customerPhone = document.getElementById('customer-phone').value.trim();
        const tableNumber = document.getElementById('table-number').value.trim();
        const paymentMethod = document.querySelector('input[name="payment-method"]:checked');

        if (!customerName || !customerPhone || !tableNumber) {
            this.showAlert('Please fill in all required fields including table number', 'danger');
            return;
        }

        if (!paymentMethod) {
            this.showAlert('Please select a payment method', 'danger');
            return;
        }

        // Validate card details if card payment is selected
        if (paymentMethod.value === 'card') {
            const cardErrors = this.validateCardDetails();
            if (cardErrors.length > 0) {
                this.showAlert('Card validation failed: ' + cardErrors.join(', '), 'danger');
                return;
            }
        }

        if (this.cart.length === 0) {
            this.showAlert('Your cart is empty', 'warning');
            return;
        }

        // Store order data for payment confirmation
        this.pendingOrder = {
            customer_name: customerName,
            customer_phone: customerPhone,
            table_number: tableNumber,
            payment_method: paymentMethod.value,
            items: this.cart.map(item => ({
                id: item.id,
                quantity: item.quantity
            }))
        };

        // Add card details if card payment is selected
        if (paymentMethod.value === 'card') {
            this.pendingOrder.card_details = {
                card_number: document.getElementById('card-number').value.replace(/\s/g, ''), // Remove spaces
                card_expiry: document.getElementById('card-expiry').value,
                card_cvv: document.getElementById('card-cvv').value,
                card_holder: document.getElementById('card-holder').value.trim()
            };
        }

        // Show payment confirmation modal
        this.showPaymentModal();
    }

    // Show payment confirmation modal
    showPaymentModal() {
        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        // Update payment modal with selected payment method and details
        const paymentMethodValue = this.pendingOrder.payment_method;
        const paymentMethodName = this.getPaymentMethodName(paymentMethodValue);
        const paymentIcon = this.getPaymentMethodIcon(paymentMethodValue);
        
        // Set payment method info
        document.getElementById('payment-method-name').textContent = paymentMethodName;
        document.getElementById('payment-icon').innerHTML = paymentIcon;
        document.getElementById('payment-customer').textContent = this.pendingOrder.customer_name;
        
        // Set cart totals
        document.getElementById('original-cart-total').textContent = total.toFixed(2);
        document.getElementById('cart-display-total').textContent = total.toFixed(2);
        
        // Set default custom amount to cart total
        document.getElementById('custom-amount').value = total.toFixed(2);
        document.getElementById('payment-total').textContent = total.toFixed(2);
        
        // Clear any previous status messages
        this.hidePaymentStatus();

        // Hide checkout modal and show payment modal
        const checkoutModal = bootstrap.Modal.getInstance(document.getElementById('checkoutModal'));
        if (checkoutModal) {
            checkoutModal.hide();
        }
        
        const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
        paymentModal.show();
    }

    // Use cart total for payment amount
    useCartTotal() {
        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        document.getElementById('custom-amount').value = total.toFixed(2);
        this.updatePaymentTotal();
    }

    // Update payment total when custom amount changes
    updatePaymentTotal() {
        const customAmount = parseFloat(document.getElementById('custom-amount').value) || 0;
        const cartTotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        // Update the payment total display
        document.getElementById('payment-total').textContent = customAmount.toFixed(2);
        
        // Show status message based on amount comparison
        if (customAmount < cartTotal && customAmount > 0) {
            this.showPaymentStatus('warning', `Payment amount is ₹${(cartTotal - customAmount).toFixed(2)} less than cart total`);
        } else if (customAmount > cartTotal) {
            this.showPaymentStatus('info', `Payment amount is ₹${(customAmount - cartTotal).toFixed(2)} more than cart total`);
        } else if (customAmount === cartTotal) {
            this.showPaymentStatus('success', 'Payment amount matches cart total');
        } else {
            this.hidePaymentStatus();
        }
    }

    // Show payment status message
    showPaymentStatus(type, message) {
        const statusIndicator = document.getElementById('payment-status-indicator');
        const statusMessage = document.getElementById('payment-status-message');
        
        statusIndicator.className = `alert alert-${type}`;
        statusMessage.textContent = message;
        statusIndicator.classList.remove('d-none');
    }

    // Hide payment status message
    hidePaymentStatus() {
        const statusIndicator = document.getElementById('payment-status-indicator');
        statusIndicator.classList.add('d-none');
    }

    // Get payment method display name
    getPaymentMethodName(method) {
        const names = {
            'gpay': 'Google Pay',
            'phonepe': 'PhonePe',
            'paytm': 'Paytm',
            'upi': 'UPI',
            'card': 'Credit/Debit Card'
        };
        return names[method] || 'Selected Payment Method';
    }

    // Get payment method icon
    getPaymentMethodIcon(method) {
        const icons = {
            'gpay': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                        <rect width="24" height="24" rx="4" fill="#4285f4"/>
                        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" fill="white"/>
                    </svg>`,
            'phonepe': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                          <rect width="24" height="24" rx="4" fill="#5f259f"/>
                          <path d="M12 3L3 12h4v6h10v-6h4L12 3z" fill="white"/>
                       </svg>`,
            'paytm': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                        <rect width="24" height="24" rx="4" fill="#00baf2"/>
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" stroke-width="2" fill="none"/>
                     </svg>`,
            'upi': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <rect width="24" height="24" rx="4" fill="#ff6600"/>
                      <text x="12" y="16" text-anchor="middle" fill="white" font-size="8" font-weight="bold">UPI</text>
                   </svg>`,
            'card': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                       <rect width="20" height="14" x="2" y="5" rx="2" stroke="#333" stroke-width="2" fill="none"/>
                       <path d="M2 10h20" stroke="#333" stroke-width="2"/>
                       <path d="M6 14h2" stroke="#333" stroke-width="2"/>
                       <path d="M10 14h2" stroke="#333" stroke-width="2"/>
                    </svg>`
        };
        return icons[method] || '';
    }

    // Handle payment method change - show/hide card details
    handlePaymentMethodChange(paymentMethod) {
        const cardDetailsSection = document.getElementById('card-details-section');
        
        if (paymentMethod === 'card') {
            cardDetailsSection.style.display = 'block';
            console.log('Showing card details section');
        } else {
            cardDetailsSection.style.display = 'none';
            console.log('Hiding card details section');
            // Clear card inputs when switching away from card payment
            this.clearCardInputs();
        }
    }

    // Clear card input fields
    clearCardInputs() {
        const cardInputs = ['card-number', 'card-expiry', 'card-cvv', 'card-holder'];
        cardInputs.forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.value = '';
            }
        });
    }

    // Format card number with spaces (4 digits groups)
    formatCardNumber(input) {
        let value = input.value.replace(/\D/g, ''); // Remove non-digits
        value = value.substring(0, 16); // Limit to 16 digits
        value = value.replace(/(\d{4})/g, '$1 ').trim(); // Add spaces every 4 digits
        input.value = value;
    }

    // Format expiry date as MM/YY
    formatExpiryDate(input) {
        let value = input.value.replace(/\D/g, ''); // Remove non-digits
        value = value.substring(0, 4); // Limit to 4 digits
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2);
        }
        input.value = value;
    }

    // Format CVV (numbers only)
    formatCVV(input) {
        let value = input.value.replace(/\D/g, ''); // Remove non-digits
        value = value.substring(0, 4); // Limit to 4 digits
        input.value = value;
    }

    // Validate card details
    validateCardDetails() {
        const cardNumber = document.getElementById('card-number').value.replace(/\s/g, '');
        const cardExpiry = document.getElementById('card-expiry').value;
        const cardCVV = document.getElementById('card-cvv').value;
        const cardHolder = document.getElementById('card-holder').value.trim();

        const errors = [];

        // Validate card number (16 digits)
        if (cardNumber.length !== 16 || !/^\d{16}$/.test(cardNumber)) {
            errors.push('Card number must be 16 digits');
        }

        // Validate expiry date (MM/YY format and future date)
        if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
            errors.push('Expiry date must be in MM/YY format');
        } else {
            const [month, year] = cardExpiry.split('/');
            const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
            const now = new Date();
            if (expiry <= now) {
                errors.push('Card has expired');
            }
            if (parseInt(month) < 1 || parseInt(month) > 12) {
                errors.push('Invalid expiry month');
            }
        }

        // Validate CVV (3-4 digits)
        if (cardCVV.length < 3 || cardCVV.length > 4 || !/^\d{3,4}$/.test(cardCVV)) {
            errors.push('CVV must be 3 or 4 digits');
        }

        // Validate cardholder name
        if (cardHolder.length < 2) {
            errors.push('Cardholder name is required');
        }

        return errors;
    }

    // Complete payment and place order
    async completePayment() {
        if (!this.pendingOrder) {
            this.showAlert('No pending order found', 'danger');
            return;
        }

        // Validate custom amount
        const customAmount = parseFloat(document.getElementById('custom-amount').value);
        if (!customAmount || customAmount <= 0) {
            this.showAlert('Please enter a valid payment amount', 'danger');
            document.getElementById('custom-amount').focus();
            return;
        }

        // Minimum amount validation (optional)
        if (customAmount < 1) {
            this.showAlert('Payment amount must be at least ₹1', 'danger');
            document.getElementById('custom-amount').focus();
            return;
        }

        // Add custom amount to pending order
        this.pendingOrder.custom_amount = customAmount;

        // Update button state
        const completeBtn = document.getElementById('complete-payment-btn');
        const originalText = completeBtn.innerHTML;
        completeBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
        completeBtn.disabled = true;

        try {
            console.log('Sending order with custom amount:', this.pendingOrder);
            
            const response = await fetch('/order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(this.pendingOrder)
            });

            const data = await response.json();

            if (data.success) {
                this.currentOrder = data.order;
                
                // Clear cart and pending order
                this.cart = [];
                this.updateCart();
                
                // Hide payment modal
                const paymentModal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
                if (paymentModal) {
                    paymentModal.hide();
                }

                // Show success modal with payment details
                document.getElementById('order-id').textContent = data.order.id;
                document.getElementById('payment-method-used').textContent = this.getPaymentMethodName(this.pendingOrder.payment_method);
                document.getElementById('amount-paid').textContent = customAmount.toFixed(2);
                
                const successModal = new bootstrap.Modal(document.getElementById('successModal'));
                successModal.show();

                // Clear form and pending order
                document.getElementById('checkout-form').reset();
                this.pendingOrder = null;

                this.showAlert(`Payment successful! ₹${customAmount.toFixed(2)} paid via ${this.getPaymentMethodName(this.pendingOrder.payment_method)}`, 'success');
            } else {
                this.showAlert('Failed to place order: ' + data.error, 'danger');
                if (data.details) {
                    console.error('Order validation errors:', data.details);
                }
            }
        } catch (error) {
            console.error('Error placing order:', error);
            this.showAlert('Network error processing payment. Please try again.', 'danger');
        } finally {
            // Reset button state
            completeBtn.innerHTML = originalText;
            completeBtn.disabled = false;
        }
    }

    // Increase quantity
    increaseQuantity(quantityInput) {
        const currentValue = parseInt(quantityInput.value) || 0;
        const maxValue = parseInt(quantityInput.max) || 10;
        
        if (currentValue < maxValue) {
            quantityInput.value = currentValue + 1;
            console.log('Quantity increased to', quantityInput.value);
            // Add visual feedback
            quantityInput.style.transform = 'scale(1.1)';
            setTimeout(() => quantityInput.style.transform = '', 150);
        }
    }

    // Decrease quantity
    decreaseQuantity(quantityInput) {
        const currentValue = parseInt(quantityInput.value) || 0;
        const minValue = parseInt(quantityInput.min) || 0;
        
        if (currentValue > minValue) {
            quantityInput.value = currentValue - 1;
            console.log('Quantity decreased to', quantityInput.value);
            // Add visual feedback
            quantityInput.style.transform = 'scale(1.1)';
            setTimeout(() => quantityInput.style.transform = '', 150);
        }
    }



    // Send order to WhatsApp
    async sendToWhatsApp() {
        if (!this.currentOrder) {
            this.showAlert('No order to send to restaurant', 'warning');
            return;
        }

        try {
            const response = await fetch('/send_to_whatsapp', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    order_id: this.currentOrder.id
                })
            });

            const data = await response.json();

            if (data.success) {
                this.showAlert('Order sent to restaurant via WhatsApp successfully!', 'success');
                
                // Update button state
                const sendToWhatsAppBtn = document.getElementById('send-to-whatsapp-btn');
                if (sendToWhatsAppBtn) {
                    sendToWhatsAppBtn.innerHTML = '<i class="fas fa-check me-2"></i>Sent to Restaurant';
                    sendToWhatsAppBtn.disabled = true;
                    sendToWhatsAppBtn.classList.remove('btn-primary');
                    sendToWhatsAppBtn.classList.add('btn-success');
                }
            } else {
                this.showAlert('Failed to send to restaurant: ' + data.error, 'danger');
            }
        } catch (error) {
            console.error('Error sending to WhatsApp:', error);
            this.showAlert('Network error sending to restaurant. Please try again.', 'danger');
        }
    }

    // Show loading spinner
    showLoading(show) {
        const loadingSpinner = document.getElementById('loading-spinner');
        const menuContainer = document.getElementById('menu-categories');
        
        if (loadingSpinner) {
            loadingSpinner.style.display = show ? 'block' : 'none';
        }
        if (menuContainer) {
            menuContainer.style.display = show ? 'none' : 'block';
        }
    }

    // Show alert message
    showAlert(message, type = 'info') {
        const alertContainer = document.getElementById('alert-container');
        if (!alertContainer) return;

        const alertId = 'alert-' + Date.now();
        const alertHtml = `
            <div id="${alertId}" class="alert alert-${type} alert-custom alert-dismissible fade show slide-up" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;

        alertContainer.insertAdjacentHTML('beforeend', alertHtml);

        // Auto dismiss after 5 seconds
        setTimeout(() => {
            const alertElement = document.getElementById(alertId);
            if (alertElement) {
                const bsAlert = new bootstrap.Alert(alertElement);
                bsAlert.close();
            }
        }, 5000);
    }
}

// Create global instance
RestaurantApp.instance = new RestaurantApp();

// Export for use in HTML
window.RestaurantApp = RestaurantApp;

// Utility function for scrolling to cart
function scrollToCart() {
    const cartSection = document.getElementById('cart') || document.querySelector('.cart-sidebar');
    if (cartSection) {
        cartSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}
