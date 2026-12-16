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
