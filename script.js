// Dynamic Loading of Navbar and Footer
fetch("navbar.html")
    .then((res) => res.text())
    .then((data) => {
        document.getElementById("navbar-container").innerHTML = data;

        // Load CSS
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "navbar.css";
        document.head.appendChild(link);

        // Load JS after a short delay
        setTimeout(() => {
            const script = document.createElement("script");
            script.src = "navbar.js";
            script.onload = () => {
                // Dispatch custom event after navbar.js is loaded
                window.dispatchEvent(new Event("navbarLoaded"));
            };
            document.body.appendChild(script);
        }, 100);

        // Initialize hamburger functionality after navbar is loaded
        const hamburger = document.getElementById("hamburger");
        const drawer = document.getElementById("drawer");
        const overlay = document.getElementById("overlay");

        // Move overlay and drawer to the end of body to ensure they're above all content
        document.body.appendChild(overlay);
        document.body.appendChild(drawer);

        hamburger.addEventListener("click", () => {
            console.log("Hamburger clicked");
            drawer.classList.toggle("open");
            overlay.classList.toggle("open");
            hamburger.classList.toggle("active");
            document.body.classList.toggle("drawer-open");
            console.log(
                "Drawer classes after toggle:",
                drawer.className,
                overlay.className
            );
        });

        overlay.addEventListener("click", () => {
            console.log("Overlay clicked");
            drawer.classList.remove("open");
            overlay.classList.remove("open");
            hamburger.classList.remove("active");
            document.body.classList.remove("drawer-open");
            console.log(
                "Drawer classes after remove:",
                drawer.className,
                overlay.className
            );
        });

        // Close drawer when any link inside drawer is clicked
        drawer.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                drawer.classList.remove("open");
                overlay.classList.remove("open");
                hamburger.classList.remove("active");
                document.body.classList.remove("drawer-open");
            });
        });

        const closeDrawerBtn = document.getElementById("closeDrawer");
        closeDrawerBtn.addEventListener("click", () => {
            console.log("Close drawer clicked");
            drawer.classList.remove("open");
            overlay.classList.remove("open");
            hamburger.classList.remove("active");
            document.body.classList.remove("drawer-open");
            console.log(
                "Drawer classes after close:",
                drawer.className,
                overlay.className
            );
        });
    });


fetch("footer.html")
    .then((res) => res.text())
    .then((data) => {
        document.getElementById("footer-container").innerHTML = data;

        // Load Footer CSS
        const footerCSS = document.createElement("link");
        footerCSS.rel = "stylesheet";
        footerCSS.href = "footer.css";
        document.head.appendChild(footerCSS);

        // Load Footer JS after a short delay
        setTimeout(() => {
            const footerJS = document.createElement("script");
            footerJS.src = "footer.js";
            document.body.appendChild(footerJS);
        }, 100);
    })
    .catch((error) => {
        console.error("Error loading footer:", error);
    });

// Infinite Marquee Implementation

class InfiniteMarquee {
    constructor(selector, messages, options = {}) {
        this.marquee = document.querySelector(selector);
        this.track = this.marquee?.querySelector(".marquee__track");
        this.messages = messages;
        this.options = {
            separator: "•",
            duplicates: 2,
            ...options,
        };

        this.init();
    }

    init() {
        if (!this.marquee || !this.track) return;

        this.createContent();
        this.setupEventListeners();
    }

    createContent() {
        const content = this.messages
            .map((msg) => `<span class="marquee__item">${msg}</span>`)
            .join(
                `<span class="marquee__separator">${this.options.separator}</span>`
            );

        // Create duplicates for seamless infinite scroll
        this.track.innerHTML = Array(this.options.duplicates)
            .fill(
                content +
                `<span class="marquee__separator">${this.options.separator}</span>`
            )
            .join("");
    }

    setupEventListeners() {
        const closeBtn = this.marquee.querySelector(".close-btn");

        closeBtn?.addEventListener("click", () => this.hide());

        // Optional: Auto-hide after delay
        // setTimeout(() => this.hide(), 30000);
    }

    hide() {
        this.marquee.classList.add("hidden");
        document.body.classList.add("marquee-hidden");
    }

    show() {
        this.marquee.classList.remove("hidden");
        document.body.classList.remove("marquee-hidden");
    }

    updateMessages(newMessages) {
        this.messages = newMessages;
        this.createContent();
    }
}

