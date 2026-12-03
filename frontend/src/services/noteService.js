// src/services/noteService.js
import api from './api';

const getNotesByBoard = async (boardId) => {
    const response = await api.get(`/notes/board/${boardId}`);
    return response.data;
};

const addNote = async (noteData) => {
    const response = await api.post('/notes', noteData);
    return response.data;
};

const moveNote = async (id, x, y, version) => {
    const response = await api.put(`/notes/${id}/move`, { x, y, version });
    return response.data;
};

const updateNoteContent = async (id, content, version) => {
    const response = await api.put(`/notes/${id}/content`, { content, version });
    return response.data;
};

const deleteNote = async (id) => {
    const response = await api.delete(`/notes/${id}`);
    return response.data;
};

const undoDelete = async (id) => {
    const response = await api.post(`/notes/${id}/undo`);
    return response.data;
};

const noteService = {
    getNotesByBoard,
    addNote,
    moveNote,
    updateNoteContent,
    deleteNote,
    undoDelete
};

export default noteService;