export async function hasLocationPermission() {
  try {
    const permission = await navigator.permissions?.query({ name: "geolocation" });
    return permission?.state === "granted";
  } catch {
    // Some browsers support location but can't query its permission.
    return false;
  }
}

export async function getLocation() {
  if (!navigator.geolocation) {
    throw new Error("Your browser can't share location. Search for a place instead.");
  }

  try {
    const { coords } = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 });
    });
    return { latitude: coords.latitude, longitude: coords.longitude };
  } catch (error) {
    if (error.code === 1) {
      throw new Error("Location is blocked. Allow it in your browser's site settings, or search for a place instead.");
    }
    throw new Error("Couldn't find your location. Try again or search for a place.");
  }
}

// BigDataCloud's keyless endpoint is for browser geolocation only.
export async function locationName({ latitude, longitude }) {
  const params = new URLSearchParams({
    latitude: latitude.toFixed(3), longitude: longitude.toFixed(3), localityLanguage: "en",
  });
  try {
    const response = await fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?" + params,
      { signal: AbortSignal.timeout(4000) });
    if (response.ok) {
      const data = await response.json();
      const name = data.city || data.locality;
      if (name) return { name, region: data.principalSubdivision, country: data.countryName };
    }
  } catch {
    // Weather still works when the name lookup is unavailable.
  }
  return { name: "My location" };
}
