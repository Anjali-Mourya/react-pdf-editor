import { useCallback, useState } from "react";

function usePageStore() {
  const [currentPage, setCurrentPage] =
    useState(1);

  const [pages, setPages] =
    useState([]);

  const setPageList = useCallback(
    (pageList = []) => {
      setPages(pageList);

      setCurrentPage((previous) => {
        if (!pageList.length) {
          return 1;
        }

        return Math.min(
          Math.max(previous, 1),
          pageList.length,
        );
      });
    },
    [],
  );

  const selectPage = useCallback(
    (pageNumber) => {
      setCurrentPage((previous) => {
        if (!pages.length) {
          return 1;
        }

        const nextPage =
          Number(pageNumber);

        if (
          !Number.isInteger(nextPage)
        ) {
          return previous;
        }

        return Math.min(
          Math.max(
            nextPage,
            1,
          ),
          pages.length,
        );
      });
    },
    [pages.length],
  );

  const nextPage = useCallback(() => {
    setCurrentPage((previous) =>
      Math.min(
        previous + 1,
        pages.length || previous,
      ),
    );
  }, [pages.length]);

  const previousPage =
    useCallback(() => {
      setCurrentPage((previous) =>
        Math.max(
          previous - 1,
          1,
        ),
      );
    }, []);

  const addPage = useCallback(
    (page) => {
      setPages((previous) => [
        ...previous,
        page,
      ]);
    },
    [],
  );

  const insertPage = useCallback(
    (page, index) => {
      setPages((previous) => {
        const next = [...previous];

        const safeIndex = Math.min(
          Math.max(
            Number(index) || 0,
            0,
          ),
          next.length,
        );

        next.splice(
          safeIndex,
          0,
          page,
        );

        return next;
      });
    },
    [],
  );

  const deletePage = useCallback(
    (index) => {
      setPages((previous) => {
        if (
          index < 0 ||
          index >= previous.length
        ) {
          return previous;
        }

        return previous.filter(
          (_, pageIndex) =>
            pageIndex !== index,
        );
      });

      setCurrentPage((previous) => {
        const newTotal =
          Math.max(
            pages.length - 1,
            0,
          );

        if (!newTotal) {
          return 1;
        }

        return Math.min(
          previous,
          newTotal,
        );
      });
    },
    [pages.length],
  );

  const duplicatePage =
    useCallback(
      (index) => {
        if (
          index < 0 ||
          index >= pages.length
        ) {
          return;
        }

        const page =
          pages[index];

        const duplicate = {
          ...page,
          id:
            typeof crypto !==
            "undefined" &&
            crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now()}-${Math.random()}`,
        };

        setPages((previous) => {
          const next = [
            ...previous,
          ];

          next.splice(
            index + 1,
            0,
            duplicate,
          );

          return next;
        });
      },
      [pages],
    );

  const reorderPages =
    useCallback(
      (fromIndex, toIndex) => {
        setPages((previous) => {
          if (
            fromIndex < 0 ||
            fromIndex >=
              previous.length ||
            toIndex < 0 ||
            toIndex >=
              previous.length
          ) {
            return previous;
          }

          const next = [
            ...previous,
          ];

          const [
            movedPage,
          ] = next.splice(
            fromIndex,
            1,
          );

          next.splice(
            toIndex,
            0,
            movedPage,
          );

          return next;
        });
      },
      [],
    );

  const clearPages = useCallback(
    () => {
      setPages([]);
      setCurrentPage(1);
    },
    [],
  );

  return {
    pages,
    currentPage,

    setPages: setPageList,
    setCurrentPage: selectPage,

    selectPage,
    nextPage,
    previousPage,

    addPage,
    insertPage,
    deletePage,
    duplicatePage,
    reorderPages,

    clearPages,
  };
}

export default usePageStore;