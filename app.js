const requestButton = document.getElementById("requestButton");
const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const permission = document.getElementById("permission");
const permissionLabel = document.getElementById("permissionLabel");
const latest = document.getElementById("latest");
const historyList = document.getElementById("history");
const latestSection = document.getElementById("latestSection");
const supportHint = document.getElementById("supportHint");

let watchId = null;

function formatCoordinate(value, label) {
  return `<strong>${label}</strong> ${value.toFixed(5)}`;
}

function formatAltitude(altitude) {
  if (altitude == null) return "Not provided";
  return `${altitude.toFixed(1)} m`;
}

function formatAccuracy(accuracy) {
  return `${Math.round(accuracy)} m radius`;
}

function setPermissionState(state, label) {
  permission.dataset.state = state;
  permissionLabel.textContent = label;
}

function updateButtons({ canStart, canStop }) {
  startButton.disabled = !canStart;
  stopButton.disabled = !canStop;
}

function renderLatest(position) {
  const { latitude, longitude, accuracy, altitude } = position.coords;
  const timestamp = new Date(position.timestamp).toLocaleTimeString();

  latest.innerHTML = `
    <p>${formatCoordinate(latitude, "Latitude")}</p>
    <p>${formatCoordinate(longitude, "Longitude")}</p>
    <p><strong>Accuracy</strong> ${formatAccuracy(accuracy)}</p>
    <p><strong>Altitude</strong> ${formatAltitude(altitude)}</p>
    <p><strong>Captured</strong> ${timestamp}</p>
  `;

  latestSection.scrollIntoView({ behavior: "smooth", block: "center" });
}

function appendHistory(position) {
  const listItem = document.createElement("li");
  const { latitude, longitude, accuracy } = position.coords;
  const stamp = new Date(position.timestamp).toLocaleTimeString();
  listItem.innerHTML = `
    <div>${formatCoordinate(latitude, "Latitude")}</div>
    <div>${formatCoordinate(longitude, "Longitude")}</div>
    <div><strong>Accuracy</strong> ${formatAccuracy(accuracy)}</div>
    <div><strong>Captured</strong> ${stamp}</div>
  `;
  historyList.prepend(listItem);
}

function handlePosition(position) {
  renderLatest(position);
  appendHistory(position);
}

function handleError(error) {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      setPermissionState("denied", "Location permission denied");
      updateButtons({ canStart: false, canStop: false });
      break;
    case error.POSITION_UNAVAILABLE:
      latest.innerHTML = `<p class="error">Location unavailable. Check your connection.</p>`;
      break;
    case error.TIMEOUT:
      latest.innerHTML = `<p class="error">Location request timed out. Try again.</p>`;
      break;
    default:
      latest.innerHTML = `<p class="error">${error.message}</p>`;
  }
}

async function checkPermissionStatus() {
  if (!navigator.permissions) {
    supportHint.textContent = "Permissions API unavailable. Use the buttons below.";
    return { state: "prompt" };
  }

  try {
    const status = await navigator.permissions.query({ name: "geolocation" });
    setPermissionState(status.state, `Permission ${status.state}`);

    status.addEventListener("change", () => {
      setPermissionState(status.state, `Permission ${status.state}`);
      updateButtons({ canStart: status.state === "granted", canStop: false });
    });

    updateButtons({ canStart: status.state === "granted", canStop: false });
    return status;
  } catch (error) {
    supportHint.textContent = "Could not determine permission status.";
    return { state: "prompt" };
  }
}

function requestPermission() {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      setPermissionState("granted", "Permission granted");
      updateButtons({ canStart: true, canStop: false });
      renderLatest(position);
      appendHistory(position);
    },
    (error) => {
      handleError(error);
    }
  );
}

function startTracking() {
  if (!navigator.geolocation) {
    latest.innerHTML = `<p class="error">Geolocation unsupported in this browser.</p>`;
    return;
  }

  if (watchId != null) return;

  watchId = navigator.geolocation.watchPosition(handlePosition, handleError, {
    enableHighAccuracy: true,
    maximumAge: 5000,
    timeout: 15000,
  });

  updateButtons({ canStart: false, canStop: true });
}

function stopTracking() {
  if (watchId == null) return;
  navigator.geolocation.clearWatch(watchId);
  watchId = null;
  updateButtons({ canStart: true, canStop: false });
}

if (!("geolocation" in navigator)) {
  supportHint.textContent = "Geolocation is not supported by this browser.";
  updateButtons({ canStart: false, canStop: false });
  requestButton.disabled = true;
  return;
}

requestButton.addEventListener("click", requestPermission);
startButton.addEventListener("click", startTracking);
stopButton.addEventListener("click", stopTracking);

checkPermissionStatus();
