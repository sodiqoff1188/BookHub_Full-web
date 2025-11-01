import BookSection from "../../AboutFolders/About/About";
import "./heder1.css";
import { NavLink } from "react-router-dom";

const Navbar1 = () => {
  return (
    <header className="navbar">
      <div className="navbar1">
        <nav className="nav-links">
          <div className="nav-item">
            {/* Home linki */}
            <NavLink
              to="/"
              className={({ isActive }) => isActive ? "active" : ""}
            >
              Asosiy
            </NavLink>
            {/* <div className="dropdown">
              <NavLink to="/home1">Home 1</NavLink>
              <NavLink to="/home2">Home 2</NavLink>
              <NavLink to="/home3">Home 3</NavLink>
            </div> */}
          </div>

          <div className="nav-item">
            {/* Shop linki */}
            <NavLink
              to="/BookSection"
              className={({ isActive }) => isActive ? "active" : ""}
            >
              Biz Haqimizda
            </NavLink>
            {/* <div className="dropdown">
              <NavLink to="/products">Products</NavLink>
              <NavLink to="/cart">Cart</NavLink>
              <NavLink to="/checkout">Checkout</NavLink>
            </div> */}
          </div>

          <div className="nav-item">
            {/* Contact Us linki */}
            <NavLink
              to="/Shop"
              className={({ isActive }) => isActive ? "active" : ""}
            >
              Do'kon
            </NavLink>
          </div>

          <div className="nav-item">
            {/* About Us linki */}
            <NavLink
              to="/Contact"
              className={({ isActive }) => isActive ? "active" : ""}
            >
              Xususiyatlar
            </NavLink>
          </div>
        </nav>

        <NavLink 
          to="/Bog'lanish"
          className={({ isActive }) => isActive ? "active" : ""}
        >
          <button className="btn">Bog'lanish</button>
        </NavLink>
      </div>
    </header>
  );
};

export default Navbar1;
