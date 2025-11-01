import React from "react";
import "./about.css";
// import img1 from "../../assets/img2.png";
// import img2 from "../../assets/img.png";

const BookSection = () => {
  return (
    <section className="bookland">
      {/* Chap tomonda rasm + tajriba */}
      <div className="bookland-left">
        <div className="bookland-container">
          <button className="bookland-btn">
            Bookland Right
          </button>
        </div>

        <div className="book-images">
          <div className="image-wrapper">
            <img src={img1} alt="Books" />
            <div className="experience">
              <h2>50+</h2>
              <p>Years of Experience</p>
            </div>
          </div>

          <div className="image-wrapper">
            <img src={img2} alt="Books" />
          </div>
        </div>

        {/* Kategoriyalar */}
        <ul className="categories">
          <li>Comics & Graphics</li>
          <li>Biography</li>
          <li>Literary Collections</li>
          <li>Children Fiction</li>
        </ul>
      </div>

      {/* O‘ng tomonda matn */}
      <div className="bookland-right">
        <h1>
          Bookland Is Best Choice For <span>Learners</span>
        </h1>
        <p>
          There are many variations of passages of Lorem Ipsum available, but
          the majority have suffered alteration which don’t look even slightly
          believable. It Is A Long Established Fact That A Reader Will Be
          Distracted
        </p>
        <button className="contact-btn">Contact Us</button>
      </div>
    </section>
  );
};

export default BookSection;
