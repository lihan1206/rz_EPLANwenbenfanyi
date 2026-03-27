import { useContext } from "react";
import { AuthCtx } from "../contexts/AuthCtx.jsx";

export function useAuth() {
  return useContext(AuthCtx);
}

