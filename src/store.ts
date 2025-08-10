import { configureStore } from '@reduxjs/toolkit';
import formReducer from './features/formSlice';

export const store = configureStore({
  reducer: {
    forms: formReducer,
  },
});

// Types for hooks if you use TypeScript
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
