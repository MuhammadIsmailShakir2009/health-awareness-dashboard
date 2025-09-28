// Global Variables
let currentUser = null
let waterCount = 0
const dailyGoal = 8
let currentStreak = 0
let lastWaterDate = null
let waterReminderInterval = null
let currentLanguage = "en"
let habits = {
  sleep: false,
  exercise: false,
  meditation: false,
  reading: false,
  screentime: false,
}

// Function to update streak
function updateStreak() {
  const today = new Date().toDateString()
  if (lastWaterDate && lastWaterDate === today) {
    currentStreak++
  } else {
    currentStreak = 1
  }
  lastWaterDate = today
  document.getElementById("streakCount").textContent = currentStreak
  saveUserData()
}

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  loadUserData()
  initializeEventListeners()
  generateWaterGlasses()
  updateStats()

  // Show auth modal if no user
  if (!currentUser) {
    document.getElementById("authModal").style.display = "flex"
  } else {
    showDashboard()
  }
})

// Event Listeners
function initializeEventListeners() {
  // Auth form submissions
  document.getElementById("loginForm").querySelector("form").addEventListener("submit", handleLogin)
  document.getElementById("signupForm").querySelector("form").addEventListener("submit", handleSignup)

  // Theme toggle
  document.getElementById("themeToggle").addEventListener("click", toggleTheme)

  // Language toggle
  document.getElementById("languageToggle").addEventListener("click", toggleLanguage)

  // Water controls
  document.getElementById("addWaterBtn").addEventListener("click", addWater)
  document.getElementById("resetWaterBtn").addEventListener("click", resetWater)

  // Habit checkboxes
  document.querySelectorAll(".habit-checkbox").forEach((checkbox) => {
    checkbox.addEventListener("change", handleHabitChange)
  })
}

// Authentication Functions
function handleLogin(e) {
  e.preventDefault()
  const formData = new FormData(e.target)
  const email = formData.get("email") || e.target.querySelector('input[type="email"]').value
  const password = formData.get("password") || e.target.querySelector('input[type="password"]').value

  // Simple validation (in real app, this would be server-side)
  if (email && password) {
    currentUser = {
      email: email,
      name: email.split("@")[0],
      joinDate: new Date().toISOString(),
    }

    saveUserData()
    showDashboard()
    showNotification("Welcome back! 🎉", "success")
  }
}

function handleSignup(e) {
  e.preventDefault()
  const formData = new FormData(e.target)
  const name = formData.get("name") || e.target.querySelector('input[type="text"]').value
  const email = formData.get("email") || e.target.querySelector('input[type="email"]').value
  const password = formData.get("password") || e.target.querySelector('input[type="password"]').value

  if (name && email && password) {
    currentUser = {
      email: email,
      name: name,
      joinDate: new Date().toISOString(),
    }

    saveUserData()
    showDashboard()
    showNotification("Account created successfully! 🎉", "success")
  }
}

function switchToSignup() {
  document.getElementById("loginForm").classList.remove("active")
  document.getElementById("signupForm").classList.add("active")
}

function switchToLogin() {
  document.getElementById("signupForm").classList.remove("active")
  document.getElementById("loginForm").classList.add("active")
}

function logout() {
  currentUser = null
  localStorage.removeItem("healthTrackUser")
  document.getElementById("dashboard").classList.add("hidden")
  document.getElementById("authModal").style.display = "flex"
  clearInterval(waterReminderInterval)
}

function showDashboard() {
  document.getElementById("authModal").style.display = "none"
  document.getElementById("dashboard").classList.remove("hidden")
  startWaterReminder()
}

// Water Tracking Functions
function generateWaterGlasses() {
  const container = document.getElementById("glassesContainer")
  container.innerHTML = ""

  for (let i = 0; i < dailyGoal; i++) {
    const glass = document.createElement("div")
    glass.className = "water-glass"
    glass.dataset.index = i
    glass.addEventListener("click", () => toggleWaterGlass(i))
    container.appendChild(glass)
  }

  updateWaterDisplay()
}

