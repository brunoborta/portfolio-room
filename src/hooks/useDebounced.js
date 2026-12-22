import { useRef, useState } from "react";
import debounce from "lodash/debounce";

// A click handler that answers the first click and ignores the ones that
// follow within `wait` ms. It's made once, so the wait holds though the
// click re-renders, and it calls the latest `callback`, with the values of
// the latest render.
export function useDebounced(callback, wait) {
  const latest = useRef(callback);
  latest.current = callback;
  const [debounced] = useState(() =>
    debounce((...args) => latest.current(...args), wait, {
      leading: true,
      trailing: false,
    })
  );
  return debounced;
}
