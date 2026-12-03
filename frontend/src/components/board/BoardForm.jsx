import React, { useState } from 'react';

const BoardForm = ({ onSubmit, onClose }) => {
    const [title, setTitle] = useState('');
    const [capacity, setCapacity] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ title, capacity: Number(capacity) });
    };

    return (
        <form onSubmit={handleSubmit} className="board-form">
            <label htmlFor="board-capacity">Max Capacity (Notes)</label>
            <input
                id="board-capacity"
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                required
            />
            <button type="submit">Create Board</button>
            <button type="button" onClick={onClose}>Cancel</button>
        </form>
    );
};

export default BoardForm;
