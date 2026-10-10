import { useCallback, useState } from "react";

function useHistoryStore() {
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] =
    useState(-1);

  const canUndo =
    historyIndex > 0;

  const canRedo =
    historyIndex >= 0 &&
    historyIndex <
      history.length - 1;

  const pushHistory = useCallback(
    (state) => {
      setHistory((previous) => {
        const currentIndex =
          historyIndex;

        const availableHistory =
          previous.slice(
            0,
            currentIndex + 1,
          );

        return [
          ...availableHistory,
          state,
        ];
      });

      setHistoryIndex(
        (previous) =>
          previous + 1,
      );
    },
    [historyIndex],
  );

  const undo = useCallback(() => {
    if (!canUndo) {
      return null;
    }

    const nextIndex =
      historyIndex - 1;

    setHistoryIndex(
      nextIndex,
    );

    return history[nextIndex];
  }, [
    canUndo,
    history,
    historyIndex,
  ]);

  const redo = useCallback(() => {
    if (!canRedo) {
      return null;
    }

    const nextIndex =
      historyIndex + 1;

    setHistoryIndex(
      nextIndex,
    );

    return history[nextIndex];
  }, [
    canRedo,
    history,
    historyIndex,
  ]);

  const clearHistory =
    useCallback(() => {
      setHistory([]);
      setHistoryIndex(-1);
    }, []);

  const replaceHistory =
    useCallback(
      (states = [], index) => {
        if (!Array.isArray(states)) {
          setHistory([]);
          setHistoryIndex(-1);
          return;
        }

        setHistory(states);

        const safeIndex =
          Number.isInteger(index)
            ? Math.min(
                Math.max(
                  index,
                  -1,
                ),
                states.length - 1,
              )
            : states.length - 1;

        setHistoryIndex(
          safeIndex,
        );
      },
      [],
    );

  const getCurrentState =
    useCallback(() => {
      if (
        historyIndex < 0 ||
        historyIndex >=
          history.length
      ) {
        return null;
      }

      return history[
        historyIndex
      ];
    }, [
      history,
      historyIndex,
    ]);

  const resetHistory = useCallback(
    (initialState) => {
      setHistory([
        initialState,
      ]);

      setHistoryIndex(0);
    },
    [],
  );

  return {
    history,
    historyIndex,

    canUndo,
    canRedo,

    pushHistory,
    undo,
    redo,

    clearHistory,
    replaceHistory,
    getCurrentState,
    resetHistory,
  };
}

export default useHistoryStore;