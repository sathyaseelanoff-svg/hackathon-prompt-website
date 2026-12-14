// ==========================================
// ARR FINANCE - MAIN JAVASCRIPT
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    // 1. MOBILE NAVIGATION
    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    if (menuToggle && mainNav) {

        menuToggle.addEventListener("click", function () {
            const isOpen = mainNav.classList.toggle("active");

            menuToggle.setAttribute("aria-expanded", isOpen);
            menuToggle.innerHTML = isOpen ? "&times;" : "☰";
        });

        // Close menu after clicking a navigation link
        mainNav.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                mainNav.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.innerHTML = "☰";
            });
        });
    }


    // 2. EMI CALCULATOR
    const loanAmount = document.getElementById("loanAmount");
    const interestRate = document.getElementById("interestRate");
    const loanTenure = document.getElementById("loanTenure");

    const emiValue = document.getElementById("emiValue");
    const emiBreakdown = document.getElementById("emiBreakdown");
    const calculateButton = document.getElementById("calculateEmi");

    function formatCurrency(amount) {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(amount);
    }

    function calculateEMI() {

        if (!loanAmount || !interestRate || !loanTenure) return;

        const principal = Number(loanAmount.value);
        const annualRate = Number(interestRate.value);
        const years = Number(loanTenure.value);

        if (
            !Number.isFinite(principal) ||
            !Number.isFinite(annualRate) ||
            !Number.isFinite(years) ||
            principal <= 0 ||
            annualRate < 0 ||
            annualRate > 50 ||
            years <= 0 ||
            years > 30
        ) {
            if (emiValue) emiValue.textContent = "Invalid input";
            if (emiBreakdown) {
                emiBreakdown.textContent =
                    "Enter a valid loan amount, interest rate and tenure.";
            }
            return;
        }

        const monthlyRate = annualRate / 12 / 100;
        const months = years * 12;

        let emi;

        if (monthlyRate === 0) {
            emi = principal / months;
        } else {
            const factor = Math.pow(1 + monthlyRate, months);

            emi = principal * monthlyRate * factor / (factor - 1);
        }

        const totalPayment = emi * months;
        const totalInterest = totalPayment - principal;

        if (emiValue) {
            emiValue.textContent = formatCurrency(emi);
        }

        if (emiBreakdown) {
            emiBreakdown.textContent =
                "Total interest: " + formatCurrency(totalInterest) +
                " | Total payment: " + formatCurrency(totalPayment);
        }
    }

    if (calculateButton) {
        calculateButton.addEventListener("click", calculateEMI);
    }

    // Update EMI whenever values change
    [loanAmount, interestRate, loanTenure].forEach(function (input) {
        if (input) {
            input.addEventListener("input", calculateEMI);
        }
    });

    // Calculate initial EMI
    calculateEMI();


    // 3. CONTACT FORM
    const contactForm = document.getElementById("contactForm");
    const contactMessage = document.getElementById("contactMessage");

    if (contactForm) {

        contactForm.addEventListener("submit", function (event) {
            event.preventDefault();

            if (!contactForm.reportValidity()) return;

            if (contactMessage) {
                contactMessage.textContent =
                    "Thank you! This is a demo form. Connect a backend to receive enquiries.";
            }

            contactMessage?.classList.add("success");

            contactForm.reset();
        });
    }


    // 4. SELL / EXCHANGE FORM
    const sellForm = document.getElementById("sellForm");
    const sellMessage = document.getElementById("sellMessage");

    if (sellForm) {

        sellForm.addEventListener("submit", function (event) {
            event.preventDefault();

            if (!sellForm.reportValidity()) return;

            if (sellMessage) {
                sellMessage.textContent =
                    "Thank you! Your demo vehicle enquiry is ready. Connect a backend to save it.";
            }

            sellMessage?.classList.add("success");

            sellForm.reset();
        });
    }


    // 5. CURRENT YEAR IN FOOTER
    const yearElement = document.getElementById("year");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    // 6. SMOOTH SCROLLING
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {

        link.addEventListener("click", function (event) {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = document.querySelector(targetId);

            if (target) {
                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

                history.replaceState(null, "", targetId);
            }
        });
    });


    console.log("ARR Finance JavaScript loaded successfully!");

});
