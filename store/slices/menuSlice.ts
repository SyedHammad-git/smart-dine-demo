import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type RestaurantMenuItem = {
  id: string;
  name: string;
  category: string;
  available: boolean;
  unavailableSince?: number;
  price: number;
  description: string;
  image?: string;
};

type MenuState = { items: RestaurantMenuItem[] };

const initialState: MenuState = {
  items: [],
};

const menuSlice = createSlice({
  name: "menu",
  initialState,
  reducers: {
    markUnavailable(state, action: PayloadAction<string>) {
      const item = state.items.find(({ id }) => id === action.payload);
      if (item) {
        item.available = false;
        item.unavailableSince = Date.now();
      }
    },
    restoreAvailability(state, action: PayloadAction<string>) {
      const item = state.items.find(({ id }) => id === action.payload);
      if (item) {
        item.available = true;
        item.unavailableSince = undefined;
      }
    },
    addMenuItem(state, action: PayloadAction<RestaurantMenuItem>) {
      state.items.push(action.payload);
    },
  },
});

export const { markUnavailable, restoreAvailability, addMenuItem } =
  menuSlice.actions;
export default menuSlice.reducer;