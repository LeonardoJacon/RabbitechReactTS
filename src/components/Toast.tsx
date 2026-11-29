import { useEffect } from "react";
interface ToastProps{
    msg: string;
    type: boolean;
    onClose: () => void;
}
export function Toast ({msg,type,onClose}:ToastProps){
useEffect(() => {
    const t = setTimeout(onClose,3000);
    return() => clearTimeout(t);
},[onClose])
return <div style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        padding: "12px 16px",
        borderRadius: "6px",
        color: "#fff",
        backgroundColor: type ? "#16a34a" : "#dc2626",
        boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
        zIndex: 9999,}}>
      <span>{msg}</span>
      <button onClick={onClose}
        style={{
          marginLeft: "12px",
          background: "transparent",
          border: "none",
          color: "#fff",
          cursor: "pointer",
          fontWeight: "bold",
        }}>
        ✕
      </button>
    </div>
}