function toggleWaterGlass(index) {
  if (index < waterCount) {
    // Remove water (decrease count)
    waterCount = index
  } else if (index === waterCount) {
    // Add water (increase count)
    waterCount++

    // Add celebration particle effect
    createParticleEffect(event.target)
  }

  updateWaterDisplay()
  updateStats()
  saveUserData()

  // Check if goal reached
  if (waterCount === dailyGoal) {
    updateStreak()
    showNotification("🎉 Daily water goal achieved!", "success")
    createCelebrationEffect()
  }
}

function addWater() {
  if (waterCount < dailyGoal) {
    waterCount++
    updateWaterDisplay()
    updateStats()
    saveUserData()

    // Add button press animation
    const btn = document.getElementById("addWaterBtn")
    btn.style.transform = "scale(0.95)"
    setTimeout(() => {
      btn.style.transform = ""
    }, 150)

    if (waterCount === dailyGoal) {
      updateStreak()
      showNotification("🎉 Daily water goal achieved!", "success")
      createCelebrationEffect()
    }
  }
}

function resetWater() {
  waterCount = 0
  updateWaterDisplay()
  updateStats()
  saveUserData()
  showNotification("Water count reset", "info")
}

function updateWaterDisplay() {
  const glasses = document.querySelectorAll(".water-glass")
  glasses.forEach((glass, index) => {
    if (index < waterCount) {
      glass.classList.add("filled")
    } else {
      glass.classList.remove("filled")
    }
  })
}

// Stats and Progress Functions
function updateStats() {
  // Update water count
  document.getElementById("waterCount").textContent = waterCount

  // Update water progress
  const progressPercentage = (waterCount / dailyGoal) * 100
  document.getElementById("waterProgress").style.width = progressPercentage + "%"

  // Update streak
  document.getElementById("streakCount").textContent = currentStreak

  // Update overall progress circle
  updateProgressCircle()

  // Update streak text
  const streakText = document.getElementById("streakText")
  if (currentStreak === 0) {
    streakText.textContent = currentLanguage === "en" ? "Start your streak!" : "اپنا سلسلہ شروع کریں!"
  } else if (currentStreak === 1) {
    streakText.textContent = currentLanguage === "en" ? "Great start!" : "بہترین شروعات!"
  } else if (currentStreak < 7) {
    streakText.textContent = currentLanguage === "en" ? "Keep it up!" : "جاری رکھیں!"
  } else {
    streakText.textContent = currentLanguage === "en" ? "Amazing streak!" : "شاندار سلسلہ!"
  }
}

function updateProgressCircle() {
  const circle = document.querySelector(".progress-ring-circle")
  const percentage = document.querySelector(".progress-percentage")

  // Calculate overall progress based on habits and water
  const completedHabits = Object.values(habits).filter(Boolean).length
  const totalHabits = Object.keys(habits).length
  const waterProgress = waterCount / dailyGoal

  const overallProgress = (completedHabits / totalHabits + waterProgress) / 2
  const progressPercent = Math.round(overallProgress * 100)

  // Update circle with animation
  const circumference = 2 * Math.PI * 30 // radius = 30
  const offset = circumference - (progressPercent / 100) * circumference

  circle.style.stroke = progressPercent > 50 ? "var(--accent-secondary)" : "var(--accent-primary)"
  circle.style.strokeDashoffset = offset
  circle.style.transition = "all 0.8s cubic-bezier(0.4, 0, 0.2, 1)"

  // Animate percentage counter
  animateCounter(percentage, progressPercent)
}

function animateCounter(element, target) {
  const start = Number.parseInt(element.textContent) || 0
  const duration = 800
  const startTime = performance.now()

  function update(currentTime) {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    const current = Math.round(start + (target - start) * progress)

    element.textContent = current + "%"

    if (progress < 1) {
      requestAnimationFrame(update)
    }
  }

  requestAnimationFrame(update)
}

// Habit Tracking Functions
function handleHabitChange(e) {
  const habitCard = e.target.closest(".habit-card")
  const habitType = habitCard.dataset.habit
  const isChecked = e.target.checked

  habits[habitType] = isChecked

  if (isChecked) {
    habitCard.classList.add("completed")
    habitCard.style.animation = "habitComplete 0.5s ease"
    createParticleEffect(habitCard)
  } else {
    habitCard.classList.remove("completed")
  }

  updateStats()
  saveUserData()

  // Check if all habits completed
  const completedHabits = Object.values(habits).filter(Boolean).length
  if (completedHabits === Object.keys(habits).length) {
    showNotification("🌟 All habits completed today!", "success")
    createCelebrationEffect()
  }
}

