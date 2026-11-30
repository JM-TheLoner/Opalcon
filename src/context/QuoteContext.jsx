import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import Categories from "../data/Categories";
import SubServices from "../data/SubServices";

const STORAGE_KEY = "Opalcon_Quote_Items"; // key to save and retrieve quote list from localstorage
export const OTHER_ID = "Others" // id given when 'other' is selected from dropdown

const QuoteContext = createContext(null);


function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; // crypto.randomUUID only works on https or localhost, so this is a fallback for after hosting
}

// An item is only kept if it still matches the data files.
// "Other" items have no service. Everything else needs a real category and a service inside that category.
function normalizeItem(item) {
  if (!item || typeof item !== "object") return null;
  if (typeof item.id !== "string" || !item.id) return null;
  if (typeof item.details !== "string") return null;

  if (item.categoryId === OTHER_ID) {
    return { id: item.id, categoryId: OTHER_ID, serviceId: "", details: item.details };
  }

  const categoryExists = Categories.some((c) => c.id === item.categoryId);
  if (!categoryExists) return null;

  // "Others" inside a real category: no service
  if (!item.serviceId) {
    return { id: item.id, categoryId: item.categoryId, serviceId: "", details: item.details };
  }

  const service = SubServices.find((s) => s.id === item.serviceId);
  if (!service || service.categoryId !== item.categoryId) return null;

  return {
    id: item.id,
    categoryId: item.categoryId,
    serviceId: item.serviceId,
    details: item.details,
  };
}

// The localStorage pull. Runs once, when the provider mounts.
function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeItem).filter(Boolean);
  } catch {    
    return [];//for if storage blocked, or the saved data is corrupted
  }
}

export function QuoteProvider({ children }) {
  const [items, setItems] = useState(loadItems);

  // Save every change back to localStorage.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      console.warn('Quote not saved', err)// storage full or blocked: the quote still works for this visit but does'nt save quote items in memory so a refresh will clear the list. this shows the error in the console
    }
  }, [items]);

  // Adds an item and returns its new id.
  // Pass { categoryId, serviceId, details }. serviceId is ignored for "Other".
  const addItem = useCallback(({ categoryId, serviceId, details }) => {
    const id = makeId();
    const item = normalizeItem({
      id,
      categoryId,
      serviceId: categoryId === OTHER_ID ? "" : serviceId,
      details: (details ?? "").trim(),
    });
    if (!item) return null; // category/service didn't match the data, nothing added
    setItems((prev) => [...prev, item]);
    return id;
  }, []);

  // Replaces an item in place: same id, same position in the list.
  const updateItem = useCallback((id, changes) => {
    setItems((prev) =>
      prev.map((current) => {
        if (current.id !== id) return current;
        const next = normalizeItem({
          ...current,
          ...changes,
          id, // the id never changes
          details: (changes.details ?? current.details).trim(),
        });
        return next ?? current; // invalid changes are ignored
      })
    );
  }, []);

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearQuote = useCallback(() => setItems([]), []);

  // For the builder's edit mode (?edit=<id>). Returns undefined if the id isn't in the list.
  const getItem = useCallback((id) => items.find((item) => item.id === id), [items]);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      addItem,
      updateItem,
      removeItem,
      clearQuote,
      getItem,
    }),
    [items, addItem, updateItem, removeItem, clearQuote, getItem]
  );

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export function useQuote() {
  const context = useContext(QuoteContext);
  if (!context) throw new Error("useQuote must be used inside <QuoteProvider>.");
  return context;
}