// Initialize marquee
const messages = [
    "Free Shipping on all over India",
    "15-20 Days Delivery Available",
    "100% Authentic Products",
];

const marquee = new InfiniteMarquee("#marquee", messages);

// Hero Section Title Animation on Scroll

const title = document.getElementById("heroTitle");
const videoSection = document.getElementById("videoSection");

window.addEventListener("scroll", () => {
    const scrollY = window.scrollY;
    const maxScroll = 300; // Adjust based on how fast you want the effect

    // Calculate progress as the title approaches the video section
    const videoRect = videoSection.getBoundingClientRect();
    const windowHeight = window.innerHeight;

    let progress = 0;
    if (videoRect.top < windowHeight && videoRect.top > 0) {
        progress = 1 - videoRect.top / windowHeight;
    } else if (videoRect.top <= 0) {
        progress = 1;
    }

    progress = Math.min(Math.max(progress, 0), 1);

    const scale = 1 - progress * 0.7; // Shrink to 30%
    const opacity = 1 - progress; // Fade to 0

    title.style.transform = `scale(${scale}) translateY(-${progress * 50}px)`;
    title.style.opacity = opacity;
});

// Shopping Cart Management System
class ShoppingCartManager {
    constructor() {
        this.cartItems = this.loadCartFromStorage();
        this.updateCartDisplay();
        this.initializeEventListeners();
        this.createNotificationContainer();
    }

    createNotificationContainer() {
        // Create notification container if it doesn't exist
        if (!document.getElementById("notification")) {
            const notification = document.createElement("div");
            notification.id = "notification";
            notification.className = "notification";
            document.body.appendChild(notification);

            // Add notification styles
            const styles = `
                .notification {
                    position: fixed;
                    top: 60px;
                    right: 20px;
                    background: #d4af37;
                    color: white;
                    padding: 15px 25px;
                    border-radius: 10px;
                    z-index: 1000;
                    transform: translateX(400px);
                    transition: transform 0.3s;
                    font-family: 'Gilroy-Regular', sans-serif;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                }
                .notification.show {
                    transform: translateX(0);
                }
                .notification.warning {
                    background: #ffc107;
                    color: #000;
                }
                .notification.error {
                    background: #dc3545;
                    color: white;
                }
            `;

            const styleSheet = document.createElement("style");
            styleSheet.textContent = styles;
            document.head.appendChild(styleSheet);
        }
    }

    loadCartFromStorage() {
        try {
            const stored = localStorage.getItem("cartItems");
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error("Error loading cart from storage:", error);
            return [];
        }
    }

    saveCartToStorage() {
        try {
            localStorage.setItem("cartItems", JSON.stringify(this.cartItems));
            localStorage.setItem("cartTimestamp", new Date().getTime().toString());
            this.updateCartDisplay();

            // Dispatch custom event for other pages to listen
            window.dispatchEvent(
                new CustomEvent("cartUpdated", {
                    detail: {
                        items: this.cartItems,
                        totalItems: this.getTotalItems(),
                    },
                })
            );
        } catch (error) {
            console.error("Error saving cart to storage:", error);
            this.showNotification("Error saving cart. Please try again.", "error");
        }
    }

    addToCart(productData) {
        const existingItem = this.cartItems.find(
            (item) => item.id === productData.id
        );

        if (existingItem) {
            existingItem.quantity += 1;
            this.showNotification(`Updated ${productData.name} quantity in cart!`);
        } else {
            this.cartItems.push({
                id: productData.id,
                name: productData.name,
                price: parseInt(productData.price),
                image: productData.image,
                quantity: 1,
            });
            this.showNotification(`${productData.name} added to cart!`);
        }

        this.saveCartToStorage();
    }

    getTotalItems() {
        return this.cartItems.reduce((total, item) => total + item.quantity, 0);
    }

    updateCartDisplay() {
        // Update navbar cart count
        const cartCount = document.getElementById("navCartCount");
        if (cartCount) {
            const total = this.getTotalItems();
            cartCount.textContent = total;
            cartCount.style.display = total > 0 ? "flex" : "none";
        }

        // Also check for cartCount (backup ID)
        const altCartCount = document.getElementById("cartCount");
        if (altCartCount) {
            const total = this.getTotalItems();
            altCartCount.textContent = total;
            altCartCount.style.display = total > 0 ? "flex" : "none";
        }
    }

    showNotification(message, type = "success") {
        const notification = document.getElementById("notification");
        if (notification) {
            notification.textContent = message;
            notification.className = `notification show ${type}`;

            setTimeout(() => {
                notification.classList.remove("show");
            }, 3000);
        }
    }

