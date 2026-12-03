// src/store/slices/boardSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import boardService from '../../services/boardService';

export const fetchBoards = createAsyncThunk('boards/fetchBoards', async ({ page, size }) => {
    return await boardService.getBoards(page, size);
});

export const fetchBoardById = createAsyncThunk('boards/fetchBoardById', async (id) => {
    return await boardService.getBoardById(id);
});

export const createBoard = createAsyncThunk('boards/createBoard', async (boardData) => {
    return await boardService.createBoard(boardData);
});

export const fetchBoardInsights = createAsyncThunk('boards/fetchBoardInsights', async (id) => {
    const data = await boardService.getBoardInsights(id);
    return { id, data };
});

export const fetchWorkspaceStats = createAsyncThunk('boards/fetchWorkspaceStats', async () => {
    return await boardService.getWorkspaceStats();
});

export const inviteMember = createAsyncThunk('boards/inviteMember', async ({ boardId, userId }) => {
    await boardService.inviteMember(boardId, userId);
    return { boardId, userId };
});

const boardSlice = createSlice({
    name: 'boards',
    initialState: {
        items: [],
        activeBoard: null,
        insights: {},
        workspaceStats: { totalNotes: 0, activeNotes: 0 },
        loading: false,
        error: null,
        totalPages: 0,
        totalElements: 0,
    },
    reducers: {
        clearActiveBoard: (state) => {
            state.activeBoard = null;
            state.insights = {};
        },
        clearBoards: (state) => {
            state.items = [];
            state.workspaceStats = { totalNotes: 0, activeNotes: 0 };
            state.activeBoard = null;
            state.totalElements = 0;
            state.error = null;
        }
    },
    
    extraReducers: (builder) => {
        builder
            .addCase(fetchBoards.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchBoards.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.content;
                state.totalPages = action.payload.totalPages;
                state.totalElements = action.payload.totalElements;
            })
            .addCase(fetchBoards.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message;
            })
            .addCase(fetchBoardById.fulfilled, (state, action) => {
                state.activeBoard = action.payload;
            })
            .addCase(createBoard.fulfilled, (state, action) => {
                state.items.unshift(action.payload);
                state.totalElements += 1;
            })
            .addCase(fetchBoardInsights.fulfilled, (state, action) => {
                state.insights[action.payload.id] = action.payload.data;
            })
            .addCase(fetchWorkspaceStats.fulfilled, (state, action) => {
                state.workspaceStats = action.payload;
            });
    },
});

export const { clearActiveBoard, clearBoards } = boardSlice.actions;
export default boardSlice.reducer;