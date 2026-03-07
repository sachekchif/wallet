import { createSlice } from '@reduxjs/toolkit';

interface UIState {
    sessionExpiredModal: {
        open: boolean;
    };
    logoutModal: {
        open: boolean;
    };
}

const initialState: UIState = {
    sessionExpiredModal: {
        open: false,
    },
    logoutModal: {
        open: false,
    },
};

const uiSlice = createSlice({
    name: 'ui',
    initialState,
    reducers: {
        showSessionExpired: (state) => {
            state.sessionExpiredModal.open = true;
        },
        hideSessionExpired: (state) => {
            state.sessionExpiredModal.open = false;
        },
        showLogoutModal: (state) => {
            state.logoutModal.open = true;
        },
        hideLogoutModal: (state) => {
            state.logoutModal.open = false;
        },
    },
});

export const {
    showSessionExpired,
    hideSessionExpired,
    showLogoutModal,
    hideLogoutModal
} = uiSlice.actions;

export default uiSlice.reducer;
