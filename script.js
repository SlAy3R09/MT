// Тестовий ключ
const API_KEY = 'e968df4dfb6a147888a683622132403'; 

// Елементи DOM
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const weatherResult = document.getElementById('weather-result');
const errorMessage = document.getElementById('error-message');
const currentWeatherContainer = document.getElementById('current-weather');
const forecastContainer = document.getElementById('forecast');

// НОВИЙ ЕЛЕМЕНТ - ВІДЕО
const sunnyVideo = document.getElementById('sunny-video');
let videoTimeout; // Змінна для зберігання таймера

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('uk-UA', { weekday: 'short', day: 'numeric', month: 'short' });
}

// Функція для керування анімацією
function playSunnyAnimation(durationSeconds) {
    // 1. Очищаємо попередній таймер, якщо він був (щоб не було "глюків")
    clearTimeout(videoTimeout);

    // 2. Показуємо відео
    document.body.classList.add('video-active'); // Міняємо стилі тексту
    sunnyVideo.classList.remove('hidden-video'); // Прибираємо display:none
    
    // Додаємо невелику затримку перед додаванням opacity, щоб спрацювала CSS transition
    setTimeout(() => {
        sunnyVideo.classList.add('show-video'); // Умикаємо opacity:1
        sunnyVideo.play(); // Починаємо відтворення
    }, 50);

    // 3. Ставимо таймер на вимкнення через вказаний час
    videoTimeout = setTimeout(() => {
        stopSunnyAnimation();
    }, durationSeconds * 1000);
}

// Функція для зупинки анімації
function stopSunnyAnimation() {
    sunnyVideo.classList.remove('show-video'); // Робимо прозорим (триває 1с через CSS transition)
    document.body.classList.remove('video-active');

    // Чекаємо, поки закінчиться плавне зникнення (1с), і повністю зупиняємо
    setTimeout(() => {
        if (!sunnyVideo.classList.contains('show-video')) { // Перевірка, чи не увімкнули знову
            sunnyVideo.pause();
            sunnyVideo.currentTime = 0; // Скидаємо відео на початок
            sunnyVideo.classList.add('hidden-video'); // Повертаємо display:none
        }
    }, 1000); 
}


async function fetchWeather(city) {
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=3&aqi=no&alerts=no&lang=uk`; // Додав lang=uk

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Місто не знайдено');
        const data = await response.json();
        
        renderWeather(data);
        
        weatherResult.classList.remove('hidden');
        errorMessage.classList.add('hidden');
    } catch (error) {
        console.error("Помилка:", error);
        stopSunnyAnimation(); // Зупиняємо відео, якщо помилка
        weatherResult.classList.add('hidden');
        errorMessage.classList.remove('hidden');
    }
}

function renderWeather(data) {
    const location = data.location;
    const current = data.current;
    const forecastDays = data.forecast.forecastday;

    // --- ЛОГІКА ДЛЯ АНІМАЦІЇ ---
    // Перевіряємо текст умови. WeatherAPI повертає англійською,
    // але якщо ми додали &lang=uk в URL, він буде українською ("Ясно" або "Сонячно").
    // Для надійності краще перевіряти condition.code, але текст простіше для розуміння.
    // Перевіримо оригінальний текст умови (англійською він надійніший для логіки)
    
    const conditionTextEng = current.condition.text.toLowerCase();

    // Якщо текст містить "sunny" або "clear" (залежно від часу доби)
    if (conditionTextEng.includes('sunny') || conditionTextEng.includes('clear')) {
        playSunnyAnimation(5); // Запускаємо відео на 5 секунд
    } else {
        stopSunnyAnimation(); // Якщо інша погода, відразу вимикаємо
    }
    // ----------------------------

    currentWeatherContainer.innerHTML = `
        <h2>${location.name}</h2>
        <div class="condition">${current.condition.text}</div>
        <img src="https:${current.condition.icon}" alt="Weather Icon" width="64">
        <div class="temp">${Math.round(current.temp_c)}°C</div>
        <div class="weather-details">
            <div><i class="fas fa-wind"></i> ${current.wind_kph} км/год</div>
            <div><i class="fas fa-tint"></i> ${current.humidity}%</div>
        </div>
    `;

    forecastContainer.innerHTML = '';
    forecastDays.forEach(day => {
        const forecastItem = document.createElement('div');
        forecastItem.classList.add('forecast-item');
        forecastItem.innerHTML = `
            <div class="date">${formatDate(day.date)}</div>
            <img src="https:${day.day.condition.icon}" alt="Icon" width="35">
            <div class="temp-range">
                ${Math.round(day.day.mintemp_c)}° ... ${Math.round(day.day.maxtemp_c)}°
            </div>
        `;
        forecastContainer.appendChild(forecastItem);
    });
}

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) fetchWeather(city);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) fetchWeather(city);
    }
});

// На старті вантажимо Київ (відео не запуститься, бо там зараз навряд чи сонячно)
window.addEventListener('DOMContentLoaded', () => {
    fetchWeather('Kyiv');
});