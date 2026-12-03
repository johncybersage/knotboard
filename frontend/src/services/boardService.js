// src/services/boardService.js
import api from './api';

const createBoard = async (boardData) => {
    const response = await api.post('/boards', boardData);
    return response.data;
};

const getBoards = async (page = 0, size = 10) => {
    const response = await api.get(`/boards?page=${page}&size=${size}`);
    return response.data;
};

const getBoardById = async (id) => {
    const response = await api.get(`/boards/${id}`);
    return response.data;
};

const updateSettings = async (id, maxCapacity, status) => {
    const params = new URLSearchParams();
    if (maxCapacity !== undefined && maxCapacity !== null) {
        params.append('maxCapacity', maxCapacity);
    }
    if (status) {
        params.append('status', status);
    }
    
    const response = await api.put(`/boards/${id}/settings?${params.toString()}`);
    return response.data;
};

const deleteBoard = async (id) => {
    const response = await api.delete(`/boards/${id}`);
    return response.data;
};

const getBoardInsights = async (id) => {
    const response = await api.get(`/insights/board/${id}`);
    return response.data;
};

const getWorkspaceStats = async () => {
    const response = await api.get('/insights/workspace/stats');
    return response.data;
};

const inviteMember = async (boardId, userId) => {
    const response = await api.post(`/members/invite?boardId=${boardId}&userId=${userId}`);
    return response.data;
};

const boardService = {
    createBoard,
    getBoards,
    getBoardById,
    updateSettings,
    deleteBoard,
    getBoardInsights,
    getWorkspaceStats,
    inviteMember
};

export default boardService;
