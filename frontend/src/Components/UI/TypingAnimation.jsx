import { useEffect, useState } from "react";

export default function TypingAnimation({
  text = "Exchange Skills, Empower Growth",
  speed = 80,
}) {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let index = 0;

    const interval = setInterval(() => {
      index++;

      setDisplayedText(text.slice(0, index));

      if (index >= text.length) {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return (
    <span>
      {displayedText}
      <span className="inline-block ml-1 animate-pulse font-light">|</span>
    </span>
  );
}
