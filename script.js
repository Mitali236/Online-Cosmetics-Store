// ================= GLOBAL DATA INITIALIZATION =================
// These are declared at the top so they are accessible to all functions
let cart = JSON.parse(localStorage.getItem("cart")) || []; // Load cart data from localStorage or initialize as empty array if not found
let wishlist = JSON.parse(localStorage.getItem("wishlist")) || []; // Load wishlist data from localStorage or initialize as empty array if not found

document.addEventListener("DOMContentLoaded", () => { // Ensure the DOM is fully loaded before running any scripts

    // ================= SWIPER INITIALIZATION =================
    if (document.querySelector(".mySwiper")) { // Guard clause to ensure the swiper element exists before trying to initialize it
        var swiper = new Swiper(".mySwiper", { // Initialize Swiper carousel with specified options
            spaceBetween: 30, // Space between slides in pixels
            centeredSlides: true, // Center the active slide in the middle of the carousel
            loop: true, // Enable continuous loop mode for the carousel
            autoplay: { // Enable autoplay with a delay of 3000ms (3 seconds) and allow it to continue even after user interaction
                delay: 3000,
                disableOnInteraction: false,
            },
            navigation: { // Enable navigation arrows for the carousel
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev",
            },
        });
    }

    // ================= WISHLIST TOGGLE LOGIC =================
    // Updates heart icons based on existing wishlist data
    document.querySelectorAll(".wishlist").forEach(btn => {
        const productCard = btn.closest(".product-card"); // Find the closest product card to get product info
        if (productCard) { // Ensure we found a product card before trying to access its data
            const productName = productCard.querySelector("h3").innerText; // Assuming product name is in an h3 tag
            
            // Highlight hearts if product is already in wishlist
            if (wishlist.some(item => item.name === productName)) {
                btn.classList.add("active"); // Add active class for styling
                btn.style.color = "red";    // Change color to indicate it's in the wishlist
            }
        }

        btn.addEventListener("click", () => { // Add click event listener to each wishlist button
            const productCard = btn.closest(".product-card"); // Find the closest product card to get product info
            const product = {
                name: productCard.querySelector("h3").innerText, // Assuming product name is in an h3 tag
                price: productCard.querySelector("p").innerText, // Assuming product price is in a p tag
                img: productCard.querySelector("img").src // Assuming product image is in an img tag
            };

            btn.classList.toggle("active"); // Toggle active class for styling
            
            if (btn.classList.contains("active")) { // If the button is now active, add the product to the wishlist
                wishlist.push(product); // Add to wishlist if not already there
                btn.style.color = "red";
            } else {
                wishlist = wishlist.filter(item => item.name !== product.name); // Remove from wishlist
                btn.style.color = "";
            }
            
            localStorage.setItem("wishlist", JSON.stringify(wishlist)); // Save updated wishlist to localStorage
        });
    });

    // ================= PRODUCT FILTERING =================
    const categoryFilter = document.getElementById("categoryFilter");
    const priceFilter = document.getElementById("priceFilter");
    const products = document.querySelectorAll(".product-card");

    function filterProducts() { // Guard clause to ensure filters exist before trying to access their values
        if (!categoryFilter || !priceFilter) return; // Exit if filters are not found

        const category = categoryFilter.value; // Get selected category
        const price = priceFilter.value; // Get selected price range

        products.forEach(product => {
            const pCategory = product.dataset.category; // Get product category from data attribute
            const pPrice = parseInt(product.dataset.price); // Get product price from data attribute and convert to number
            let show = true; // Start with the assumption that the product should be shown

            if (category !== "all" && category !== pCategory) show = false; // Filter by category
            if (price === "low" && pPrice >= 500) show = false; // Filter by price range
            if (price === "mid" && (pPrice < 500 || pPrice > 1000)) show = false; // Filter by price range
            if (price === "high" && pPrice <= 1000) show = false; // Filter by price range

            product.style.display = show ? "block" : "none"; // Show or hide product based on filters
        });
    }

    if (categoryFilter && priceFilter) { // Ensure filters exist before trying to add event listeners
        categoryFilter.addEventListener("change", filterProducts); // Add event listener for category filter
        priceFilter.addEventListener("change", filterProducts); // Add event listener for price filter
    }

    // ================= CONTACT FORM =================
    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", function(e) { // Guard clause to ensure form exists before trying to add event listener
            e.preventDefault(); // Prevent default form submission behavior
            alert("Message sent successfully!"); // Show success message
            contactForm.reset(); // Reset form fields after submission
        });
    }

    // Run initial UI updates
    updateCartData(); // Update cart total on page load
});

// ================= GLOBAL FUNCTIONS (Accessible by HTML onclick) =================

// ADD TO CART FUNCTION
window.addToCart = function(name, price, img) { // Guard clause to ensure parameters are valid before trying to add to cart
    const existing = cart.find(item => item.name === name); // Check if product is already in cart

    if (existing) {
        existing.quantity++; // If it is, just increase the quantity
    } else {
        // Ensure price is saved as a clean number
        const numericPrice = typeof price === 'string' ? parseInt(price.replace(/[^0-9]/g, "")) : price; // Remove any non-numeric characters from price string and convert to number
        cart.push({ name: name, price: numericPrice, img: img, quantity: 1 });
    }

    updateCartData(); // Save cart data and update total count
    alert(name + " added to cart! ✅");
};

// SAVE DATA AND SYNC STORAGE
function updateCartData() { // Guard clause to ensure cart data is valid before trying to save it
    localStorage.setItem("cart", JSON.stringify(cart)); // Save cart data to localStorage

    // Update total count or display if it exists on the current page
    const totalDisplay = document.getElementById("cart-total") || document.getElementById("final-total"); // Try to find either cart total display or final total display
    if (totalDisplay) {
        let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0); // Calculate total price by summing up price * quantity for each item in the cart
        totalDisplay.innerText = total; // Update the total display with the calculated total
    }
}

// NAVIGATION
function goToPage(page) { // Guard clause to ensure page parameter is valid before trying to navigate
    window.location.href = page; // Navigate to the specified page
}

// ================= VISUAL EFFECTS =================

// 1. Scroll Reveal
const observer = new IntersectionObserver(entries => { // Loop through each entry that the observer is tracking
    entries.forEach(entry => { // Check if the entry is intersecting (visible in the viewport)
        if (entry.isIntersecting) { // If it is, add the "show" class to trigger the CSS animation
            entry.target.classList.add("show"); // Add "show" class to the element that is currently visible in the viewport
        }
    });
});
document.querySelectorAll(".hidden").forEach(el => observer.observe(el)); // Start observing all elements with the "hidden" class for scroll reveal effect

// 2. Image Tilt Effect
const tiltImg = document.getElementById("tiltImg"); // Guard clause to ensure the tilt image element exists before trying to add event listeners
if (tiltImg) {
    tiltImg.addEventListener("mousemove", (e) => { // Calculate the rotation angles based on mouse position relative to the center of the image
        let x = (window.innerWidth / 2 - e.pageX) / 25; // Calculate horizontal rotation based on mouse X position from left
        let y = (window.innerHeight / 2 - e.pageY) / 25; // Calculate vertical rotation based on mouse Y position from top / 25 to reduce the intensity of the tilt
        tiltImg.style.transform = `rotateY(${x}deg) rotateX(${y}deg)`; // Apply the calculated rotation to the image using CSS transform
    });

    tiltImg.addEventListener("mouseleave", () => { // Reset the image rotation when the mouse leaves the image area
        tiltImg.style.transform = "rotateY(0) rotateX(0)";
    });
}