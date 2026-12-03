// src/store/index.js
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import boardReducer from './slices/boardSlice';
import noteReducer from './slices/noteSlice';
export const store = configureStore({
    reducer: {
        auth: authReducer,
        boards: boardReducer,
        notes: noteReducer,
    },
});

export default store;