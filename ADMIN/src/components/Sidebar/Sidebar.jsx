import React from 'react';
import './Sidebar.css';
import { NavLink } from 'react-router-dom'; // 👈 Link o'rniga NavLink ni import qiling
import { GiSpellBook } from "react-icons/gi";


const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo-container">
          {/* Logo rasmining manzilini to'g'irlang */}
          <GiSpellBook className="logo-image" />
        </div>

        <h2 className="brand-name">KitobHub</h2>
        <p className="admin-subtitle">ADMIN PANEL</p>
      </div>
      <ul className="sidebar-menu">
        <li>
          <NavLink
            to="/dashboard"
            // isActive qiymati orqali klassni shartli ravishda beramiz
            className={({ isActive }) =>
              isActive
                ? "sidebar-link active-sidebar-link"
                : "sidebar-link"
            }
          >
            Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/products"
            className={({ isActive }) =>
              isActive
                ? "sidebar-link active-sidebar-link"
                : "sidebar-link"
            }
          >
            Mahsulotlar
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/orders"
            className={({ isActive }) =>
              isActive
                ? "sidebar-link active-sidebar-link"
                : "sidebar-link"
            }
          >
            Buyurtmalar
          </NavLink>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;