    initializeEventListeners() {
        // Add event listeners for all "Add to Cart" buttons
        document.addEventListener("click", (e) => {
            if (
                e.target.classList.contains("add-cart") ||
                e.target.classList.contains("cart-btn")
            ) {
                e.preventDefault();

                const button = e.target;
                const productData = {
                    id: button.getAttribute("data-product-id"),
                    name: button.getAttribute("data-product-name"),
                    price: button.getAttribute("data-product-price"),
                    image: button.getAttribute("data-product-image"),
                };

                // Validate product data
                if (
                    !productData.id ||
                    !productData.name ||
                    !productData.price ||
                    !productData.image
                ) {
                    console.error("Missing product data:", productData);
                    this.showNotification("Error adding product to cart", "error");
                    return;
                }

                // Add visual feedback
                const originalText = button.textContent;
                const originalBg = button.style.backgroundColor;

                button.style.transform = "scale(0.95)";
                button.style.backgroundColor = "#d4af37";
                button.textContent = "Added!";
                button.disabled = true;

                setTimeout(() => {
                    button.style.transform = "";
                    button.style.backgroundColor = originalBg;
                    button.textContent = originalText;
                    button.disabled = false;
                }, 1000);

                this.addToCart(productData);
            }
        });

        // Listen for cart updates from other pages
        window.addEventListener("cartUpdated", (e) => {
            this.cartItems = e.detail.items;
            this.updateCartDisplay();
        });

        // Listen for navbar loaded event to update cart display after navbar is inserted
        window.addEventListener("navbarLoaded", () => {
            this.updateCartDisplay();
        });
    }
}

// Image preloading and optimization
class ImageOptimizer {
    constructor() {
        this.preloadImages();
        this.setupIntersectionObserver();
    }

    preloadImages() {
        // Preload critical images (first 3 visible items)
        const criticalImages = document.querySelectorAll("img.active");
        criticalImages.forEach((img, index) => {
            if (index < 6) {
                // First 3 items from each section
                const preloadImg = new Image();
                preloadImg.src = img.src;
            }
        });
    }

    setupIntersectionObserver() {
        // Lazy load secondary images when they come into view
        const imageObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute("data-src");
                            imageObserver.unobserve(img);
                        }
                    }
                });
            },
            {
                rootMargin: "50px",
            }
        );

        // Observe all hidden images
        document.querySelectorAll("img.hidden").forEach((img) => {
            imageObserver.observe(img);
        });
    }
}

// Enhanced Carousel functionality for Best Selling with optimizations
class ProductCarousel {
    constructor() {
        this.container = document.getElementById("productsContainer");
        this.prevBtn = document.getElementById("prevBtn");
        this.nextBtn = document.getElementById("nextBtn");
        this.currentIndex = 0;
        this.itemsPerView = this.getItemsPerView();
        this.totalItems = document.querySelectorAll("#page3 .elem").length;
        this.isAnimating = false;

        this.init();
        this.setupEventListeners();
        this.setupImageToggle();

        // Throttled resize handler
        let resizeTimeout;
        window.addEventListener("resize", () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.itemsPerView = this.getItemsPerView();
                this.updateCarousel();
            }, 150);
        });
    }

    getItemsPerView() {
        if (window.innerWidth <= 768) return 1;
        if (window.innerWidth <= 1024) return 2;
        return 3;
    }

    init() {
        this.updateCarousel();
    }

    setupEventListeners() {
        if (this.prevBtn) {
            this.prevBtn.addEventListener("click", () => {
                if (!this.isAnimating) this.prev();
            });
        }

        if (this.nextBtn) {
            this.nextBtn.addEventListener("click", () => {
                if (!this.isAnimating) this.next();
            });
        }

        // Add keyboard navigation
        document.addEventListener("keydown", (e) => {
            if (e.key === "ArrowLeft" && !this.isAnimating) this.prev();
            if (e.key === "ArrowRight" && !this.isAnimating) this.next();
        });
    }

    setupImageToggle() {
        document.querySelectorAll("#page3 .toggle-btn").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                const wrapper = btn.closest(".image-wrapper");
                const activeImg = wrapper.querySelector(".active");
                const hiddenImg = wrapper.querySelector(".hidden");

                // Toggle images with optimized transition
                activeImg.classList.remove("active");
                activeImg.classList.add("hidden");
                hiddenImg.classList.remove("hidden");
                hiddenImg.classList.add("active");

                btn.classList.toggle("is-active");
            });
        });
    }

    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.updateCarousel();
        }
    }

    next() {
        const maxIndex = this.totalItems - this.itemsPerView;
        if (this.currentIndex < maxIndex) {
            this.currentIndex++;
            this.updateCarousel();
        }
    }

    updateCarousel() {
        if (window.innerWidth <= 768 || !this.container) return;

        this.isAnimating = true;
        const itemWidth = this.container.children[0]?.offsetWidth || 0;
        const gap = parseFloat(getComputedStyle(this.container).gap) || 0;
        const offset = -(this.currentIndex * (itemWidth + gap));

        this.container.style.transform = `translateX(${offset}px)`;

        // Update button states
        if (this.prevBtn) this.prevBtn.disabled = this.currentIndex === 0;
        if (this.nextBtn)
            this.nextBtn.disabled =
                this.currentIndex >= this.totalItems - this.itemsPerView;

        // Reset animation flag
        setTimeout(() => {
            this.isAnimating = false;
        }, 300);
    }
}

