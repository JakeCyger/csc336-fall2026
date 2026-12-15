export function formatTime(seconds) { // turn seconds into m:ss
    let mins = Math.floor(seconds / 60);
    let secs = Math.floor(seconds % 60);
    if (secs < 10) { // add a 0 so 5 seconds shows as 0:05
        secs = "0" + secs;
    }
    return mins + ":" + secs;
}

export function parseTime(text) { // turn m:ss (or just seconds) back into seconds
    let parts = text.trim().split(":");
    if (parts.length == 2) {
        return Number(parts[0]) * 60 + Number(parts[1]);
    }
    return Number(parts[0]);
}
