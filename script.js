var input = document.getElementById("cityInput");
var button = document.getElementById("searchBtn");
var message = document.getElementById("message");
var locationBtn = document.getElementById("locationBtn");
var selectBtn = document.getElementById("selectBtn");
var chosen = null;


var map = L.map("map").setView([20, 0], 2);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);
var marker;

button.addEventListener("click", getWeather);
var result = document.getElementById("result");  
input.addEventListener("keydown", function(e){
    if (e.key === "Enter") getWeather();
})

locationBtn.addEventListener("click", function(){
    message.textContent = "Getting your Location..";
    navigator.geolocation.getCurrentPosition(function(position){
        var lat = position.coords.latitude;
        var lon = position.coords.longitude;
        moveMarker(lat,lon);
        showWeather(lat,lon), "Your Location";
    }, function(error){
        console.log(error);

        message.textContent = "Could not get your location." + error.message;
        }, {timeout: 10000});

    });

map.on("click", function(e){
    chosen = e.latlng.wrap();
    if (marker) map.removeLayer(marker);
    marker = L.circleMarker(chosen, {radius: 8, color: "red"}).addTo(map);
});

selectBtn.addEventListener("click", function(e){
    if (!marker){
        message.textContent = "Please select a place on the map first.";
        message.scrollIntoView();
        return;
    }
    showWeather(chosen.lat, chosen.lng, chosen.lat.toFixed(2) + "," + chosen.lng.toFixed(2));
});

function moveMarker(lat,lon){
    if (marker) map.removeLayer(marker);
    marker = L.circleMarker([lat,lon], {radius: 8, color: "red"}).addTo(map);
    map.setView([lat, lon], 8)
    chosen = null;
}

async function getWeather() {
    var city = input.value.trim();

    if (city === ""){  
        message.textContent = "Please enter a city name.";
        return;
    } 
    result.style.display = "none";
    message.textContent = "Loading....";
    try {
        var url = "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" + encodeURIComponent(city);
        var res = await fetch(url);
        var data = await res.json();

        if (!data.results) {
            message.textContent = "City not found. Check the spelling or try another city.";
            return;
        }
        var place = data.results[0];
        var weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=" + place.latitude + "&longitude=" + place.longitude + "&current=temperature_2m,wind_speed_10m,relative_humidity_2m,weather_code";
        var weatherRes = await fetch(weatherUrl);
        var weatherData = await weatherRes.json();
        var now = weatherData.current;
        document.getElementById("placeName").textContent = place.name;
        document.getElementById("temp").textContent = now.temperature_2m + " °C";
        document.getElementById("sky").textContent = getSky(now.weather_code);
        document.getElementById("wind").textContent = "wind: " + now.wind_speed_10m + "km/h";
        document.getElementById("humidity").textContent = "humidity: " + now.relative_humidity + "%";
        message.textContent = "";
        result.style.display = "block";
    } catch (error) {
        console.log(error);
        message.textContent = "Something went wrong.";
    }
}

async function showWeather(lat, lon, name){
    result.style.display = "none";
    message.textContent = "Loading....";
    try{
        var weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&current=temperature_2m,wind_speed_10m,relative_humidity_2m,weather_code";
        var res = await fetch(weatherUrl);
        var data = await res.json();
        var now = data.current;

        document.getElementById("placeName").textContent = name;
        document.getElementById("temp").textContent = now.temperature_2m + " °C";
        document.getElementById("sky").textContent = getSky(now.weather_code);
        document.getElementById("wind").textContent = "wind: " + now.wind_speed_10m + "km/h";
        document.getElementById("humidity").textContent = "humidity: " + now.relative_humidity + "%";
        message.textContent = "";
        result.style.display = "block";
        result.scrollIntoView();
    } catch (error) {
        console.log(error);
        message.textContent = "Something went wrong.";
    }
}

function getSky(code) {
    if (code === 0) return "Clear sky";
    if (code <= 3) return "Cloudy";
    if (code <= 48) return "Foggy";
    if (code <= 67) return "Rainy";
    if (code <= 77) return "Snowy";
    if (code <= 82) return "Rain Showers";
    if (code <= 86) return "Snow Showers";
    return "Thunderstorm";
}

