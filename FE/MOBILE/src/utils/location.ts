// TODO: implement
//
// Uses expo-location. The permission request is required before
// watchPositionAsync / getCurrentPositionAsync.

export const requestLocationPermission = async (): Promise<boolean> => {
    throw new Error("not implemented")
}

export const getCurrentCoordinates = async (): Promise<{ latitude: number, longitude: number } | null> => {
    throw new Error("not implemented")
}
