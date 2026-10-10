import { useEffect, useRef } from "react";

function TextEditor({
  element,
  onChange,
  onFinish,
}) {
  const textareaRef =
    useRef(null);

  useEffect(() => {
    const textarea =
      textareaRef.current;

    if (!textarea) {
      return;
    }

    textarea.focus();

    textarea.setSelectionRange(
      textarea.value.length,
      textarea.value.length,
    );
  }, []);

  if (!element) {
    return null;
  }

  return (
    <textarea
      ref={textareaRef}
      value={element.text}
      onChange={(event) => {
        onChange(event.target.value);
      }}
      onPointerDown={(event) => {
        /*
         * Do not let the textarea start
         * element movement.
         */

        event.stopPropagation();
      }}
      onPointerMove={(event) => {
        event.stopPropagation();
      }}
      onPointerUp={(event) => {
        event.stopPropagation();
      }}
      onClick={(event) => {
        event.stopPropagation();
      }}
      onDoubleClick={(event) => {
        event.stopPropagation();
      }}
      onBlur={() => {
        /*
         * Finish editing but DO NOT
         * clear element selection.
         */

        onFinish();
      }}
      onKeyDown={(event) => {
        event.stopPropagation();

        if (event.key === "Escape") {
          event.preventDefault();

          onFinish();
        }

        /*
         * Ctrl/Cmd + Enter also finishes editing.
         */

        if (
          event.key === "Enter" &&
          (event.ctrlKey ||
            event.metaKey)
        ) {
          event.preventDefault();

          onFinish();
        }
      }}
      className="absolute inset-0 z-40 h-full w-full resize-none overflow-hidden border-2 border-blue-500 bg-white/95 p-2 outline-none"
      style={{
        fontSize:
          element.style.fontSize,

        fontFamily:
          element.style.fontFamily,

        fontWeight:
          element.style.fontWeight,

        fontStyle:
          element.style.fontStyle,

        textDecoration:
          element.style.textDecoration,

        color:
          element.style.color,

        backgroundColor:
          element.style
            .backgroundColor,

        textAlign:
          element.style.textAlign,
      }}
    />
  );
}

export default TextEditor;