// Theme Functions
function toggleTheme() {
  const body = document.body
  const themeIcon = document.querySelector("#themeToggle i")

  // Add transition class
  body.style.transition = "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)"

  if (body.classList.contains("dark-theme")) {
    body.classList.remove("dark-theme")
    body.classList.add("light-theme")
    themeIcon.className = "fas fa-sun"
    localStorage.setItem("theme", "light")
  } else {
    body.classList.remove("light-theme")
    body.classList.add("dark-theme")
    themeIcon.className = "fas fa-moon"
    localStorage.setItem("theme", "dark")
  }

  // Add button animation
  const btn = document.getElementById("themeToggle")
  btn.style.transform = "rotate(180deg)"
  setTimeout(() => {
    btn.style.transform = ""
  }, 300)
}

// Language Functions
function toggleLanguage() {
  currentLanguage = currentLanguage === "en" ? "ur" : "en"
  document.getElementById("langText").textContent = currentLanguage.toUpperCase()

  // Add smooth transition for text changes
  const elements = document.querySelectorAll("[data-en]")
  elements.forEach((element, index) => {
    setTimeout(() => {
      element.style.opacity = "0"
      setTimeout(() => {
        const text = currentLanguage === "en" ? element.dataset.en : element.dataset.ur
        element.textContent = text
        element.style.opacity = "1"
      }, 100)
    }, index * 20)
  })

  // Update document direction for Urdu with animation
  document.documentElement.style.transition = "all 0.3s ease"
  document.documentElement.dir = currentLanguage === "ur" ? "rtl" : "ltr"

  localStorage.setItem("language", currentLanguage)

  // Add button animation
  const btn = document.getElementById("languageToggle")
  btn.style.transform = "scale(0.9)"
  setTimeout(() => {
    btn.style.transform = ""
  }, 150)
}

// Water Reminder Functions
function startWaterReminder() {
  // Clear existing interval
  if (waterReminderInterval) {
    clearInterval(waterReminderInterval)
  }

  // Set reminder every 3 seconds (for demo - in real app would be longer)
  waterReminderInterval = setInterval(() => {
    if (waterCount < dailyGoal) {
      showWaterReminder()
    }
  }, 3000)
}

function showWaterReminder() {
  const reminder = document.getElementById("waterReminder")
  reminder.classList.remove("hidden")

  // Add entrance animation
  reminder.style.animation = "notificationSlide 0.5s cubic-bezier(0.4, 0, 0.2, 1)"

  // Auto-hide after 5 seconds with exit animation
  setTimeout(() => {
    reminder.style.animation = "slideOutRight 0.3s ease forwards"
    setTimeout(() => {
      reminder.classList.add("hidden")
      reminder.style.animation = ""
    }, 300)
  }, 5000)
}

function dismissReminder() {
  document.getElementById("waterReminder").classList.add("hidden")
}

// Notification Functions
function showNotification(message, type = "info") {
  // Create notification element
  const notification = document.createElement("div")
  notification.className = `notification ${type}`
  notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-info-circle"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="btn-close">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `

  document.body.appendChild(notification)

  // Auto-remove after 3 seconds with animation
  setTimeout(() => {
    if (notification.parentElement) {
      notification.style.animation = "slideOutRight 0.3s ease forwards"
      setTimeout(() => {
        notification.remove()
      }, 300)
    }
  }, 3000)
}

// Data Persistence Functions
function saveUserData() {
  const userData = {
    user: currentUser,
    waterCount: waterCount,
    currentStreak: currentStreak,
    lastWaterDate: lastWaterDate,
    habits: habits,
    language: currentLanguage,
  }

  localStorage.setItem("healthTrackUser", JSON.stringify(userData))
}

