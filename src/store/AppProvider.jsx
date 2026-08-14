import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import * as api from "@/services/api";

import { CURRENT_USER } from "@/data/mockData";


const AppContext =
  createContext(null);


export function AppProvider({
  children,
}) {

  const [items, setItems] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [peekId, setPeekId] =
    useState(null);

  const [user, setUser] =
    useState(CURRENT_USER);

  const [authenticated, setAuthenticated] =
    useState(false);


  // =====================================================
  // REFRESH CONTENT
  // =====================================================

  const refresh =
    useCallback(
      async () => {

        setLoading(true);

        try {

          const data =
            await api.getContent();

          setItems(data);

        } finally {

          setLoading(false);
        }
      },
      []
    );


  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {

    let active = true;


    api
      .getContent()
      .then((data) => {

        if (!active) return;

        setItems(data);
        setLoading(false);

      })
      .catch((error) => {

        console.error(
          "Failed to load content:",
          error
        );

        if (active) {
          setLoading(false);
        }
      });


    return () => {
      active = false;
    };

  }, []);


  // =====================================================
  // ADD CONTENT
  // =====================================================

  const addContent =
    useCallback(
      async (payload) => {

        const created =
          await api.createContent(
            payload
          );


        setItems(
          (prev) => [
            created,
            ...prev,
          ]
        );


        return created;
      },
      []
    );


  // =====================================================
  // EDIT CONTENT
  // =====================================================

  const editContent =
    useCallback(
      async (
        id,
        payload
      ) => {

        const updated =
          await api.updateContent(
            id,
            payload
          );


        if (updated) {

          setItems(
            (prev) =>
              prev.map(
                (item) =>
                  item.id === id
                    ? updated
                    : item
              )
          );
        }


        return updated;
      },
      []
    );


  // =====================================================
  // DELETE CONTENT
  // =====================================================

  const deleteContent =
    useCallback(
      async (
        id,
        item = null
      ) => {

        /*
         * First delete from Google Sheet.
         *
         * Only after successful verification
         * do we remove it from React state.
         */

        await api.deleteContent(
          id,
          item
        );


        setItems(
          (prev) =>
            prev.filter(
              (content) =>
                content.id !== id
            )
        );


        /*
         * Close drawer.
         */

        setPeekId(null);


        return true;
      },
      []
    );


  // =====================================================
  // PEEK ITEM
  // =====================================================

  const peekItem =
    useMemo(
      () =>
        items.find(
          (item) =>
            item.id === peekId
        ) ?? null,
      [
        items,
        peekId,
      ]
    );


  // =====================================================
  // CONTEXT VALUE
  // =====================================================

  const value =
    useMemo(
      () => ({

        items,

        loading,

        refresh,

        addContent,

        editContent,

        deleteContent,

        peekItem,

        openPeek:
          setPeekId,

        closePeek:
          () =>
            setPeekId(null),

        user,

        setRole:
          (role) =>
            setUser(
              (prev) => ({
                ...prev,
                role,
              })
            ),

        authenticated,

        signIn:
          () =>
            setAuthenticated(
              true
            ),

        signOut:
          () =>
            setAuthenticated(
              false
            ),
      }),

      [
        items,
        loading,
        refresh,
        addContent,
        editContent,
        deleteContent,
        peekItem,
        user,
        authenticated,
      ]
    );


  return (
    <AppContext.Provider
      value={value}
    >
      {children}
    </AppContext.Provider>
  );
}


// =====================================================
// useApp
// =====================================================

export function useApp() {

  const context =
    useContext(
      AppContext
    );


  if (!context) {

    throw new Error(
      "useApp must be used inside AppProvider"
    );
  }


  return context;
}