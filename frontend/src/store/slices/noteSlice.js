// src/store/slices/noteSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import noteService from '../../services/noteService';

export const fetchNotes = createAsyncThunk('notes/fetchNotes', async (boardId) => {
    return await noteService.getNotesByBoard(boardId);
});

export const addNote = createAsyncThunk('notes/addNote', async (noteData, { rejectWithValue }) => {
    try {
        return await noteService.addNote(noteData);
    } catch (err) {
        return rejectWithValue("Failed to add note: Board capacity reached.");
    }
});

export const moveNote = createAsyncThunk('notes/moveNote', async ({ id, x, y, version }, { rejectWithValue }) => {
    try {
        return await noteService.moveNote(id, x, y, version);
    } catch (err) {
        if (err.response && err.response.status === 409) {
            return rejectWithValue("Sync conflict: Someone else moved this note.");
        }
        return rejectWithValue(err.message);
    }
});

export const updateNoteContent = createAsyncThunk('notes/updateNoteContent', async ({ id, content, version }) => {
    return await noteService.updateNoteContent(id, content, version);
});

export const deleteNote = createAsyncThunk('notes/deleteNote', async (id, { rejectWithValue }) => {
    try {
        await noteService.deleteNote(id);
        return id;
    } catch (err) {
        return rejectWithValue("Failed to delete note.");
    }
});

export const undoDelete = createAsyncThunk('notes/undoDelete', async (id, { rejectWithValue }) => {
    try {
        await noteService.undoDelete(id);
        return id;
    } catch (err) {
        return rejectWithValue("Undo failed: Capacity might be full again.");
    }
});

const noteSlice = createSlice({
    name: 'notes',
    initialState: {
        items: [],
        loading: false,
        error: null,
        lastDeleted: null,
    },
    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchNotes.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchNotes.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(addNote.fulfilled, (state, action) => {
                state.items.push(action.payload);
            })
            .addCase(addNote.rejected, (state, action) => {
                state.error = action.payload;
            })
            .addCase(moveNote.fulfilled, (state, action) => {
                const index = state.items.findIndex(n => n.id === action.payload.id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            })
            .addCase(moveNote.rejected, (state, action) => {
                state.error = action.payload;
            })
            .addCase(updateNoteContent.fulfilled, (state, action) => {
                const index = state.items.findIndex(n => n.id === action.payload.id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            })
            .addCase(deleteNote.fulfilled, (state, action) => {
                state.lastDeleted = state.items.find(n => n.id === action.payload);
                state.items = state.items.filter(n => n.id !== action.payload);
            })
            .addCase(deleteNote.rejected, (state, action) => {
                state.error = action.payload;
            })
            .addCase(undoDelete.fulfilled, (state, action) => {
                if (state.lastDeleted && state.lastDeleted.id === action.payload) {
                    state.items.push(state.lastDeleted);
                    state.lastDeleted = null;
                }
            })
            .addCase(undoDelete.rejected, (state, action) => {
                state.error = action.payload;
            });
    },
});

export const { clearError } = noteSlice.actions;
export default noteSlice.reducer;