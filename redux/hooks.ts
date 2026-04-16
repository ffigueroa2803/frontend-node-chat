import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";

// ✅ useDispatch con tipado de AppDispatch
export const useAppDispatch: () => AppDispatch = useDispatch;

// ✅ useSelector con tipado de RootState
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