function loadUserData() {
  const savedData = localStorage.getItem("healthTrackUser")
  if (savedData) {
    const userData = JSON.parse(savedData)
    currentUser = userData.user
    waterCount = userData.waterCount || 0
    currentStreak = userData.currentStreak || 0
    lastWaterDate = userData.lastWaterDate
    habits = userData.habits || habits
    currentLanguage = userData.language || "en"

    // Check if it's a new day
    const today = new Date().toDateString()
    if (lastWaterDate && lastWaterDate !== today) {
      // Reset daily progress but keep streak if goal was met yesterday
      if (waterCount < dailyGoal) {
        currentStreak = 0
      }
      waterCount = 0
      habits = {
        sleep: false,
        exercise: false,
        meditation: false,
        reading: false,
        screentime: false,
      }
    }
  }

  // Load theme
  const savedTheme = localStorage.getItem("theme")
  if (savedTheme) {
    document.body.className = savedTheme + "-theme"
    const themeIcon = document.querySelector("#themeToggle i")
    themeIcon.className = savedTheme === "light" ? "fas fa-sun" : "fas fa-moon"
  }

  // Load language
  if (currentLanguage === "ur") {
    toggleLanguage()
  }
}

// Utility Functions
function formatDate(date) {
  return new Date(date).toLocaleDateString()
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) {
    return currentLanguage === "en" ? "Good Morning" : "صبح بخیر"
  } else if (hour < 18) {
    return currentLanguage === "en" ? "Good Afternoon" : "دوپہر بخیر"
  } else {
    return currentLanguage === "en" ? "Good Evening" : "شام بخیر"
  }
}

// New Animation Functions
function createParticleEffect(element) {
  const rect = element.getBoundingClientRect()
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2

  for (let i = 0; i < 6; i++) {
    const particle = document.createElement("div")
    particle.className = "celebration-particle"
    particle.style.left = centerX + "px"
    particle.style.top = centerY + "px"
    particle.style.animationDelay = i * 0.1 + "s"

    // Random direction
    const angle = i * 60 * (Math.PI / 180)
    const distance = 50 + Math.random() * 30
    particle.style.setProperty("--end-x", Math.cos(angle) * distance + "px")
    particle.style.setProperty("--end-y", Math.sin(angle) * distance + "px")

    document.body.appendChild(particle)

    setTimeout(() => {
      particle.remove()
    }, 2000)
  }
}

function createCelebrationEffect() {
  // Create multiple particle bursts
  const centerX = window.innerWidth / 2
  const centerY = window.innerHeight / 2

  for (let burst = 0; burst < 3; burst++) {
    setTimeout(() => {
      for (let i = 0; i < 12; i++) {
        const particle = document.createElement("div")
        particle.className = "celebration-particle"
        particle.style.position = "fixed"
        particle.style.left = centerX + "px"
        particle.style.top = centerY + "px"
        particle.style.background = `hsl(${Math.random() * 360}, 70%, 60%)`
        particle.style.zIndex = "9999"

        const angle = i * 30 * (Math.PI / 180)
        const distance = 100 + Math.random() * 100
        const endX = Math.cos(angle) * distance
        const endY = Math.sin(angle) * distance

        particle.style.animation = `particle 1.5s ease-out forwards`
        particle.style.transform = `translate(${endX}px, ${endY}px)`

        document.body.appendChild(particle)

        setTimeout(() => {
          particle.remove()
        }, 1500)
      }
    }, burst * 200)
  }
}

function addStaggerAnimation() {
  // Add stagger animation to cards on load
  const statCards = document.querySelectorAll(".stat-card")
  const habitCards = document.querySelectorAll(".habit-card")

  statCards.forEach((card, index) => {
    card.style.animationDelay = index * 0.1 + "s"
    card.classList.add("slide-up")
  })

  habitCards.forEach((card, index) => {
    card.style.animationDelay = 0.4 + index * 0.1 + "s"
    card.classList.add("slide-up")
  })
}

// Enhanced initialization
window.addEventListener("load", () => {
  // Add loading animation
  document.body.classList.add("fade-in")

  // Add stagger animations
  setTimeout(() => {
    addStaggerAnimation()
  }, 100)

  // Update greeting if user is logged in
  if (currentUser) {
    console.log(`${getGreeting()}, ${currentUser.name}!`)
  }
})

// Add CSS for slide out animation
const additionalCSS = `
@keyframes slideOutRight {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(100%);
  }
}
`

// Inject additional CSS
const style = document.createElement("style")
style.textContent = additionalCSS
document.head.appendChild(style)
