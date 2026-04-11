import Constants from 'expo-constants';

type Extra = {
  apiUrl?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

export const API_URL = extra.apiUrl ?? 'http://127.0.0.1:8000';
