// components/TypewriterText.js
import React, { useEffect, useState } from 'react';
import { Text } from 'react-native';

const TypewriterText = ({
  text = '',
  delay = 0,
  speed = 50,
  style,
  onFinish,
  showCursor = false,
  cursorOnNextLine = false,
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isCursorVisible, setIsCursorVisible] = useState(true);

  useEffect(() => {
    let mounted = true;
    let cursorTimer = null;

    // Start typing after `delay`
    const startTyping = () => {
      let i = 0;
      const step = () => {
        if (!mounted) return;
        if (i <= text.length - 1) {
          setDisplayedText(text.slice(0, i + 1));
          i += 1;
          setTimeout(step, speed);
        } else {
          // finished
          if (onFinish) {
            try { onFinish(); } catch (e) { /* ignore */ }
          }
        }
      };
      step();
    };

    const startTimer = setTimeout(startTyping, delay);

    // Cursor blink
    if (showCursor) {
      cursorTimer = setInterval(() => {
        setIsCursorVisible(v => !v);
      }, 500);
    }

    return () => {
      mounted = false;
      clearTimeout(startTimer);
      if (cursorTimer) clearInterval(cursorTimer);
    };
  }, [text, delay, speed, onFinish, showCursor]);

  return (
    <>
      <Text style={style}>
        {displayedText}
        {!cursorOnNextLine && showCursor && isCursorVisible ? '_' : ' '}
      </Text>
      {cursorOnNextLine && showCursor && (
        <Text style={style}>{isCursorVisible ? '_' : ' '}</Text>
      )}
    </>
  );
};

export default TypewriterText;