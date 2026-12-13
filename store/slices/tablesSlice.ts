import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type TableStatus = "available" | "occupied" | "reserved";

export type RestaurantTable = {
  id: number;
  name: string;
  seats: number;
  status: TableStatus;
};

const initialState: RestaurantTable[] = [];

const tablesSlice = createSlice({
  name: "tables",
  initialState,
  reducers: {
    updateTableStatus(
      state,
      action: PayloadAction<{ id: number; status: TableStatus }>,
    ) {
      const table = state.find(({ id }) => id === action.payload.id);
      if (table) table.status = action.payload.status;
    },
  },
});

export const { updateTableStatus } = tablesSlice.actions;
export default tablesSlice.reducer;