// Enhanced New Arrival Carousel with optimizations
class NewArrivalCarousel {
    constructor() {
        this.container = document.getElementById("itemsContainer");
        this.prevBtn = document.getElementById("naPrevBtn");
        this.nextBtn = document.getElementById("naNextBtn");
        this.currentIndex = 0;
        this.itemsPerView = this.getItemsPerView();
        this.totalItems = document.querySelectorAll("#newarrival .item").length;
        this.isAnimating = false;

        this.init();
        this.setupEventListeners();
        this.setupImageToggle();

        // Throttled resize handler
        let resizeTimeout;
        window.addEventListener("resize", () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.itemsPerView = this.getItemsPerView();
                this.updateCarousel();
            }, 150);
        });
    }

    getItemsPerView() {
        if (window.innerWidth <= 768) return 1;
        if (window.innerWidth <= 1024) return 2;
        return 3;
    }

    init() {
        this.updateCarousel();
    }

    setupEventListeners() {
        if (this.prevBtn) {
            this.prevBtn.addEventListener("click", () => {
                if (!this.isAnimating) this.prev();
            });
        }

        if (this.nextBtn) {
            this.nextBtn.addEventListener("click", () => {
                if (!this.isAnimating) this.next();
            });
        }
    }

    setupImageToggle() {
        document.querySelectorAll("#newarrival .toggle-button").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                const wrapper = btn.closest(".img-wrapper");
                const activeImg = wrapper.querySelector(".active");
                const hiddenImg = wrapper.querySelector(".hidden");

                // Toggle images with optimized transition
                activeImg.classList.remove("active");
                activeImg.classList.add("hidden");
                hiddenImg.classList.remove("hidden");
                hiddenImg.classList.add("active");

                btn.classList.toggle("is-active");
            });
        });
    }

    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.updateCarousel();
        }
    }

    next() {
        const maxIndex = this.totalItems - this.itemsPerView;
        if (this.currentIndex < maxIndex) {
            this.currentIndex++;
            this.updateCarousel();
        }
    }

    updateCarousel() {
        if (window.innerWidth <= 768 || !this.container) return;

        this.isAnimating = true;
        const itemWidth = this.container.children[0]?.offsetWidth || 0;
        const gap = parseFloat(getComputedStyle(this.container).gap) || 0;
        const offset = -(this.currentIndex * (itemWidth + gap));

        this.container.style.transform = `translateX(${offset}px)`;

        // Update button states
        if (this.prevBtn) this.prevBtn.disabled = this.currentIndex === 0;
        if (this.nextBtn)
            this.nextBtn.disabled =
                this.currentIndex >= this.totalItems - this.itemsPerView;

        // Reset animation flag
        setTimeout(() => {
            this.isAnimating = false;
        }, 300);
    }
}

// Initialize everything when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
    // Initialize cart manager first
    window.cartManager = new ShoppingCartManager();

    // Then initialize other components
    new ImageOptimizer();
    new ProductCarousel();
    new NewArrivalCarousel();

    // Add performance monitoring
    if ("performance" in window) {
        window.addEventListener("load", () => {
            setTimeout(() => {
                const perfData = performance.getEntriesByType("navigation")[0];
                console.log(
                    "Page load time:",
                    perfData.loadEventEnd - perfData.loadEventStart
                );
            }, 0);
        });
    }
});
