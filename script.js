
// พิกัดโดยประมาณของทั้ง 18 อำเภอ
const districts = {
    "เมืองกาฬสินธุ์": { lat: 16.4322, lon: 103.5061 },
    "นามน": { lat: 16.5761, lon: 103.7872 },
    "กมลาไสย": { lat: 16.3389, lon: 103.5758 },
    "ร่องคำ": { lat: 16.2694, lon: 103.7467 },
    "กุฉินารายณ์": { lat: 16.5414, lon: 104.0506 },
    "เขาวง": { lat: 16.7000, lon: 104.0900 },
    "ยางตลาด": { lat: 16.3992, lon: 103.3675 },
    "ห้วยเม็ก": { lat: 16.5897, lon: 103.2358 },
    "สหัสขันธ์": { lat: 16.7100, lon: 103.5200 },
    "คำม่วง": { lat: 16.9250, lon: 103.6350 },
    "ท่าคันโท": { lat: 16.9417, lon: 103.2500 },
    "หนองกุงศรี": { lat: 16.6500, lon: 103.3000 },
    "สมเด็จ": { lat: 16.7000, lon: 103.7500 },
    "ห้วยผึ้ง": { lat: 16.6500, lon: 103.9000 },
    "สามชัย": { lat: 16.8630, lon: 103.5420 },
    "นาคู": { lat: 16.7650, lon: 104.0250 },
    "ดอนจาน": { lat: 16.4580, lon: 103.6950 },
    "ฆ้องชัย": { lat: 16.2600, lon: 103.4500 }
};

const districtSelect = document.getElementById("district");
const refreshButton = document.getElementById("refresh-btn");


// แปลงรหัสสภาพอากาศเป็นภาษาไทย
function getWeatherInfo(code, isDay) {

    if (code === 0) {
        return {
            icon: isDay ? "☀️" : "🌙",
            text: "ท้องฟ้าแจ่มใส"
        };
    }

    if (code === 1 || code === 2) {
        return { icon: "🌤️", text: "มีเมฆบางส่วน" };
    }

    if (code === 3) {
        return { icon: "☁️", text: "มีเมฆมาก" };
    }

    if ([45, 48].includes(code)) {
        return { icon: "🌫️", text: "มีหมอก" };
    }

    if ([51, 53, 55, 56, 57].includes(code)) {
        return { icon: "🌦️", text: "ฝนตกปรอย ๆ" };
    }

    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return { icon: "🌧️", text: "มีฝนตก" };
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return { icon: "❄️", text: "มีหิมะตก" };
    }

    if ([95, 96, 99].includes(code)) {
        return { icon: "⛈️", text: "ฝนฟ้าคะนอง" };
    }

    return { icon: "🌡️", text: "ไม่ทราบสภาพอากาศ" };
}


// ดึงข้อมูลจาก Open-Meteo API
async function getWeather() {

    const district = districtSelect.value;
    const { lat, lon } = districts[district];

    const url =
        `https://api.open-meteo.com/v1/forecast` +
        `?latitude=${lat}` +
        `&longitude=${lon}` +
        `&current=temperature_2m,relative_humidity_2m,` +
        `apparent_temperature,weather_code,wind_speed_10m,` +
        `precipitation,is_day` +
        `&timezone=Asia%2FBangkok`;

    refreshButton.disabled = true;
    districtSelect.disabled = true;

    document.getElementById("location").textContent =
        `อำเภอ${district}`;

    document.getElementById("description").textContent =
        "กำลังโหลดข้อมูล...";

    document.getElementById("updated-time").textContent = "";

    document.getElementById("temperature").textContent = "--°C";
    document.getElementById("humidity").textContent = "--%";
    document.getElementById("wind").textContent = "-- km/h";
    document.getElementById("feels-like").textContent = "--°C";
    document.getElementById("rain").textContent = "-- mm";
    document.getElementById("weather-icon").textContent = "⏳";

    try {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("ไม่สามารถดึงข้อมูลได้");
        }

        const data = await response.json();
        const weather = data.current;

        const info = getWeatherInfo(
            weather.weather_code,
            weather.is_day
        );

        document.getElementById("temperature").textContent =
            `${weather.temperature_2m}°C`;

        document.getElementById("humidity").textContent =
            `${weather.relative_humidity_2m}%`;

        document.getElementById("wind").textContent =
            `${weather.wind_speed_10m} km/h`;

        document.getElementById("feels-like").textContent =
            `${weather.apparent_temperature}°C`;

        document.getElementById("rain").textContent =
            `${weather.precipitation} mm`;

        document.getElementById("weather-icon").textContent =
            info.icon;

        document.getElementById("description").textContent =
            info.text;

        document.getElementById("updated-time").textContent =
            "เวลาข้อมูล: " + new Date(
                weather.time + "+07:00"
            ).toLocaleString("th-TH", {
                timeZone: "Asia/Bangkok"
            });

    } catch (error) {

        document.getElementById("weather-icon").textContent = "⚠️";

        document.getElementById("description").textContent =
            "ไม่สามารถโหลดข้อมูลสภาพอากาศได้";

        console.error(error);

    } finally {

        refreshButton.disabled = false;
        districtSelect.disabled = false;

    }
}


// เปลี่ยนอำเภอแล้วโหลดข้อมูลใหม่
districtSelect.addEventListener("change", getWeather);


// ปุ่มอัปเดตข้อมูล
refreshButton.addEventListener("click", getWeather);


// โหลดข้อมูลเมื่อเปิดเว็บไซต์
getWeather();


// อัปเดตข้อมูลอัตโนมัติทุก 5 นาที
setInterval(() => {
    if (!refreshButton.disabled) {
        getWeather();
    }
}, 300000);
