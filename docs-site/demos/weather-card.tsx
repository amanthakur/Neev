"use client";

import { WeatherCard } from "@amanthakur/neev";

export default function WeatherCardDemo() {
  return (
    <WeatherCard
      location="Jaipur"
      updated="Example forecast, not live data"
      now={{ temp: 24, kind: "sun", feelsLike: 25 }}
      high={27}
      low={11}
      details={[
        { label: "Wind", value: "9 km/h", icon: "wind" },
        { label: "Humidity", value: "38%", icon: "droplet" },
      ]}
      hourly={[
        { time: "Now", temp: 24, kind: "sun" },
        { time: "3 pm", temp: 26, kind: "sun" },
        { time: "5 pm", temp: 24, kind: "cloud-sun" },
        { time: "7 pm", temp: 19, kind: "cloud", rain: 10 },
      ]}
      daily={[
        { day: "Today", high: 27, low: 11, kind: "sun" },
        { day: "Sat", high: 26, low: 12, kind: "cloud-sun" },
        { day: "Sun", high: 23, low: 13, kind: "cloud-rain" },
      ]}
    />
  );
}
