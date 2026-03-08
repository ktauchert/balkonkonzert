// Calcualtes the sunrise of location Potsdam, Germany for the current day and returns it as a Date object.
import SunCalc from "suncalc";

const LAT = 52.390569;
const LON = 13.064473;

export function getSunrise() {
  const now = new Date();
  const times = SunCalc.getTimes(now, LAT, LON);
  return times.sunrise;
}

export function getDusk() {
  const now = new Date();
  const times = SunCalc.getTimes(now, LAT, LON);
  return times.dusk;
}

export function getTomorrowSunrise() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const times = SunCalc.getTimes(tomorrow, LAT, LON);
  return times.sunrise;
}
