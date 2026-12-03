// src/store/slices/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authService from '../../services/authService';

const user = JSON.parse(localStorage.getItem('user')) || null;
const token = localStorage.getItem('token') || null;

export const login = createAsyncThunk('auth/login', async (credentials, thunkAPI) => {
    try {
        const data = await authService.login(credentials);
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({ username: data.username, role: data.role }));
        return data;
    } catch (error) {
        return thunkAPI.rejectWithValue('Login failed');
    }
});

export const register = createAsyncThunk('auth/register', async (userData, thunkAPI) => {
    try {
        const data = await authService.register(userData);
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({ username: data.username, role: data.role }));
        return data;
    } catch (error) {
        return thunkAPI.rejectWithValue('Registration failed');
    }
});

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: user,
        token: token,
        isAuthenticated: !!token,
        loading: false,
        error: null,
    },
    reducers: {
        logout: (state) => {
            authService.logout();
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.error = null;
        },
        loginSuccess: (state, action) => {
            state.user = action.payload;
            state.token = action.payload.token;
            state.isAuthenticated = true;
            state.loading = false;
            state.error = null;
        },
        loginFailure: (state, action) => {
            state.error = action.payload;
            state.loading = false;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(login.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                state.isAuthenticated = true;
                state.token = action.payload.token;
                state.user = { username: action.payload.username, role: action.payload.role };
            })
            .addCase(login.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(register.fulfilled, (state, action) => {
                state.isAuthenticated = true;
                state.token = action.payload.token;
                state.user = { username: action.payload.username, role: action.payload.role };
            });
    },
});

export const { logout, loginSuccess, loginFailure } = authSlice.actions;
export default authSlice.reducer;