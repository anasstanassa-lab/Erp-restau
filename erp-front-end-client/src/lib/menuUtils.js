export function itemIsAvailable(item) {
    if (typeof item.isAvailable === 'boolean') {
        return item.isAvailable;
    }
    if (typeof item.available === 'boolean') {
        return item.available;
    }
    return true;
}
