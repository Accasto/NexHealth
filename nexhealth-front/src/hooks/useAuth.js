import { useContext } from "react";
import AuthContext from "../context/AuthContextObject";

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth precisa ser usado dentro de um AuthProvider.");
  }
  return context;
}

export { useAuth };
export default useAuth;
