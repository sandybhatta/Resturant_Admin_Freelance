import { configureStore } from '@reduxjs/toolkit';

export const store = configureStore({
  reducer: {
    // Placeholder to silence "valid reducer" warning until we add real slices
    auth: (state = {}, action) => state, 
  },
});
