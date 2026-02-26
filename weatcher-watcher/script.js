const API_KEY = "b09e2598a88e900d27c3f0ade1cbbf64";
const BASE_URL = "https://api.openweathermap.org/data/2.5/";

let currentUnit = "metric";

// DOM
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const unitToggle = document.getElementById("unitToggle");
const themeToggle = document.getElementById("themeToggle");

const weatherContainer = document.getElementById("weatherContainer");
const loader = document.getElementById("loader");

const cityName = document.getElementById("cityName");
const dateTime = document.getElementById("dateTime");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const weatherIcon = document.getElementById("weatherIcon");
const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");
const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");
const forecastContainer = document.getElementById("forecastContainer");
const recentSearches = document.getElementById("recentSearches");

// ---------------- FETCH WEATHER ----------------
async function fetchWeather(city) {
  try {
    showLoader();

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=${currentUnit}&appid=${API_KEY}`
    );

    if (!response.ok) {
      throw new Error("City not found or API error");
    }

    const data = await response.json();
    console.log("Weather Data:", data); // Debug

    updateCurrentWeather(data);
    saveRecent(city);
    await fetchForecast(data.coord.lat, data.coord.lon);

  } catch (error) {
    console.error(error);
    alert(error.message);
  } finally {
    hideLoader();
  }
}

async function fetchForecast(lat, lon) {
  const res = await fetch(`${BASE_URL}forecast?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${API_KEY}`);
  const data = await res.json();

  forecastContainer.innerHTML = "";
  const daily = data.list.filter(item => item.dt_txt.includes("12:00:00"));

  daily.forEach(day => {
    const col = document.createElement("div");
col.className = "col";

col.innerHTML = `
  <div class="forecast-card">
    <p>${new Date(day.dt_txt).toLocaleDateString('en-US',{weekday:'short'})}</p>
    <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
    <p>${Math.round(day.main.temp_min)}° / ${Math.round(day.main.temp_max)}°</p>
  </div>
`;

forecastContainer.appendChild(col);
  });
}

// ---------------- UPDATE UI ----------------
function updateCurrentWeather(data) {
  weatherContainer.classList.remove("hidden");

  cityName.textContent = `${data.name}, ${data.sys.country}`;
  dateTime.textContent = new Date().toLocaleString();
  temperature.textContent = Math.round(data.main.temp) + "°";
  description.textContent = data.weather[0].description;
  weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  feelsLike.textContent = Math.round(data.main.feels_like) + "°";
  humidity.textContent = data.main.humidity + "%";
  wind.textContent = data.wind.speed + (currentUnit === "metric" ? " m/s" : " mph");
  pressure.textContent = data.main.pressure + " hPa";

  sunrise.textContent = new Date(data.sys.sunrise * 1000).toLocaleTimeString();
  sunset.textContent = new Date(data.sys.sunset * 1000).toLocaleTimeString();

  //NEW LINE
  changeBackground(data.weather[0].main);
}

// ---------------- UTILITIES ----------------
function showLoader(){ loader.classList.remove("hidden"); }
function hideLoader(){ loader.classList.add("hidden"); }

function changeBackground(condition) {
  // Remove previous weather classes
  document.body.classList.remove(
    "weather-clear",
    "weather-rain",
    "weather-cloud",
    "weather-snow"
  );

  if (condition.includes("Rain")) {
    document.body.classList.add("weather-rain");
  } 
  else if (condition.includes("Cloud")) {
    document.body.classList.add("weather-cloud");
  } 
  else if (condition.includes("Clear")) {
    document.body.classList.add("weather-clear");
  } 
  else if (condition.includes("Snow")) {
    document.body.classList.add("weather-snow");
  }
}

function saveRecent(city){
  let searches = JSON.parse(localStorage.getItem("recent")) || [];
  if(!searches.includes(city)){
    searches.push(city);
    localStorage.setItem("recent", JSON.stringify(searches));
  }
  renderRecent();
}

function renderRecent(){
  let searches = JSON.parse(localStorage.getItem("recent")) || [];

  recentSearches.innerHTML = searches.map(city =>
    `<span onclick="fetchWeather('${city}')">${city}</span>`
  ).join("");
}

// ---------------- EVENTS ----------------
searchBtn.addEventListener("click", () => fetchWeather(cityInput.value));
locationBtn.addEventListener("click", () => {
  navigator.geolocation.getCurrentPosition(async pos => {
    const { latitude, longitude } = pos.coords;
    const res = await fetch(`${BASE_URL}weather?lat=${latitude}&lon=${longitude}&units=${currentUnit}&appid=${API_KEY}`);
    const data = await res.json();
    updateCurrentWeather(data);
    fetchForecast(latitude, longitude);
  });
});

unitToggle.addEventListener("click", () => {
  currentUnit = currentUnit === "metric" ? "imperial" : "metric";
  unitToggle.textContent = currentUnit === "metric" ? "°C" : "°F";
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark"));
});

// Load theme
if(localStorage.getItem("theme") === "true"){
  document.body.classList.add("dark");
}

renderRecent();