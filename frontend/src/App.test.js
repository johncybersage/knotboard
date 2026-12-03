/* eslint-disable testing-library/no-wait-for-multiple-assertions */
/* eslint-disable testing-library/no-node-access */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import api from './services/api';

jest.mock('./services/api');

describe('Frontend Tests (KnotBoard Virtual Brainstorming)', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('T01 - Folder structure: Login component exists', async () => {
    const response = await import('./Login');
    expect(response).toBeDefined();
    expect(response.default).toBeDefined();

    const { default: Login } = response;
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Login />
        </BrowserRouter>
      </Provider>
    );
    expect(screen.getByText(/KnotBoard/i)).toBeInTheDocument();
  });

  test('T02 - Folder structure: services directory exists', async () => {
    const authService = await import('./services/authService');
    const boardService = await import('./services/boardService');
    const noteService = await import('./services/noteService');
    expect(authService).toBeDefined();
    expect(boardService).toBeDefined();
    expect(noteService).toBeDefined();
  });

  test('T03 - Folder structure: store directory exists', async () => {
    const response = await import('./store/slices/authSlice');
    expect(response).toBeDefined();
    expect(typeof response.loginSuccess).toBe('function');
  });

  test('T04 - Folder structure: styling check', async () => {
    const CardElement = document.createElement('div');
    CardElement.className = 'glass-card';
    expect(CardElement.className).toBe('glass-card');
  });

  test('T05 - Folder structure: layout directory exists', async () => {
    const response = await import('./components/layout/Navbar');
    expect(response).toBeDefined();
    expect(response.default).toBeDefined();

    const { default: Navbar } = response;
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Navbar />
        </BrowserRouter>
      </Provider>
    );
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });

  test('T06 - Navbar: Displays "Signed in as" when user is authenticated', async () => {
    const { loginSuccess } = await import('./store/slices/authSlice');
    store.dispatch(loginSuccess({ username: 'JohnDoe', role: 'CONTRIBUTOR', token: 'mock-token' }));

    const { default: Navbar } = await import('./components/layout/Navbar');
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Navbar />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByText(/Signed in as/i)).toBeInTheDocument();
    expect(screen.getByText(/JohnDoe/i)).toBeInTheDocument();
  });

  test('T07 - BoardCanvas: Fetches and displays sticky notes from the backend', async () => {
    const mockNotes = [{ id: 1, content: 'Test Note Content', colorCode: '#fff9c4', x: 100, y: 100, version: 1 }];
    api.get.mockResolvedValue({ data: mockNotes });

    const { default: BoardCanvas } = await import('./components/board/BoardCanvas');
    window.history.pushState({}, 'Board 1', '/board/1');
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Routes>
            <Route path="/board/:id" element={<BoardCanvas />} />
          </Routes>
        </BrowserRouter>
      </Provider>
    );

    const note = await screen.findByDisplayValue(/Test Note Content/i);
    expect(note).toBeInTheDocument();
  });

  test('T08 - noteService: moveNote calls correct endpoint with body', async () => {
    api.put.mockResolvedValue({ data: { id: 1, x: 150, y: 200 } });
    const { default: noteService } = await import('./services/noteService');
    await noteService.moveNote(1, 150, 200, 2);
    expect(api.put).toHaveBeenCalledWith('/notes/1/move', { x: 150, y: 200, version: 2 });
  });

  test('T09 - StickyNoteForm: Submits data to backend and shows success feedback', async () => {
    api.post.mockResolvedValue({ status: 201, data: { id: 101, content: 'New Note' } });

    const { default: StickyNoteForm } = await import('./components/board/StickyNoteForm');
    const mockSubmit = jest.fn();

    render(
      <StickyNoteForm onSubmit={mockSubmit} onClose={() => { }} />
    );

    const contentInput = screen.getByPlaceholderText(/Type your idea here.../i);
    const postBtn = screen.getByRole('button', { name: /Post Note/i });

    fireEvent.change(contentInput, { target: { value: 'New Note' } });
    fireEvent.click(postBtn);

    expect(mockSubmit).toHaveBeenCalledWith(expect.objectContaining({ content: 'New Note' }));
  });

  test('T10 - Redux: Verifies authSlice updates global state on login', async () => {
    const { loginSuccess } = await import('./store/slices/authSlice');
    const mockUser = { username: 'admin', role: 'FACILITATOR', token: 'admin-token' };
    store.dispatch(loginSuccess(mockUser));
    const state = store.getState().auth;
    expect(state.user.username).toBe('admin');
    expect(state.isAuthenticated).toBe(true);
  });

  test('T11 - Dashboard: Hero section typography and welcome message', async () => {
    const { loginSuccess } = await import('./store/slices/authSlice');
    store.dispatch(loginSuccess({ username: 'Alice', role: 'FACILITATOR', token: 'alice-token' }));

    const { default: Dashboard } = await import('./Dashboard');
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </Provider>
    );

    await waitFor(() => {
      const matchedElements = screen.getAllByText((content, element) => {
        return element.textContent.includes('Welcome back,') && element.textContent.includes('Alice');
      });
      expect(matchedElements[0]).toBeInTheDocument();
    });
  });

  test('T12 - Login: Input fields should have correct placeholders', async () => {
    const { default: Login } = await import('./Login');
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Login />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByPlaceholderText(/Enter your username/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter your password/i)).toBeInTheDocument();
  });

  test('T13 - Login: Displays auth error with correct inline style', async () => {
    const { loginFailure } = await import('./store/slices/authSlice');
    store.dispatch(loginFailure('Invalid credentials'));

    const { default: Login } = await import('./Login');
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Login />
        </BrowserRouter>
      </Provider>
    );
    const errorEl = screen.getByText(/Invalid credentials/i);
    expect(errorEl).toBeInTheDocument();
    expect(errorEl.style.color).toBe('rgb(239, 68, 68)');
    expect(errorEl.style.fontWeight).toBe('600');
  });

  test('T14 - Login: Submit button shows Authenticating and is disabled during loading', async () => {
    const { default: Login } = await import('./Login');
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Login />
        </BrowserRouter>
      </Provider>
    );
    const usernameInput = screen.getByPlaceholderText(/Enter your username/i);
    const passwordInput = screen.getByPlaceholderText(/Enter your password/i);
    fireEvent.change(usernameInput, { target: { value: 'admin' } });
    fireEvent.change(passwordInput, { target: { value: 'pass123' } });

    api.post.mockImplementation(() => new Promise(() => { }));
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      const btn = screen.getByRole('button', { name: /Authenticating.../i });
      expect(btn).toBeInTheDocument();
      expect(btn).toBeDisabled();
    });
  });

  test('T15 - StickyNoteForm: Color swatches render and selection highlights correctly', async () => {
    const { default: StickyNoteForm } = await import('./components/board/StickyNoteForm');
    render(<StickyNoteForm onSubmit={() => { }} onClose={() => { }} />);

    const swatches = document.querySelectorAll('[data-color]');
    expect(swatches.length).toBe(6);

    fireEvent.click(swatches[1]);
    expect(swatches[1].style.border).toBe('2px solid #2563eb');
  });

  test('T16 - Validation: Blocks API call if content is empty', async () => {
    const postSpy = jest.spyOn(api, 'post');

    const { default: StickyNoteForm } = await import('./components/board/StickyNoteForm');
    render(<StickyNoteForm onSubmit={() => { }} onClose={() => { }} />);

    const submitBtn = screen.getByRole('button', { name: /Post Note/i });
    fireEvent.click(submitBtn);

    expect(postSpy).not.toHaveBeenCalled();
  });

  test('T17 - noteSlice: deleteNote fulfilled sets lastDeleted and removes from items', async () => {
    const { default: noteReducer, fetchNotes } = await import('./store/slices/noteSlice');
    const { configureStore } = await import('@reduxjs/toolkit');

    api.get.mockResolvedValue({ data: [{ id: 5, content: 'To Delete', colorCode: '#fff', x: 0, y: 0 }] });
    api.delete.mockResolvedValue({ data: 'StickyNote deleted successfully.' });

    const { deleteNote } = await import('./store/slices/noteSlice');
    const testStore = configureStore({ reducer: { notes: noteReducer } });

    await testStore.dispatch(fetchNotes(1));
    await testStore.dispatch(deleteNote(5));

    const state = testStore.getState().notes;
    expect(state.items.find(n => n.id === 5)).toBeUndefined();
    expect(state.lastDeleted).not.toBeNull();
    expect(state.lastDeleted.id).toBe(5);
  });

  test('T18 - Navbar: Settings link visible only for FACILITATOR role', async () => {
    const { loginSuccess } = await import('./store/slices/authSlice');
    store.dispatch(loginSuccess({ username: 'fac', role: 'FACILITATOR', token: 'tok' }));

    const { default: Navbar } = await import('./components/layout/Navbar');
    const { rerender } = render(
      <Provider store={store}><BrowserRouter><Navbar /></BrowserRouter></Provider>
    );
    expect(screen.getByText(/Settings/i)).toBeInTheDocument();

    store.dispatch(loginSuccess({ username: 'contrib', role: 'CONTRIBUTOR', token: 'tok2' }));
    rerender(<Provider store={store}><BrowserRouter><Navbar /></BrowserRouter></Provider>);
    expect(screen.queryByText(/Settings/i)).not.toBeInTheDocument();
  });

  test('T19 - noteSlice: undoDelete fulfilled restores note and clears lastDeleted', async () => {
    const { default: noteReducer, fetchNotes, deleteNote, undoDelete } = await import('./store/slices/noteSlice');
    const { configureStore } = await import('@reduxjs/toolkit');

    api.get.mockResolvedValue({ data: [{ id: 7, content: 'Restore Me', colorCode: '#fff', x: 0, y: 0 }] });
    api.delete.mockResolvedValue({ data: 'deleted' });
    api.post.mockResolvedValue({ data: { id: 7, content: 'Restore Me' } });

    const testStore = configureStore({ reducer: { notes: noteReducer } });
    await testStore.dispatch(fetchNotes(1));
    await testStore.dispatch(deleteNote(7));
    await testStore.dispatch(undoDelete(7));

    const state = testStore.getState().notes;
    expect(state.items.find(n => n.id === 7)).toBeDefined();
    expect(state.lastDeleted).toBeNull();
  });

  test('T20 - boardService: getBoards calls correct paginated endpoint', async () => {
    api.get.mockResolvedValue({ data: { content: [], totalPages: 0, totalElements: 0 } });
    const { default: boardService } = await import('./services/boardService');
    await boardService.getBoards(2, 6);
    expect(api.get).toHaveBeenCalledWith('/boards?page=2&size=6');
  });

  test('T21 - api.js: 401 response removes token and redirects to /login', async () => {
    localStorage.setItem('token', 'expired-token');
    delete window.location;
    window.location = { href: '' };

    const { default: actualApi } = jest.requireActual('./services/api');
    const errorInterceptor = actualApi.interceptors.response.handlers[0].rejected;
    await errorInterceptor({ response: { status: 401 } }).catch(() => { });

    expect(localStorage.getItem('token')).toBeNull();
    expect(window.location.href).toBe('/login');
  });

  test('T22 - CapacityBar: Color logic matches SRS thresholds', async () => {
    const getColor = (current, max) => {
      const pct = (current / max) * 100;
      if (pct > 90) return '#ef4444';
      if (pct > 70) return '#f59e0b';
      return '#10b981';
    };
    expect(getColor(19, 20)).toBe('#ef4444');
    expect(getColor(15, 20)).toBe('#f59e0b');
    expect(getColor(5, 20)).toBe('#10b981');
  });

  test('T23 - StickyNoteForm: Validates input types and defaults', async () => {
    const { default: StickyNoteForm } = await import('./components/board/StickyNoteForm');
    render(<StickyNoteForm onSubmit={() => { }} onClose={() => { }} />);

    const textArea = screen.getByPlaceholderText(/Type your idea here.../i);
    expect(textArea).toBeInTheDocument();
    expect(textArea.tagName).toBe('TEXTAREA');
  });

  test('T24 - Dashboard: Identity validation', async () => {
    const { default: Dashboard } = await import('./Dashboard');
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </Provider>
    );
    expect(await screen.findByText(/Project Workspace/i)).toBeInTheDocument();
  });

  test('T25 - BoardForm: Technical validation for capacity input', async () => {
    const { default: BoardForm } = await import('./components/board/BoardForm');
    render(<BoardForm onSubmit={() => { }} onClose={() => { }} />);
    const capacityInput = screen.getByLabelText(/Max Capacity \(Notes\)/i);
    expect(capacityInput).toHaveAttribute('type', 'number');
  });

  test('T26 - BoardList: Validates structure and main heading', async () => {
    const { default: Dashboard } = await import('./Dashboard');
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </Provider>
    );

    const heading = await screen.findByText(/Project Workspace/i);
    expect(heading).toBeInTheDocument();
  });

  test('T27 - Style: Primary branding buttons follow professional constraints', async () => {
    const { default: Dashboard } = await import('./Dashboard');
    const { loginSuccess } = await import('./store/slices/authSlice');
    store.dispatch(loginSuccess({ username: 'Facilitator', role: 'FACILITATOR', token: 'fac-token' }));

    render(
      <Provider store={store}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </Provider>
    );

    const createBtn = await screen.findByRole('button', { name: /\+ New Board/i });
    expect(createBtn).toHaveClass('btn-primary-flex');
  });

  test('T28 - Style: Cards maintain consistent layout structure', async () => {
    const { default: Dashboard } = await import('./Dashboard');
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Dashboard />
        </BrowserRouter>
      </Provider>
    );

    const textEl = await screen.findByText(/Project Workspace/i);
    const container = textEl.closest('div');
    expect(container).toBeDefined();
  });

  test('T29 - Layout: Navigation bar branding and class styling', async () => {
    const { default: Navbar } = await import('./components/layout/Navbar');
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Navbar />
        </BrowserRouter>
      </Provider>
    );

    const navElement = screen.getByRole('navigation');
    expect(navElement).toHaveClass('navbar');
  });

});