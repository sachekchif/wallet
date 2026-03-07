import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { authApi } from './api/authApi';
import { statsApi } from './api/statsApi';
import { transactionsApi } from './api/transactionsApi';
import { customersApi } from './api/customersApi';
import { profileApi } from './api/profileApi';
import { configApi } from './api/configApi';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
    reducer: {
        [authApi.reducerPath]: authApi.reducer,
        [statsApi.reducerPath]: statsApi.reducer,
        [transactionsApi.reducerPath]: transactionsApi.reducer,
        [customersApi.reducerPath]: customersApi.reducer,
        [profileApi.reducerPath]: profileApi.reducer,
        [configApi.reducerPath]: configApi.reducer,
        ui: uiReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(
            authApi.middleware,
            statsApi.middleware,
            transactionsApi.middleware,
            customersApi.middleware,
            profileApi.middleware,
            configApi.middleware
        ),
});

// optional, but required for refetchOnFocus/refetchOnReconnect behaviors
// see `setupListeners` docs - takes an optional callback as the 2nd arg for customization
setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
