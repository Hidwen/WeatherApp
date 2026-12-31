var input = document.getElementById("cityInput");
var button = document.getElementById("searchBtn");

button.addEventListener("click", getWeather);

async function getWeather() {
    var city = input.value;
    var url = "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" + city;
    var res = await fetch(url);
    var data = await res.json();
   
    var place = data.results[0];
    var weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=" + place.latitude + "&longtitude=" + place.longtitude + "&current=temperature_2m";
    var weatherRes = await fetch(weatherUrl);
    var weatherData = await weatherRes.json();
    document.getElementById("message").textContent = weatherData.temperature_2m;
}

