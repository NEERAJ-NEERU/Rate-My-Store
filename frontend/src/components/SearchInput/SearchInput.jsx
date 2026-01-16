import React from 'react';
import "./SearchInput.css";

const SearchInput = ({ placeholder, onChange }) => (
  <input
    type="text"
    className="search-input"
    placeholder={placeholder}
    onChange={(e) => onChange(e.target.value)}
  />
);

export default SearchInput;
