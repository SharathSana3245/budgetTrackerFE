import { memo } from "react";

const SearchBar = memo(({ searchTerm, onSearchChange }) => {
  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="🔍 Search expenses by description..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="search-input"
      />
    </div>
  );
});

SearchBar.displayName = "SearchBar";

export default SearchBar;
