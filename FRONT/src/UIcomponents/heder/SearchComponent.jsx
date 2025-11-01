import { useRef } from "react";
import { FaSearch } from "react-icons/fa";


const SearchComponent = ({ setSearchQuery, setIsSearchOpen }) => {
  const inputRef = useRef();

  // Live search
  const handleInputChange = (e) => {
    setSearchQuery(e.target.value);
  };

  // Tugma bosilganda inputni o‘qish
  const handleSearchClick = () => {
    const query = inputRef.current.value;
    setSearchQuery(query);
    inputRef.current.focus(); 
    setIsSearchOpen(true);
  };

  return (
    <div className="search-wrapper">
      <div className="input-container">
        <input
          type="text"
          placeholder="Kitoblarni buyerdan qidiring"
          ref={inputRef}
          className="search-input"
          onChange={handleInputChange}
          onFocus={() => setIsSearchOpen(true)}
        />
        <span className="border-effect"></span>
      </div>
      <button className="search-btn" onClick={handleSearchClick}>
        <FaSearch />
      </button>
    </div>
  );
};

export default SearchComponent;
