// Після створення акаунту скопіювати API Key та використовувати його під час запитів до сервісу [cite: 2]
// Використовуємо тестовий ключ з інструкції, але краще замінити на власний
const API_KEY = '81e24c2d620440e4bf7153242263005'; 

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const weatherResult = document.getElementById('weather-result');
const errorMessage = document.getElementById('error-message');
const currentWeatherContainer = document.getElementById('current-weather');
const forecastContainer = document.getElementById('forecast');

// Функція для форматування дати
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('uk-UA', { weekday: 'short', day: 'numeric', month: 'short' });
}

// Головна функція для отримання погоди
async function fetchWeather(city) {
    // Для пронозу погоди можна скористатись наступним посиланням [cite: 8]
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=3&aqi=no&alerts=no`;

    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Місто не знайдено');
        }

        // Запит повертає JSON з трьома об`єктами: location, current та forecast [cite: 8]
        const data = await response.json();
        renderWeather(data);
        
        weatherResult.classList.remove('hidden');
        errorMessage.classList.add('hidden');
    } catch (error) {
        console.error("Помилка:", error);
        weatherResult.classList.add('hidden');
        errorMessage.classList.remove('hidden');
    }
}

// Функція для відмальовування даних на сторінці
function renderWeather(data) {
    const location = data.location;
    const current = data.current;
    const forecastDays = data.forecast.forecastday;

    // Рендер поточної погоди
    currentWeatherContainer.innerHTML = `
        <h2>${location.name}, ${location.country}</h2>
        <div class="condition">${current.condition.text}</div>
        <img src="https:${current.condition.icon}" alt="Weather Icon">
        <div class="temp">${Math.round(current.temp_c)}°C</div>
        <div class="weather-details">
            <div><i class="fas fa-wind"></i> ${current.wind_kph} км/год</div>
            <div><i class="fas fa-tint"></i> ${current.humidity}%</div>
        </div>
    `;

    // Рендер прогнозу (Об'єкт forecast має масив forecastday [cite: 8])
    forecastContainer.innerHTML = '';
    forecastDays.forEach(day => {
        const forecastItem = document.createElement('div');
        forecastItem.classList.add('forecast-item');
        
        forecastItem.innerHTML = `
            <div class="date">${formatDate(day.date)}</div>
            <img src="https:${day.day.condition.icon}" alt="Icon">
            <div class="temp-range">
                ${Math.round(day.day.mintemp_c)}° ... ${Math.round(day.day.maxtemp_c)}°
            </div>
        `;
        forecastContainer.appendChild(forecastItem);
    });
}

// Обробники подій
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeather(city);
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            fetchWeather(city);
        }
    }
});

// Завантаження погоди за замовчуванням при старті
window.addEventListener('DOMContentLoaded', () => {
    fetchWeather('Kyiv');
});