import AsyncStorage from '@react-native-async-storage/async-storage';

// Set once the first-launch welcome slides have been seen (or skipped).
export const WELCOME_SEEN_KEY = 'Welcome Seen';

export const saveString = async (key, value) => {
    try {
        await AsyncStorage.setItem(key, value);
        return true;
    } catch (error) {
        console.log(error);
        return false;
    }
};

export const save = async (key, value) =>
    saveString(key, JSON.stringify(value));

export const get = async key => {
    try {
        const itemString = await AsyncStorage.getItem(key);
        if (itemString) {
            return JSON.parse(itemString);
        } else {
            return null;
        }
    } catch (error) {
        console.log(error);
    }
}
export const remove = async (key) => {
    try {
        await AsyncStorage.removeItem(key);

    } catch (error) {
        console.log(error);
    }
}