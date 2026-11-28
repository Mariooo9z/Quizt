import { useMemo, useReducer } from 'react';
import { DEFAULT_COUNT, distribute, summarize } from './mixedQuiz';

const initialState = { counts: {}, typedTotal: null, query: '', open: {} };

const initialCount = (item) => Math.min(DEFAULT_COUNT, item.available);

const digits = (value) => value.replace(/[^0-9]/g, '');

function reducer(state, action) {
  // Ogni modifica ai singoli capitoli fa tornare il totale a quello calcolato.
  const withCounts = (counts) => ({ ...state, counts, typedTotal: null });

  switch (action.type) {
    case 'toggleChapter': {
      const counts = { ...state.counts };
      if (counts[action.item.id] === undefined) counts[action.item.id] = initialCount(action.item);
      else delete counts[action.item.id];
      return withCounts(counts);
    }
    case 'toggleSubject': {
      const every = action.items.every((item) => state.counts[item.id] !== undefined);
      const counts = { ...state.counts };
      action.items.forEach((item) => {
        if (every) delete counts[item.id];
        else if (counts[item.id] === undefined) counts[item.id] = initialCount(item);
      });
      return withCounts(counts);
    }
    case 'setCount':
      return withCounts({ ...state.counts, [action.item.id]: digits(action.value) });
    case 'step': {
      const next = (Number(state.counts[action.item.id]) || 0) + action.delta;
      return withCounts({ ...state.counts, [action.item.id]: Math.max(1, Math.min(action.item.available, next)) });
    }
    case 'spread':
      return withCounts({ ...state.counts, ...distribute(action.total, action.chosen) });
    case 'typeTotal': {
      const typedTotal = digits(action.value);
      const total = Number(typedTotal);
      const min = action.chosen.length;
      const max = action.chosen.reduce((sum, item) => sum + item.available, 0);
      if (!typedTotal || total < min || total > max) return { ...state, typedTotal };
      return { ...state, typedTotal, counts: { ...state.counts, ...distribute(total, action.chosen) } };
    }
    case 'search':
      return { ...state, query: action.query };
    case 'open':
      return { ...state, open: { ...state.open, [action.subject]: action.open } };
    default:
      return state;
  }
}

// `chapters`: [{ id, subject, chapter, available }] con almeno una domanda valida.
function useQuizSelection(chapters) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const summary = useMemo(
    () => summarize(chapters, state.counts, state.typedTotal),
    [chapters, state.counts, state.typedTotal],
  );
  const { chosen } = summary;

  return {
    ...state,
    ...summary,
    total: state.typedTotal ?? String(summary.sum),
    toggleChapter: (item) => dispatch({ type: 'toggleChapter', item }),
    toggleSubject: (items) => dispatch({ type: 'toggleSubject', items }),
    setCount: (item, value) => dispatch({ type: 'setCount', item, value }),
    step: (item, delta) => dispatch({ type: 'step', item, delta }),
    spread: (total) => dispatch({ type: 'spread', total, chosen }),
    typeTotal: (value) => dispatch({ type: 'typeTotal', value, chosen }),
    search: (query) => dispatch({ type: 'search', query }),
    setOpen: (subject, open) => dispatch({ type: 'open', subject, open }),
  };
}

export default useQuizSelection;
