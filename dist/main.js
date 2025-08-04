// DOM elements
const articlesSection = document.querySelector(".dashboard__activity-grid");
const tablist = document.querySelectorAll(".profile-card__tab");
const cards = document.querySelectorAll(".activity-card");

// Global data variable to store fetched data
let activityData = null;

/**
 * Fetch data from the JSON file
 */
async function getData() {
    try {
        const response = await fetch("./data.json");

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error fetching data:", error);
        throw error;
    }
}

/**
 * Update the previous time text based on the selected timeframe
 */
function getPreviousTimeText(timeframe) {
    switch (timeframe) {
        case "daily":
            return "Yesterday";
        case "weekly":
            return "Last Week";
        case "monthly":
            return "Last Month";
        default:
            return "Last Period";
    }
}

/**
 * Update all activity cards with data for the selected timeframe
 */
async function updateCards(timeframe = "daily") {
    try {
        // If we don't have data yet, fetch it
        if (!activityData) {
            activityData = await getData();
        }

        // Remove loading state
        removeLoadingState();

        // Update each card
        cards.forEach((card, index) => {
            if (index < activityData.length) {
                const activity = activityData[index];
                const title = card.querySelector(".activity-card__title");
                const currentTime = card.querySelector(".activity-card__current-time");
                const previousTime = card.querySelector(".activity-card__previous-time");

                if (title && currentTime && previousTime) {
                    title.innerText = activity.title;
                    currentTime.innerText = `${activity.timeframes[timeframe].current}hrs`;
                    previousTime.innerText = `${getPreviousTimeText(timeframe)} - ${activity.timeframes[timeframe].previous}hrs`;
                }
            }
        });
    } catch (error) {
        console.error("Error updating cards:", error);
        // Show error state or fallback content
    }
}

/**
 * Handle tab switching functionality
 */
function initializeTabSwitching() {
    tablist.forEach(tab => {
        tab.addEventListener("click", (e) => {
            // Remove active state from all tabs
            tablist.forEach(t => {
                t.classList.remove("text-white");
                t.setAttribute("aria-selected", "false");
            });

            // Add active state to clicked tab
            tab.classList.add("text-white");
            tab.setAttribute("aria-selected", "true");

            // Get the timeframe from the tab text
            const timeframe = tab.innerText.toLowerCase();

            // Update cards with new timeframe
            updateCards(timeframe);
        });
    });
}

/**
 * Remove loading state from cards and container
 */
function removeLoadingState() {
    cards.forEach(card => {
        card.classList.remove("loading-activity-card");
    });

    if (articlesSection) {
        articlesSection.classList.remove("animate-pulse");
    }
}

/**
 * Initialize the application
 */
async function initializeApp() {
    try {
        // Fetch data first
        activityData = await getData();

        // Update cards with default timeframe (daily)
        await updateCards("daily");

        // Initialize tab switching
        initializeTabSwitching();

    } catch (error) {
        console.error("Failed to initialize app:", error);
        // You could show a user-friendly error message here
    }
}

// Initialize the app when the DOM is loaded
document.addEventListener("DOMContentLoaded", initializeApp);
