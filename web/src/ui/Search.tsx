import { Search as Glass } from 'lucide-react';
import { copy } from '../core/copy';
import { SEARCH_FROM } from '../core/playlists';

/* Search on a long list (Build 16, Part 5): shown once the list has more than 8 items. */
export function SearchBox(props: { id: string; count: number; value: string; onChange: (v: string) => void }) {
  if (props.count <= SEARCH_FROM && !props.value) return null;
  return (
    <label className="field search-field">
      <span className="visually-hidden">{copy.library.search}</span>
      <Glass size={18} aria-hidden="true" />
      <input className="input" type="search" id={props.id} placeholder={copy.library.search} value={props.value} enterKeyHint="search"
        onChange={(e) => props.onChange(e.target.value)} />
    </label>
  );
}
