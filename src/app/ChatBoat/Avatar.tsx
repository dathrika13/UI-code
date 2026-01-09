import React from "react";

interface AvatarProps {
  src: string;
  size?: number;
}

export const Avatar: React.FC<AvatarProps> = ({ src, size = 40 }) => {
  return (
    <img
      src={src}
      alt="Chatbot Avatar"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: "50%",
        objectFit: "cover",
        border: "2px solid white",
        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
      }}
    />
  );
};
