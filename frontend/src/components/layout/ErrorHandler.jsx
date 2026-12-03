// src/components/layout/ErrorHandler.jsx
import React from 'react';

class ErrorHandler extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ textAlign: 'center', marginTop: '100px', padding: '20px' }}>
                    <h2>Something went wrong.</h2>
                    <p style={{ marginBottom: '20px' }}>The workspace encountered an unexpected error.</p>
                    <button 
                        className="btn-primary" 
                        onClick={() => window.location.reload()}
                        style={{ padding: '10px 20px', cursor: 'pointer' }}
                    >
                        Reload Page
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorHandler;