// Твій API-ключ
const API_KEY = '81e24c2d620440e4bf7153242263005'; 

// Елементи DOM для погоди
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const weatherResult = document.getElementById('weather-result');
const errorMessage = document.getElementById('error-message');
const currentWeatherContainer = document.getElementById('current-weather');
const forecastContainer = document.getElementById('forecast');

// Елементи DOM для налаштувань та теми
const settingsBtn = document.getElementById('settings-btn');       
const settingsModal = document.getElementById('settings-modal');   
const closeSettingsBtn = document.getElementById('close-settings-btn'); 
const themeToggle = document.getElementById('theme-toggle');       

let videoTimeout; // Змінна для таймера відео

// Функція форматування дати
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('uk-UA', { weekday: 'short', day: 'numeric', month: 'short' });
}

// Функція керування погодними відео
function playWeatherAnimation(videoId, durationSeconds) {
    clearTimeout(videoTimeout);

    // Ховаємо та зупиняємо абсолютно всі відео
    const allVideoElements = document.querySelectorAll('video');
    allVideoElements.forEach(video => {
        video.pause();
        video.classList.remove('show-video');
        video.classList.add('hidden-video');
    });

    // Знаходимо потрібне відео за ID
    const activeVideo = document.getElementById(videoId);
    if (!activeVideo) return;

    // Запускаємо активне відео
    document.body.classList.add('video-active');
    activeVideo.classList.remove('hidden-video');
    
    setTimeout(() => {
        activeVideo.classList.add('show-video');
        activeVideo.play().catch(err => console.log("Автоплей заблоковано браузером:", err));
    }, 50);

    // Ставимо таймер автоматичного вимкнення відео фону
    videoTimeout = setTimeout(() => {
        stopAllAnimations();
    }, durationSeconds * 1000);
}

// Функція зупинки анімацій
function stopAllAnimations() {
    const allVideoElements = document.querySelectorAll('video');
    allVideoElements.forEach(video => {
        video.classList.remove('show-video');
    });
    document.body.classList.remove('video-active');

    setTimeout(() => {
        allVideoElements.forEach(video => {
            if (!video.classList.contains('show-video')) {
                video.pause();
                video.currentTime = 0;
                video.classList.add('hidden-video');
            }
        });
    }, 1000); 
}

// Отримання даних з сервера
async function fetchWeather(city) {
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=3&aqi=no&alerts=no&lang=uk`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Місто не знайдено');
        const data = await response.json();
        
        renderWeather(data);
        
        weatherResult.classList.remove('hidden');
        errorMessage.classList.add('hidden');
    } catch (error) {
        console.error("Помилка:", error);
        stopAllAnimations(); 
        weatherResult.classList.add('hidden');
        errorMessage.classList.remove('hidden');
    }
}

// Відображення погоди на сторінці
function renderWeather(data) {
    const location = data.location;
    const current = data.current;
    const forecastDays = data.forecast.forecastday;
    console.log("Код погоди, який прийшов від API:", current.condition.code);
    const weatherCode = current.condition.code;
    // Перевірка погоди за цифровими кодами для увімкнення правильного відео
    let targetVideoId = '';

    if (weatherCode === 1000) {
        targetVideoId = 'sunny-video'; // Ясно
    } else if (weatherCode === 1003) {
        targetVideoId = 'sunnyAndcloudy-video'; // Мінлива хмарність
    } else if (weatherCode === 1006 || weatherCode === 1009 || weatherCode === 1030 || weatherCode === 1135) {
        targetVideoId = 'cloudy-video'; // Хмарність або туман
    } else if ((weatherCode >= 1063 && weatherCode <= 1201) || (weatherCode >= 1240 && weatherCode <= 1246)) {
        targetVideoId = 'rainy-video'; // Дощ
    } else if (weatherCode === 1087 || (weatherCode >= 1273 && weatherCode <= 1282)) {
        targetVideoId = 'thunder-video'; // Гроза
    }

    // Запускаємо анімацію на 7 секунд, якщо знайшли збіг
    if (targetVideoId) {
        playWeatherAnimation(targetVideoId, 7); 
    } else {
        stopAllAnimations(); 
    }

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

// Слухачі подій для пошуку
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

// --- СЛУХАЧІ ПОДІЙ ДЛЯ ВІКНА НАЛАШТУВАНЬ ---

// 1. Відкрити вікно налаштувань (клік на шестерню)
settingsBtn.addEventListener('click', () => {
    settingsModal.classList.remove('modal-hidden');
});

// 2. Закрити вікно налаштувань (клік на хрестик)
closeSettingsBtn.addEventListener('click', () => {
    settingsModal.classList.add('modal-hidden');
});

// 3. Закрити вікно, якщо клікнули на сірий фон навколо нього
settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
        settingsModal.classList.add('modal-hidden');
    }
});

// 4. Логіка перемикання теми (тумблер)
themeToggle.addEventListener('change', () => {
    if (themeToggle.checked) {
        document.body.classList.add('light-theme'); // Вмикаємо день
    } else {
        document.body.classList.remove('light-theme'); // Повертаємо ніч
    }
});