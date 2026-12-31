var input = document.getElementById("cityInput");
var button = document.getElementById("searchBtn");
var message = document.getElementById("message");

button.addEventListener("click", getWeather);

async function getWeather() {
    var city = input.value.trim();

    if (city === ""){
        message.textContent = "Please enter a city name.";
        return;
    }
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
        var weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=" + place.latitude + "&longitude=" + place.longitude + "&current=temperature_2m";
        var weatherRes = await fetch(weatherUrl);
        var weatherData = await weatherRes.json();
        message.textContent = place.name + ": "+ weatherData.current.temperature_2m + " °C";
    } catch (error) {
        console.log(error);
        message.textContent = "Something went wrong.";
    }
}

